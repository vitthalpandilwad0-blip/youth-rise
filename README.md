# Zerox

Zerox is a frontend served by a small Node.js server. Sign-in requires both a Google account with a verified email and a phone OTP sent through Twilio Verify. The server only creates a session after validating Google's signed ID token and receiving Twilio's approved verification status.

## Run locally

1. Install Node.js 26 or newer.
2. Configure the Google OAuth consent screen in Google Cloud Console, adding test users if the app remains in testing. Create an OAuth 2.0 **Web application** client and add `http://localhost:3000/auth/google/callback` as an authorized redirect URI.
3. Create a Twilio Verify service and use its service SID with your Twilio account SID and auth token.
4. Copy `.env.example` values into your shell environment (do not commit secrets), replacing all provider credentials:

   ```powershell
   $env:GOOGLE_CLIENT_ID = "your-client-id"
   $env:GOOGLE_CLIENT_SECRET = "your-client-secret"
   $env:APP_BASE_URL = "http://localhost:3000"
   $env:GOOGLE_REDIRECT_URI = "http://localhost:3000/auth/google/callback"
   $env:TWILIO_ACCOUNT_SID = "your-twilio-account-sid"
   $env:TWILIO_AUTH_TOKEN = "your-twilio-auth-token"
   $env:TWILIO_VERIFY_SERVICE_SID = "your-twilio-verify-service-sid"
   npm start
   ```

5. Open `http://localhost:3000`. Visitors who are not signed in are sent to the login page; after Google and SMS verification, they continue to the document upload and print-request interface.

Google sign-in is followed by SMS verification at every login. The first successful OTP enrolls the phone number; later logins send the OTP to that saved number. Twilio enforces its own code expiry and delivery protections; Zerox also limits sends and locks repeated failed checks. Phone numbers are stored after successful verification, and OTPs are never stored. The server stores account identifiers and hashed session tokens in `data/zerox.sqlite`. It does not store Google passwords or OAuth access tokens. The browser receives a random, HttpOnly session cookie; the database stores only its SHA-256 hash. Sign-in uses state, nonce, and PKCE, validates the Google token signature and audience, and rejects accounts without a verified email.

## Deployment

Set `NODE_ENV=production`, use HTTPS, set `APP_BASE_URL` to the canonical HTTPS origin, and set `GOOGLE_REDIRECT_URI` to the exact HTTPS callback registered in Google Cloud Console. Configure Twilio Verify and production secrets through the deployment platform's secret manager. Production cookies are marked `Secure`. Keep provider credentials and the SQLite database private, back up the database securely, and use a persistent writable data directory. This starter is designed for one server instance: OAuth state is held in memory. Multi-instance deployments need shared storage for OAuth state, sessions, and OTP rate limits.

The print request form remains a frontend prototype: uploaded files are not sent to a print service, and print requests are stored in the user's browser. Google verifies the Google account and email ownership, while Twilio verifies control of the phone number; neither step proves a legal identity or that the account belongs to a particular real-world person. This starter does not include account recovery, email/phone changes, or a production email/contact workflow.
