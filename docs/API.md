# 🔌 REST API Documentation

This document specifies the REST API endpoints provided by the CodeArena Express backend. All requests and responses should use the `application/json` content type.

---

## 🔒 Authentication APIs

### 1. Register Local Account
* **Endpoint:** `POST /api/auth/register`
* **Headers:** None
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "username": "coder123",
    "cf_handle": "tourist",
    "password": "securepassword"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "a1b2c3d4...",
      "email": "user@example.com",
      "username": "coder123",
      "cf_handle": "tourist",
      "coin_balance": 500
    }
  }
  ```
* **Error Response (400 Bad Request):**
  ```json
  { "error": "UNIQUE constraint failed: users.email" }
  ```

### 2. Login Local Account
* **Endpoint:** `POST /api/auth/login`
* **Headers:** None
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "a1b2c3d4...",
      "email": "user@example.com",
      "username": "coder123",
      "cf_handle": "tourist",
      "coin_balance": 500,
      "matches_played": 10,
      "matches_won": 4,
      "provider": "local",
      "display_name": "coder123",
      "profile_picture": ""
    }
  }
  ```
* **Error Response (401 Unauthorized):**
  ```json
  { "error": "Invalid credentials" }
  ```

### 3. Request Codeforces Handle Token
Request an verification token to bind a Codeforces handle.
* **Endpoint:** `POST /api/auth/codeforces/request`
* **Request Body:**
  ```json
  { "handle": "tourist" }
  ```
* **Success Response (200 OK):**
  ```json
  { "token": "CA-A9D4E2F3" }
  ```

### 4. Verify Codeforces Handle Token
Verifies if the specified user has set their first name on Codeforces to the generated token.
* **Endpoint:** `POST /api/auth/codeforces/verify`
* **Request Body:**
  ```json
  {
    "handle": "tourist",
    "token": "CA-A9D4E2F3"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "token": "eyJhbGci...",
    "user": {
      "id": "b3f9d...",
      "username": "cf_tourist",
      "cf_handle": "tourist",
      "email": "tourist@codeforces.local"
    }
  }
  ```

### 5. Extend Active JWT Token
Refresh an expiring JWT.
* **Endpoint:** `POST /api/auth/extend`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  { "token": "new_signed_jwt_token_string" }
  ```

### 6. OAuth Authorization Links
* **Google Authorization URL:** `GET /api/auth/google/url`
* **GitHub Authorization URL:** `GET /api/auth/github/url`
* **Success Response (200 OK):**
  ```json
  { "url": "https://accounts.google.com/o/oauth2/v2/auth..." }
  ```

---

## 👤 User Profile APIs

### 1. Get Logged-In User Information
* **Endpoint:** `GET /api/users/me`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  {
    "id": "a1b2...",
    "email": "user@example.com",
    "username": "coder123",
    "cf_handle": "tourist",
    "coin_balance": 500,
    "matches_played": 10,
    "matches_won": 4,
    "provider": "local",
    "display_name": "coder123",
    "profile_picture": "",
    "transactions": [
      {
        "id": "t1...",
        "amount": -50,
        "type": "wager_hold",
        "description": "Match wager hold",
        "created_at": "2026-07-20T23:51:38Z"
      }
    ]
  }
  ```

