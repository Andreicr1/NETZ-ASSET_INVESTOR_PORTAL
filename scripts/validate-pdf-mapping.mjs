import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

async function run(){
  const base = join(process.cwd(), 'public', 'templates', '_fields')
  const index = JSON.parse(await readFile(join(base, 'index.json'), 'utf-8'))
  const mapping = JSON.parse(await readFile(join(base, 'mapping.suggested.json'), 'utf-8'))

  const report = {}

  for (const [relPath, meta] of Object.entries(index)){
    const pdf = relPath.split('/').pop()
    let fieldsArr = []
    try {
      const fieldsPath = join(base, relPath.replace(/\.pdf$/i, '.fields.json'))
      fieldsArr = JSON.parse(await readFile(fieldsPath, 'utf-8'))
    } catch {}
    const names = Array.isArray(fieldsArr) ? fieldsArr.map(f => f.name) : []
    const map = mapping[pdf]
    if (!map || map === '__no_acroform_fields__'){
      report[pdf] = { status: map ? 'no-acroform' : 'no-mapping' }
      continue
    }
    const missing = []
    const unknown = []

    for (const [appKey, pdfField] of Object.entries(map)){
      if (!names.includes(pdfField)) missing.push({ appKey, pdfField })
    }
    for (const name of names){
      const inMap = Object.values(map).includes(name)
      if (!inMap) unknown.push(name)
    }
    report[pdf] = { missing, unknown }
  }

  console.log(JSON.stringify(report, null, 2))
}

run().catch(e => { console.error(e); process.exit(1) })
