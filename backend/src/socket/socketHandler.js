import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authentication middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error"));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.userId;
    console.log(`User connected: ${userId}`);

    // Update user status to online
    await User.findByIdAndUpdate(userId, {
      status: "available",
      lastSeen: new Date(),
    });

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Broadcast online status
    socket.broadcast.emit("user-online", { userId });

    // Handle join match room (for chat)
    socket.on("join-match", async ({ matchId }) => {
      socket.join(`match:${matchId}`);
      console.log(`User ${userId} joined match ${matchId}`);
    });

    // Handle leave match room
    socket.on("leave-match", ({ matchId }) => {
      socket.leave(`match:${matchId}`);
    });

    // Handle send message
    socket.on("send-message", async ({ matchId, receiverId, message }) => {
      // Emit to receiver
      io.to(`user:${receiverId}`).emit("new-message", {
        matchId,
        senderId: userId,
        message,
        timestamp: new Date(),
      });

      // Also emit to match room
      io.to(`match:${matchId}`).emit("message", {
        matchId,
        senderId: userId,
        message,
        timestamp: new Date(),
      });
    });

    // Handle typing indicator
    socket.on("typing", ({ matchId, receiverId }) => {
      socket.to(`user:${receiverId}`).emit("user-typing", {
        matchId,
        senderId: userId,
      });
    });

    // Handle stop typing
    socket.on("stop-typing", ({ matchId, receiverId }) => {
      socket.to(`user:${receiverId}`).emit("user-stop-typing", {
        matchId,
        senderId: userId,
      });
    });

    // Handle disconnect
    socket.on("disconnect", async () => {
      console.log(`User disconnected: ${userId}`);
      
      // Update user status to offline
      await User.findByIdAndUpdate(userId, {
        status: "offline",
        lastSeen: new Date(),
      });

      // Broadcast offline status
      socket.broadcast.emit("user-offline", { userId });
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
};

