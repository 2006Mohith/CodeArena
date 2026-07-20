# 🗃️ Database Documentation

This document explains the relational database structure, schema models, constraints, and audit workflows implemented in the SQLite database (`codearena.sqlite`).

---

## 🗄️ Relational Schema Breakdown

The system relies on SQLite for persistent local storage, using explicit foreign key references to link users, matches, teams, and live problem solves.

### 1. `users`
Tracks account details, OAuth providers, and statistical metadata.
* **id:** `TEXT` Primary Key (UUID).
* **email:** `TEXT` Unique constraint, not nullable.
* **username:** `TEXT` Unique constraint, not nullable.
* **cf_handle:** `TEXT` Unique constraint, nullable (linked Codeforces profile).
* **password_hash:** `TEXT` Hashed password (or placeholder for Google/GitHub providers).
* **coin_balance:** `INTEGER` Default 500 (virtual credits ledger balance).
* **matches_played / matches_won:** `INTEGER` Default 0 (metrics tracking).
* **provider:** `TEXT` ('local', 'google', 'github', 'codeforces').
* **display_name / profile_picture:** `TEXT` details fetched from SSO providers.
* **created_at:** `DATETIME` Default current timestamp.

### 2. `coin_transactions`
Audit trail mapping credit adjustments for security and transparency.
* **id:** `TEXT` Primary Key (UUID).
* **user_id:** `TEXT` Foreign Key referencing `users(id)`.
* **match_id:** `TEXT` Nullable (links transaction to a game lobby).
* **amount:** `INTEGER` Negative for holds, positive for wins/refunds.
* **type:** `TEXT` (`wager_hold`, `prize_win`, `wager_refund`).
* **description:** `TEXT` Detail description label.
* **game_mode:** `TEXT` (`bingo`, `clash_squad`, `battle_royale`).

### 3. `matches` (Classic Bingo Lobbies)
* **id:** `TEXT` Primary Key (UUID).
* **status:** `TEXT` (`waiting`, `active`, `finished`).
* **grid_size:** `INTEGER` Default 5 (e.g. 5x5 grid dimensions).
* **duration_minutes:** `INTEGER` Default 60.
* **wager_per_team:** `INTEGER` Default 0.
* **prize_pool:** `INTEGER` Default 0.
* **min_rating / max_rating:** `INTEGER` Codeforces rating bounds.
* **show_ratings:** `BOOLEAN` Toggle ratings visible.
* **problems:** `TEXT` JSON-encoded array containing problem details.
* **winner_team_id / creator_id:** `TEXT` Reference identifiers.
* **started_at / ended_at / created_at:** `DATETIME`.

### 4. `teams` & `team_members`
Links classic match participants together.
* **teams.id:** `TEXT` Primary Key.
* **teams.match_id:** `TEXT` Foreign Key referencing `matches(id) ON DELETE CASCADE`.
* **team_members.team_id:** `TEXT` Foreign Key referencing `teams(id) ON DELETE CASCADE`.
* **team_members.user_id:** `TEXT` Foreign Key referencing `users(id) ON DELETE CASCADE`.
* **team_members.accepted:** `BOOLEAN` Default 0 (invite acceptance status).
* **team_members.is_ready:** `BOOLEAN` Default 0 (ready state in lobby).

### 5. `solves` (Bingo Solve Verification)
Records solved problems mapping correct submissions to grid slots.
* **id:** `TEXT` Primary Key.
* **match_id:** `TEXT` Foreign Key referencing `matches(id) ON DELETE CASCADE`.
* **team_id:** `TEXT` Foreign Key referencing `teams(id) ON DELETE CASCADE`.
* **problem_id:** `TEXT` (Contest ID + Index, e.g. "123A").
* **problem_index:** `INTEGER` (Grid coordinate index).
* **solved_by_handle:** `TEXT` Codeforces handle of the solver.
* **cf_submission_id:** `INTEGER` Reference submission ID from Codeforces.

---

## ⚔️ Clash Squad & Battle Royale Tables

### Clash Squad Schema
1. **`cs_matches`:** Game configurations. Contains `questions` (JSON Array), wagers, status, and timestamps.
2. **`cs_teams`:** Maps teams to `cs_matches`. Tracks `in_game_score`.
3. **`cs_team_members`:** Maps users to `cs_teams`. Tracks individual score contribution (`in_game_score`) and MVP status (`is_mvp`).
4. **`cs_solves`:** Stores verification coordinates, points awarded per problem slot, and player rank order.
5. **`cs_sweep_bonuses`:** Records additional team points awarded for completing full sets.

### Battle Royale Schema
1. **`br_matches`:** Configuration status, current round index (1-5), questions array.
2. **`br_players`:** Tracks player status (`alive`, `eliminated`, `winner`), round indices, and cumulative solve speeds.
3. **`br_solves`:** Logs solving speeds in milliseconds per round for verification.
4. **`br_eliminations`:** Log audits specifying elimination timestamps and reasons.

---

## 💰 Audit Flow & Ledger Security

To ensure coins are secure and transactions remain consistent, CodeArena relies on a custom [coinService.ts](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/backend/coinService.ts) helper.

```mermaid
graph TD
    Start[Match Created with Wager] -->|holdWagers| Deduct[Deduct wager from users.coin_balance]
    Deduct -->|Audit Log| LogHold[Insert wager_hold into coin_transactions]
    
    subgraph Game Result Lifecycle
        LogHold --> PlayGame{Match Resolution}
        PlayGame -->|Successful Win| Payout[Payout to Winner Team Members]
        PlayGame -->|Timeout or Host Cancel| Refund[Refund all wager holds]
    end

    Payout -->|Update Balance| AddWin[Add coin_balance + matches_won]
    AddWin --> LogWin[Insert prize_win into coin_transactions]

    Refund -->|Update Balance| RevertBal[Add coin_balance back to players]
    RevertBal --> LogRefund[Insert wager_refund into coin_transactions]
```
No operations are performed without double-entry audit records written directly to `coin_transactions`. This allows admins to audit ledger history for discrepancies.
