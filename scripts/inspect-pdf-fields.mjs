import { PDFDocument } from 'pdf-lib'
import { readFile, readdir, mkdir, writeFile, stat } from 'node:fs/promises'
import { join, dirname, relative } from 'node:path'

async function listFields(pdfPath){
  const bytes = await readFile(pdfPath)
  const pdf = await PDFDocument.load(bytes)
  const form = pdf.getForm()
  const fields = form.getFields()
  if (!fields || fields.length === 0) {
    return { nonFillable: true, fields: [] }
  }
  const infos = fields.map((f) => {
    const type = f.constructor?.name || 'Unknown'
    const info = {
      name: f.getName(),
      type,
      required: typeof f.isRequired === 'function' ? f.isRequired() : false,
      readOnly: typeof f.isReadOnly === 'function' ? f.isReadOnly() : false,
    }
    try {
      if (typeof f.getOptions === 'function') {
        const opts = f.getOptions()
        info.options = Array.isArray(opts)
          ? opts.map(o => (typeof o === 'string' ? o : o?.value ?? String(o)))
          : undefined
      }
      if (typeof f.isChecked === 'function') {
        info.checked = f.isChecked()
      }
    } catch {}
    return info
  })
  return { nonFillable: false, fields: infos }
}

async function walk(dir){
  const entries = await readdir(dir)
  const files = []
  for (const name of entries){
    if (name === '_fields') continue
    const p = join(dir, name)
    try {
      const s = await stat(p)
      if (s.isDirectory()){
        files.push(...await walk(p))
      } else if (name.toLowerCase().endsWith('.pdf')){
        files.push(p)
      }
    } catch {}
  }
  return files
}

async function main(){
  const root = join(process.cwd(), 'public', 'templates')
  const pdfPaths = await walk(root)
  const index = {}
  const outDir = join(root, '_fields')
  await mkdir(outDir, { recursive: true })
  for (const abs of pdfPaths){
    const relKey = relative(root, abs).replace(/\\/g, '/')
    try {
      const { nonFillable, fields } = await listFields(abs)
      index[relKey] = { file: relKey, count: fields.length, nonFillable }
      const outPath = join(outDir, relKey).replace(/\.pdf$/i, '.fields.json')
      await mkdir(dirname(outPath), { recursive: true })
      await writeFile(outPath, JSON.stringify(fields, null, 2), 'utf-8')
    } catch (e) {
      index[relKey] = { file: relKey, error: String(e) }
    }
  }
  await writeFile(join(outDir, 'index.json'), JSON.stringify(index, null, 2), 'utf-8')
  console.log(`Wrote field maps to ${outDir}`)
}

main().catch(e => { console.error(e); process.exit(1) })
