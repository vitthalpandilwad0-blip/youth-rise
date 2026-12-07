"use strict";

const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { generateKeyPairSync, sign } = require("node:crypto");
const { createServer } = require("../server");

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicJwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };
let expectedNonce = "";
let verifiedEmail = true;
const otpCode = "481526";
let origin;
let server;

const env = {
  NODE_ENV: "production",
  APP_BASE_URL: "https://zerox.example",
  GOOGLE_CLIENT_ID: "test-client-id",
  GOOGLE_CLIENT_SECRET: "test-client-secret",
  GOOGLE_REDIRECT_URI: "https://zerox.example/auth/google/callback",
  TWILIO_ACCOUNT_SID: `AC${"a".repeat(32)}`,
  TWILIO_AUTH_TOKEN: "test-twilio-token",
  TWILIO_VERIFY_SERVICE_SID: `VA${"b".repeat(32)}`
};
const fakeFetch = async (url, options = {}) => {
  if (String(url) === "https://oauth2.googleapis.com/token") {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-key", typ: "JWT" })).toString("base64url");
    const claims = Buffer.from(JSON.stringify({
      iss: "https://accounts.google.com",
      aud: env.GOOGLE_CLIENT_ID,
      sub: "google-account-123",
      email: "zerox.user@example.com",
      email_verified: verifiedEmail,
      name: "Zerox User",
      nonce: expectedNonce,
      iat: now,
      exp: now + 300
    })).toString("base64url");
    const content = `${header}.${claims}`;
    const signature = sign("RSA-SHA256", Buffer.from(content), privateKey).toString("base64url");
    return new Response(JSON.stringify({ id_token: `${content}.${signature}` }), { status: 200 });
  }
  if (String(url) === "https://www.googleapis.com/oauth2/v3/certs") {
    return new Response(JSON.stringify({ keys: [publicJwk] }), {
      status: 200,
      headers: { "Cache-Control": "public, max-age=300" }
    });
  }
  if (String(url) === `https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/Verifications`) {
    assert.match(options.headers.Authorization, /^Basic /);
    const form = new URLSearchParams(options.body);
    assert.equal(form.get("Channel"), "sms");
    return new Response(JSON.stringify({ status: "pending" }), { status: 201 });
  }
  if (String(url) === `https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`) {
    assert.match(options.headers.Authorization, /^Basic /);
    const form = new URLSearchParams(options.body);
    return new Response(JSON.stringify({
      status: form.get("Code") === otpCode ? "approved" : "pending"
    }), { status: 200 });
  }
  throw new Error("Unexpected external request in test.");
};