### 2. Search Users
* **Endpoint:** `GET /api/users/search?q={query}`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  [
    {
      "id": "a1b2...",
      "username": "coder123",
      "cf_handle": "tourist",
      "profile_picture": ""
    }
  ]
  ```

---

## 🎯 Classic Bingo Matches

### 1. List Matches
* **Endpoint:** `GET /api/matches`
* **Success Response (200 OK):** Returns last 50 matches.
  ```json
  [
    {
      "id": "match_uuid",
      "status": "waiting",
      "grid_size": 5,
      "duration_minutes": 60,
      "wager_per_team": 100,
      "prize_pool": 200,
      "teams": [
        { "id": "team_1", "name": "Alpha", "color": "teal" },
        { "id": "team_2", "name": "Omega", "color": "purple" }
      ]
    }
  ]
  ```

### 2. Create Match
* **Endpoint:** `POST /api/matches`
* **Headers:** `Authorization: Bearer <token>`
* **Request Body:**
  ```json
  {
    "duration_minutes": 60,
    "min_rating": 800,
    "max_rating": 1600,
    "grid_size": 5,
    "problems": [
      { "id": "123A", "name": "Problem Name", "rating": 1000 }
    ],
    "wager_per_team": 100,
    "team1": {
      "name": "Team Red",
      "members": [
        { "handle": "cf_handle_1" }
      ]
    },
    "team2": {
      "name": "Team Blue",
      "members": [
        { "handle": "cf_handle_2" }
      ]
    }
  }
  ```
* **Success Response (200 OK):**
  ```json
  { "matchId": "new_match_uuid" }
  ```

### 3. Get Match Details
* **Endpoint:** `GET /api/matches/:id`
* **Success Response (200 OK):**
  ```json
  {
    "id": "match_uuid",
    "status": "active",
    "grid_size": 5,
    "problems": [
      { "id": "123A", "name": "Problem Name", "rating": 1000 }
    ],
    "teams": [
      {
        "id": "team_1",
        "name": "Team Red",
        "members": [
          { "cf_handle": "cf_handle_1", "accepted": 1, "is_ready": 1 }
        ],
        "solves": [
          { "problem_id": "123A", "problem_index": 0, "solved_by_handle": "cf_handle_1" }
        ]
      }
    ]
  }
  ```

---

## ⚔️ Clash Squad APIs

### 1. Create Clash Squad Match
* **Endpoint:** `POST /api/cs/create`
* **Headers:** `Authorization: Bearer <token>`
* **Request Body:**
  ```json
  {
    "duration_minutes": 60,
    "wager_per_team": 50,
    "team1": {
      "name": "Red Team",
      "members": [
        { "handle": "tourist" }
      ]
    },
    "team2": {
      "name": "Blue Team",
      "members": [
        { "handle": "Benq" }
      ]
    }
  }
  ```
* **Success Response (200 OK):**
  ```json
  { "matchId": "cs_match_uuid" }
  ```

### 2. Get Clash Squad Match Details
* **Endpoint:** `GET /api/cs/:matchId`
* **Success Response (200 OK):**
  ```json
  {
    "id": "cs_match_uuid",
    "status": "active",
    "questions": [
      { "slot": 1, "problemId": "123A", "name": "Name", "rating": 900 }
    ],
    "teams": [...],
    "solves": [
      { "cf_handle": "tourist", "question_slot": 1, "points_earned": 500 }
    ],
    "bonuses": []
  }
  ```

---

## 👑 Battle Royale APIs

### 1. Create Battle Royale Match
* **Endpoint:** `POST /api/br/create`
* **Headers:** `Authorization: Bearer <token>`
* **Request Body:**
  ```json
  {
    "players": [
      { "handle": "tourist" },
      { "handle": "Benq" },
      { "handle": "ecnerwala" },
      { "handle": "Radewoosh" },
      { "handle": "Um_nik" }
    ]
  }
  ```
* **Success Response (200 OK):**
  ```json
  { "matchId": "br_match_uuid" }
  ```

### 2. Get Battle Royale Details
* **Endpoint:** `GET /api/br/:matchId`
* **Success Response (200 OK):**
  ```json
  {
    "id": "br_match_uuid",
    "status": "active",
    "current_round": 1,
    "questions": [...],
    "players": [
      { "cf_handle": "tourist", "status": "alive", "accepted": 1, "is_ready": 1 }
    ],
    "solves": [],
    "eliminations": []
  }
  ```

---

## 📩 Lobby Invitations APIs

### 1. Get Invitations
* **Endpoint:** `GET /api/users/me/invitations`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  [
    {
      "match_id": "match_uuid",
      "created_at": "2026-07-20T23:51:38Z",
      "mode": "1v1 Arena",
      "invite_id": "invite_uuid",
      "host_name": "host_user",
      "host_cf_handle": "host_cf",
      "wager": 50
    }
  ]
  ```

### 2. Accept Invitation
* **Endpoint:** `POST /api/invitations/:id/accept`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  { "success": true, "mode": "Arena" }
  ```

### 3. Decline Invitation
* **Endpoint:** `POST /api/invitations/:id/decline`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
  ```json
  { "success": true }
  ```
