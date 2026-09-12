import { leaveRoom } from "#src/modules/rooms/room.helper.js";
import { User } from "#src/modules/users/user.model.js";
import {
  registerMessageHandlers,
  registerTypingHandlers,
} from "#src/socket/message.socket.js";
import {
  addUserConnection,
  removeUserConnection,
} from "#src/socket/presence.js";
import { registerRoomHandlers } from "#src/socket/room.socket.js";
import { registerUserHandlers } from "#src/socket/user.socket.js";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("NO_TOKEN"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.sub).select("_id username");
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("AUTH_ERROR"));
    }
  });

  const slowModeTracker = new Map();

  io.on("connection", async (socket) => {
    registerRoomHandlers(io, socket);
    registerMessageHandlers(io, socket, slowModeTracker);
    registerTypingHandlers(io, socket);
    registerUserHandlers(io, socket);

    console.log(`${socket.user.username} connected`);

    const userId = socket.user._id.toString();

    addUserConnection(userId, socket.user.username, socket.id);

    await User.findByIdAndUpdate(userId, {
      status: "online",
    });

    socket.on("disconnect", async () => {
      await removeUserConnection(userId, socket.id);

      for (const key of slowModeTracker.keys()) {
        if (key.endsWith(`:${socket.user._id}`)) {
          slowModeTracker.delete(key);
        }
      }

      if (socket.currentRoom) {
        socket.to(socket.currentRoom).emit("typing:stop", {
          roomName: socket.currentRoom,
          userId: socket.user._id,
        });
        await leaveRoom(io, socket, socket.currentRoom);
      }
      console.log(`${socket.user.username} disconnected`);
    });
  });

  return io;
};
