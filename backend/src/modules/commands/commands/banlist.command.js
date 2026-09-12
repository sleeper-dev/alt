import { User } from "#src/modules/users/user.model.js";

export default {
  name: "banlist",
  description: "List all banned users in the room",
  usage: "/banlist",
  roles: ["owner"],

  async execute({ io, room }) {
    const bannedUsers = await User.find({
      _id: { $in: room.bannedUsers },
    }).select("username");

    const usernames = bannedUsers.map((user) => user.username).join(", ");

    io.to(room.name).emit("system:message", {
      roomName: room.name,
      content: usernames
        ? `Banned users: ${usernames}`
        : "No banned users in this room",
      createdAt: new Date(),
      system: true,
    });
  },
};
