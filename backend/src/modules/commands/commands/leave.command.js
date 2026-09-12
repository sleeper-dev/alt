import { leaveRoom } from "#src/modules/rooms/room.helper.js";

export default {
  name: "leave",
  description: "Leave the current room",
  usage: "/leave",

  async execute({ socket, io }) {
    await leaveRoom(io, socket, socket.currentRoom);
  },
};
