# 🔐 Authentication Flow & Architecture

This document describes the design, implementation, and security models of CodeArena's authentication systems.

---

## 🔑 Authentication Methods

CodeArena supports three distinct authentication pathways:
1. **Local Accounts:** Secure username/password storage. Passwords are encrypted using `bcryptjs` with a cost factor of `10` rounds.
2. **Social Single Sign-On (SSO):** Google OAuth 2.0 and GitHub OAuth Integration.
3. **Passwordless Codeforces Login:** Binds a user's Codeforces handle directly by verifying their profile information.

---

## 🛰️ JWT Token Model & Storage

All authorized API communication uses JSON Web Tokens (JWT).
* **Generation:** Tokens are signed using the `JWT_SECRET` key and are configured to expire after `7 days`.
* **Payload Structure:**
  ```json
  {
    "id": "user-uuid-string",
    "username": "user-nickname"
  }
  ```
* **Client-Side Storage:** React stores the token in the browser's `localStorage` (key: `token`).
* **Request Header:** Included in all headers of secured API requests:
  ```http
  Authorization: Bearer <jwt-token-string>
  ```
* **Route Protection:** Handled via client [ProtectedRoute.tsx](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/components/ProtectedRoute.tsx) wrappers and server middleware checking token validity.

---

## ⚡ OAuth 2.0 Cross-Window Flow

OAuth integrations utilize an open-popup technique to provide a seamless login experience without navigating the user away from the React SPA.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as React Client (Login View)
    participant Popup as Browser Login Popup
    participant Server as Express Server
    participant Google as Google / GitHub OAuth Service

    User->>Client: Click "Continue with Google"
    Client->>Server: GET /api/auth/google/url
    Server-->>Client: Returns OAuth redirect URL
    Client->>Popup: Open window window.open(authUrl, "_blank", "width=500...")
    Popup->>Google: Requests authorization consent screen
    User->>Popup: Submits credentials & approves permissions
    Popup->>Server: Redirects to /api/auth/google/callback?code=...
    Server->>Google: Exchange authorization code for user profile info
    Google-->>Server: Returns user profile (email, display name, avatar)
    Server->>Server: Look up or create user. Sign JWT Token.
    Server-->>Popup: Returns HTML containing message dispatcher script
    Note over Popup, Client: Script calls window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', token: '...' })
    Popup->>Client: Transmit token via window messaging
    Popup->>Popup: Close window (window.close())
    Client->>Client: Save JWT to localStorage & redirect to Dashboard
```

---

## 🎯 Passwordless Codeforces Validation

To bind their Codeforces handle securely, users go through a dynamic verification loop that requires temporary changes on their Codeforces profile:

1. **Token Request:** The user inputs their Codeforces handle. The server generates a random token prefixed with `CA-` (e.g. `CA-A9D4E2F3`) and registers it in memory.
2. **Verification Instruction:** The user is instructed to copy the token and set it temporarily as their **First Name** on their public Codeforces profile settings page.
3. **Trigger Validation:** The user clicks "Verify" in the CodeArena UI.
4. **Server API Fetch:** The server triggers a request to the Codeforces API:
   `GET https://codeforces.com/api/user.info?handles={handle}`
5. **Check & Login:** If the returned profile's `firstName` matches the token, the verification succeeds. The server either finds the existing user associated with this handle or provisions a new user record. It then signs a JWT and returns it to the client. The temporary verification token is removed.
