import { joinRoom } from "#src/modules/rooms/room.helper.js";
import { Room } from "#src/modules/rooms/room.model.js";

export default {
  name: "random",
  description: "Join a random public room",
  usage: "/random",
  requiresRoom: false,

  async execute({ socket, io }) {
    const rooms = await Room.find({
      isPrivate: false,
      isActive: true,
      name: { $ne: socket.currentRoom },
      bannedUsers: { $ne: socket.user._id },
    });

    if (rooms.length === 0) {
      return socket.emit("command:error", "No random rooms available");
    }

    const randomRoom = rooms[Math.floor(Math.random() * rooms.length)];

    await joinRoom({
      io,
      socket,
      room: randomRoom,
    });
  },
};
