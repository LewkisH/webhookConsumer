#!/usr/bin/env node
/**
 * Minimal FormFlow Webhook Test Server (Node.js/Express)
 * Receives webhooks, verifies HMAC signatures, and logs payloads.
 */

const express = require('express');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3123;

// Get secret from environment variable
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'your-test-secret-here';

// Use express.text() to preserve raw body for signature verification
app.use(express.text({ type: 'application/json' }));

/**
 * Verify HMAC-SHA256 signature using timing-safe comparison
 */
function verifySignature(rawBody, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('hex');
  
  const isValid = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
  
  return { isValid, expectedSignature };
}

/**
 * Handle incoming FormFlow webhooks
 */
app.post('/webhook', (req, res) => {
  // Extract headers
  const signature = req.headers['x-webhook-signature'] || '';
  const eventType = req.headers['x-webhook-event-type'] || 'unknown';
  const eventId = req.headers['x-webhook-event-id'] || 'unknown';
  const timestamp = req.headers['x-webhook-timestamp'] || 'unknown';
  
  // Raw body as string
  const rawBody = req.body;
  
  console.log('\n' + '='.repeat(60));
  console.log(`[${new Date().toISOString()}] Webhook Received`);
  console.log('='.repeat(60));
  console.log(`Event Type: ${eventType}`);
  console.log(`Event ID: ${eventId}`);
  console.log(`Timestamp: ${timestamp}`);
  
  // Debug: Print secret and raw body
  console.log(`\n🔍 DEBUG INFO:`);
  console.log(`Secret (configured): ${WEBHOOK_SECRET}`);
  console.log(`Raw body length: ${rawBody.length} bytes`);
  console.log(`Raw body: ${rawBody}`);
  
  // Verify signature
  if (signature) {
    try {
      const { isValid, expectedSignature } = verifySignature(rawBody, signature, WEBHOOK_SECRET);
      console.log(`\n🔐 SIGNATURE VERIFICATION:`);
      console.log(`Received signature:  ${signature}`);
      console.log(`Expected signature:  ${expectedSignature}`);
      console.log(`Match: ${isValid ? '✓ VALID' : '✗ INVALID'}`);
      
      if (!isValid) {
        console.log('⚠️  Signature verification FAILED!');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    } catch (error) {
      console.log(`⚠️  Signature verification error: ${error.message}`);
      return res.status(401).json({ error: 'Signature verification failed' });
    }
  } else {
    console.log('⚠️  No signature provided');
  }
  
  // Parse and log payload
  try {
    const payload = JSON.parse(rawBody);
    console.log('\nPayload:');
    console.log(JSON.stringify(payload, null, 2));
  } catch (error) {
    console.log(`⚠️  Failed to parse JSON: ${error.message}`);
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  
  console.log('='.repeat(60) + '\n');
  
  res.status(200).json({ received: true });
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    secret_configured: !!WEBHOOK_SECRET 
  });
});

app.listen(PORT, () => {
  console.log('🚀 FormFlow Webhook Test Server (Node.js)');
  console.log(`Secret: ${WEBHOOK_SECRET ? 'configured' : 'NOT SET'}`);
  console.log(`Listening on http://localhost:${PORT}/webhook\n`);
});
