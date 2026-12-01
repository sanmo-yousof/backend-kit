import { Server } from "socket.io";
import env from "./env.js";
import logger from "../utils/logger.js";
import AppError from "../utils/AppError.js";

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.frontendURL,
      credentials: true,
    },

  });

  io.on("connection", (socket) => {
    logger.info(`New client connected: ${socket.id}`);

    socket.on("disconnect", () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new AppError("Socket.io not initialized", 500);
  }

  return io;
};

export { initSocket, getIO };