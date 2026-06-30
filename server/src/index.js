import "dotenv/config";

import http from "http";
import { Server } from "socket.io";

import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { ensureDefaultAdmin } from "./services/bootstrapService.js";
import { registerSocketHandlers } from "./utils/socket.js";

const startServer = async () => {
  await connectDB();
  await ensureDefaultAdmin();

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL?.split(",") || ["http://localhost:5173"],
      credentials: true,
    },
  });

  registerSocketHandlers(io);
  app.set("io", io);

  const port = Number(process.env.PORT) || 5000;
  server.listen(port, () => {
    console.log(`QueueLess API running on http://localhost:${port}`);
  });
};

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});

