import { readFile } from 'node:fs/promises'
import { join, basename } from 'node:path'

/*
Small helper to upload all PDFs in public/generated to Supabase Storage via the server function
and link them to a subscription. Also persists a form snapshot if provided.

Usage (from repo root):
  node scripts/upload-generated-pdfs.mjs <userId> <subscriptionId> [snapshotJsonPath] [projectId] [anonKey]
*/

async function main(){
  const userId = process.argv[2]
  const subscriptionId = process.argv[3]
  const snapshotPath = process.argv[4]
  const argProjectId = process.argv[5]
  const argAnonKey = process.argv[6]
  if (!userId || !subscriptionId){
    console.error('Usage: node scripts/upload-generated-pdfs.mjs <userId> <subscriptionId> [snapshotJsonPath] [projectId] [anonKey]')
    process.exit(1)
  }

  // Resolve Supabase project and anon key
  async function getSupabaseInfo(){
    const envProject = process.env.SUPABASE_PROJECT_ID
    const envAnon = process.env.SUPABASE_ANON_KEY
    if (argProjectId && argAnonKey){
      return { projectId: argProjectId, anonKey: argAnonKey }
    }
    if (envProject && envAnon){
      return { projectId: envProject, anonKey: envAnon }
    }
    try {
      const text = await readFile(join(process.cwd(), 'utils', 'supabase', 'info.tsx'), 'utf-8')
      const pid = /projectId\s*=\s*"([^"]+)"/.exec(text)?.[1]
      const key = /publicAnonKey\s*=\s*"([^"]+)"/.exec(text)?.[1]
      if (pid && key) return { projectId: pid, anonKey: key }
    } catch {}
    throw new Error('Supabase project/anon key not provided. Set env SUPABASE_PROJECT_ID and SUPABASE_ANON_KEY or pass as arguments.')
  }
  const { projectId, anonKey } = await getSupabaseInfo()

  // Optionally send a snapshot first
  if (snapshotPath){
    try {
      const snapshot = JSON.parse(await readFile(snapshotPath, 'utf-8'))
  const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-df2ec3d6/subscriptions/${subscriptionId}/snapshot`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${anonKey}` },
        body: JSON.stringify(snapshot)
      })
      if (!res.ok) throw new Error(await res.text())
      console.log('Snapshot saved')
    } catch (e){
      console.warn('Snapshot upload skipped or failed:', e?.message)
    }
  }

  // Upload PDFs via the server endpoint
  const dir = join(process.cwd(), 'public', 'generated')
  const files = ['FATCA_CRS_filled.pdf','KYC_Questionnaire_filled.pdf','Subscription_Package_filled.pdf','SOW_filled.pdf']

  for (const name of files){
    const path = join(dir, name)
    try {
      const bytes = await readFile(path)
      const blob = new Blob([bytes], { type: 'application/pdf' })
      const form = new FormData()
      // In Node, provide filename in third arg instead of File constructor for compatibility
      form.append('file', blob, basename(name))
      form.append('userId', userId)
      form.append('subscriptionId', subscriptionId)
      form.append('documentType', name.replace('_filled.pdf',''))

  const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-df2ec3d6/documents/upload`
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${anonKey}` },
        body: form
      })
      if (!res.ok){
        const text = await res.text()
        throw new Error(`Upload failed (${res.status}): ${text}`)
      }
      const data = await res.json()
      console.log('Uploaded:', name, '->', data.document?.signedUrl || data)
    } catch (e){
      console.warn('Skipping upload for', name, e?.message)
    }
  }
}

main().catch(e => { console.error(e); process.exit(1) })
