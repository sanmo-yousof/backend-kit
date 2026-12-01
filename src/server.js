import app from "./app.js";
import { createServer } from "http";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import env from "./config/env.js";
import { initSocket } from "./config/socet.js";
import logger from "./utils/logger.js";

const startServer = async () => {
    await connectDatabase();

  const server = createServer(app);

  initSocket(server);

  server.listen(env.port, () => {
    logger.info(`Server running on port ${env.port}`);
  });


  const gracefulShutdown = async (signal) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    server.close(async () => {
      logger.info("HTTP server closed");

      await disconnectDatabase();

      process.exit(0);
    });
  };
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
};

startServer();
