# 🤝 Contributing to CodeArena

Thank you for your interest in contributing to CodeArena! This document contains the guidelines and procedures for code changes, style rules, and pull requests.

---

## 📜 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please treat all contributors with respect.

---

## 🛠️ Local Development Quickstart

### Prerequisite Tools
* Node.js (version 20.x or higher)
* npm (packaged with Node.js)
* SQLite3 command-line client (optional)

### Setup Steps
1. Fork the repository and clone your fork locally:
   ```bash
   git clone https://github.com/your-username/codearena.git
   cd codearena
   ```
2. Install dependency packages:
   ```bash
   npm install
   ```
3. Copy the env-var template file and update it with your developer credentials:
   ```bash
   cp .env.example .env.local
   ```
4. Start the local server in development mode:
   ```bash
   npm run dev
   ```
   * The backend API server starts on `http://localhost:3000`.
   * Vite automatically launches a proxy interface for the client.

---

## 🌿 Git Branching & Workflow Guidelines

We use a standard GitHub flow structure:
1. Always create a new branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b bugfix/issue-description
   ```
2. Implement your changes. Ensure you preserve existing comments and structure.
3. Verify your TypeScript code compiles successfully:
   ```bash
   npm run lint
   ```
4. Commit your files with clear, descriptive commit messages:
   ```bash
   git commit -m "feat: add active status indicators to matchmaking lobbies"
   ```
5. Push to your fork and submit a Pull Request to our main branch.

---

## 🔍 Pull Request Checklists

Before opening a PR, please make sure your submission meets the following requirements:
* [ ] Code builds without errors (`npm run build`).
* [ ] TypeScript compilations and compiler tests pass (`npm run lint`).
* [ ] Clean and formatted changes. Keep CSS variables within the design system.
* [ ] Database alterations (if any) include schema migration updates in [db.ts](file:///c:/Users/MohithK/OneDrive/Desktop/codearena/codearena/src/backend/db.ts).
* [ ] PR description specifies the problem addressed and contains details of manual tests.
