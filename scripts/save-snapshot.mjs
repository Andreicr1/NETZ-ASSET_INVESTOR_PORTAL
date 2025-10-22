/*
Sends a form snapshot to the server function for a subscription.
Usage:
  node scripts/save-snapshot.mjs <subscriptionId> <snapshotJsonPath>
Example snapshot JSON structure:
  {
    "formData": { "...": "your UI data" },
    "mappingVersion": "auto",
    "mappingAuto": true,
    "customNotes": "filled via CLI"
  }
*/

async function main(){
  const subscriptionId = process.argv[2]
  const snapshotPath = process.argv[3]
  if (!subscriptionId || !snapshotPath){
    console.error('Usage: node scripts/save-snapshot.mjs <subscriptionId> <snapshotJsonPath>')
    process.exit(1)
  }
  const fs = await import('node:fs/promises')
  const raw = await fs.readFile(snapshotPath, 'utf-8')
  const snapshot = JSON.parse(raw)
  const base =
    process.env.API_BASE_URL ||
    process.env.VITE_API_BASE_URL ||
    process.env.VITE_API_URL
  if (!base){
    throw new Error('Set API_BASE_URL (or VITE_API_BASE_URL) to your deployed API endpoint before running this script.')
  }

  const url = new URL(`/subscriptions/${subscriptionId}/snapshot`, base.replace(/\/+$/, ''))
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(snapshot)
  })

  if (!res.ok){
    const text = await res.text()
    throw new Error(`Snapshot request failed (${res.status}): ${text}`)
  }

  const data = await res.json()
  console.log('Snapshot saved:', data.snapshotId || data)
}

main().catch(e => { console.error(e); process.exit(1) })
