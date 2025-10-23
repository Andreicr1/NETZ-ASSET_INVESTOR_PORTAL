#!/usr/bin/env node
import { promises as fs } from 'node:fs'
import { join, relative, resolve, dirname } from 'node:path'
import iconv from 'iconv-lite'

const ROOT = process.cwd()
const TARGETS = ['components']
const EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.css', '.md']

function isTargetFile(path) {
  const lower = path.toLowerCase()
  return EXTENSIONS.some((ext) => lower.endsWith(ext))
}

async function listFilesRec(dir) {
  const out = []
  const stack = [dir]
  while (stack.length) {
    const d = stack.pop()
    let entries
    try { entries = await fs.readdir(d, { withFileTypes: true }) } catch { continue }
    for (const ent of entries) {
      const p = join(d, ent.name)
      if (ent.isDirectory()) stack.push(p)
      else if (ent.isFile() && isTargetFile(p)) out.push(p)
    }
  }
  return out
}

function scoreText(s) {
  const badChars = ['Ã', '�', '�', '�', 'ǜ', 'Ǧ', 'Ǹ']
  const goodChars = ['á','â','ã','à','é','ê','í','ó','ô','õ','ú','ç','Á','Â','Ã','À','É','Ê','Í','Ó','Ô','Õ','Ú','Ç']
  let bad = 0, good = 0
  for (const ch of badChars) bad += (s.split(ch).length - 1)
  for (const ch of goodChars) good += (s.split(ch).length - 1)
  bad += (s.split('\uFFFD').length - 1) * 2
  const lenPenalty = Math.min(5, Math.max(0, Math.floor(s.length / 20000)))
  return good - bad - lenPenalty
}

function buildCandidates(buf) {
  const cands = []
  const a = buf.toString('utf8')
  cands.push({ label: 'utf8', text: a })
  try { cands.push({ label: 'win1252', text: iconv.decode(buf, 'win1252') }) } catch {}
  try {
    const enc = iconv.encode(a, 'win1252')
    const dec = enc.toString('utf8')
    cands.push({ label: 'utf8->1252->utf8', text: dec })
  } catch {}
  return cands
}

async function ensureDir(p) {
  try { await fs.mkdir(p, { recursive: true }) } catch {}
}

async function backupAndWrite(file, content) {
  const rel = relative(ROOT, file)
  const backupPath = resolve(ROOT, 'encoding-backup', rel)
  await ensureDir(dirname(backupPath))
  try { await fs.copyFile(file, backupPath) } catch {}
  await fs.writeFile(file, content, { encoding: 'utf8' })
}

