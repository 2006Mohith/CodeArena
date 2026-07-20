# 🚀 Deployment Guide

This document describes how to build, run, and scale **CodeArena** in a production environment.

---

## 📋 Environment Variables Checklist

Before deploying, ensure you configure the following variables in your hosting environment (e.g. Render, Railway, or VPS `.env` file):

| Variable | Description | Example |
| :--- | :--- | :--- |
| `NODE_ENV` | Target environment setting | `production` |
| `PORT` | Listening server port | `3000` |
| `DATABASE_PATH` | Path to persistent database file | `./codearena.sqlite` |
| `JWT_SECRET` | Secret key for signing user tokens | `generate-a-secure-random-hash` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `123-abc.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET`| Google OAuth Secret | `GOCSPX-abc123xyz` |
| `GITHUB_CLIENT_ID` | GitHub OAuth Client ID | `Ov23...` |
| `GITHUB_CLIENT_SECRET`| GitHub OAuth Secret | `7a9b...` |
| `APP_URL` | Web interface redirect root URL | `https://codearena.example.com` |
| `CF_POLL_INTERVAL_MS` | Classic Bingo polling loop speed | `30000` (30s) |

---

## 🛠️ Standalone VPS Deployment (PM2)

Follow these steps to deploy CodeArena to an Ubuntu or similar Debian-based Linux VPS using **PM2** as the process manager:

### 1. Install Node.js & System Dependencies
```bash
# Update repositories and install Node & git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git build-essential

# Install PM2 globally
sudo npm install -g pm2
```

### 2. Clone and Install CodeArena
```bash
git clone https://github.com/your-username/codearena.git
cd codearena

# Install npm packages
npm install
```

### 3. Build the Application
CodeArena compiles both the React frontend and Express backend into optimized modules.
```bash
npm run build
```
* **React Client:** Compiled into static HTML/JS inside `/dist` directory.
* **Express Server:** Bundled by `esbuild` into a single module at `dist/server.cjs`.

### 4. Configure PM2 Ecosystem
Create an `ecosystem.config.cjs` file in the root folder:
```javascript
module.exports = {
  apps: [
    {
      name: "codearena-production",
      script: "./dist/server.cjs",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        DATABASE_PATH: "./codearena.sqlite",
        JWT_SECRET: "your_prod_secret_here",
        APP_URL: "https://codearena.yourdomain.com"
      }
    }
  ]
};
```

### 5. Launch the Process
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

---

## ☁️ Cloud PaaS Deployment (Render / Railway)

Because CodeArena is a unified Node.js monorepo with an inline SQLite database, PaaS deployments must support **persistent disks (volumes)** to prevent database deletion on server restarts.

### 🚄 Deployment on Railway

1. **Create Project:** Choose "Deploy from GitHub repo" and link your repository.
2. **Add a Persistent Disk Volume:**
   * Go to **Settings** -> **Volumes**.
   * Add a Mount Path at `/data`.
   * Set your environment variable: `DATABASE_PATH="/data/codearena.sqlite"`.
3. **Environment Settings:**
   * Go to **Variables** tab and insert all required variables (`JWT_SECRET`, `GITHUB_CLIENT_ID`, etc.).
4. **Build & Start commands:**
   * Railway automatically reads `package.json` scripts. If not, use:
   * **Build Command:** `npm run build`
   * **Start Command:** `npm run start`

---

## 🔒 Production Security Architecture

1. **Nginx Reverse Proxy Configuration:**
   Always use a reverse proxy to terminate SSL, enforce HTTPS redirects, and manage WebSocket handshakes:
   ```nginx
   server {
       listen 80;
       server_name codearena.yourdomain.com;
       return 301 https://$host$request_uri;
   }

   server {
       listen 443 ssl;
       server_name codearena.yourdomain.com;

       ssl_certificate /etc/letsencrypt/live/codearena.yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/codearena.yourdomain.com/privkey.pem;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```
2. **SQLite Configuration:**
   SQLite is simple but can experience `database is locked` conflicts during high-concurrency writes. Ensure the database is mounted on an SSD and backup files routinely.
