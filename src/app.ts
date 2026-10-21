import express from 'express';
import bookRouter from './routes/book.route.ts';
import authorRouter from './routes/author.route.ts';
import { errorHandler } from './middleware/error.middleware.ts';

const app = express();

app.use(express.json())

app.get("/api/health", (req, res) => {
    res.send("Server is running")
});

app.use("/api/books", bookRouter);
app.use("/api/authors", authorRouter);

app.use(errorHandler)

export default app;