before(async () => {
  server = createServer({ dbPath: ":memory:", env, fetchImpl: fakeFetch, logger: { error() {} } });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("Google sign-in verifies a Google email and issues a secure server-side session", async () => {
  const start = await fetch(`${origin}/auth/google/start`, { redirect: "manual" });
  assert.equal(start.status, 302);
  assert.match(start.headers.get("set-cookie"), /HttpOnly/);
  assert.match(start.headers.get("set-cookie"), /Secure/);
  assert.match(start.headers.get("set-cookie"), /SameSite=Lax/);

  const authorization = new URL(start.headers.get("location"));
  assert.equal(authorization.origin, "https://accounts.google.com");
  assert.equal(authorization.searchParams.get("code_challenge_method"), "S256");
  assert.ok(authorization.searchParams.get("nonce"));
  expectedNonce = authorization.searchParams.get("nonce");

  const stateCookie = start.headers.get("set-cookie").split(";")[0];
  const callback = await fetch(
    `${origin}/auth/google/callback?state=${encodeURIComponent(authorization.searchParams.get("state"))}&code=one-time-code`,
    { headers: { Cookie: stateCookie }, redirect: "manual" }
  );
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get("location"), `${env.APP_BASE_URL}/login.html?step=phone`);
  const challengeCookie = callback.headers.getSetCookie().find((cookie) => cookie.startsWith("__Host-zerox_auth_challenge="));
  assert.ok(challengeCookie);
  assert.match(challengeCookie, /HttpOnly/);
  assert.match(challengeCookie, /Secure/);
  assert.match(challengeCookie, /SameSite=Lax/);

  const challengeCookieValue = challengeCookie.split(";")[0];
  const beforePhoneOtp = await fetch(`${origin}/api/session`);
  assert.deepEqual(await beforePhoneOtp.json(), { user: null });
  const phoneStatus = await fetch(`${origin}/api/phone/status`, { headers: { Cookie: challengeCookieValue } });
  assert.deepEqual(await phoneStatus.json(), {
    email: "zerox.user@example.com",
    hasPhoneNumber: false,
    maskedPhone: null
  });
  const sendCode = await fetch(`${origin}/api/phone/send`, {
    method: "POST",
    headers: {
      Origin: env.APP_BASE_URL,
      Cookie: challengeCookieValue,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ phoneNumber: "+14155550123" })
  });
  assert.equal(sendCode.status, 200);
  assert.deepEqual(await sendCode.json(), { sent: true, maskedPhone: "+14*****0123" });
  const repeatSend = await fetch(`${origin}/api/phone/send`, {
    method: "POST",
    headers: {
      Origin: env.APP_BASE_URL,
      Cookie: challengeCookieValue,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ phoneNumber: "+14155550123" })
  });
  assert.equal(repeatSend.status, 429);

  const invalidCode = await fetch(`${origin}/api/phone/verify`, {
    method: "POST",
    headers: {
      Origin: env.APP_BASE_URL,
      Cookie: challengeCookieValue,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ phoneNumber: "+14155550123", code: "111111" })
  });
  assert.equal(invalidCode.status, 400);

  const verifyCode = await fetch(`${origin}/api/phone/verify`, {
    method: "POST",
    headers: {
      Origin: env.APP_BASE_URL,
      Cookie: challengeCookieValue,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ phoneNumber: "+14155550123", code: otpCode })
  });
  assert.equal(verifyCode.status, 200);
  const sessionCookie = verifyCode.headers.getSetCookie().find((cookie) => cookie.startsWith("__Host-zerox_session="));
  assert.ok(sessionCookie);
  assert.match(sessionCookie, /HttpOnly/);
  assert.match(sessionCookie, /Secure/);
  assert.match(sessionCookie, /SameSite=Lax/);

  const session = await fetch(`${origin}/api/session`, { headers: { Cookie: sessionCookie.split(";")[0] } });
  assert.deepEqual(await session.json(), {
    user: {
      email: "zerox.user@example.com",
      name: "Zerox User",
      provider: "Google",
      emailVerified: true,
      phoneVerified: true
    }
  });
  const printInterface = await fetch(`${origin}/`, {
    headers: { Cookie: sessionCookie.split(";")[0] }
  });
  assert.equal(printInterface.status, 200);
  assert.match(await printInterface.text(), /id="printOrderForm"/);

  const logout = await fetch(`${origin}/api/logout`, {
    method: "POST",
    headers: {
      Origin: env.APP_BASE_URL,
      Cookie: sessionCookie.split(";")[0]
    }
  });
  assert.equal(logout.status, 204);
  const loggedOut = await fetch(`${origin}/api/session`, { headers: { Cookie: sessionCookie.split(";")[0] } });
  assert.deepEqual(await loggedOut.json(), { user: null });
});

test("print request interface redirects unauthenticated visitors to login", async () => {
  for (const pathname of ["/", "/index.html"]) {
    const response = await fetch(`${origin}${pathname}`, { redirect: "manual" });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/login.html");
  }
  const loginPage = await fetch(`${origin}/login.html`);
  assert.equal(loginPage.status, 200);
});

test("static server does not expose backend files and rejects cross-origin logout", async () => {
  const config = await fetch(`${origin}/api/config`);
  assert.deepEqual(await config.json(), {
    googleSignInEnabled: true,
    phoneVerificationEnabled: true,
    signInEnabled: true
  });
  assert.equal(config.headers.get("x-content-type-options"), "nosniff");
  assert.match(config.headers.get("content-security-policy"), /frame-ancestors 'none'/);

  const serverSource = await fetch(`${origin}/server.js`);
  assert.equal(serverSource.status, 404);
  const databasePath = await fetch(`${origin}/data/zerox.sqlite`);
  assert.equal(databasePath.status, 404);

  const logout = await fetch(`${origin}/api/logout`, {
    method: "POST",
    headers: { Origin: "https://attacker.example" }
  });
  assert.equal(logout.status, 403);
});

test("Google sign-in does not start from a cross-site navigation", async () => {
  const response = await fetch(`${origin}/auth/google/start`, {
    headers: { "Sec-Fetch-Site": "cross-site" },
    redirect: "manual"
  });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/login.html?error=signin");
  assert.equal(response.headers.get("set-cookie"), null);
});

test("Google sign-in rejects accounts whose email is not verified", async () => {
  const start = await fetch(`${origin}/auth/google/start`, { redirect: "manual" });
  const authorization = new URL(start.headers.get("location"));
  expectedNonce = authorization.searchParams.get("nonce");
  verifiedEmail = false;

  const callback = await fetch(
    `${origin}/auth/google/callback?state=${encodeURIComponent(authorization.searchParams.get("state"))}&code=unverified-code`,
    {
      headers: { Cookie: start.headers.get("set-cookie").split(";")[0] },
      redirect: "manual"
    }
  );
  verifiedEmail = true;
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get("location"), "/login.html?error=signin");

  const session = await fetch(`${origin}/api/session`);
  assert.deepEqual(await session.json(), { user: null });
});
