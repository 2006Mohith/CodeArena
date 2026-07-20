# <p align="center"><img src="./assets/logo.svg" alt="CodeArena Logo" width="100" height="100" /><br/>CodeArena</p>

<p align="center">
  <strong>Real-Time Competitive Programming Platform</strong>
</p>

<p align="center">
  <a href="https://github.com/2006Mohith/CodeArena/blob/main/LICENSE"><img src="https://img.shields.io/github/license/2006Mohith/CodeArena?style=for-the-badge&color=teal" alt="License" /></a>
  <img src="https://img.shields.io/badge/Node.js-v20+-green?style=for-the-badge&logo=node.js" alt="Node.js version" />
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Socket.io-v4-010101?style=for-the-badge&logo=socket.io" alt="Socket.io v4" />
</p>

<p align="center">
  CodeArena is a modern, real-time competitive programming platform designed for hosting coding duels, team battle setups, and multiplayer battle royales. CodeArena integrates directly with the Codeforces API to fetch programming problems, track submissions, and verify user solves in real-time.
</p>

---

## 🔗 Live Demo
🌐 **Host Address:** [https://codearena-production-cbee.up.railway.app/](https://codearena-production-cbee.up.railway.app/)

---

## 🏛️ System Architecture

CodeArena combines a **React** single page application with an **Express** web server, **Socket.IO** WebSocket gateway, and **asynchronous background pollers** backed by a **SQLite** database.

```mermaid
graph TD
    Client[React Frontend] <-->|HTTP / Socket.io| Backend[Express Backend]
    Backend <-->|Better-SQLite3| Database[(SQLite Database)]
    Backend --->|Poll Status| CF_API[Codeforces API]
```

To prevent rate-limiting and IP blocks from the Codeforces API, CodeArena utilizes an active backend polling system. A background worker loop processes user statuses with a strict `1.1-second` request interval to comply with API limits.

---

## 🎮 Game Modes

### 1. Bingo (Classic Match)
* Players form two teams competing on a grid of coding problems (e.g. 5x5).
* First team to complete a full line (horizontal, vertical, or diagonal) wins the match wagers.

### 2. Clash Squad
* Round-based team battles utilizing 5 problem slots of increasing difficulty (Rating 800 to 1900).
* First solver earns the highest points. Subsequent solvers receive decayed points. Completing a full slot grants a sweep bonus.

### 3. Battle Royale
* Multiplayer elimination mode (5 to 20 players) spanning 5 survival rounds.
* Slowest solvers or players failing to solve within the time limit are eliminated. Last surviving coder wins the pool.

---

## 🛠️ Tech Stack

* **Frontend:** React 19, Vite 6, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons, React Router 8
* **Backend:** Node.js, Express, Socket.IO, JWT, bcryptjs
* **Database:** SQLite (driver: `better-sqlite3`)
* **Integrations:** Google OAuth 2.0, GitHub OAuth, Codeforces public API

---

## 📁 Repository Structure

* [docs/](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/) — Technical specification documents.
  * [Architecture.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/Architecture.md) — System layout and rate limits.
  * [API.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/API.md) — REST API routing schemas.
  * [Database.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/Database.md) — SQLite ER schemas and models.
  * [Deployment.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/Deployment.md) — VPS & cloud deployment settings.
  * [Authentication.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/Authentication.md) — OAuth & verification details.
  * [SocketIO.md](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/SocketIO.md) — WebSocket events registry.
* [src/backend/](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/backend/) — Express routes, polling files, and coin ledgers.
* [src/components/](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/components/) — Shared UI buttons, headers, and protectors.
* [src/pages/](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/pages/) — React route page controllers (Arenas, Profiles, Dashboards).

---

## 🚀 Quick Start Setup

### 1. Prerequisites
Ensure you have **Node.js v20+** installed on your operating system.

### 2. Installation
```bash
git clone https://github.com/2006Mohith/CodeArena.git
cd codearena
npm install
```

### 3. Environment Variables Configuration
Copy the env template file:
```bash
cp .env.example .env.local
```
Open `.env.local` and define details:
```ini
JWT_SECRET="your_secure_jwt_secret"
GOOGLE_CLIENT_ID="google_oauth_client_id"
GOOGLE_CLIENT_SECRET="google_oauth_client_secret"
GITHUB_CLIENT_ID="github_oauth_client_id"
GITHUB_CLIENT_SECRET="github_oauth_client_secret"
```

### 4. Running Locally
Start the unified backend server and Vite client proxy:
```bash
npm run dev
```
Open `http://localhost:3000` to access the application.

---

## 📈 Roadmap

* **Phase 1 (Quick Wins):** Create community templates, write licensing agreements, and organize workspace folders.
* **Phase 2 (Documentation):** Generate detailed API, Database, Socket.io, and Deployment files.
* **Phase 3 (Branding):** Align typography, standardize design color schemes, and create vectors.
* **Phase 4 (Dev Experience):** Set up automated linting and validation pipelines using GitHub Actions.
* **Phase 5 (OS Readiness):** Publish standard contributing rules and security issue report procedures.
* **Phase 6 (Scaling):** Move database to PostgreSQL, set up Redis adapters, and implement unit tests.

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guidelines](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/docs/Contributing.md) and [Code of Conduct](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/CODE_OF_CONDUCT.md) before opening a pull request.

---

## 📜 License

This project is licensed under the terms of the [MIT License](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/LICENSE).
