import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/error.middleware.ts";
import helmet from "helmet";
import cors from "cors";
import { apiLimiter, signinLimiter } from "./config/rate-limit.ts";
import { requestLogger } from "./middleware/logger.middleware.ts";
import routes from "./routes/index.ts";
import { corsOption } from "./config/cors.config.ts";

export function createApp() {
  const app = express();
  
  app.use(requestLogger)
  app.use(helmet())
  app.use(cors(corsOption))
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        uptime: process.uptime()
    });
  });
  
  app.use("/api/v1/auth/signin", signinLimiter);
  app.use("/api/", apiLimiter)

app.use("/api/v1", routes)
  

  app.use((_req, res) => res.status(404).json({
    error: {
        code: "NOT_FOUND",
        message: "Route not found"
    }
  }))
  app.use(errorHandler);

  return app;
}


