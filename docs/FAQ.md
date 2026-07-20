# ❓ Frequently Asked Questions (FAQ)

This document contains answers to common operational, architectural, and debugging questions about the CodeArena platform.

---

## 🔌 Codeforces API Throttling & Throttling Mitigation

### Q: Why do matches take up to 30 seconds to reflect solves?
Codeforces enforces strict API rate limits. To guarantee that server IPs do not get banned or blocked, CodeArena utilizes a delayed polling mechanism (`1.1s` sleep between user checks). In large matches with several players, this rate-limiting check adds a delay before submissions are updated. 

### Q: What happens if the Codeforces API goes down during an active match?
If the API returns an error or times out, the backend logs the issue and retries on the next polling iteration. The match timer continues running. Since client submissions are stored on Codeforces, any correct solve submitted during the downtime will be successfully verified once the API is restored, as long as the submission timestamp falls within the match duration.

---

## 🗃️ SQLite Database Lockups

### Q: I am seeing `SqliteError: database is locked` error messages. Why?
SQLite supports multiple readers but only a single writer at any given moment. High-frequency queries or long-running database requests from concurrent game pollers can cause database locks.
**Mitigation steps:**
1. CodeArena uses `better-sqlite3`, which runs synchronously to prevent thread collisions.
2. In highly active production environments, we recommend changing the SQLite configuration to enable WAL (Write-Ahead Logging) mode. You can set this in your server startup:
   ```javascript
   db.pragma('journal_mode = WAL');
   ```

---

## 🔒 Authentication & OAuth Troubleshooting

### Q: Why do OAuth logins open a popup window that says "Unauthorized" or closes immediately?
This issue is commonly caused by missing or misconfigured Redirect URIs:
* Check your `GOOGLE_CLIENT_ID` and `GITHUB_CLIENT_ID` settings.
* Verify that your server's public domain is added to the authorized redirect origins in your developer portal (e.g. Google Cloud Console or GitHub Settings). The redirect endpoints must match exactly:
  * `https://your-domain.com/api/auth/google/callback`
  * `https://your-domain.com/api/auth/github/callback`
* Ensure the `APP_URL` environment variable is configured to your production URL, as the server uses it to construct redirects.

### Q: Can users join matches if they haven't verified a Codeforces handle?
No. While users can sign up and login with email or Google/GitHub accounts, they must bind their Codeforces handle using the validation method on their profile page before they can participate in game lobbies. Game modes rely on Codeforces handles to poll submission states.

---

## 💰 Coin Transactions & Wagers

### Q: Where do users get coin balances, and what happens if a match is cancelled?
* **Lobby Entry Balance:** New users receive a starter balance of `500` coins when they register.
* **Match Start Hold:** When a lobby starts, players' coin balances are held as a wager.
* **Refunds:** If a match is cancelled by the host, or if it times out without any team completing the victory conditions, the backend triggers a refund. All wagers held in `coin_transactions` are credited back to the participants' profiles.
