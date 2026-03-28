import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import connectDB from "../config/db.js";
import noteRoutes from "../routes/note.route.js";

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

app.use(cors());
app.use(express.json());
app.use(limiter);

// Connect to MongoDB (reuses connection across warm invocations)
let isConnected = false;
app.use(async (req, res, next) => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
  next();
});

// Routes
app.use("/api/notes", noteRoutes);

// Health check
app.get("/api", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
