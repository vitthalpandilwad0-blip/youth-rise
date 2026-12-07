"use strict";

const {
  createHash,
  createPublicKey,
  randomBytes,
  timingSafeEqual,
  verify
} = require("node:crypto");
const { createServer: createHttpServer } = require("node:http");
const { mkdirSync, readFileSync, chmodSync } = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ROOT = __dirname;
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const OAUTH_STATE_TTL_MS = 5 * 60 * 1000;
const PHONE_CHALLENGE_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_WINDOW_MS = 60 * 60 * 1000;
const OTP_MAX_SENDS = 5;
const OTP_MAX_FAILURES = 5;
const OTP_LOCK_MS = 15 * 60 * 1000;
const MAX_BODY_BYTES = 4096;
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const TWILIO_VERIFY_BASE_URL = "https://verify.twilio.com/v2/Services";
const STATIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/login.html", "login.html"],
  ["/css/zerox.css", "css/zerox.css"],
  ["/js/zerox.js", "js/zerox.js"]
]);
const CONTENT_TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"]
]);

function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function parseCookies(header = "") {
  const cookies = new Map();
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator <= 0) continue;
    cookies.set(part.slice(0, separator).trim(), part.slice(separator + 1).trim());
  }
  return cookies;
}

function isCanonicalOrigin(value, production) {
  try {
    const url = new URL(value);
    const isHttp = url.protocol === "http:" || url.protocol === "https:";
    return isHttp && url.origin === value.replace(/\/$/, "") && (!production || url.protocol === "https:");
  } catch {
    return false;
  }
}

function readOAuthConfig(env) {
  const production = env.NODE_ENV === "production";
  const appBaseUrl = typeof env.APP_BASE_URL === "string" ? env.APP_BASE_URL.replace(/\/$/, "") : "";
  const redirectUri = typeof env.GOOGLE_REDIRECT_URI === "string" ? env.GOOGLE_REDIRECT_URI : "";
  const clientId = typeof env.GOOGLE_CLIENT_ID === "string" ? env.GOOGLE_CLIENT_ID.trim() : "";
  const clientSecret = typeof env.GOOGLE_CLIENT_SECRET === "string" ? env.GOOGLE_CLIENT_SECRET.trim() : "";
  const twilioAccountSid = typeof env.TWILIO_ACCOUNT_SID === "string" ? env.TWILIO_ACCOUNT_SID.trim() : "";
  const twilioAuthToken = typeof env.TWILIO_AUTH_TOKEN === "string" ? env.TWILIO_AUTH_TOKEN.trim() : "";
  const twilioVerifyServiceSid = typeof env.TWILIO_VERIFY_SERVICE_SID === "string" ? env.TWILIO_VERIFY_SERVICE_SID.trim() : "";
  let validRedirect = false;

  if (appBaseUrl && redirectUri && isCanonicalOrigin(appBaseUrl, production)) {
    try {
      const callback = new URL(redirectUri);
      validRedirect = callback.origin === appBaseUrl &&
        callback.pathname === "/auth/google/callback" &&
        !callback.search &&
        !callback.hash &&
        (!production || callback.protocol === "https:");
    } catch {
      validRedirect = false;
    }
  }

  const googleEnabled = Boolean(clientId && clientSecret && validRedirect);
  const phoneEnabled = /^AC[0-9a-f]{32}$/i.test(twilioAccountSid) &&
    twilioAuthToken.length > 0 &&
    /^VA[0-9a-f]{32}$/i.test(twilioVerifyServiceSid);
  return {
    appBaseUrl,
    appOrigin: appBaseUrl || null,
    clientId,
    clientSecret,
    redirectUri,
    googleEnabled,
    phoneEnabled,
    enabled: googleEnabled && phoneEnabled,
    twilioAccountSid,
    twilioAuthToken,
    twilioVerifyServiceSid
  };
}

function sessionCookieName(secure) {
  return secure ? "__Host-zerox_session" : "zerox_session";
}

function oauthCookieName(secure) {
  return secure ? "__Host-zerox_oauth_state" : "zerox_oauth_state";
}

function challengeCookieName(secure) {
  return secure ? "__Host-zerox_auth_challenge" : "zerox_auth_challenge";
}

