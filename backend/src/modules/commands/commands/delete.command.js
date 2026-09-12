import { roomPresence } from "#src/socket/presence.js";

export default {
  name: "delete",
  description: "Delete the current room",
  usage: "/delete",
  roles: ["owner"],

  async execute({ io, room }) {
    const sockets = await io.in(room.name).fetchSockets();

    for (const socket of sockets) {
      socket.leave(room.name);
      socket.currentRoom = null;

      socket.emit("room:deleted", {
        roomName: room.name,
      });
    }

    roomPresence.delete(room.name);

    room.isActive = false;
    await room.save();
  },
};
