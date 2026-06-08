import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import { config } from 'dotenv';
const Converter = require('openapi-to-postmanv2');

config();

const SWAGGER_PATH = path.join(process.cwd(), 'docs/swagger.json');
const OUTPUT_PATH = path.join(process.cwd(), 'docs/postman_collection.json');
const CLIENT_OUTPUT_PATH = path.join(process.cwd(), 'docs/client_postman_collection.json');
const POSTMAN_API_KEY = process.env.POSTMAN_API_KEY;
const POSTMAN_COLLECTION_ID = process.env.POSTMAN_COLLECTION_ID;

/**
 * Custom Postman Pre-request Script for HMAC Authentication
 * This script will automatically calculate the signature based on the request body, timestamp, and requestId.
 */
const HMAC_PRE_REQUEST_SCRIPT = `
const crypto = require('crypto-js');

// Config: Get secrets from environment or collection variables
// We use A7_CLIENT_SECRET for initiation and WEBHOOK_SECRET for others by default, 
// but you can customize this logic per folder.
const secret = pm.collectionVariables.get('HMAC_SECRET') || pm.environment.get('HMAC_SECRET') || 'your-default-secret';

const timestamp = Date.now().toString();

// Get the raw body (if any)
let body = "";
if (pm.request.body && pm.request.body.mode === 'raw') {
    body = pm.request.body.raw;
}

// Construct payload: timestamp + body
const payload = timestamp + body;

// Calculate HMAC-SHA256
const signature = crypto.HmacSHA256(payload, secret).toString();

// Set Headers
pm.request.headers.upsert({ key: 'X-Signature', value: signature });
pm.request.headers.upsert({ key: 'X-Timestamp', value: timestamp });

console.log('[HMAC Signer] Injected headers');
`;

/**
 * Prunes the collection to only include client-facing endpoints.
 */
function filterClientCollection(collection: any) {
  const clientCollection = JSON.parse(JSON.stringify(collection));

  // 1. Rename collection
  clientCollection.info.name = 'A7 KYC Platform - Client API';

  // 2. Filter top-level items (usually the v1/api folder)
  // We want to keep oauth (partially) and kyc
  // We want to remove admin and health-check (optional, but cleaner)
  
  if (clientCollection.item) {
    // Navigate into v1/api folder if it exists
    const v1ApiFolder = clientCollection.item.find((i: any) => i.name === 'v1/api');
    
    if (v1ApiFolder && v1ApiFolder.item) {
      v1ApiFolder.item = v1ApiFolder.item.filter((folder: any) => {
        // Exclude admin folder entirely
        if (folder.name.toLowerCase().includes('admin')) return false;
        return true;
      });

      // Prune oauth items
      const oauthFolder = v1ApiFolder.item.find((i: any) => i.name === 'oauth');
      if (oauthFolder && oauthFolder.item) {
        oauthFolder.item = oauthFolder.item.filter((req: any) => {
          // Exclude internal registration
          if (req.name.includes('INTERNAL ONLY')) return false;
          return true;
        });
      }
    }

    // Filter out root/health endpoints from the top level for the client
    clientCollection.item = clientCollection.item.filter((i: any) => i.name === 'v1/api');
  }

  return clientCollection;
}

async function syncPostman() {
  console.log('🚀 Starting Postman Collection Sync...');

  if (!fs.existsSync(SWAGGER_PATH)) {
    console.error(`❌ Error: Swagger JSON not found at ${SWAGGER_PATH}. Run 'pnpm build' or start the server first.`);
    return;
  }

  const openapiData = fs.readFileSync(SWAGGER_PATH, 'utf8');

  const options = {
    requestParametersResolution: 'Example',
    exampleParametersResolution: 'Example',
    schemaFaker: true,
    stackLimit: 10,
    optimizeConversion: true
  };

  Converter.convert({ type: 'string', data: openapiData }, options, (err: any, conversionResult: any) => {
    if (!conversionResult.result) {
      console.error('❌ Failed to convert OpenAPI to Postman:', conversionResult.reason);
      return;
    }

    const collection = conversionResult.output[0].data;

    // 1. Add HMAC Pre-request script to the collection level (or specific folders)
    collection.event = collection.event || [];
    collection.event.push({
      listen: 'prerequest',
      script: {
        type: 'text/javascript',
        exec: HMAC_PRE_REQUEST_SCRIPT.split('\n'),
      },
    });

    // 2. Configure default variables
    collection.variable = collection.variable || [];
    collection.variable.push(
      { key: 'baseUrl', value: 'http://localhost:3000/v1/api' },
      { key: 'HMAC_SECRET', value: 'your-secret-here' }
    );

    // Save full version locally
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(collection, null, 2));
    console.log(`✅ Success: Local full collection generated at ${OUTPUT_PATH}`);

    // Generate and save client version
    const clientCollection = filterClientCollection(collection);
    fs.writeFileSync(CLIENT_OUTPUT_PATH, JSON.stringify(clientCollection, null, 2));
    console.log(`✅ Success: Client collection generated at ${CLIENT_OUTPUT_PATH}`);

    // 3. Sync to Postman remote if credentials exist
    if (POSTMAN_API_KEY && POSTMAN_COLLECTION_ID) {
      pushToPostman(collection);
    } else {
      console.log('ℹ️  Skipping remote sync: POSTMAN_API_KEY or POSTMAN_COLLECTION_ID missing in .env');
    }
  });
}

async function pushToPostman(collection: any) {
  console.log(`📤 Pushing update to Postman Collection: ${POSTMAN_COLLECTION_ID}...`);
  
  try {
    const response = await axios.put(
      `https://api.getpostman.com/collections/${POSTMAN_COLLECTION_ID}`,
      { collection },
      {
        headers: {
          'X-Api-Key': POSTMAN_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('🎉 Successfully synced to Postman cloud!');
  } catch (error: any) {
    console.error('❌ Failed to sync to Postman API:', error.response?.data || error.message);
  }
}

syncPostman();