async function normalizeFile(path, dryRun) {
  const buf = await fs.readFile(path)
  const cands = buildCandidates(buf)
  const scored = cands.map((c) => ({ ...c, score: scoreText(c.text) }))
  scored.sort((a, b) => b.score - a.score)
  const best = scored[0]
  const base = scored.find((c) => c.label === 'utf8')

  // Known mojibake fixes for PT-BR UI copy
  const FIX_MAP = [
    ['subscri��ǜo', 'subscrição'],
    ['Subscri��ǜo', 'Subscrição'],
    ['Subscri��o', 'Subscrição'],
    ['Subscricao', 'Subscrição'],
    ['F��sica', 'Física'],
    ['Jur��dica', 'Jurídica'],
    ['residǦncia', 'residência'],
    ['Informa����es', 'Informações'],
    ['Ap��s', 'Após'],
    ['anǭlise', 'análise'],
    ['an�lise', 'análise'],
    ['Em an�lise', 'Em análise'],
    ['VocǦ', 'Você'],
    ['op��ǜo', 'opção'],
    ['necessǭrios', 'necessários'],
    ['mǜos', 'mãos'],
    ['s��cios', 'sócios'],
    ['p��gina', 'página'],
    ['eletronica', 'eletrônica'],
    ['Eletronica', 'Eletrônica'],
    ['jur��dica', 'jurídica'],
    ['f��sica', 'física'],
    ['Relat�rio', 'Relatório'],
    ['Relat�rios', 'Relatórios'],
    ['fa�a', 'faça'],
    ['A����es', 'Ações'],
    ['solicita��o', 'solicitação'],
    ['solicita��es', 'solicitações'],
    ['Pr�ximos', 'Próximos'],
    ['orienta��es', 'orientações'],
    ['D�vidas', 'Dúvidas'],
    // ASCII fallbacks to proper accents
    ['subscricao', 'subscrição'],
    ['Subscricao', 'Subscrição'],
    ['subscricoes', 'subscrições'],
    ['Subscricoes', 'Subscrições'],
    ['analise', 'análise'],
    ['Analise', 'Análise'],
    ['analises', 'análises'],
    ['Analises', 'Análises'],
    ['confirmacao', 'confirmação'],
    ['Confirmacao', 'Confirmação'],
    ['instrucoes', 'instruções'],
    ['Instrucoes', 'Instruções'],
    ['proximos', 'próximos'],
    ['Proximos', 'Próximos'],
    ['acoes', 'ações'],
    ['Acoes', 'Ações'],
    ['voce', 'você'],
    ['Voce', 'Você'],
    ['nao', 'não'],
    ['Nao', 'Não'],
    ['concluida', 'concluída'],
    ['Concluida', 'Concluída'],
    ['eletronica', 'eletrônica'],
    ['Eletronica', 'Eletrônica'],
    ['juridica', 'jurídica'],
    ['Juridica', 'Jurídica'],
    ['fisica', 'física'],
    ['Fisica', 'Física'],
    ['residencia', 'residência'],
    ['Residencia', 'Residência'],
    ['orientacoes', 'orientações'],
    ['Orientacoes', 'Orientações'],
    ['duvidas', 'dúvidas'],
    ['Duvidas', 'Dúvidas'],
    // Additional mojibake fixes (UTF-8 sequences misread)
    ['SubscriÃ§Ã£o', 'Subscrição'],
    ['subscriÃ§Ã£o', 'subscrição'],
    ['subscriÃ§Ãµes', 'subscrições'],
    ['SubscriÃ§Ãµes', 'Subscrições'],
    ['eletrÃ´nica', 'eletrônica'],
    ['EletrÃ´nica', 'Eletrônica'],
    ['jurÃ­dica', 'jurídica'],
    ['JurÃ­dica', 'Jurídica'],
    ['fÃ­sica', 'física'],
    ['FÃ­sica', 'Física'],
    ['residÃªncia', 'residência'],
    ['ResidÃªncia', 'Residência'],
    ['residÃªncias', 'residências'],
    ['ResidÃªncias', 'Residências'],
    ['VocÃª', 'Você'],
    ['pÃºblicos', 'públicos'],
    ['Ãºltimos', 'últimos'],
    ['informaÃ§Ãµes', 'informações'],
    ['bancÃ¡rios', 'bancários'],
    ['paÃ­s', 'país'],
    ['PaÃ­s', 'País'],
  ]
  const REGEX_FIX = [
    [/(F)(\uFFFD){2}(sica)/g, 'Física'],
    [/(Jur)(\uFFFD){2}(dica)/g, 'Jurídica'],
    [/(resid)(\uFFFD)?(\u02E6|\u01E6|\uFFFD)?(ncia)/g, 'residência'],
    [/(Informa)(\uFFFD){4}(es)/g, 'Informações'],
    [/(Ap)(\uFFFD){2}(s)/g, 'Após'],
    [/(an)(\u01ED|\u02DD|\uFFFD)(lise)/g, 'análise'],
    [/(Voc)(\uFFFD)(e)/g, 'Você'],
    [/(op)(\uFFFD){2}(o)/g, 'opção'],
    [/(necess)(\uFFFD)(rios)/g, 'necessários'],
    [/(m)(\uFFFD)(os)/g, 'mãos'],
    [/(s)(\uFFFD){2}(cios)/g, 'sócios'],
    [/(p)(\uFFFD){2}(gina)/g, 'página'],
  ]
  const applyFixes = (text) => {
    let t = FIX_MAP.reduce((acc, [from, to]) => acc.split(from).join(to), text)
    for (const [rx, repl] of REGEX_FIX) {
      try { t = t.replace(rx, repl) } catch {}
    }
    return t
  }

  const improved = best && base ? (best.score > base.score) : false
  const chosenText = applyFixes(best?.text ?? base?.text ?? buf.toString('utf8'))
  const changedByFix = (chosenText !== (best?.text ?? base?.text ?? ''))
  if (dryRun) return { improved: improved || changedByFix, chosen: best?.label, delta: (best?.score ?? 0) - (base?.score ?? 0) }
  if ((improved || changedByFix) && (best || base)) {
    await backupAndWrite(path, chosenText)
    return { improved: true, chosen: (best?.label || base?.label || 'utf8'), delta: (best?.score ?? 0) - (base?.score ?? 0) }
  }
  return { improved: false, chosen: base?.label || 'utf8', delta: 0 }
}

async function main() {
  const dryRun = process.env.WRITE !== '1'
  const files = (await listFilesRec(resolve(ROOT, 'components')))
  let total = 0, changed = 0
  const report = []
  for (const f of files) {
    total++
    try {
      const res = await normalizeFile(f, dryRun)
      if (res.improved) changed++
      report.push({ file: relative(ROOT, f), ...res })
    } catch (e) {
      report.push({ file: relative(ROOT, f), error: String(e.message || e) })
    }
  }
  const summary = { total, wouldChange: changed, dryRun }
  console.log(JSON.stringify({ summary, report }, null, 2))
}

main().catch((e) => { console.error(e); process.exit(1) })
