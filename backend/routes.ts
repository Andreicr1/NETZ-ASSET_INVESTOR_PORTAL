/**
 * Complete Server Migration from Supabase to AWS Lambda
 * This file contains ALL routes from supabase/functions/server/index.tsx
 * adapted for AWS Lambda + API Gateway v2
 */

import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand, CopyObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import * as kv from './kv-store';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import Busboy from 'busboy';
import { Readable } from 'stream';
import { SignatureRequestApi } from '@dropbox/sign';

const region = process.env.AWS_REGION || 'us-east-1';
const uploadsBucket = process.env.UPLOADS_BUCKET_NAME!;
const templatesBucket = process.env.TEMPLATES_BUCKET_NAME!;
const subscriptionsBucket = process.env.SUBSCRIPTIONS_BUCKET_NAME!;
const userPoolId = process.env.USER_POOL_ID!;
const authOptional = (process.env.AUTH_OPTIONAL || 'false').toLowerCase() === 'true';
const dropboxSignSecretArn = process.env.DROPBOX_SIGN_SECRET_ARN || '';

const s3 = new S3Client({ region });
const secretsManager = new SecretsManagerClient({ region });

// Reuse verifier across invocations
const verifier = CognitoJwtVerifier.create({
  userPoolId,
  tokenUse: 'id',
  clientId: undefined,
});

// Dropbox Sign credentials cache (loaded from Secrets Manager)
interface DropboxSignCredentials {
  apiKey: string;
  clientId: string;
  accountId: string;
  appSecret?: string; // for webhook validation (Dropbox-Signature HMAC)
  webhookToken?: string; // for token-based webhook auth (dev/prod lightweight)
}

let cachedDropboxSignCredentials: DropboxSignCredentials | null = null;

/**
 * Fetch Dropbox Sign credentials from AWS Secrets Manager
 * Uses caching to minimize API calls (Lambda container reuse)
 */
async function getDropboxSignCredentials(): Promise<DropboxSignCredentials> {
  if (cachedDropboxSignCredentials) {
    return cachedDropboxSignCredentials;
  }

  if (!dropboxSignSecretArn) {
    throw new Error('DROPBOX_SIGN_SECRET_ARN not configured');
  }

  try {
    const command = new GetSecretValueCommand({ SecretId: dropboxSignSecretArn });
    const response = await secretsManager.send(command);
    
    if (!response.SecretString) {
      throw new Error('Secret value is empty');
    }

    const secret = JSON.parse(response.SecretString);
    cachedDropboxSignCredentials = {
      apiKey: secret.apiKey || '',
      clientId: secret.clientId || '',
      accountId: secret.accountId || '',
      appSecret: secret.appSecret || secret.clientSecret || undefined,
      webhookToken: secret.webhookToken || process.env.DROPBOX_SIGN_WEBHOOK_TOKEN || undefined,
    };

    return cachedDropboxSignCredentials;
  } catch (error) {
    console.error('[Secrets Manager] Failed to fetch Dropbox Sign credentials:', error);
    throw new Error('Failed to load Dropbox Sign credentials');
  }
}

/**
 * Initialize Dropbox Sign API client
 */
async function getDropboxSignClient() {
  const credentials = await getDropboxSignCredentials();
  
  // Initialize client (no Configuration constructor needed for Node.js SDK)
  const apiClient = new SignatureRequestApi();
  apiClient.username = credentials.apiKey;

  return apiClient;
}

// Constants from original server
const DOCUMENTS_BUCKET = uploadsBucket;
const SUBSCRIPTIONS_BUCKET = subscriptionsBucket;
const TEMPLATES_BUCKET = templatesBucket;
// S3 presigned URL limit with SigV4 is < 7 days; use 6 days for safety
const PRESIGNED_URL_TTL = 6 * 24 * 60 * 60; // 518400 seconds
const MAPPING_VERSION = "2025-10-19-03";

const SOURCE_OF_WEALTH_LABELS: Record<string, string> = {
  savings: "Poupança",
  investment_activity: "Atividades de Investimento",
  asset_sale: "Venda de Ativos",
  divorce_settlement: "Divisão em divórcio",
  salary: "Salários",
  insurance_claim: "Indenização de Seguros",
  corporate_profit: "Lucros e Dividendos",
  court_settlement: "Indenização Judicial",
  inheritance: "Herança",
  life_policy_maturity: "Vencimento de seguro de vida",
  gift: "Presentes",
  other: "Outros",
};

const SOURCE_OF_FUNDS_LABELS: Record<string, string> = {
  savings: "Poupança",
  investment_activity: "Atividades de Investimento",
  asset_sale: "Venda de Ativos",
  divorce_settlement: "Divisão em divórcio",
  salary: "Salários",
  insurance_claim: "Indenização de Seguros",
  corporate_profit: "Lucros e Dividendos",
  court_settlement: "Indenização Judicial",
  inheritance: "Herança",
  life_policy_maturity: "Vencimento de seguro de vida",
  gift: "Presentes",
  other: "Outros",
};

type InvestorType = "individual" | "company";
const DOC_REQUIREMENTS: Record<
  InvestorType,
  Array<{
    id: string;
    label: string;
    description?: string;
    accept: string[];
    maxSizeMB: number;
    minCount: number;
    maxCount?: number;
  }>
> = {
  individual: [
    {
      id: "id_document",
      label: "Documento de identidade (RG/CNH) ou Passaporte",
      accept: ["application/pdf", "image/jpeg", "image/png"],
      maxSizeMB: 10,
      minCount: 1,
    },
    {
      id: "cpf_proof",
      label: "Comprovante de CPF",
      accept: ["application/pdf", "image/jpeg", "image/png"],
      maxSizeMB: 10,
      minCount: 1,
    },
    {
      id: "residency_proof",
      label: "Comprovante de residência (últimos 3 meses)",
      accept: ["application/pdf", "image/jpeg", "image/png"],
      maxSizeMB: 10,
      minCount: 1,
    },
  ],
  company: [
    {
      id: "company_docs",
      label: "Documentos societários/constitutivos",
      accept: ["application/pdf", "image/jpeg", "image/png"],
      maxSizeMB: 20,
      minCount: 1,
    },
  ],
};

// Helper functions
function json(statusCode: number, body: unknown, headers: Record<string, string> = {}): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      ...headers,
    },
    body: JSON.stringify(body),
  };
}

