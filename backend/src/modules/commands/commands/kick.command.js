import { User } from "#src/modules/users/user.model.js";
import { leaveRoom } from "#src/modules/rooms/room.helper.js";

export default {
  name: "kick",
  description: "Kick a user from the room",
  usage: "/kick @username",
  roles: ["owner"],

  async execute({ socket, args, io, room }) {
    const username = args[0]?.replace(/^@/, "");

    if (!username) {
      return socket.emit("command:error", "No user specified");
    }

    const userToKick = await User.findOne({
      usernameLower: username.toLowerCase(),
    });

    if (!userToKick) {
      return socket.emit("command:error", "User not found");
    }

    if (userToKick._id.equals(socket.user._id)) {
      return socket.emit("command:error", "You cannot kick yourself");
    }

    const allSockets = Array.from(io.sockets.sockets.values());
    const targetSockets = allSockets.filter((s) =>
      s.user?._id.equals(userToKick._id),
    );

    if (targetSockets.length === 0) {
      return socket.emit("command:error", "User is not online");
    }

    let wasInRoom = false;

    for (const targetSocket of targetSockets) {
      if (!targetSocket.rooms.has(room.name)) {
        continue;
      }

      wasInRoom = true;

      leaveRoom(io, targetSocket, room.name);

      targetSocket.emit("room:kicked", {
        roomName: room.name,
      });
    }

    if (!wasInRoom) {
      return socket.emit("command:error", "User is not in this room");
    }

    io.to(room.name).emit("system:message", {
      roomName: room.name,
      content: `${userToKick.username} was kicked by ${socket.user.username}`,
      createdAt: new Date(),
      system: true,
    });
  },
};
