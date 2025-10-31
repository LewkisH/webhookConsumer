# FormFlow Webhook Test Server (Node.js)

Minimal Express app to test FormFlow webhooks with signature verification.

## Setup

```bash
# Install dependencies
npm install

# Set your webhook secret
export WEBHOOK_SECRET="your-secret-from-formflow"

# Run the server
npm start
```

## Usage

The server will listen on `http://localhost:3123/webhook`

For local testing with FormFlow, use ngrok:
```bash
ngrok http 3123
```

Then use the ngrok URL in your FormFlow webhook subscription.

## Endpoints

- `POST /webhook` - Receives webhooks
- `GET /health` - Health check
