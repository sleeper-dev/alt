import { User } from "#src/modules/users/user.model.js";
import { leaveRoom } from "#src/modules/rooms/room.helper.js";

export default {
  name: "ban",
  description: "Ban a user from the room",
  usage: "/ban @username",
  roles: ["owner"],

  async execute({ socket, args, io, room }) {
    const username = args[0]?.replace(/^@/, "");
    if (!username) {
      return socket.emit("command:error", "No user specified");
    }
    const userToBan = await User.findOne({
      usernameLower: username.toLowerCase(),
    });
    if (!userToBan) {
      return socket.emit("command:error", "User not found");
    }

    if (userToBan._id.equals(socket.user._id)) {
      return socket.emit("command:error", "You cannot ban yourself");
    }

    if (room.bannedUsers.some((id) => id.equals(userToBan._id))) {
      return socket.emit("command:error", "User already banned");
    }

    room.bannedUsers.push(userToBan._id);
    await room.save();

    const allSockets = Array.from(io.sockets.sockets.values());
    const bannedSockets = allSockets.filter(
      (s) => s.user?._id.equals(userToBan._id) && s.rooms.has(room.name),
    );
    for (const bannedSocket of bannedSockets) {
      await leaveRoom(io, bannedSocket, room.name);
      bannedSocket.emit("room:banned", { roomName: room.name });
    }
    io.to(room.name).emit("system:message", {
      roomName: room.name,
      content: `${userToBan.username} was banned by ${socket.user.username}`,
      createdAt: new Date(),
      system: true,
    });
  },
};
