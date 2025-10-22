import { makeServerRequest } from '../utils/api/client.tsx'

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
  const resp = await makeServerRequest(`/subscriptions/${subscriptionId}/snapshot`, 'POST', snapshot)
  console.log('Snapshot saved:', resp.snapshotId)
}

main().catch(e => { console.error(e); process.exit(1) })
