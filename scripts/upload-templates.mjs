import { readFile } from 'node:fs/promises'
import { join, basename } from 'node:path'

/*
Uploads local template PDFs to the Supabase templates bucket via the server admin endpoint.

Usage:
  node scripts/upload-templates.mjs <projectId> <anonKey>
If not provided, it will try to read from utils/supabase/info.tsx
*/

async function resolveSupabase(){
  const argProjectId = process.argv[2]
  const argAnonKey = process.argv[3]
  if (argProjectId && argAnonKey){
    return { projectId: argProjectId, anonKey: argAnonKey }
  }
  try {
    const text = await readFile(join(process.cwd(), 'utils', 'supabase', 'info.tsx'), 'utf-8')
    const projectId = /projectId\s*=\s*"([^"]+)"/.exec(text)?.[1]
    const anonKey = /publicAnonKey\s*=\s*"([^"]+)"/.exec(text)?.[1]
    if (projectId && anonKey) return { projectId, anonKey }
  } catch {}
  throw new Error('Provide <projectId> <anonKey> or ensure utils/supabase/info.tsx exists.')
}

async function uploadOne(projectId, anonKey, localPath, remotePath){
  const bytes = await readFile(localPath)
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const form = new FormData()
  form.append('file', blob, basename(localPath))
  form.append('path', remotePath)
  const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-df2ec3d6/admin/upload-template`
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${anonKey}` },
    body: form
  })
  if (!res.ok){
    const text = await res.text()
    throw new Error(`Upload failed (${res.status}): ${text}`)
  }
  return res.json()
}

async function listTemplates(projectId, anonKey){
  const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-df2ec3d6/admin/templates`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${anonKey}` } })
  if (!res.ok) throw new Error(`List failed (${res.status}): ${await res.text()}`)
  return res.json()
}

async function main(){
  const { projectId, anonKey } = await resolveSupabase()
  const root = join(process.cwd(), 'public', 'templates')
  const files = [
    {
      local: join(root, 'Individuals', 'Subscription Pack Individuals.pdf'),
      remote: 'Individuals/Subscription Pack Individuals.pdf'
    },
    {
      local: join(root, 'Companies', 'Subscription Pack Companies.pdf'),
      remote: 'Companies/Subscription Pack Companies.pdf'
    }
  ]

  for (const f of files){
    try {
      const res = await uploadOne(projectId, anonKey, f.local, f.remote)
      console.log('Uploaded template:', f.remote, res)
    } catch (e){
      console.warn('Template upload skipped/failed for', f.remote, e?.message)
    }
  }

  try {
    const listed = await listTemplates(projectId, anonKey)
    console.log('Templates on bucket:', JSON.stringify(listed, null, 2))
  } catch (e){
    console.warn('Failed to list templates:', e?.message)
  }
}

main().catch(e => { console.error(e); process.exit(1) })
