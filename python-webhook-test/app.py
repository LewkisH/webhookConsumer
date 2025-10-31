#!/usr/bin/env python3
"""
Minimal FormFlow Webhook Test Server (Python/Flask)
Receives webhooks, verifies HMAC signatures, and logs payloads.
"""

from flask import Flask, request, jsonify
import hmac
import hashlib
import os
import json
from datetime import datetime

app = Flask(__name__)

# Get secret from environment variable
WEBHOOK_SECRET = os.environ.get('WEBHOOK_SECRET', 'your-test-secret-here')

def verify_signature(raw_body: str, signature: str, secret: str) -> tuple[bool, str]:
    """Verify HMAC-SHA256 signature using timing-safe comparison."""
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        raw_body.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(signature, expected_signature), expected_signature

@app.route('/webhook', methods=['POST'])
def handle_webhook():
    """Handle incoming FormFlow webhooks."""
    
    # Extract headers
    signature = request.headers.get('X-Webhook-Signature', '')
    event_type = request.headers.get('X-Webhook-Event-Type', 'unknown')
    event_id = request.headers.get('X-Webhook-Event-Id', 'unknown')
    timestamp = request.headers.get('X-Webhook-Timestamp', 'unknown')
    
    # Get raw body for signature verification
    raw_body = request.get_data(as_text=True)
    
    print(f"\n{'='*60}")
    print(f"[{datetime.now().isoformat()}] Webhook Received")
    print(f"{'='*60}")
    print(f"Event Type: {event_type}")
    print(f"Event ID: {event_id}")
    print(f"Timestamp: {timestamp}")
    
    # Debug: Print secret and raw body
    print(f"\n🔍 DEBUG INFO:")
    print(f"Secret (configured): {WEBHOOK_SECRET}")
    print(f"Raw body length: {len(raw_body)} bytes")
    print(f"Raw body: {raw_body}")
    
    # Verify signature
    if signature:
        is_valid, expected_sig = verify_signature(raw_body, signature, WEBHOOK_SECRET)
        print(f"\n🔐 SIGNATURE VERIFICATION:")
        print(f"Received signature:  {signature}")
        print(f"Expected signature:  {expected_sig}")
        print(f"Match: {'✓ VALID' if is_valid else '✗ INVALID'}")
        
        if not is_valid:
            print("⚠️  Signature verification FAILED!")
            return jsonify({'error': 'Invalid signature'}), 401
    else:
        print("⚠️  No signature provided")
    
    # Parse and log payload
    try:
        payload = json.loads(raw_body)
        print(f"\nPayload:")
        print(json.dumps(payload, indent=2))
    except json.JSONDecodeError as e:
        print(f"⚠️  Failed to parse JSON: {e}")
        return jsonify({'error': 'Invalid JSON'}), 400
    
    print(f"{'='*60}\n")
    
    return jsonify({'received': True}), 200

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'secret_configured': bool(WEBHOOK_SECRET)}), 200

if __name__ == '__main__':
    print("🚀 FormFlow Webhook Test Server (Python)")
    print(f"Secret: {'configured' if WEBHOOK_SECRET else 'NOT SET'}")
    print("Listening on http://localhost:5123/webhook\n")
    app.run(host='0.0.0.0', port=5123, debug=True)
