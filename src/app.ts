import express from "express";
import cookieParser from "cookie-parser";
import bookRouter from "./routes/book.route.ts";
import authorRouter from "./routes/author.route.ts";
import auth from "./routes/auth.route.ts";
import admin from "./routes/admin.ts";
import { errorHandler } from "./middleware/error.middleware.ts";
import { requireAuth } from "./middleware/auth.ts";
import { getUser } from "./controllers/auth.controller.ts";
import helmet from "helmet";

export function createApp() {
  const app = express();

  app.use(helmet())
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        uptime: process.uptime()
    });
  });

  app.use("/api/v1/books", bookRouter);
  app.use("/api/v1/authors", authorRouter);
  app.use("/api/v1/auth", auth);
  app.get("/api/v1/user", requireAuth, getUser);
  app.use("/api/v1/admin", admin);

  app.use((_req, res) => res.status(404).json({
    error: {
        code: "NOT_FOUND",
        message: "Route not found"
    }
  }))
  app.use(errorHandler);

  return app;
}