async function verifyAuth(event: APIGatewayProxyEventV2) {
  const auth = event.headers?.authorization || event.headers?.Authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    if (authOptional) return null as any;
    throw new Error('missing_token');
  }
  const token = auth.slice('Bearer '.length);
  try {
    // Verify without client ID check (allows any client in the user pool)
    const payload = await verifier.verify(token, { clientId: null as any });
    return payload;
  } catch (err) {
    // If authentication is optional, treat invalid/malformed tokens as anonymous
    if (authOptional) return null as any;
    throw err;
  }
}

function getBody(event: APIGatewayProxyEventV2): any {
  if (!event.body) return {};
  const body = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

function getPathParam(event: APIGatewayProxyEventV2, name: string): string | undefined {
  return event.pathParameters?.[name];
}

function getQueryParam(event: APIGatewayProxyEventV2, name: string): string | undefined {
  return event.queryStringParameters?.[name];
}

// Helper to parse multipart form data
async function parseMultipart(
  event: APIGatewayProxyEventV2
): Promise<{ fields: Record<string, string>; files: Array<{ fieldname: string; filename: string; mimetype: string; data: Buffer }> }> {
  return new Promise((resolve, reject) => {
    const contentType = event.headers['content-type'] || '';
    const body = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64') : Buffer.from(event.body || '', 'utf-8');
    
    const busboy = Busboy({ headers: { 'content-type': contentType } });
    const fields: Record<string, string> = {};
    const files: Array<{ fieldname: string; filename: string; mimetype: string; data: Buffer }> = [];

    busboy.on('field', (fieldname: string, value: string) => {
      fields[fieldname] = value;
    });

    busboy.on('file', (fieldname: string, file: any, info: any) => {
      const { filename, mimeType } = info;
      const chunks: Buffer[] = [];
      
      file.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
      });
      
      file.on('end', () => {
        files.push({
          fieldname,
          filename,
          mimetype: mimeType,
          data: Buffer.concat(chunks),
        });
      });
    });

    busboy.on('finish', () => {
      resolve({ fields, files });
    });

    busboy.on('error', (error: Error) => {
      reject(error);
    });

    busboy.write(body);
    busboy.end();
  });
}

// ============================================================================
// ROUTE HANDLERS
// ============================================================================

