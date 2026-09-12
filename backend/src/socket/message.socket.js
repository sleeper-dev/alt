import { handleCommand } from "#src/modules/commands/commandHandler.js";
import { parseMentions } from "#src/modules/messages/message.helper.js";
import { Message } from "#src/modules/messages/messages.model.js";
import { Room } from "#src/modules/rooms/room.model.js";

export const registerMessageHandlers = (io, socket, slowModeTracker) => {
  socket.on("message:send", async ({ roomName, content }) => {
    try {
      if (!roomName || typeof content !== "string") {
        return;
      }

      const normalizedContent = content.replace(/\r\n/g, "\n");

      if (!normalizedContent.trim()) {
        return;
      }

      if (normalizedContent.length > 4000) {
        return socket.emit(
          "command:error",
          "Message too long. Max 4000 characters.",
        );
      }

      const lineCount = normalizedContent.split("\n").length;

      if (lineCount > 100) {
        return socket.emit(
          "command:error",
          "Message too large. Max 100 lines.",
        );
      }

      const normalized = roomName.toLowerCase().trim();

      const room = await Room.findOne({ name: normalized });
      if (!room) return;

      const isOwner = socket.user._id.equals(room.ownerId);

      if (!isOwner && room.slowMode > 0) {
        const key = `${normalized}:${socket.user._id}`;

        const lastMessageAt = slowModeTracker.get(key);

        if (lastMessageAt) {
          const diff = (Date.now() - lastMessageAt) / 1000;

          if (diff < room.slowMode) {
            const remaining = Math.ceil(room.slowMode - diff);

            return socket.emit(
              "command:error",
              `Slowmode enabled. Wait ${remaining}s.`,
            );
          }
        }

        slowModeTracker.set(key, Date.now());
      }

      const mentionedUsers = await parseMentions(content);

      const mentionIds = mentionedUsers.map((u) => u._id);

      const message = await Message.create({
        room: room._id,
        sender: socket.user._id,
        content: normalizedContent,
        mentions: mentionIds,
      });

      io.to(normalized).emit("message:new", {
        id: message._id,
        roomName: normalized,
        content: message.content,
        sender: {
          username: socket.user.username,
          _id: socket.user._id,
        },
        mentions: mentionedUsers.map((u) => ({
          _id: u._id,
          username: u.username,
        })),
        createdAt: message.createdAt,
      });
    } catch (err) {
      console.error(err);
    }
  });

  socket.on("command:send", async ({ command }) => {
    await handleCommand({
      socket,
      io,
      rawCommand: command,
    });
  });
};

export const registerTypingHandlers = (io, socket) => {
  socket.on("typing:start", ({ roomName }) => {
    if (!roomName) return;

    const normalized = roomName.toLowerCase().trim();

    socket.to(normalized).emit("typing:start", {
      roomName: normalized,
      userId: socket.user._id,
      username: socket.user.username,
    });
  });

  socket.on("typing:stop", ({ roomName }) => {
    if (!roomName) return;

    const normalized = roomName.toLowerCase().trim();

    socket.to(normalized).emit("typing:stop", {
      roomName: normalized,
      userId: socket.user._id,
    });
  });
};
