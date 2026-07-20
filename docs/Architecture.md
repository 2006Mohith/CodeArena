# 🏛️ System Architecture

This document details the software architecture, polling logic, and real-time execution flows of the **CodeArena** platform.

---

## 🗺️ High-Level Layout

CodeArena uses a hybrid single-process Monolith architecture, where an **Express** web server, a **Socket.IO** websocket gateway, and active **Background Pollers** share the same Node.js process and memory context, interfacing with an inline **SQLite** database via `better-sqlite3`.

```mermaid
graph TD
    Client[React SPA Client] <-->|HTTP / WebSockets| Server[Express Server + Socket.IO]
    Server <-->|better-sqlite3| Database[(SQLite Database)]
    Server --->|HTTP API Status Polls| CF[Codeforces API Gateway]
```

### Major Subsystems
1. **React SPA Frontend (Vite + React Router):** Rich visual client handling routing, real-time state listeners, match setups, and code duel displays.
2. **Express REST Server:** API routing for account sign-ups, profile modifications, friend invitations, transaction details, and lobby setups.
3. **Socket.IO Gateway:** Bi-directional websocket server managing active lobby communication, user-matching events, and in-game broadcasts.
4. **Codeforces Polling Workers:** Thread-like asynchronous background interval tasks that actively retrieve client submission statuses from Codeforces to verify solved coding problems.
5. **Coin Ledger Service:** Database transaction layer for tracking bets, handling wagers, allocating prizes to winners, and refunding participants in cancelled matches.

---

## 🔄 Real-Time Polling & Orchestration

Codeforces does not offer webhook callbacks for code submissions. CodeArena solves this by running a background polling orchestrator (`src/backend/pollerOrchestrator.ts`).

### Polling Mechanics & Lifecycles
When the server starts, it initializes three polling loops:
* **Classic Bingo Poller:** Evaluates active grid matches.
* **Clash Squad Poller (Runs every 11 seconds):** Fetches submissions for team players.
* **Battle Royale Poller (Runs every 12 seconds):** Tracks multi-player survival rounds.

```mermaid
sequenceDiagram
    participant Orchestrator as Poller Orchestrator
    participant Database as SQLite DB
    participant CF as Codeforces API
    participant Sockets as Socket.io Gateway

    loop Active Polling Loop
        Orchestrator->>Database: Get matches where status = 'active'
        Database-->>Orchestrator: Return active matches list
        loop For Each Active Match
            Orchestrator->>Database: Fetch team member handles
            Database-->>Orchestrator: Member list (handles)
            loop For Each Handle (Rate-Limited)
                Orchestrator->>CF: GET /api/user.status?handle={handle}&count=10
                Note over Orchestrator, CF: 1.1s Delay between user calls
                CF-->>Orchestrator: Returns submissions array
                Orchestrator->>Orchestrator: Filter verdict == 'OK' && creationTime > match.started_at
            end
            Orchestrator->>Database: Insert solves / Update scores / End Match
            Orchestrator->>Sockets: Broadcast "new_solve" or "match_won"
        end
    end
```

### ⚠️ Codeforces Rate Limiting Safeguards
Codeforces strictly limits API requests. CodeArena implements a series of safety features:
1. **Explicit Member Delays:** A strict `1.1-second` synchronous sleep is injected between fetching submissions of consecutive team members (e.g. `await delay(1100)`).
2. **API Result Caching:** Local caching filters redundant submission records.
3. **Low Polling Frequencies:** Keeps background iterations spaced out to minimize the risks of IP throttling or temporary blocks.

---

## 🎮 Game Modes & Scoring Logic

CodeArena supports three competitive programming game modes:

### 1. Bingo (Classic Match)
* **Objective:** Complete lines on a grid of problems.
* **Board Configuration:** 3x3, 4x4, or 5x5 matrices.
* **Victory Conditions:** Handled by [winChecker.ts](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/backend/winChecker.ts). When a team completes a vertical, horizontal, or diagonal row on the grid, they win.
* **Coin Flow:** Wagers are held from all registered team members before the start of the match and distributed to the winning team upon check.

### 2. Clash Squad
* **Objective:** Gain the highest score across 5 round slots.
* **Question Slot Rating Ranges:**
  * Slot 1: Rating 800 - 1000 (Base: 500 points)
  * Slot 2: Rating 1000 - 1200 (Base: 1000 points)
  * Slot 3: Rating 1200 - 1400 (Base: 1500 points)
  * Slot 4: Rating 1400 - 1600 (Base: 2000 points)
  * Slot 5: Rating 1600 - 1900 (Base: 2500 points)
* **Points Decay & Rankings:** The first team to solve a slot gets `100%` points. Subsequent teams receive decay values (e.g. `70%`).
* **Sweep Bonus:** Completing all 5 question slots awards an additional `500` bonus points to the team.
* **MVP:** The user with the highest individual score contribution is crowned MVP.

### 3. Battle Royale
* **Objective:** Survive round-based eliminations.
* **Structure:** 5 rounds of increasing rating:
  * Round 1: 800 - 1000 | Round 2: 1000 - 1200 | Round 3: 1200 - 1500 | Round 4: 1500 - 1800 | Round 5: 1800 - 2200
* **Survival Rules:**
  * In each round, users must solve their respective problem within the time limit.
  * The slowest solver or users failing to solve are marked as `eliminated`.
  * The last survivor wins the match.
