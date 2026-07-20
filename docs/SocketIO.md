# 🔌 Socket.IO Real-Time Messaging

This document details the real-time event-driven synchronization architecture of the CodeArena platform.

---

## 🚪 Namespace and Room Structure

CodeArena uses the default root namespace (`/`) for WebSocket connectivity. Upon joining, clients organize themselves into distinct logical rooms to isolate communications:

| Room Name Pattern | Scope | Purpose |
| :--- | :--- | :--- |
| `user_{userId}` | Private User Room | Targeted notifications (e.g. system messages or transaction status). |
| `cf_{cfHandle}` | Codeforces Room | Listens for invitations broadcast to that Codeforces handle. |
| `{matchId}` | Active Match Lobby | Real-time state syncing, new solves, chat, and victory banners for a match. |

---

## 📡 Gateway Events Matrix

### 1. Client-to-Server Emissions

#### `register_user`
Registers a client connection mapping it to a user and Codeforces handle.
* **Payload:**
  ```json
  {
    "userId": "user-uuid-string",
    "cfHandle": "tourist"
  }
  ```
* **Server Action:** Joins rooms `user_{userId}` and `cf_{cfHandle.toLowerCase()}`.

#### `join_match`
Binds the socket session to a specific active game match lobby.
* **Payload:** `matchId` (string UUID).
* **Server Action:** Joins room `{matchId}`.

---

### 2. Server-to-Client Broadcasts

#### `new_invitation`
Notifies a player of a new game invitation.
* **Room:** `cf_{cfHandle}`
* **Payload:**
  ```json
  {
    "invite_id": "invitation-uuid-string",
    "match_id": "match-uuid-string",
    "mode": "1v1 Arena", // or "Clash Squad", "Battle Royale"
    "created_at": "ISO-Timestamp",
    "host_name": "HostUsername",
    "host_cf_handle": "HostCFHandle",
    "wager": 50
  }
  ```

#### `match_updated`
Notifies match room members of state updates (e.g. a player accepts an invitation or toggles ready).
* **Room:** `{matchId}`
* **Payload:** None (triggers client data refetch).

#### `match_started`
Broadcaster notifying players that the host has started the match.
* **Room:** `{matchId}`
* **Payload:** None (triggers redirection to active arena layout).

#### `new_solve`
Fires when a player solves a problem.
* **Room:** `{matchId}` (Bingo matches)
* **Payload:**
  ```json
  {
    "matchId": "match-uuid-string",
    "teamId": "team-uuid-string",
    "problemIndex": 4, // 0-indexed cell coordinate
    "solvedBy": "tourist"
  }
  ```

#### `match_won`
Broadcasts the winning team details and prize pool payout.
* **Room:** `{matchId}`
* **Payload:**
  ```json
  {
    "matchId": "match-uuid-string",
    "winnerTeamId": "team-uuid-string",
    "winningLine": [0, 1, 2], // winning grid row indices
    "prize": 100
  }
  ```

#### `match_ended_timeout`
Broadcasts when a match reaches its duration limit with no winner.
* **Room:** `{matchId}`
* **Payload:**
  ```json
  {
    "matchId": "match-uuid-string"
  }
  ```

---

## ⚡ Sync State Lifecycle Flow

```
  React Client                             Express Server                             CF API
       |                                         |                                       |
       |----- (1) HTTP POST /api/matches -------->|                                       |
       |      Create Lobby and Send Invites      |                                       |
       |<---- (2) Returns { matchId } -----------|                                       |
       |                                         |                                       |
       |===== (3) WebSocket join_match =========>|                                       |
       |                                         |                                       |
       |                                         |-- (4) Background Poll User Handle --->|
       |                                         |<-- (5) Returns user.status submissions|
       |                                         |                                       |
       |                                         |-- (6) Match win checking verifies line|
       |                                         |                                       |
       |<==== (7) WebSocket match_won ===========|                                       |
       |      Renders victory animations         |                                       |
```
This sync architecture decouples client interactions from the polling backend, keeping client resource consumption low while maintaining real-time accuracy.
