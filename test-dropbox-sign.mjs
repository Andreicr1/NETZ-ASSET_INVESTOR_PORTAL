#!/usr/bin/env node

/**
 * Script de Teste para Integração Dropbox Sign
 * 
 * Este script testa o fluxo completo de assinatura:
 * 1. Criar solicitação de assinatura embarcada
 * 2. Verificar status da assinatura
 * 3. Simular webhook (opcional)
 */

const API_BASE_URL = 'https://jny3irajya.execute-api.us-east-1.amazonaws.com/make-server-df2ec3d6';

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, ...args) {
  console.log(color, ...args, colors.reset);
}

function section(title) {
  console.log('\n' + colors.bright + colors.cyan + '='.repeat(60) + colors.reset);
  console.log(colors.bright + colors.cyan + title + colors.reset);
  console.log(colors.bright + colors.cyan + '='.repeat(60) + colors.reset + '\n');
}

async function testEndpoint(name, url, options = {}) {
  log(colors.blue, `\n🧪 Testing: ${name}`);
  log(colors.blue, `   URL: ${url}`);
  
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (response.ok) {
      log(colors.green, `✅ Success (${response.status})`);
      console.log(JSON.stringify(data, null, 2));
      return data;
    } else {
      log(colors.red, `❌ Failed (${response.status})`);
      console.log(JSON.stringify(data, null, 2));
      return null;
    }
  } catch (error) {
    log(colors.red, `❌ Error: ${error.message}`);
    return null;
  }
}

