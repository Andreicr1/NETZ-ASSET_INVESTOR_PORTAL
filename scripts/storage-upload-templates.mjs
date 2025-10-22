import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

/*
Uploads local template PDFs directly to Supabase Storage using service role credentials.

Requirements (env):
  SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY

Usage (Windows cmd):
  set SUPABASE_URL=https://<project>.supabase.co && set SUPABASE_SERVICE_ROLE_KEY=<service_key> && node scripts\storage-upload-templates.mjs
*/

const TEMPLATES_BUCKET = 'make-df2ec3d6-templates'

async function ensureBucket(supabase, name){
  const { data: buckets } = await supabase.storage.listBuckets()
  if (!buckets?.some(b => b.name === name)){
    const { error } = await supabase.storage.createBucket(name, { public: false })
    if (error && !/exists/i.test(error.message)) throw error
  }
}

async function uploadFile(supabase, localPath, remotePath){
  const bytes = await readFile(localPath)
  const { error } = await supabase.storage.from(TEMPLATES_BUCKET)
    .upload(remotePath, bytes, { contentType: 'application/pdf', upsert: true })
  if (error) throw error
}

async function listPrefix(supabase, prefix){
  const { data, error } = await supabase.storage.from(TEMPLATES_BUCKET).list(prefix, { limit: 100 })
  if (error) throw error
  return data?.map(d => ({ name: d.name, updated_at: d.updated_at, id: d.id, path: prefix ? `${prefix}/${d.name}` : d.name }))
}

async function main(){
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key){
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env')
  }
  const supabase = createClient(url, key)
  await ensureBucket(supabase, TEMPLATES_BUCKET)

  const root = join(process.cwd(), 'public', 'templates')
  const files = [
    { local: join(root, 'Individuals', 'Subscription Pack Individuals.pdf'), remote: 'Individuals/Subscription Pack Individuals.pdf' },
    { local: join(root, 'Companies', 'Subscription Pack Companies.pdf'), remote: 'Companies/Subscription Pack Companies.pdf' },
  ]

  for (const f of files){
    try {
      await uploadFile(supabase, f.local, f.remote)
      console.log('Uploaded:', f.remote)
    } catch (e){
      console.warn('Failed:', f.remote, e?.message)
    }
  }

  const individuals = await listPrefix(supabase, 'Individuals')
  const companies = await listPrefix(supabase, 'Companies')
  console.log('Templates Individuals:', individuals)
  console.log('Templates Companies:', companies)
}

main().catch(e => { console.error(e); process.exit(1) })
