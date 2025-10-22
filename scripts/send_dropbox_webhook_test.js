// Minimal webhook test sender: verifies token-based authorization and basic 200/401 response.
// Usage (Windows CMD):
//   set WEBHOOK_URL=https://<your-api>/dropbox-sign/webhook
//   set WEBHOOK_TOKEN=<your-token>
//   node scripts\send_dropbox_webhook_test.js
// Notes:
// - This script sends a synthetic event that DOES NOT trigger Dropbox file download.
// - It validates that your endpoint is reachable and token check works.

(async () => {
  const url = process.env.WEBHOOK_URL;
  const token = process.env.WEBHOOK_TOKEN;
  if (!url || !token) {
    console.error('Please set WEBHOOK_URL and WEBHOOK_TOKEN environment variables.');
    process.exit(1);
  }

  const body = {
    event: {
      event_type: "test_event",
      event_time: new Date().toISOString(),
      event_id: `evt_${Math.random().toString(36).slice(2)}`,
    },
    // Minimal payload structure — your handler should accept and 200 this without Dropbox API calls
    // Adjust if your webhook handler requires more fields.
  };

  try {
    const res = await fetch(url + `?token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    console.log(`Status: ${res.status}`);
    console.log(text);
  } catch (err) {
    console.error('Request failed:', err);
    process.exit(2);
  }
})();