function cookieValue(name, value, { path: cookiePath = "/", maxAge, secure }) {
  const attributes = [
    `${name}=${value}`,
    `Path=${cookiePath}`,
    "HttpOnly",
    "SameSite=Lax"
  ];
  if (maxAge !== undefined) attributes.push(`Max-Age=${maxAge}`);
  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

function addSecurityHeaders(response, secure) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  response.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' data:"
  );
  if (secure) response.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
}

function sendJson(response, status, value) {
  const body = JSON.stringify(value);
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  response.end(body);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    const declaredLength = Number(request.headers["content-length"] || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      request.resume();
      reject(Object.assign(new Error("Request body is too large."), { status: 413 }));
      return;
    }

    let size = 0;
    let tooLarge = false;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
      } else if (!tooLarge) {
        chunks.push(chunk);
      }
    });
    request.on("end", () => {
      if (tooLarge) {
        reject(Object.assign(new Error("Request body is too large."), { status: 413 }));
        return;
      }
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (!body || typeof body !== "object" || Array.isArray(body)) {
          throw new Error("Request body must be an object.");
        }
        resolve(body);
      } catch {
        reject(Object.assign(new Error("Request body must be valid JSON."), { status: 400 }));
      }
    });
    request.on("error", reject);
  });
}

function redirectToLogin(response, error, cookies = []) {
  response.writeHead(302, {
    "Cache-Control": "no-store",
    Location: `/login.html?error=${encodeURIComponent(error)}`,
    ...(cookies.length ? { "Set-Cookie": cookies } : {})
  });
  response.end();
}

