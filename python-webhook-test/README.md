# FormFlow Webhook Test Server (Python)

Minimal Flask app to test FormFlow webhooks with signature verification.

## Setup

```bash
# Install dependencies
pip install -r requirements.txt

# Set your webhook secret
export WEBHOOK_SECRET="your-secret-from-formflow"

# Run the server
python app.py
```

## Usage

The server will listen on `http://localhost:5123/webhook`

For local testing with FormFlow, use ngrok:
```bash
ngrok http 5123
```

Then use the ngrok URL in your FormFlow webhook subscription.

## Endpoints

- `POST /webhook` - Receives webhooks
- `GET /health` - Health check
