import express from 'express';
import cookieParser from 'cookie-parser';
import bookRouter from './routes/book.route.ts';
import authorRouter from './routes/author.route.ts';
import auth from './routes/auth.ts';
import admin from './routes/admin.ts';
import { errorHandler } from './middleware/error.middleware.ts';
import { requireAuth } from './middleware/auth.ts';
import { getUser } from './controllers/auth.controller.ts';

const app = express();

app.use(express.json())
app.use(cookieParser())

app.get("/api/health", (req, res) => {
    res.send("Server is running")
});

app.use("/api/books", bookRouter);
app.use("/api/authors", authorRouter);
app.use("/api/auth", auth);
app.get("/api/me", requireAuth, getUser)
app.use("/api/admin", admin)

app.use(errorHandler)

export default app;