import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { PDFDocument } from 'pdf-lib';

function isBlank(v) {
  if (v == null) return true;
  if (typeof v === 'string') return v.trim() === '';
  return false;
}

async function inspectOne(pdfPath) {
  const bytes = await readFile(pdfPath);
  const pdf = await PDFDocument.load(bytes);
  const form = pdf.getForm();
  const fields = form.getFields();
  if (!fields || fields.length === 0) {
    return {
      file: pdfPath,
      nonFillable: true,
      message: 'No AcroForm fields (likely flattened).',
      fields: [],
      empty: [],
    };
  }

  const rows = [];
  for (const f of fields) {
    const type = f.constructor?.name || 'Unknown';
    let value = null;
    try {
      if (typeof f.getText === 'function') value = f.getText();
      else if (typeof f.getSelected === 'function') value = f.getSelected?.();
      else if (typeof f.isChecked === 'function') value = f.isChecked();
      else if (typeof f.getValue === 'function') value = f.getValue?.();
    } catch {
      // ignore
    }
    rows.push({
      name: f.getName(),
      type,
      value,
      blank: isBlank(value) || value === false || value === 'Off',
    });
  }

  const empty = rows.filter(r => r.blank).map(r => r.name);
  return {
    file: pdfPath,
    nonFillable: false,
    fields: rows,
    empty,
  };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node scripts/inspect-pdf-values.mjs <path-to-pdf> [more-pdfs...]');
    process.exit(1);
  }

  const results = [];
  for (const p of args) {
    try {
      const r = await inspectOne(p);
      results.push(r);
      console.log(`\n=== ${p} ===`);
      if (r.nonFillable) {
        console.log(r.message);
      } else {
        console.table(r.fields.map(f => ({
          name: f.name,
          type: f.type,
          value: typeof f.value === 'string' ? f.value.slice(0, 80) : f.value,
          blank: f.blank ? 'YES' : '',
        })));
        console.log(`Empty fields: ${r.empty.length}`);
      }
    } catch (e) {
      console.error(`Failed inspecting ${p}:`, e.message);
    }
  }

  // dump JSON next to the first file
  const outDir = dirname(args[0]);
  const out = {
    inspectedAt: new Date().toISOString(),
    results,
  };
  await mkdir(outDir, { recursive: true });
  const outPath = `${outDir}/__inspect.values.json`;
  await writeFile(outPath, JSON.stringify(out, null, 2), 'utf-8');
  console.log(`\nWrote ${outPath}`);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});