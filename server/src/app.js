import cors from "cors";
import express from "express";

import authRoutes from "./routes/authRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import counterRoutes from "./routes/counterRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import tokenRoutes from "./routes/tokenRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL?.split(",") || ["http://localhost:5173"],
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, app: "QueueLess" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/businesses", businessRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/services", serviceRoutes);
  app.use("/api/counters", counterRoutes);
  app.use("/api/tokens", tokenRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
