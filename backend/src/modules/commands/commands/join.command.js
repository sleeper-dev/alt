import { joinRoom } from "#src/modules/rooms/room.helper.js";
import { Room } from "#src/modules/rooms/room.model.js";

export default {
  name: "join",
  description: "Join a specified room",
  usage: "/join <room> [password]",
  requiresRoom: false,

  async execute({ args, socket, io }) {
    const roomName = args[0]?.toLowerCase().trim();

    if (!roomName) {
      return socket.emit("command:error", "Please provide a room name");
    }

    const room = await Room.findOne({
      name: roomName,
      isActive: true,
    }).select("+password");

    const password = args[1]?.trim();

    if (!room) {
      return socket.emit("room:join:error", "Room not found");
    }

    await joinRoom({ io, socket, room, password });
  },
};
