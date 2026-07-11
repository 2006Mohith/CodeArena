import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { createServer as createHttpServer } from "http";
import { Server } from "socket.io";
import { initDb } from "./src/backend/db";
import { setupApiRoutes } from "./src/backend/api";
import { startPollerOrchestrator } from "./src/backend/pollerOrchestrator";
import clashSquadRoutes from "./src/backend/clashSquad";
import battleRoyaleRoutes from "./src/backend/battleRoyale";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Disable X-Powered-By header
  app.disable("x-powered-by");

  // Security Headers using Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: [
            "'self'",
            "data:",
            "https://lh3.googleusercontent.com",
            "https://avatars.githubusercontent.com",
            "https://*.githubusercontent.com",
            "https://codeforces.org",
            "https://codeforces.com",
            "https://*.codeforces.com",
          ],
          connectSrc: [
            "'self'",
            "https://codeforces.com",
            "https://*.googleapis.com",
            "https://*.github.com",
            "https://github.com",
            "ws:",
            "wss:",
          ],
          frameAncestors: ["'none'"],
        },
      },
      frameguard: {
        action: "deny",
      },
      referrerPolicy: {
        policy: "strict-origin-when-cross-origin",
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // Custom CORS Setup
  const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://codearena-m6s1.onrender.com",
  ];
  if (process.env.APP_URL) {
    allowedOrigins.push(process.env.APP_URL);
  }

  const corsOptions: cors.CorsOptions = {
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      const isAllowed =
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
      if (isAllowed) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  };

  app.use(cors(corsOptions));
  app.use(express.json());

  // Rate Limiting
  // Global API limiter
  const apiGlobalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { error: "Too many requests, please try again after 15 minutes" },
    statusCode: 429,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Strict limiter for verification/OTP routes (max 5 requests per 15 min)
  const authVerifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: { error: "Too many verification requests from this IP, please try again after 15 minutes" },
    statusCode: 429,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Strict limiter for other auth endpoints (max 15 requests per 15 min)
  const authGenericLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 15,
    message: { error: "Too many authentication requests from this IP, please try again after 15 minutes" },
    statusCode: 429,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply rate limiters early, before setupApiRoutes
  app.use("/api", apiGlobalLimiter);
  app.use("/api/auth/codeforces/request", authVerifyLimiter);
  app.use("/api/auth/codeforces/verify", authVerifyLimiter);
  app.use("/api/auth/extend", authGenericLimiter);
  app.use("/api/auth/github/url", authGenericLimiter);
  app.use("/api/auth/google/url", authGenericLimiter);
  app.use("/api/auth/login", authGenericLimiter);
  app.use("/api/auth/register", authGenericLimiter);

  const httpServer = createHttpServer(app);
  const io = new Server(httpServer, {
    cors: corsOptions,
  });

  // Initialize SQLite Database
  await initDb();

  // Make IO accessible to routes
  app.set("io", io);

  // Setup API Routes
  setupApiRoutes(app, io);
  app.use("/api/cs", clashSquadRoutes);
  app.use("/api/br", battleRoyaleRoutes);

  // Unmatched API routes return 404 JSON
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  // Start Codeforces Poller Orchestrator
  startPollerOrchestrator(io);

  // Socket.io connection handling
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    
    socket.on("register_user", (data) => {
      if (data) {
        if (data.userId) {
          socket.join(`user_${data.userId}`);
          console.log(`Socket ${socket.id} joined room user_${data.userId}`);
        }
        if (data.cfHandle) {
          const cf = data.cfHandle.toLowerCase();
          socket.join(`cf_${cf}`);
          console.log(`Socket ${socket.id} joined room cf_${cf}`);
        }
      }
    });

    socket.on("join_match", (matchId) => {
      socket.join(matchId);
      console.log(`Socket ${socket.id} joined match ${matchId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
