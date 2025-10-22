import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { uiToSynonyms, pdfFormByFile, normalize } from './mapping/universal-synonyms.mjs'

async function run(){
  const base = join(process.cwd(), 'public', 'templates', '_fields')
  const index = JSON.parse(await readFile(join(base, 'index.json'), 'utf-8'))

  const autoMap = {}
  const coverage = {}

  for (const [relPath, meta] of Object.entries(index)){
    const pdfFile = relPath.split('/').pop()
    const formName = pdfFormByFile[pdfFile]
    // Load the fields array from the per-file JSON stored mirroring the relPath
    let fieldsArr = []
    try {
      const fieldsPath = join(base, relPath.replace(/\.pdf$/i, '.fields.json'))
      fieldsArr = JSON.parse(await readFile(fieldsPath, 'utf-8'))
    } catch {}
    const names = Array.isArray(fieldsArr)
      ? fieldsArr
          .map(f => ({ name: f.name, n: normalize(f.name) }))
          .filter(n => n.n.length >= 4)
      : []
    autoMap[pdfFile] = autoMap[pdfFile] || {}
    coverage[pdfFile] = { matched: [], unmatched: names.map(n => n.name) }

  if (!formName) continue

    for (const [uiKey, perFormSyns] of Object.entries(uiToSynonyms)){
      const syns = perFormSyns[formName] || []
      for (const syn of syns){
        const targetN = normalize(syn)
        const found = names.find(n => n.n.includes(targetN) || targetN.includes(n.n))
        if (found){
          autoMap[pdfFile][uiKey] = found.name
          coverage[pdfFile].matched.push({ uiKey, pdfField: found.name })
          coverage[pdfFile].unmatched = coverage[pdfFile].unmatched.filter(x => x !== found.name)
          break
        }
      }
    }
  }

  await mkdir(base, { recursive: true })
  await writeFile(join(base, 'mapping.auto.json'), JSON.stringify(autoMap, null, 2), 'utf-8')
  await writeFile(join(base, 'mapping.coverage.json'), JSON.stringify(coverage, null, 2), 'utf-8')
  console.log('Generated mapping.auto.json and mapping.coverage.json')
}

run().catch(e => { console.error(e); process.exit(1) })
