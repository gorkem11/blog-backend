import express from "express";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import postRoutes from "./routes/postRoutes";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app = express();
app.use(express.json());

// Basit sağlık kontrolü
app.get("/health", (_req, res) => res.json({ ok: true }));

// Rotalar 
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/posts", postRoutes); // /posts and /posts/feed

// Hiçbir route eşleşmediyse 404 üret
app.use(notFound);

// En sonda genel hata ayıklayıcı
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
});