import { User } from "#src/modules/users/user.model.js";
import { roomPresence, userConnections } from "#src/socket/presence.js";
import { getUserSessions } from "#src/socket/user.socket.js";

export default {
  name: "whois",
  description: "Shows user online status",
  usage: "/whois @username",
  roles: [],
  requiresRoom: false,

  async execute({ socket, args }) {
    const username = args[0]?.replace(/^@/, "").trim();

    if (!username) {
      return socket.emit("command:error", "No user specified");
    }

    const targetUser = await User.findOne({
      usernameLower: username.toLowerCase(),
    });

    if (!targetUser) {
      return socket.emit("command:error", "User not found");
    }

    const targetUserId = targetUser._id.toString();

    const isOnline = userConnections.has(targetUserId);

    if (isOnline) {
      const rooms = [];

      for (const [roomName, users] of roomPresence.entries()) {
        if (users.has(targetUserId)) {
          rooms.push(roomName);
        }
      }

      const sockets = getUserSessions(targetUserId);

      const isIdle = sockets.length > 0 && sockets.every((user) => user.isIdle);

      let message = `${targetUser.username} is ${isIdle ? "IDLE" : "ONLINE"}`;

      if (isIdle) {
        const idleSince = sockets
          .map((user) => user.idleSince)
          .filter(Boolean)
          .sort((a, b) => new Date(a) - new Date(b))[0];

        if (idleSince) {
          const idleSeconds = Math.floor(
            (Date.now() - new Date(idleSince).getTime()) / 1000,
          );

          const idleMinutes = Math.floor(idleSeconds / 60);

          if (idleMinutes < 1) {
            message += `\nIdle for: less than a minute`;
          } else if (idleMinutes === 1) {
            message += `\nIdle for: 1 minute`;
          } else {
            message += `\nIdle for: ${idleMinutes} minutes`;
          }
        }
      }

      if (rooms.length > 0) {
        message += `\nIn room(s): ${rooms.map((r) => `#${r}`).join(", ")}`;
      } else {
        message += `\nNot currently inside a room`;
      }

      return socket.emit("system:message", {
        content: message,
        createdAt: new Date(),
        system: true,
      });
    }

    const lastSeen = targetUser.lastSeen
      ? new Date(targetUser.lastSeen).toLocaleString()
      : "Unknown";

    const message = `${targetUser.username} is OFFLINE\nLast seen: ${lastSeen}`;

    socket.emit("system:message", {
      content: message,
      createdAt: new Date(),
      system: true,
    });
  },
};
