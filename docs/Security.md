# 🛡️ Security Policy & Implementations

This document details the security model, configuration guidelines, and procedures for reporting vulnerabilities in CodeArena.

---

## 🔒 Reporting a Vulnerability

If you discover a security issue, please do not open a public issue. Instead, email a detailed report to the repository owners or security contacts listed in the project. We aim to review and address all reports within 48 hours.

---

## 🛠️ Security Architectures

### 1. HTTP Security Headers (Helmet)
CodeArena implements **Helmet** middleware in [server.ts](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/server.ts) to establish secure HTTP response headers.
* **Content Security Policy (CSP):** restrains scripts, stylesheets, and connection boundaries to authorized hosts. Specifically:
  * Only accepts images from Google Usercontent, GitHub, and Codeforces domains.
  * WebSockets connections (`ws:`, `wss:`) are constrained to authorized server endpoints.
* **HSTS (HTTP Strict Transport Security):** Enforces HTTPS usage in production for subdomains (`maxAge: 1 year`).
* **Frameguard:** Mitigates clickjacking attacks by blocking frame embeds (`action: deny`).
* **X-Powered-By:** Explicitly disabled to hide runtime platform information.

### 2. API Rate Limiting
To prevent brute-force attacks and resource exhaustion, CodeArena enforces rate limits using `express-rate-limit`:
* **Global API Limit:** Standard routes are restricted to a maximum of `100 requests per 15 minutes` per IP address.
* **Verification Limiter:** High-risk endpoints (such as Codeforces verification `/api/auth/codeforces/*`) are restricted to a maximum of `5 requests per 15 minutes` per IP address.
* **Auth Limiter:** Password login and registration routes are capped at a maximum of `15 requests per 15 minutes` per IP address.

### 3. Password Cryptography
* User credentials are encrypted using `bcryptjs` with `10` hash rounds.
* Plaintext credentials are never logged, stored, or transmitted in server events.

### 4. Cross-Origin Resource Sharing (CORS)
CORS checks are locked down to verified, authorized origins (`localhost:3000`, `localhost:5173`, and the specified `APP_URL`). Only requests with matching credentials are allowed.