function makeDatabase(dbPath) {
  if (dbPath !== ":memory:") {
    mkdirSync(path.dirname(dbPath), { recursive: true, mode: 0o700 });
    if (process.platform !== "win32") chmodSync(path.dirname(dbPath), 0o700);
  }
  const database = new DatabaseSync(dbPath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      google_sub TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL,
      phone_number TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS auth_challenges (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_challenges_expiry ON auth_challenges(expires_at);
    CREATE TABLE IF NOT EXISTS otp_rate_limits (
      rate_key TEXT PRIMARY KEY,
      window_start INTEGER NOT NULL,
      send_count INTEGER NOT NULL,
      last_sent_at INTEGER NOT NULL,
      failed_attempts INTEGER NOT NULL,
      locked_until INTEGER NOT NULL
    );
  `);
  const userColumns = database.prepare("PRAGMA table_info(users)").all();
  if (!userColumns.some((column) => column.name === "phone_number")) {
    database.exec("ALTER TABLE users ADD COLUMN phone_number TEXT");
  }
  database.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_phone_number ON users(phone_number) WHERE phone_number IS NOT NULL");
  return database;
}

async function verifyGoogleIdToken(idToken, expectedNonce, config, fetchImpl, keyCache) {
  const parts = idToken.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("Invalid Google identity token.");

  let header;
  let claims;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new Error("Invalid Google identity token.");
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string") {
    throw new Error("Unsupported Google identity token.");
  }

  const getKeys = async (refresh = false) => {
    if (!refresh && keyCache.keys && keyCache.expiresAt > Date.now()) return keyCache.keys;
    const response = await fetchImpl(GOOGLE_KEYS_URL, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Could not retrieve Google's signing keys.");
    const body = await response.json();
    if (!Array.isArray(body.keys)) throw new Error("Invalid Google signing-key response.");
    const cacheControl = response.headers.get("cache-control") || "";
    const maxAge = Number(cacheControl.match(/max-age=(\d+)/i)?.[1] || 300);
    keyCache.keys = body.keys;
    keyCache.expiresAt = Date.now() + Math.min(maxAge, 3600) * 1000;
    return keyCache.keys;
  };

  let jwk = (await getKeys()).find((key) => key.kid === header.kid);
  if (!jwk) jwk = (await getKeys(true)).find((key) => key.kid === header.kid);
  if (!jwk || jwk.kty !== "RSA" || (jwk.use && jwk.use !== "sig") || (jwk.alg && jwk.alg !== "RS256")) {
    throw new Error("Google signing key was not found.");
  }
  const signature = Buffer.from(parts[2], "base64url");
  const signedData = Buffer.from(`${parts[0]}.${parts[1]}`);
  if (!verify("RSA-SHA256", signedData, createPublicKey({ key: jwk, format: "jwk" }), signature)) {
    throw new Error("Google identity token signature is invalid.");
  }

  const now = Math.floor(Date.now() / 1000);
  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) ||
      !audience.includes(config.clientId) ||
      ((audience.length > 1 || claims.azp !== undefined) && claims.azp !== config.clientId) ||
      typeof claims.exp !== "number" || claims.exp <= now ||
      typeof claims.iat !== "number" || claims.iat > now + 60 || now - claims.iat > 600 ||
      (typeof claims.nbf === "number" && claims.nbf > now) ||
      !safeEqual(claims.nonce, expectedNonce) ||
      claims.email_verified !== true ||
      typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 255 ||
      typeof claims.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claims.email)) {
    throw new Error("Google identity claims failed validation.");
  }
  const name = typeof claims.name === "string" ? claims.name.trim().slice(0, 100) : "";
  return {
    googleSub: claims.sub,
    email: claims.email.trim().toLowerCase(),
    name: name || claims.email.split("@")[0]
  };
}

function createServer(options = {}) {
  const env = options.env || process.env;
  const config = readOAuthConfig(env);
  const secure = env.NODE_ENV === "production";
  const dbPath = options.dbPath || env.DATABASE_PATH || path.join(ROOT, "data", "zerox.sqlite");
  const database = makeDatabase(dbPath);
  const fetchImpl = options.fetchImpl || fetch;
  const logger = options.logger || console;
  const oauthTransactions = new Map();
  const keyCache = { keys: null, expiresAt: 0 };
  let lastCleanup = 0;

  const expireSessions = () => {
    const now = Date.now();
    if (now - lastCleanup < 60_000) return;
    database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
    lastCleanup = now;
  };

  const getSession = (request) => {
    const token = parseCookies(request.headers.cookie).get(sessionCookieName(secure));
    return token
      ? database.prepare(`
        SELECT users.email, users.name, users.phone_number
        FROM sessions JOIN users ON users.id = sessions.user_id
        WHERE sessions.token_hash = ? AND sessions.expires_at > ?
      `).get(digest(token), Date.now())
      : null;
  };

  const issueSession = (userId) => {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
    database.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(digest(token), userId, expiresAt);
    return cookieValue(sessionCookieName(secure), token, {
      maxAge: SESSION_TTL_SECONDS,
      secure
    });
  };

  const clearSessionCookie = () => cookieValue(sessionCookieName(secure), "", {
    maxAge: 0,
    secure
  });
  const clearOAuthCookie = () => cookieValue(oauthCookieName(secure), "", {
    maxAge: 0,
    secure
  });
  const clearChallengeCookie = () => cookieValue(challengeCookieName(secure), "", {
    maxAge: 0,
    secure
  });
  const issuePhoneChallenge = (userId) => {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = Date.now() + PHONE_CHALLENGE_TTL_MS;
    database.prepare("INSERT INTO auth_challenges (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(digest(token), userId, expiresAt);
    return cookieValue(challengeCookieName(secure), token, {
      maxAge: Math.floor(PHONE_CHALLENGE_TTL_MS / 1000),
      secure
    });
  };
  const getPhoneChallenge = (request) => {
    const token = parseCookies(request.headers.cookie).get(challengeCookieName(secure));
    if (!token) return null;
    const challenge = database.prepare(`
      SELECT auth_challenges.token_hash, users.id, users.email, users.phone_number
      FROM auth_challenges JOIN users ON users.id = auth_challenges.user_id
      WHERE auth_challenges.token_hash = ? AND auth_challenges.expires_at > ?
    `).get(digest(token), Date.now());
    return challenge || null;
  };
  const otpRateKeys = (userId, phoneNumber) => [`user:${userId}`, `phone:${digest(phoneNumber)}`];
  const reserveOtpSend = (userId, phoneNumber) => {
    const now = Date.now();
    const keys = otpRateKeys(userId, phoneNumber);
    database.exec("BEGIN IMMEDIATE");
    try {
      const readLimit = database.prepare("SELECT * FROM otp_rate_limits WHERE rate_key = ?");
      for (const key of keys) {
        const row = readLimit.get(key);
        if (row && row.locked_until > now) {
          throw Object.assign(new Error("Too many incorrect verification attempts."), { status: 429 });
        }
        if (row && row.last_sent_at > now - OTP_COOLDOWN_MS) {
          throw Object.assign(new Error("Please wait before requesting another code."), { status: 429 });
        }
        const windowStart = row && now - row.window_start < OTP_WINDOW_MS ? row.window_start : now;
        const sendCount = row && windowStart === row.window_start ? row.send_count : 0;
        if (sendCount >= OTP_MAX_SENDS) {
          throw Object.assign(new Error("Too many verification codes requested."), { status: 429 });
        }
      }
      const upsert = database.prepare(`
        INSERT INTO otp_rate_limits (rate_key, window_start, send_count, last_sent_at, failed_attempts, locked_until)
        VALUES (?, ?, 1, ?, 0, 0)
        ON CONFLICT(rate_key) DO UPDATE SET
          window_start = CASE
            WHEN excluded.window_start != otp_rate_limits.window_start THEN excluded.window_start
            ELSE otp_rate_limits.window_start
          END,
          send_count = CASE
            WHEN excluded.window_start != otp_rate_limits.window_start THEN 1
            ELSE otp_rate_limits.send_count + 1
          END,
          last_sent_at = excluded.last_sent_at,
          failed_attempts = CASE
            WHEN otp_rate_limits.locked_until > 0 AND otp_rate_limits.locked_until <= excluded.last_sent_at THEN 0
            ELSE otp_rate_limits.failed_attempts
          END,
          locked_until = CASE
            WHEN otp_rate_limits.locked_until <= excluded.last_sent_at THEN 0
            ELSE otp_rate_limits.locked_until
          END
      `);
      for (const key of keys) {
        const row = readLimit.get(key);
        const windowStart = row && now - row.window_start < OTP_WINDOW_MS ? row.window_start : now;
        upsert.run(key, windowStart, now);
      }
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
  };
  const assertOtpNotLocked = (userId, phoneNumber) => {
    const now = Date.now();
    const readLimit = database.prepare("SELECT locked_until, last_sent_at FROM otp_rate_limits WHERE rate_key = ?");
    for (const key of otpRateKeys(userId, phoneNumber)) {
      const row = readLimit.get(key);
      if (!row || now - row.last_sent_at > PHONE_CHALLENGE_TTL_MS) {
        throw Object.assign(new Error("Request a new verification code first."), { status: 400 });
      }
      if (row && row.locked_until > now) {
        throw Object.assign(new Error("Too many incorrect verification attempts."), { status: 429 });
      }
    }
  };
  const recordOtpFailure = (userId, phoneNumber) => {
    const now = Date.now();
    database.exec("BEGIN IMMEDIATE");
    try {
      const update = database.prepare(`
        UPDATE otp_rate_limits
        SET failed_attempts = failed_attempts + 1,
            locked_until = CASE
              WHEN failed_attempts + 1 >= ? THEN ?
              ELSE locked_until
            END
        WHERE rate_key = ?
      `);
      for (const key of otpRateKeys(userId, phoneNumber)) {
        update.run(OTP_MAX_FAILURES, now + OTP_LOCK_MS, key);
      }
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
  };
  const recordOtpSuccess = (userId, phoneNumber) => {
    const reset = database.prepare("UPDATE otp_rate_limits SET failed_attempts = 0, locked_until = 0 WHERE rate_key = ?");
    for (const key of otpRateKeys(userId, phoneNumber)) reset.run(key);
  };
  const sendTwilioRequest = async (endpoint, body) => {
    const credentials = Buffer.from(`${config.twilioAccountSid}:${config.twilioAuthToken}`).toString("base64");
    const response = await fetchImpl(
      `${TWILIO_VERIFY_BASE_URL}/${config.twilioVerifyServiceSid}/${endpoint}`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams(body),
        signal: AbortSignal.timeout(8000)
      }
    );
    if (!response.ok) {
      if (endpoint === "VerificationCheck" && [400, 404].includes(response.status)) return { status: "pending" };
      logger.error("Twilio Verify request failed.", `HTTP ${response.status}`);
      throw Object.assign(new Error("Phone verification service is unavailable."), { status: 502 });
    }
    return response.json();
  };
  const requireSameOrigin = (request) => Boolean(config.appOrigin && request.headers.origin === config.appOrigin);
  const getPhoneNumber = (challenge, body) => {
    const phoneNumber = challenge.phone_number || body.phoneNumber;
    if (typeof phoneNumber !== "string" || !/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
      throw Object.assign(new Error("Enter a phone number in international format, such as +14155550123."), { status: 400 });
    }
    return phoneNumber;
  };
  const maskPhoneNumber = (phoneNumber) => phoneNumber
    ? `${phoneNumber.slice(0, 3)}${"*".repeat(Math.max(1, phoneNumber.length - 7))}${phoneNumber.slice(-4)}`
    : null;

  const handleOAuthStart = (request, response) => {
    if (!config.enabled) {
      redirectToLogin(response, "configuration");
      return;
    }
    if (request.headers["sec-fetch-site"] === "cross-site") {
      redirectToLogin(response, "signin");
      return;
    }
    const now = Date.now();
    for (const [state, transaction] of oauthTransactions) {
      if (transaction.expiresAt <= now) oauthTransactions.delete(state);
    }
    if (oauthTransactions.size >= 1000) {
      redirectToLogin(response, "signin");
      return;
    }

    const state = randomBytes(32).toString("base64url");
    const nonce = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    oauthTransactions.set(state, { nonce, verifier, expiresAt: now + OAUTH_STATE_TTL_MS });

    const authorization = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorization.searchParams.set("client_id", config.clientId);
    authorization.searchParams.set("redirect_uri", config.redirectUri);
    authorization.searchParams.set("response_type", "code");
    authorization.searchParams.set("scope", "openid email profile");
    authorization.searchParams.set("state", state);
    authorization.searchParams.set("nonce", nonce);
    authorization.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
    authorization.searchParams.set("code_challenge_method", "S256");
    authorization.searchParams.set("prompt", "select_account");

    response.writeHead(302, {
      "Cache-Control": "no-store",
      Location: authorization.toString(),
      "Set-Cookie": cookieValue(oauthCookieName(secure), state, {
        maxAge: Math.floor(OAUTH_STATE_TTL_MS / 1000),
        secure
      })
    });
    response.end();
  };

  const handleOAuthCallback = async (request, response, requestUrl) => {
    if (!config.enabled) {
      redirectToLogin(response, "configuration", [clearOAuthCookie()]);
      return;
    }
    const cookies = parseCookies(request.headers.cookie);
    const state = requestUrl.searchParams.get("state") || "";
    const stateCookie = cookies.get(oauthCookieName(secure)) || "";
    const transaction = oauthTransactions.get(state);
    if (!state || !transaction || transaction.expiresAt <= Date.now() || !safeEqual(state, stateCookie)) {
      if (state) oauthTransactions.delete(state);
      redirectToLogin(response, "signin", [clearOAuthCookie()]);
      return;
    }
    oauthTransactions.delete(state);

    if (requestUrl.searchParams.has("error")) {
      redirectToLogin(response, "signin", [clearOAuthCookie()]);
      return;
    }
    const code = requestUrl.searchParams.get("code");
    if (!code) {
      redirectToLogin(response, "signin", [clearOAuthCookie()]);
      return;
    }

    try {
      const tokenResponse = await fetchImpl(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: config.clientId,
          client_secret: config.clientSecret,
          redirect_uri: config.redirectUri,
          grant_type: "authorization_code",
          code_verifier: transaction.verifier
        }),
        signal: AbortSignal.timeout(8000)
      });
      if (!tokenResponse.ok) throw new Error("Google authorization-code exchange failed.");
      const tokenBody = await tokenResponse.json();
      if (typeof tokenBody.id_token !== "string") throw new Error("Google did not return an identity token.");

      const identity = await verifyGoogleIdToken(tokenBody.id_token, transaction.nonce, config, fetchImpl, keyCache);
      const userId = randomBytes(16).toString("hex");
      database.prepare(`
        INSERT INTO users (id, google_sub, email, name, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name
      `).run(userId, identity.googleSub, identity.email, identity.name, Date.now());
      const user = database.prepare("SELECT id FROM users WHERE google_sub = ?").get(identity.googleSub);
      database.prepare("DELETE FROM auth_challenges WHERE expires_at <= ?").run(Date.now());
      const challengeCookie = issuePhoneChallenge(user.id);
      response.writeHead(302, {
        "Cache-Control": "no-store",
        Location: `${config.appBaseUrl}/login.html?step=phone`,
        "Set-Cookie": [challengeCookie, clearOAuthCookie()]
      });
      response.end();
    } catch (error) {
      logger.error("Google sign-in failed.", error instanceof Error ? error.message : "Unknown error");
      redirectToLogin(response, "signin", [clearOAuthCookie()]);
    }
  };

  const handleRequest = async (request, response) => {
    addSecurityHeaders(response, secure);
    const requestUrl = new URL(request.url, "http://localhost");
    const method = request.method || "GET";

    if (method === "GET" && requestUrl.pathname === "/api/config") {
      sendJson(response, 200, {
        googleSignInEnabled: config.googleEnabled,
        phoneVerificationEnabled: config.phoneEnabled,
        signInEnabled: config.enabled
      });
      return;
    }
    if (method === "GET" && requestUrl.pathname === "/api/session") {
      expireSessions();
      const session = getSession(request);
      sendJson(response, 200, {
        user: session ? {
          email: session.email,
          name: session.name,
          provider: "Google",
          emailVerified: true,
          phoneVerified: Boolean(session.phone_number)
        } : null
      });
      return;
    }
    if (method === "POST" && requestUrl.pathname === "/api/logout") {
      if (!requireSameOrigin(request)) {
        sendJson(response, 403, { error: "Request origin was not accepted." });
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      const token = cookies.get(sessionCookieName(secure));
      if (token) database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(digest(token));
      const challengeToken = cookies.get(challengeCookieName(secure));
      if (challengeToken) {
        database.prepare("DELETE FROM auth_challenges WHERE token_hash = ?").run(digest(challengeToken));
      }
      response.writeHead(204, {
        "Cache-Control": "no-store",
        "Set-Cookie": [clearSessionCookie(), clearChallengeCookie()]
      });
      response.end();
      return;
    }
    if (method === "GET" && requestUrl.pathname === "/api/phone/status") {
      const challenge = getPhoneChallenge(request);
      if (!challenge) {
        sendJson(response, 401, { error: "Your sign-in has expired. Please sign in with Google again." });
        return;
      }
      sendJson(response, 200, {
        email: challenge.email,
        hasPhoneNumber: Boolean(challenge.phone_number),
        maskedPhone: maskPhoneNumber(challenge.phone_number)
      });
      return;
    }
    if (method === "POST" && requestUrl.pathname === "/api/phone/send") {
      if (!requireSameOrigin(request) || request.headers["sec-fetch-site"] === "cross-site") {
        sendJson(response, 403, { error: "Request origin was not accepted." });
        return;
      }
      if (!request.headers["content-type"]?.startsWith("application/json")) {
        sendJson(response, 415, { error: "Send phone verification data as JSON." });
        return;
      }
      try {
        const body = await readJsonBody(request);
        const challenge = getPhoneChallenge(request);
        if (!challenge) {
          sendJson(response, 401, { error: "Your sign-in has expired. Please sign in with Google again." });
          return;
        }
        if (!config.phoneEnabled) {
          sendJson(response, 503, { error: "Phone verification is not configured." });
          return;
        }
        const phoneNumber = getPhoneNumber(challenge, body);
        reserveOtpSend(challenge.id, phoneNumber);
        const result = await sendTwilioRequest("Verifications", { To: phoneNumber, Channel: "sms" });
        if (result.status !== "pending") throw Object.assign(new Error("Phone verification could not be started."), { status: 502 });
        sendJson(response, 200, { sent: true, maskedPhone: maskPhoneNumber(phoneNumber) });
      } catch (error) {
        const status = error.status || 502;
        const message = status === 400 || status === 429
          ? error.message
          : "Could not send a verification code right now. Please try again later.";
        if (status >= 500) logger.error("Could not start phone verification.", error instanceof Error ? error.message : "Unknown error");
        sendJson(response, status, { error: message });
      }
      return;
    }
    if (method === "POST" && requestUrl.pathname === "/api/phone/verify") {
      if (!requireSameOrigin(request) || request.headers["sec-fetch-site"] === "cross-site") {
        sendJson(response, 403, { error: "Request origin was not accepted." });
        return;
      }
      if (!request.headers["content-type"]?.startsWith("application/json")) {
        sendJson(response, 415, { error: "Send phone verification data as JSON." });
        return;
      }
      try {
        const body = await readJsonBody(request);
        const challenge = getPhoneChallenge(request);
        if (!challenge) {
          sendJson(response, 401, { error: "Your sign-in has expired. Please sign in with Google again." });
          return;
        }
        if (!config.phoneEnabled) {
          sendJson(response, 503, { error: "Phone verification is not configured." });
          return;
        }
        const phoneNumber = getPhoneNumber(challenge, body);
        const code = typeof body.code === "string" ? body.code.trim() : "";
        if (!/^\d{4,10}$/.test(code)) {
          sendJson(response, 400, { error: "Enter the verification code from your SMS." });
          return;
        }
        assertOtpNotLocked(challenge.id, phoneNumber);
        const result = await sendTwilioRequest("VerificationCheck", { To: phoneNumber, Code: code });
        if (result.status !== "approved") {
          recordOtpFailure(challenge.id, phoneNumber);
          sendJson(response, 400, { error: "That code could not be verified. Check it and try again." });
          return;
        }

        database.exec("BEGIN IMMEDIATE");
        let sessionCookie;
        try {
          database.prepare("UPDATE users SET phone_number = ? WHERE id = ? AND phone_number IS NULL")
            .run(phoneNumber, challenge.id);
          const user = database.prepare("SELECT id, email, name, phone_number FROM users WHERE id = ?")
            .get(challenge.id);
          if (!user || user.phone_number !== phoneNumber) {
            throw Object.assign(new Error("That phone number cannot be linked to this account."), { status: 409 });
          }
          recordOtpSuccess(challenge.id, phoneNumber);
          database.prepare("DELETE FROM auth_challenges WHERE token_hash = ?").run(challenge.token_hash);
          expireSessions();
          sessionCookie = issueSession(challenge.id);
          database.exec("COMMIT");
          response.writeHead(200, {
            "Cache-Control": "no-store",
            "Set-Cookie": [sessionCookie, clearChallengeCookie()],
            "Content-Type": "application/json; charset=utf-8"
          });
          response.end(JSON.stringify({
            user: { email: user.email, name: user.name, provider: "Google", emailVerified: true, phoneVerified: true }
          }));
        } catch (error) {
          database.exec("ROLLBACK");
          throw error;
        }
      } catch (error) {
        const status = error.status || 502;
        const message = status === 400 || status === 429 || status === 409
          ? error.message
          : "Could not verify that code right now. Please try again later.";
        if (status >= 500) logger.error("Could not verify phone OTP.", error instanceof Error ? error.message : "Unknown error");
        sendJson(response, status, { error: message });
      }
      return;
    }
    if (method === "GET" && requestUrl.pathname === "/auth/google/start") {
      handleOAuthStart(request, response);
      return;
    }
    if (method === "GET" && requestUrl.pathname === "/auth/google/callback") {
      await handleOAuthCallback(request, response, requestUrl);
      return;
    }
    if (method !== "GET") {
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }
    const relativePath = STATIC_FILES.get(requestUrl.pathname);
    if (!relativePath) {
      response.writeHead(404, { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    if (requestUrl.pathname === "/" || requestUrl.pathname === "/index.html") {
      expireSessions();
      if (!getSession(request)) {
        response.writeHead(302, { "Cache-Control": "no-store", Location: "/login.html" });
        response.end();
        return;
      }
    }
    const filePath = path.join(ROOT, relativePath);
    try {
      const body = readFileSync(filePath);
      response.writeHead(200, {
        "Cache-Control": "no-cache",
        "Content-Length": body.length,
        "Content-Type": CONTENT_TYPES.get(path.extname(filePath))
      });
      response.end(body);
    } catch (error) {
      logger.error("Could not read a static site file.", error instanceof Error ? error.message : "Unknown error");
      response.writeHead(500, { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" });
      response.end("The page could not be served.");
    }
  };

  const server = createHttpServer((request, response) => {
    void handleRequest(request, response).catch((error) => {
      logger.error("Request failed.", error instanceof Error ? error.message : "Unknown error");
      if (!response.headersSent) sendJson(response, 500, { error: "The request could not be completed." });
      else response.destroy();
    });
  });
  server.on("close", () => database.close());
  return server;
}

if (require.main === module) {
  const server = createServer();
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "0.0.0.0";
  server.listen(port, host, () => {
    console.log(`Zerox listening on http://localhost:${port}`);
  });
}

module.exports = { createServer };