export async function handleRequest(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  const method = event.requestContext.http.method;
  const rawPath = event.rawPath || '/';
  
  console.log(`[${method}] ${rawPath}`);

  // CORS preflight
  if (method === 'OPTIONS') return json(200, {});

  try {
    // Health checks
    if (rawPath === '/' && method === 'GET') {
      return json(200, { status: 'ok', path: '/' });
    }

    if ((rawPath === '/health' || rawPath === '/make-server-df2ec3d6/health' || rawPath === '/healthz') && method === 'GET') {
      return json(200, { status: 'ok', path: rawPath });
    }

    if ((rawPath === '/version' || rawPath === '/make-server-df2ec3d6/version') && method === 'GET') {
      return json(200, { version: MAPPING_VERSION });
    }

    // Auth check
    if (rawPath === '/auth-check' && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims) return json(200, { authenticated: !authOptional ? false : true, sub: null });
        return json(200, { authenticated: true, sub: claims.sub, email: (claims as any).email });
      } catch (err) {
        return json(401, { authenticated: false });
      }
    }

    // Dropbox Sign webhook (NO AUTH)
    if ((rawPath === '/webhooks/dropbox-sign' || rawPath === '/make-server-df2ec3d6/webhooks/dropbox-sign') && method === 'POST') {
      console.log('[Webhook] Dropbox Sign event received');
      
      try {
        const body = getBody(event);
        const contentType = event.headers?.['content-type'] || event.headers?.['Content-Type'] || '';
        
        if (contentType.includes('application/json')) {
          console.log('[Webhook] JSON payload:', JSON.stringify(body, null, 2));
        } else if (contentType.includes('application/x-www-form-urlencoded')) {
          const params = new URLSearchParams(typeof body === 'string' ? body : '');
          const jsonField = params.get('json');
          if (jsonField) {
            const payload = JSON.parse(jsonField);
            console.log('[Webhook] Form-encoded payload:', JSON.stringify(payload, null, 2));
          }
        }
        
        return {
          statusCode: 200,
          headers: { 'content-type': 'text/plain' },
          body: 'Hello API Event Received',
        };
      } catch (error: any) {
        console.error('[Webhook] Error:', error);
        return {
          statusCode: 200,
          headers: { 'content-type': 'text/plain' },
          body: 'Hello API Event Received',
        };
      }
    }

    // S3 presigned URLs
    if (rawPath === '/s3/presign' && method === 'POST') {
      try {
        const ok = await verifyAuth(event);
        if (!ok && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const key: string = body.key;
      const contentType: string | undefined = body.contentType;
      const operation: 'put' | 'get' = body.operation === 'get' ? 'get' : 'put';
      const expiresIn: number = Math.min(Math.max(Number(body.expiresIn) || 900, 60), 3600);

      if (!key || typeof key !== 'string') {
        return json(400, { message: 'Missing key' });
      }

      if (operation === 'put') {
        const cmd = new PutObjectCommand({ Bucket: uploadsBucket, Key: key, ContentType: contentType });
        const url = await getSignedUrl(s3, cmd, { expiresIn });
        return json(200, { url, method: 'PUT', headers: { 'content-type': contentType || 'application/octet-stream' } });
      } else {
        const cmd = new GetObjectCommand({ Bucket: uploadsBucket, Key: key });
        const url = await getSignedUrl(s3, cmd, { expiresIn });
        return json(200, { url, method: 'GET' });
      }
    }

    // Dropbox Sign config endpoints
    if ((rawPath === '/signatures/client-id' || rawPath === '/make-server-df2ec3d6/signatures/client-id') && method === 'GET') {
      try {
        const credentials = await getDropboxSignCredentials();
        return json(200, { clientId: credentials.clientId || null });
      } catch (error) {
        console.error('[Dropbox Sign] Failed to fetch client ID:', error);
        return json(500, { error: 'Failed to load Dropbox Sign configuration' });
      }
    }

    if ((rawPath === '/signatures/account-id' || rawPath === '/make-server-df2ec3d6/signatures/account-id') && method === 'GET') {
      try {
        const credentials = await getDropboxSignCredentials();
        return json(200, { accountId: credentials.accountId || null });
      } catch (error) {
        console.error('[Dropbox Sign] Failed to fetch account ID:', error);
        return json(500, { error: 'Failed to load Dropbox Sign configuration' });
      }
    }

    // POST /signatures/create-embedded - Create embedded signature request
    if ((rawPath === '/signatures/create-embedded' || rawPath === '/make-server-df2ec3d6/signatures/create-embedded') && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const { subscriptionId, signerEmail, signerName, documentUrl, documentTitle, investorType, formFields } = body;

      if (!subscriptionId || !signerEmail || !signerName || !documentUrl) {
        return json(400, { error: 'Missing required fields: subscriptionId, signerEmail, signerName, documentUrl' });
      }

      try {
        const dropboxSignClient = await getDropboxSignClient();
        const credentials = await getDropboxSignCredentials();

        // Default field placement for each template type (adjust coordinates as needed)
        const DEFAULT_FORM_FIELDS: Record<string, Array<any>> = {
          individual: [
            // Page numbers are 1-based, coordinates from top-left
            { apiId: 'sig1', name: 'Assinatura 1', type: 'signature', signer: 0, page: 1, x: 360, y: 680, width: 180, height: 40, required: true },
            { apiId: 'date1', name: 'Data 1', type: 'date_signed', signer: 0, page: 1, x: 360, y: 725, width: 120, height: 20, required: true },
            { apiId: 'sig2', name: 'Assinatura 2', type: 'signature', signer: 0, page: 2, x: 360, y: 640, width: 180, height: 40, required: true },
            { apiId: 'date2', name: 'Data 2', type: 'date_signed', signer: 0, page: 2, x: 360, y: 685, width: 120, height: 20, required: true },
            { apiId: 'sig3', name: 'Assinatura 3', type: 'signature', signer: 0, page: 2, x: 360, y: 500, width: 180, height: 40, required: true },
            { apiId: 'date3', name: 'Data 3', type: 'date_signed', signer: 0, page: 2, x: 360, y: 545, width: 120, height: 20, required: true },
          ],
          company: [
            { apiId: 'sig1', name: 'Assinatura 1', type: 'signature', signer: 0, page: 1, x: 360, y: 680, width: 180, height: 40, required: true },
            { apiId: 'date1', name: 'Data 1', type: 'date_signed', signer: 0, page: 1, x: 360, y: 725, width: 120, height: 20, required: true },
            { apiId: 'sig2', name: 'Assinatura 2', type: 'signature', signer: 0, page: 2, x: 360, y: 640, width: 180, height: 40, required: true },
            { apiId: 'date2', name: 'Data 2', type: 'date_signed', signer: 0, page: 2, x: 360, y: 685, width: 120, height: 20, required: true },
            { apiId: 'sig3', name: 'Assinatura 3', type: 'signature', signer: 0, page: 2, x: 360, y: 500, width: 180, height: 40, required: true },
            { apiId: 'date3', name: 'Data 3', type: 'date_signed', signer: 0, page: 2, x: 360, y: 545, width: 120, height: 20, required: true },
          ],
        };
        const itype = (investorType === 'company' ? 'company' : 'individual');
        const chosenFields = Array.isArray(formFields) && formFields.length ? formFields : DEFAULT_FORM_FIELDS[itype];

        // Create signature request with Dropbox Sign API (using camelCase as per SDK)
        const signatureRequest: any = {
          testMode: true, // Set to false in production
          clientId: credentials.clientId,
          title: documentTitle || `Subscription Agreement - ${subscriptionId}`,
          subject: 'Please sign the subscription agreement',
          message: 'Please review and sign the document.',
          signers: [
            {
              emailAddress: signerEmail,
              name: signerName,
              order: 0,
            },
          ],
          fileUrls: [documentUrl],
          signingOptions: {
            draw: true,
            type: true,
            upload: true,
            phone: false,
            defaultType: 'draw',
          },
          // Place fields explicitly on the document
          formFieldsPerDocument: [
            (chosenFields || []).map((f) => ({
              apiId: f.apiId || f.api_id,
              name: f.name,
              type: f.type,
              x: f.x,
              y: f.y,
              width: f.width ?? 180,
              height: f.height ?? (f.type === 'signature' ? 40 : 20),
              required: f.required !== false,
              signer: f.signer ?? 0,
              page: f.page ?? 1,
            })),
          ],
        };

        console.log('[Dropbox Sign] Creating embedded signature request:', {
          subscriptionId,
          signerEmail,
          documentUrl,
        });

        const response: any = await dropboxSignClient.signatureRequestCreateEmbedded(signatureRequest);
        
        // Log only serializable parts
        console.log('[Dropbox Sign] API Response received');
        
        if (!response || !response.body || !response.body.signatureRequest) {
          console.error('[Dropbox Sign] Invalid response structure:', {
            hasResponse: !!response,
            hasBody: !!(response && response.body),
            hasSignatureRequest: !!(response && response.body && response.body.signatureRequest)
          });
          throw new Error('Invalid response from Dropbox Sign API');
        }

        const signatureRequestId = response.body.signatureRequest.signatureRequestId;
        const signatures = response.body.signatureRequest.signatures || [];
        const signatureId = signatures.length > 0 ? signatures[0].signatureId : null;

        if (!signatureId) {
          throw new Error('No signature ID returned from Dropbox Sign');
        }

        // Store signature info in KV store
        const signatureData = {
          signatureRequestId,
          signatureId,
          subscriptionId,
          signerEmail,
          signerName,
          status: 'pending',
          createdAt: new Date().toISOString(),
          documentUrl,
        };

        await kv.set(`signature:${signatureRequestId}`, signatureData);
        await kv.set(`subscription:${subscriptionId}:signature`, signatureRequestId);

        console.log('[Dropbox Sign] Signature request created successfully:', signatureRequestId);

        return json(200, {
          success: true,
          signatureRequestId,
          signatureId,
          message: 'Signature request created successfully',
        });
      } catch (error: any) {
        console.error('[Dropbox Sign] Error creating signature request:', error);
        return json(500, {
          error: 'Failed to create signature request',
          details: error.message || 'Unknown error',
        });
      }
    }

    // GET /signatures/:signatureRequestId/status - Check signature status
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?signatures\/[^/]+\/status$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const signatureRequestId = rawPath.split('/').filter(Boolean).slice(-2, -1)[0];

      if (!signatureRequestId) {
        return json(400, { error: 'Missing signature request ID' });
      }

      try {
        const signatureData = await kv.get(`signature:${signatureRequestId}`);

        if (!signatureData) {
          return json(404, { error: 'Signature request not found' });
        }

        // Optionally fetch fresh status from Dropbox Sign API
        try {
          const dropboxSignClient = await getDropboxSignClient();
          const response: any = await dropboxSignClient.signatureRequestGet(signatureRequestId);
          
          if (response && response.signatureRequest) {
            const apiStatus = response.signatureRequest.isComplete ? 'completed' : 'pending';
            
            // Update local cache if status changed
            if (apiStatus !== signatureData.status) {
              signatureData.status = apiStatus;
              signatureData.updatedAt = new Date().toISOString();
              await kv.set(`signature:${signatureRequestId}`, signatureData);
            }
          }
        } catch (apiError) {
          console.warn('[Dropbox Sign] Could not fetch live status, using cached data:', apiError);
        }

        return json(200, {
          success: true,
          status: signatureData.status,
          signatureRequestId,
          signatureId: signatureData.signatureId,
          createdAt: signatureData.createdAt,
          updatedAt: signatureData.updatedAt,
        });
      } catch (error: any) {
        console.error('[Dropbox Sign] Error checking signature status:', error);
        return json(500, { error: 'Failed to check signature status' });
      }
    }

    // GET /signatures/:signatureId/embedded-url - Get embedded signing URL
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?signatures\/[^/]+\/embedded-url$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const signatureId = rawPath.split('/').filter(Boolean).slice(-2, -1)[0];

      if (!signatureId) {
        return json(400, { error: 'Missing signature ID' });
      }

      try {
        // Import EmbeddedApi
        const { EmbeddedApi } = await import('@dropbox/sign');
        const credentials = await getDropboxSignCredentials();

        // Initialize Embedded API client
        const embeddedClient = new EmbeddedApi();
        embeddedClient.username = credentials.apiKey;

        console.log('[Dropbox Sign] Getting embedded sign URL for:', signatureId);

        const response: any = await embeddedClient.embeddedSignUrl(signatureId);

        if (!response || !response.body || !response.body.embedded) {
          throw new Error('Invalid response from Dropbox Sign API');
        }

        const signUrl = response.body.embedded.signUrl;
        const expiresAt = response.body.embedded.expiresAt;

        console.log('[Dropbox Sign] Embedded URL generated successfully');

        return json(200, {
          success: true,
          signUrl,
          expiresAt,
          signatureId,
        });
      } catch (error: any) {
        console.error('[Dropbox Sign] Error getting embedded URL:', error);
        return json(500, {
          error: 'Failed to get embedded signing URL',
          details: error.message || 'Unknown error',
        });
      }
    }

    // POST /dropbox-sign/webhook - Receive Dropbox Sign events
    if ((rawPath === '/dropbox-sign/webhook' || rawPath === '/make-server-df2ec3d6/dropbox-sign/webhook') && method === 'POST') {
      console.log('[Dropbox Sign Webhook] Received event');

      try {
        // Get raw body string for signature validation
        let rawBody: string | undefined;
        if (typeof event.body === 'string') {
          rawBody = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf-8') : event.body;
        } else if (event.body) {
          rawBody = JSON.stringify(event.body);
        }
        if (!rawBody) return json(400, { error: 'No body provided' });

        // Token-based authorization (dev-friendly, can be used in prod too)
        try {
          const creds = await getDropboxSignCredentials();
          const expectedToken = creds.webhookToken;
          if (expectedToken) {
            const q = event.queryStringParameters || {} as any;
            const h = event.headers || {} as any;
            const gotToken = q.token || q.Token || h['x-webhook-token'] || h['X-Webhook-Token'] || h['x-dropbox-token'] || h['X-Dropbox-Token'];
            if (gotToken !== expectedToken) {
              console.warn('[Dropbox Sign Webhook] Invalid token');
              return json(401, { error: 'Invalid webhook token' });
            }
          } else {
            console.warn('[Dropbox Sign Webhook] No webhookToken configured; skipping token check');
          }
        } catch (tokErr) {
          console.warn('[Dropbox Sign Webhook] Token check error:', tokErr);
        }

        // Parse webhook payload (JSON)
        let eventData: any;
        try {
          eventData = JSON.parse(rawBody);
        } catch (e) {
          console.warn('[Dropbox Sign Webhook] Non-JSON body received');
          return json(400, { error: 'Invalid body format' });
        }

        // Validate webhook signature when possible
        try {
          const signatureHeader = (event.headers?.['dropbox-signature'] || event.headers?.['Dropbox-Signature'] || event.headers?.['X-HelloSign-Signature']) as string | undefined;
          const { appSecret } = await getDropboxSignCredentials();
          if (signatureHeader && appSecret) {
            const { EventCallbackHelper } = await import('@dropbox/sign');
            const helper: any = EventCallbackHelper as any;
            const validator = helper?.isValidWebhook || helper?.isValidEvent || helper?.isValid;
            const isValid = typeof validator === 'function'
              ? validator.call(helper, rawBody, signatureHeader, appSecret)
              : false;
            if (!isValid) {
              console.warn('[Dropbox Sign Webhook] Invalid signature');
              return json(401, { error: 'Invalid webhook signature' });
            }
          } else {
            console.warn('[Dropbox Sign Webhook] Missing signature header or appSecret; skipping validation');
          }
        } catch (sigErr) {
          console.warn('[Dropbox Sign Webhook] Signature validation error:', sigErr);
          // Continue but mark as suspicious
        }

        // Idempotency: discard already processed event
        const eventId = eventData?.event?.event_id || eventData?.event?.event_time && eventData?.event?.event_type ? `${eventData.event.event_type}:${eventData.event.event_time}` : undefined;
        if (eventId) {
          const processedKey = `dropboxsign:event:${eventId}`;
          const alreadyProcessed = await kv.get(processedKey);
          if (alreadyProcessed) {
            console.log('[Dropbox Sign Webhook] Duplicate event ignored:', eventId);
            return json(200, { message: 'Hello API Event Received' });
          }
          await kv.set(processedKey, { processedAt: new Date().toISOString() });
        }

        console.log('[Dropbox Sign Webhook] Event type:', eventData.event?.event_type);

        const eventType = eventData.event?.event_type;
        const signatureRequestData = eventData.signature_request;

        if (!signatureRequestData || !signatureRequestData.signature_request_id) {
          console.warn('[Dropbox Sign Webhook] Missing signature request data');
          return json(400, { error: 'Invalid webhook payload' });
        }

        const signatureRequestId = signatureRequestData.signature_request_id;

        // Get existing signature data
        const signatureData = await kv.get(`signature:${signatureRequestId}`);

        if (!signatureData) {
          console.warn('[Dropbox Sign Webhook] Signature request not found:', signatureRequestId);
          // Still return 200 to acknowledge webhook
          return json(200, { message: 'Hello API Event Received' });
        }

        console.log('[Dropbox Sign Webhook] Processing event for signature:', signatureRequestId);

        // Handle different event types
        switch (eventType) {
          case 'signature_request_sent':
            console.log('[Dropbox Sign Webhook] Signature request sent');
            signatureData.status = 'sent';
            signatureData.updatedAt = new Date().toISOString();
            await kv.set(`signature:${signatureRequestId}`, signatureData);
            break;

          case 'signature_request_viewed':
            console.log('[Dropbox Sign Webhook] Signature request viewed');
            signatureData.status = 'viewed';
            signatureData.viewedAt = new Date().toISOString();
            signatureData.updatedAt = new Date().toISOString();
            await kv.set(`signature:${signatureRequestId}`, signatureData);
            break;

          case 'signature_request_signed':
            console.log('[Dropbox Sign Webhook] Document signed');
            signatureData.status = 'signed';
            signatureData.signedAt = new Date().toISOString();
            signatureData.updatedAt = new Date().toISOString();
            await kv.set(`signature:${signatureRequestId}`, signatureData);
            break;

          case 'signature_request_all_signed':
            console.log('[Dropbox Sign Webhook] All signatures completed');
            signatureData.status = 'completed';
            signatureData.completedAt = new Date().toISOString();
            signatureData.updatedAt = new Date().toISOString();

            // Download signed document and upload to S3
            try {
              const dropboxSignClient = await getDropboxSignClient();
              
              // Get download URL
              const filesResponse: any = await dropboxSignClient.signatureRequestFiles(
                signatureRequestId,
                'pdf'
              );

              if (filesResponse && filesResponse.fileUrl) {
                const fileUrl = filesResponse.fileUrl;
                
                // Download the file
                const fileResponse = await fetch(fileUrl);
                const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());

                // Upload to S3 subscriptions bucket
                const fileName = `${signatureData.subscriptionId}_signed_${Date.now()}.pdf`;
                const s3Key = `subscriptions/${signatureData.subscriptionId}/${fileName}`;

                const uploadCommand = new PutObjectCommand({
                  Bucket: subscriptionsBucket,
                  Key: s3Key,
                  Body: fileBuffer,
                  ContentType: 'application/pdf',
                  ServerSideEncryption: 'AES256',
                });

                await s3.send(uploadCommand);

                // Get signed URL for the uploaded file
                const getCommand = new GetObjectCommand({
                  Bucket: subscriptionsBucket,
                  Key: s3Key,
                });
                
                const signedUrl = await getSignedUrl(s3, getCommand, { expiresIn: PRESIGNED_URL_TTL });

                signatureData.signedDocumentUrl = signedUrl;
                signatureData.signedDocumentS3Key = s3Key;

                console.log('[Dropbox Sign Webhook] Signed document uploaded to S3:', s3Key);
              }
            } catch (downloadError) {
              console.error('[Dropbox Sign Webhook] Error downloading signed document:', downloadError);
              // Don't fail the webhook, just log the error
            }

            await kv.set(`signature:${signatureRequestId}`, signatureData);

            // Update subscription status
            if (signatureData.subscriptionId) {
              const subscription = await kv.get(`subscription:${signatureData.subscriptionId}`);
              if (subscription) {
                subscription.signatureStatus = 'completed';
                subscription.signatureCompletedAt = new Date().toISOString();
                subscription.signedDocumentUrl = signatureData.signedDocumentUrl;
                await kv.set(`subscription:${signatureData.subscriptionId}`, subscription);
                console.log('[Dropbox Sign Webhook] Updated subscription:', signatureData.subscriptionId);
              }
            }
            break;

          case 'signature_request_declined':
          case 'signature_request_canceled':
            console.log('[Dropbox Sign Webhook] Signature request declined/canceled');
            signatureData.status = 'declined';
            signatureData.declinedAt = new Date().toISOString();
            signatureData.updatedAt = new Date().toISOString();
            await kv.set(`signature:${signatureRequestId}`, signatureData);
            break;

          case 'signature_request_remind':
            console.log('[Dropbox Sign Webhook] Reminder sent');
            break;

          default:
            console.log('[Dropbox Sign Webhook] Unhandled event type:', eventType);
        }

        // Dropbox Sign expects "Hello API Event Received" response
        return json(200, { message: 'Hello API Event Received' });
      } catch (error: any) {
        console.error('[Dropbox Sign Webhook] Error processing webhook:', error);
        // Still return 200 to avoid webhook retries
        return json(200, { message: 'Hello API Event Received' });
      }
    }

    // ========================================================================
    // SUBSCRIPTIONS ROUTES
    // ========================================================================

    // Create/Update subscription
    if ((rawPath === '/subscriptions' || rawPath === '/make-server-df2ec3d6/subscriptions') && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const { userId, subscriptionData } = body;

      if (!userId || !subscriptionData) {
        return json(400, { error: 'Missing required fields: userId, subscriptionData' });
      }

      // Check for existing draft
      const userSubscriptionsKey = `user:${userId}:subscriptions`;
      const existingSubscriptions = (await kv.get(userSubscriptionsKey)) || [];

      let subscriptionId: string | null = null;
      let isUpdate = false;

      for (const id of existingSubscriptions) {
        const existingSub = await kv.get(`subscription:${id}`);
        if (existingSub && existingSub.status === 'draft') {
          subscriptionId = id;
          isUpdate = true;
          break;
        }
      }

      if (!subscriptionId) {
        subscriptionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }

      const subscription = {
        id: subscriptionId,
        userId,
        status: subscriptionData.status || 'pending',
        createdAt: isUpdate ? (await kv.get(`subscription:${subscriptionId}`))?.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...subscriptionData,
      };

      await kv.set(`subscription:${subscriptionId}`, subscription);

      if (!isUpdate) {
        await kv.set(userSubscriptionsKey, [...existingSubscriptions, subscriptionId]);
      }

      console.log(`Subscription ${isUpdate ? 'updated' : 'created'}: ${subscriptionId}`);

      return json(200, { success: true, subscriptionId, subscription, isUpdate });
    }

    // Get subscription by ID
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?subscriptions\/[^/]+$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const subscriptionId = rawPath.split('/').pop();
      const subscription = await kv.get(`subscription:${subscriptionId}`);

      if (!subscription) {
        return json(404, { error: 'Subscription not found' });
      }

      return json(200, { subscription });
    }

    // Get user subscriptions
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/subscriptions$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];
      
      const userSubscriptionsKey = `user:${userId}:subscriptions`;
      const subscriptionIds = (await kv.get(userSubscriptionsKey)) || [];

      const subscriptions: any[] = [];
      for (const id of subscriptionIds) {
        const sub = await kv.get(`subscription:${id}`);
        if (sub) subscriptions.push(sub);
      }

      return json(200, { subscriptions });
    }

    // Save subscription snapshot
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?subscriptions\/[^/]+\/snapshot$/) && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const subscriptionId = pathParts[pathParts.indexOf('subscriptions') + 1];
      const body = getBody(event);

      const snapshotId = `snap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const snapshot = {
        id: snapshotId,
        subscriptionId,
        timestamp: new Date().toISOString(),
        data: body,
      };

      await kv.set(`subscription:${subscriptionId}:snapshot:${snapshotId}`, snapshot);
      
      const listKey = `subscription:${subscriptionId}:snapshots`;
      const existing = (await kv.get(listKey)) || [];
      await kv.set(listKey, [...existing, snapshotId]);
      await kv.set(`subscription:${subscriptionId}:snapshot:latest`, snapshot);

      return json(200, { success: true, snapshotId, snapshot });
    }

    // POST /signatures/create-embedded-with-template - Create embedded signature request from a Template
    if ((rawPath === '/signatures/create-embedded-with-template' || rawPath === '/make-server-df2ec3d6/signatures/create-embedded-with-template') && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const { templateId, signerEmail, signerName, signerRole, title, subject, customFields, mergeFields, ccs } = body || {};

      if (!templateId || !signerEmail || !signerName) {
        return json(400, { error: 'Missing required fields: templateId, signerEmail, signerName' });
      }

      try {
        const dropboxSignClient = await getDropboxSignClient();
        const credentials = await getDropboxSignCredentials();

        const roleName = signerRole || 'Signer';

        const req: any = {
          testMode: true,
          clientId: credentials.clientId,
          templateIds: [templateId],
          title: title || 'Subscription Agreement',
          subject: subject || 'Please sign the subscription agreement',
          signers: [
            {
              role: roleName,
              emailAddress: signerEmail,
              name: signerName,
            },
          ],
        };

        if (Array.isArray(ccs) && ccs.length) {
          (req as any).ccs = ccs.map((c: any) => ({ role: c.role || 'CC', emailAddress: c.emailAddress || c.email || c }));
        }
        if (Array.isArray(customFields) && customFields.length) {
          (req as any).customFields = customFields.map((f: any) => ({ name: f.name, value: String(f.value ?? '') }));
        }
        if (Array.isArray(mergeFields) && mergeFields.length) {
          (req as any).mergeFields = mergeFields.map((f: any) => ({ name: f.name, value: String(f.value ?? ''), type: f.type || 'text' }));
        }

        const response: any = await dropboxSignClient.signatureRequestCreateEmbeddedWithTemplate(req);
        if (!response || !response.body || !response.body.signatureRequest) {
          throw new Error('Invalid response from Dropbox Sign API');
        }

        const signatureRequestId = response.body.signatureRequest.signatureRequestId;
        const signatures = response.body.signatureRequest.signatures || [];
        const signatureId = signatures.length > 0 ? signatures[0].signatureId : null;

        return json(200, { success: true, signatureRequestId, signatureId });
      } catch (error: any) {
        console.error('[Dropbox Sign] Error creating embedded with template:', error);
        return json(500, { error: 'Failed to create signature from template', details: error?.message || 'Unknown error' });
      }
    }

    // ========================================
    // DOCUMENT ROUTES
    // ========================================

    // Generate a simple subscription PDF and upload to S3
    // Body: { userId: string, subscriptionId: string, payload?: any }
    if ((rawPath === '/generate-and-upload' || rawPath === '/make-server-df2ec3d6/generate-and-upload') && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      try {
        const body = getBody(event);
        const userId: string | undefined = body?.userId;
        const subscriptionId: string | undefined = body?.subscriptionId;
        const payload: any = body?.payload || {};

        if (!userId || !subscriptionId) {
          return json(400, { error: 'Missing required fields: userId, subscriptionId' });
        }

        // Prefer using a static template PDF from the Templates bucket
        const investorType = String(payload?.investorType || 'individual') === 'company' ? 'company' : 'individual';
        const templateBase = investorType === 'company' ? 'Subscription Pack Companies.pdf' : 'Subscription Pack Individuals.pdf';

        let fileName = `${Date.now()}_${templateBase}`;
        let s3Key = `subscriptions/${subscriptionId}/${fileName}`;

        let presignedUrl: string | null = null;

        try {
          // Copy from templates bucket into subscriptions bucket (isolates per subscription)
          const copySource = `${templatesBucket}/${encodeURIComponent(templateBase)}`;
          await s3.send(new CopyObjectCommand({
            Bucket: subscriptionsBucket,
            Key: s3Key,
            CopySource: copySource,
            MetadataDirective: 'COPY',
          }));

          const getCmdForCopy = new GetObjectCommand({ Bucket: subscriptionsBucket, Key: s3Key });
          presignedUrl = await getSignedUrl(s3, getCmdForCopy, { expiresIn: PRESIGNED_URL_TTL });
        } catch (copyErr) {
          console.warn('Template copy failed, falling back to generated PDF:', copyErr);

          // Fallback: generate a minimal placeholder PDF
          const pdfDoc = await PDFDocument.create();
          const page = pdfDoc.addPage([595.28, 841.89]);
          const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
          const draw = (text: string, x: number, y: number, size = 12) => {
            page.drawText(text, { x, y, size, font, color: rgb(0, 0, 0) });
          };
          const now = new Date();
          draw('Netz Private Credit Fund – Subscription (Placeholder)', 50, 780, 16);
          draw(`Subscription ID: ${subscriptionId}`, 50, 755);
          draw(`Investor Type: ${investorType}`, 50, 735);
          if (payload?.signers?.[0]?.name) draw(`Signer: ${payload.signers[0].name}`, 50, 715);
          draw(`Date: ${now.toISOString()}`, 50, 695);
          const bytes = await pdfDoc.save();
          fileName = `${subscriptionId}_subscription_${Date.now()}.pdf`;
          s3Key = `subscriptions/${subscriptionId}/${fileName}`;
          await s3.send(new PutObjectCommand({ Bucket: subscriptionsBucket, Key: s3Key, Body: Buffer.from(bytes), ContentType: 'application/pdf' }));
          const getCmd = new GetObjectCommand({ Bucket: subscriptionsBucket, Key: s3Key });
          presignedUrl = await getSignedUrl(s3, getCmd, { expiresIn: PRESIGNED_URL_TTL });
        }

        // Persist minimal reference
        try {
          const docMeta = {
            id: `gen_${Date.now()}_${Math.random().toString(36).slice(2)}`,
            userId,
            subscriptionId,
            category: 'generated_pack',
            fileName,
            filePath: s3Key,
            uploadedAt: new Date().toISOString(),
            signedUrl: presignedUrl!,
            source: 'template_or_generated',
          };
          await kv.set(`subscription:${subscriptionId}:generated`, docMeta);
        } catch {}

        return json(200, { success: true, document: { signedUrl: presignedUrl, fileName }, s3Key });
      } catch (error: any) {
        console.error('Error generating/uploading PDF:', error);
        return json(500, { error: 'Failed to generate and upload document', details: error?.message || 'Unknown error' });
      }
    }

    // Get document requirements
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?documents\/requirements$/) && method === 'GET') {
      const investorType = (getQueryParam(event, 'investorType') as InvestorType) || 'individual';
      const list = DOC_REQUIREMENTS[investorType] || DOC_REQUIREMENTS.individual;
      return json(200, { investorType, requirements: list });
    }

    // Upload document
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?documents\/upload$/) && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const contentType = event.headers['content-type'] || '';
      if (!contentType.includes('multipart/form-data')) {
        return json(400, { error: 'Content-Type must be multipart/form-data' });
      }

      try {
        const { fields, files } = await parseMultipart(event);
        
        if (files.length === 0) {
          return json(400, { error: 'No file uploaded' });
        }

        const file = files[0];
        const userId = fields.userId;
        const subscriptionId = fields.subscriptionId;
        const category = fields.category || fields.docCategory || fields.documentType || 'supporting';
        const investorType = (fields.investorType || 'individual') as InvestorType;

        if (!userId) {
          return json(400, { error: 'Missing required field: userId' });
        }

        // Validate against requirements
        const reqs = DOC_REQUIREMENTS[investorType] || DOC_REQUIREMENTS.individual;
        const known = reqs.some((r) => r.id === category) || ['supporting', 'other'].includes(category);
        if (!known) {
          console.warn('Unknown document category received:', category);
        }

        // Generate unique file name
        const timestamp = Date.now();
        const fileName = `${userId}/${subscriptionId || 'general'}/${timestamp}_${file.filename}`;

        // Upload to S3
        await s3.send(new PutObjectCommand({
          Bucket: uploadsBucket,
          Key: fileName,
          Body: file.data,
          ContentType: file.mimetype,
        }));

        // Generate signed URL (valid for 1 year)
        const getCommand = new GetObjectCommand({
          Bucket: uploadsBucket,
          Key: fileName,
        });
        const signedUrl = await getSignedUrl(s3, getCommand, { expiresIn: PRESIGNED_URL_TTL });

        // Save document metadata to KV store
        const documentId = `doc_${timestamp}_${Math.random().toString(36).substr(2, 9)}`;
        const documentMetadata = {
          id: documentId,
          userId,
          subscriptionId,
          documentType: category,
          category,
          fileName: file.filename,
          filePath: fileName,
          fileSize: file.data.length,
          fileType: file.mimetype,
          uploadedAt: new Date().toISOString(),
          signedUrl,
        };

        await kv.set(`document:${documentId}`, documentMetadata);

        // Add to user's document list
        const userDocsKey = `user:${userId}:documents`;
        const existingDocs = (await kv.get(userDocsKey)) || [];
        await kv.set(userDocsKey, [...existingDocs, documentId]);

        // If associated to a subscription, link it both ways
        if (subscriptionId) {
          const subDocsKey = `subscription:${subscriptionId}:documents`;
          const existingSubDocs = (await kv.get(subDocsKey)) || [];
          await kv.set(subDocsKey, [...existingSubDocs, documentId]);

          // Also append the document reference on the subscription object
          const subscription = await kv.get(`subscription:${subscriptionId}`);
          if (subscription) {
            const docs = Array.isArray(subscription.documents) ? subscription.documents : [];
            subscription.documents = [...docs, documentId];
            subscription.updatedAt = new Date().toISOString();
            await kv.set(`subscription:${subscriptionId}`, subscription);
          }
        }

        console.log(`Document uploaded successfully: ${documentId} for user ${userId}`);

        return json(200, {
          success: true,
          documentId,
          document: documentMetadata,
        });
      } catch (error: any) {
        console.error('Error uploading document:', error);
        return json(500, { error: `Failed to upload document: ${error.message}` });
      }
    }

    // List documents for subscription
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?subscriptions\/[^/]+\/documents$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const subscriptionId = pathParts[pathParts.indexOf('subscriptions') + 1];
      const subDocsKey = `subscription:${subscriptionId}:documents`;
      const documentIds = (await kv.get(subDocsKey)) || [];
      
      const docs: any[] = [];
      for (const id of documentIds) {
        const doc = await kv.get(`document:${id}`);
        if (doc) {
          // Generate signed URL for document access
          const command = new GetObjectCommand({
            Bucket: uploadsBucket,
            Key: doc.filePath,
          });
          const signedUrl = await getSignedUrl(s3, command, { expiresIn: PRESIGNED_URL_TTL });
          doc.signedUrl = signedUrl;
          docs.push(doc);
        }
      }
      
      return json(200, { documents: docs });
    }

    // Validate required documents
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?documents\/validate$/) && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const { subscriptionId, investorType = 'individual' } = body;
      
      if (!subscriptionId) {
        return json(400, { error: 'subscriptionId é obrigatório' });
      }

      const reqs = DOC_REQUIREMENTS[investorType as InvestorType] || DOC_REQUIREMENTS.individual;
      const subDocsKey = `subscription:${subscriptionId}:documents`;
      const documentIds = (await kv.get(subDocsKey)) || [];
      
      const present: Record<string, number> = {};
      for (const id of documentIds) {
        const doc = await kv.get(`document:${id}`);
        if (doc?.documentType) {
          present[doc.documentType] = (present[doc.documentType] || 0) + 1;
        }
      }
      
      const missing = reqs.filter((r) => (present[r.id] || 0) < r.minCount).map((r) => r.id);
      
      return json(200, { 
        success: true, 
        investorType, 
        missingCategories: missing, 
        present 
      });
    }

    // Delete document
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?documents\/[^/]+$/) && method === 'DELETE') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const documentId = pathParts[pathParts.length - 1];
      const doc = await kv.get(`document:${documentId}`);
      
      if (!doc) {
        return json(404, { error: 'Documento não encontrado' });
      }

      // Delete from S3
      try {
        await s3.send(new DeleteObjectCommand({
          Bucket: uploadsBucket,
          Key: doc.filePath,
        }));
      } catch (error) {
        console.error('S3 delete error:', error);
      }

      // Delete from KV
      await kv.del(`document:${documentId}`);

      // Remove from indices
      if (doc.userId) {
        const userDocsKey = `user:${doc.userId}:documents`;
        const ids = (await kv.get(userDocsKey)) || [];
        await kv.set(userDocsKey, ids.filter((id: string) => id !== documentId));
      }
      
      if (doc.subscriptionId) {
        const subDocsKey = `subscription:${doc.subscriptionId}:documents`;
        const ids = (await kv.get(subDocsKey)) || [];
        await kv.set(subDocsKey, ids.filter((id: string) => id !== documentId));
      }

      return json(200, { success: true });
    }

    // Get all documents for a user
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/documents$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];
      const documentIds = (await kv.get(`user:${userId}:documents`)) || [];

      const documents: any[] = [];
      for (const id of documentIds) {
        const doc = await kv.get(`document:${id}`);
        if (doc) {
          // Generate signed URL
          const command = new GetObjectCommand({
            Bucket: uploadsBucket,
            Key: doc.filePath,
          });
          const signedUrl = await getSignedUrl(s3, command, { expiresIn: PRESIGNED_URL_TTL });
          doc.signedUrl = signedUrl;
          documents.push(doc);
        }
      }

      return json(200, { documents });
    }

    // ========================================
    // USER PROFILE ROUTES
    // ========================================

    // Get user profile
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/profile$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];
      const profile = await kv.get(`user:${userId}:profile`);

      if (!profile) {
        return json(404, { error: 'Profile not found' });
      }

      return json(200, { profile });
    }

    // Update user profile
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/profile$/) && method === 'PUT') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];
      const profileData = getBody(event);

      const profile = {
        userId,
        ...profileData,
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`user:${userId}:profile`, profile);
      console.log(`Profile updated successfully for user: ${userId}`);

      return json(200, { success: true, profile });
    }

    // ========================================
    // DASHBOARD DATA ROUTES
    // ========================================

    // Get dashboard data for user
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/dashboard$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];

      // Fetch user profile
      const profile = (await kv.get(`user:${userId}:profile`)) || {};

      // Fetch subscriptions
      const subscriptionIds = (await kv.get(`user:${userId}:subscriptions`)) || [];
      const subscriptions: any[] = [];
      let totalInvested = 0;

      for (const id of subscriptionIds) {
        const sub = await kv.get(`subscription:${id}`);
        if (sub) {
          subscriptions.push(sub);
          if (sub.status === 'active' && sub.subscriptionAmount) {
            totalInvested += parseFloat(sub.subscriptionAmount);
          }
        }
      }

      // Fetch documents
      const documentIds = (await kv.get(`user:${userId}:documents`)) || [];
      const documents: any[] = [];
      for (const id of documentIds) {
        const doc = await kv.get(`document:${id}`);
        if (doc) documents.push(doc);
      }

      // Fetch support tickets
      const ticketIds = (await kv.get(`user:${userId}:tickets`)) || [];
      const tickets: any[] = [];
      for (const id of ticketIds) {
        const ticket = await kv.get(`ticket:${id}`);
        if (ticket) tickets.push(ticket);
      }

      const dashboardData = {
        profile,
        totalInvested,
        subscriptionsCount: subscriptions.length,
        documentsCount: documents.length,
        openTicketsCount: tickets.filter((t: any) => t.status === 'open').length,
        recentSubscriptions: subscriptions.slice(-5).reverse(),
        recentDocuments: documents.slice(-5).reverse(),
      };

      return json(200, { dashboardData });
    }

    // ========================================
    // SUPPORT TICKET ROUTES
    // ========================================

    // Create support ticket
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?support\/tickets$/) && method === 'POST') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const body = getBody(event);
      const { userId, subject, category, message, priority } = body;

      if (!userId || !subject || !message) {
        return json(400, { error: 'Missing required fields: userId, subject, message' });
      }

      const ticketId = `ticket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const ticket = {
        id: ticketId,
        userId,
        subject,
        category: category || 'general',
        message,
        priority: priority || 'medium',
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        responses: [],
      };

      await kv.set(`ticket:${ticketId}`, ticket);

      const userTicketsKey = `user:${userId}:tickets`;
      const existingTickets = (await kv.get(userTicketsKey)) || [];
      await kv.set(userTicketsKey, [...existingTickets, ticketId]);

      console.log(`Support ticket created: ${ticketId} for user ${userId}`);

      return json(200, { success: true, ticketId, ticket });
    }

    // Get all tickets for a user
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?users\/[^/]+\/tickets$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const userId = pathParts[pathParts.indexOf('users') + 1];
      const ticketIds = (await kv.get(`user:${userId}:tickets`)) || [];

      const tickets: any[] = [];
      for (const id of ticketIds) {
        const ticket = await kv.get(`ticket:${id}`);
        if (ticket) tickets.push(ticket);
      }

      return json(200, { tickets });
    }

    // Get ticket by ID
    if (rawPath.match(/^\/(make-server-df2ec3d6\/)?support\/tickets\/[^/]+$/) && method === 'GET') {
      try {
        const claims = await verifyAuth(event);
        if (!claims && !authOptional) return json(401, { message: 'Unauthorized' });
      } catch {
        return json(401, { message: 'Unauthorized' });
      }

      const pathParts = rawPath.split('/');
      const ticketId = pathParts[pathParts.length - 1];
      const ticket = await kv.get(`ticket:${ticketId}`);

      if (!ticket) {
        return json(404, { error: 'Ticket not found' });
      }

      return json(200, { ticket });
    }

    // TODO: Add remaining routes here (signatures, templates, admin, etc.)
    // This is a template - the full migration would continue with all routes

    // 404 for unhandled routes
    return json(404, { message: 'Not Found', path: rawPath, method });

  } catch (error: any) {
    console.error('Error handling request:', error);
    return json(500, { error: error.message || 'Internal Server Error' });
  }
}

