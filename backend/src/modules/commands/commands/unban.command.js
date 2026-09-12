import { User } from "#src/modules/users/user.model.js";

export default {
  name: "unban",
  description: "Unban a user from the room",
  usage: "/unban @username",
  roles: ["owner"],

  async execute({ socket, args, io, room }) {
    const username = args[0]?.replace(/^@/, "");

    if (!username) {
      return socket.emit("command:error", "No user specified");
    }

    const userToUnban = await User.findOne({
      usernameLower: username.toLowerCase(),
    });

    if (!userToUnban) {
      return socket.emit("command:error", "User not found");
    }

    const isBanned = room.bannedUsers.some((id) => id.equals(userToUnban._id));

    if (!isBanned) {
      return socket.emit("command:error", "User is not banned");
    }

    room.bannedUsers = room.bannedUsers.filter(
      (id) => !id.equals(userToUnban._id),
    );
    await room.save();

    io.to(room.name).emit("system:message", {
      roomName: room.name,
      content: `${userToUnban.username} was unbanned by ${socket.user.username}`,
      createdAt: new Date(),
      system: true,
    });

    const allSockets = Array.from(io.sockets.sockets.values());
    const unbannedSockets = allSockets.filter((s) =>
      s.user?._id.equals(userToUnban._id),
    );

    for (const targetSocket of unbannedSockets) {
      targetSocket.emit("room:unbanned", {
        roomName: room.name,
      });
    }
  },
};