async function main() {
  section('🚀 Dropbox Sign Integration Tests');

  // Test 1: Get Client ID
  section('Test 1: Get Dropbox Sign Client ID');
  const clientIdData = await testEndpoint(
    'GET /signatures/client-id',
    `${API_BASE_URL}/signatures/client-id`
  );

  if (!clientIdData || !clientIdData.clientId) {
    log(colors.red, '\n⚠️  Client ID not configured. Please update AWS Secrets Manager.');
    log(colors.yellow, '\nRun this command:');
    console.log(`
aws secretsmanager put-secret-value \\
  --secret-id arn:aws:secretsmanager:us-east-1:683373797860:secret:netz-investor-portal/dropbox-sign-2FeCgh \\
  --secret-string '{
    "apiKey": "YOUR_API_KEY",
    "clientId": "YOUR_CLIENT_ID",
    "accountId": "YOUR_ACCOUNT_ID"
  }'
    `);
    return;
  }

  // Test 2: Get Account ID
  section('Test 2: Get Dropbox Sign Account ID');
  const accountIdData = await testEndpoint(
    'GET /signatures/account-id',
    `${API_BASE_URL}/signatures/account-id`
  );

  if (!accountIdData || !accountIdData.accountId) {
    log(colors.red, '\n⚠️  Account ID not configured.');
    return;
  }

  log(colors.green, '\n✅ Dropbox Sign credentials are configured!');
  log(colors.cyan, `   Client ID: ${clientIdData.clientId}`);
  log(colors.cyan, `   Account ID: ${accountIdData.accountId}`);

  // Test 3: Create Embedded Signature Request
  section('Test 3: Create Embedded Signature Request');
  
  const signaturePayload = {
    subscriptionId: `test_sub_${Date.now()}`,
    signerEmail: 'test@example.com',
    signerName: 'Test User',
    documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    documentTitle: 'Test Subscription Agreement',
  };

  log(colors.yellow, '\n📝 Payload:');
  console.log(JSON.stringify(signaturePayload, null, 2));

  const signatureData = await testEndpoint(
    'POST /signatures/create-embedded',
    `${API_BASE_URL}/signatures/create-embedded`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(signaturePayload),
    }
  );

  if (!signatureData || !signatureData.success) {
    log(colors.red, '\n❌ Failed to create signature request.');
    log(colors.yellow, '\nMake sure your Dropbox Sign API credentials are valid.');
    return;
  }

  const signatureRequestId = signatureData.signatureRequestId;
  log(colors.green, '\n✅ Signature request created successfully!');
  log(colors.cyan, `   Signature Request ID: ${signatureRequestId}`);
  log(colors.cyan, `   Signature ID: ${signatureData.signatureId}`);

  // Test 4: Check Signature Status
  section('Test 4: Check Signature Status');
  
  await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds

  const statusData = await testEndpoint(
    'GET /signatures/:id/status',
    `${API_BASE_URL}/signatures/${signatureRequestId}/status`
  );

  if (statusData && statusData.success) {
    log(colors.green, '\n✅ Signature status retrieved successfully!');
    log(colors.cyan, `   Status: ${statusData.status}`);
    log(colors.cyan, `   Created: ${statusData.createdAt}`);
  }

  // Test 5: Get Embedded Sign URL
  if (signatureData && signatureData.signatureId) {
    section('Test 5: Get Embedded Sign URL');
    
    log(colors.blue, `\n🧪 Testing: GET /signatures/:id/embedded-url`);
    log(colors.dim, `    URL: ${API_BASE_URL}/signatures/${signatureData.signatureId}/embedded-url`);
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/signatures/${signatureData.signatureId}/embedded-url`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        }
      );
      
      const embeddedData = await response.json();
      
      if (!response.ok) {
        log(colors.red, ` ❌ Failed (${response.status})`);
        console.log(JSON.stringify(embeddedData, null, 2));
      } else {
        log(colors.green, ` ✅ Success (${response.status})`);
        console.log(JSON.stringify(embeddedData, null, 2));
        
        if (embeddedData.success && embeddedData.signUrl) {
          log(colors.green, '\n✅ Embedded URL generated successfully!');
          log(colors.dim, `    Sign URL: ${embeddedData.signUrl.substring(0, 60)}...`);
          log(colors.dim, `    Expires At: ${new Date(embeddedData.expiresAt * 1000).toISOString()}`);
        }
      }
    } catch (error) {
      log(colors.red, ' ❌ Error:', error.message);
    }
  }

  // Test 6: Webhook Endpoint Info
  section('Test 6: Webhook Configuration');
  
  log(colors.yellow, '\n📋 Configure this webhook URL in Dropbox Sign portal:');
  console.log(`\n${colors.bright}${API_BASE_URL}/dropbox-sign/webhook${colors.reset}\n`);
  
  log(colors.yellow, 'Steps to configure:');
  console.log(`
1. Go to: https://app.hellosign.com/home/myAccount#api
2. Click on your API App
3. Add Event Callback URL: ${API_BASE_URL}/dropbox-sign/webhook
4. Click "Test" to verify
5. Click "Update application"
  `);

  // Summary
  section('📊 Test Summary');
  
  console.log(`
${colors.green}✅ Configuration Tests: PASSED${colors.reset}
   - Client ID retrieved
   - Account ID retrieved
   
${signatureData ? colors.green + '✅' : colors.red + '❌'} Signature Request: ${signatureData ? 'PASSED' : 'FAILED'}${colors.reset}
   - Request created successfully
   - Signature ID obtained
   
${statusData ? colors.green + '✅' : colors.red + '❌'} Status Check: ${statusData ? 'PASSED' : 'FAILED'}${colors.reset}
   - Status endpoint working
   
${colors.yellow}⏳ Webhook: PENDING CONFIGURATION${colors.reset}
   - Configure callback URL in Dropbox Sign portal
  `);

  log(colors.bright + colors.green, '\n🎉 All tests completed!');
  log(colors.cyan, '\nNext steps:');
  console.log(`
1. Configure webhook URL in Dropbox Sign portal
2. Test complete signature flow in the frontend
3. Sign a document and verify webhook receives events
  `);
}

// Run tests
main().catch(error => {
  log(colors.red, '\n❌ Fatal Error:', error.message);
  process.exit(1);
});
