import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import {
  PDFDocument,
  PDFCheckBox,
  PDFRadioGroup,
  PDFDropdown,
  PDFOptionList,
  PDFTextField,
  PDFButton,
} from 'pdf-lib';

function typeName(field) {
  if (field instanceof PDFTextField) return 'Text';
  if (field instanceof PDFCheckBox) return 'CheckBox';
  if (field instanceof PDFRadioGroup) return 'RadioGroup';
  if (field instanceof PDFDropdown) return 'Dropdown';
  if (field instanceof PDFOptionList) return 'OptionList';
  if (field instanceof PDFButton) return 'Button';
  return field?.constructor?.name || 'Unknown';
}

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: node tools/inspect-pdf.mjs <path-to-pdf>');
    process.exit(1);
  }
  const bytes = await readFile(filePath);
  const pdf = await PDFDocument.load(bytes);
  const form = pdf.getForm();
  const fields = form.getFields();
  console.log(`PDF: ${basename(filePath)} | Fields: ${fields.length}`);
  for (const f of fields) {
    const name = f.getName();
    const type = typeName(f);
    let value = '';
    try {
      if (f.getText) value = f.getText();
    } catch {}
    try {
      if (!value && f.isChecked && typeof f.isChecked === 'function') {
        value = f.isChecked() ? 'checked' : 'unchecked';
      }
    } catch {}
    console.log(`${type}\t${name}\t${value}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
