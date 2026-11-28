import { commands } from "#src/modules/commands/index.js";
import { Room } from "#src/modules/rooms/room.model.js";

export const handleCommand = async ({ socket, io, rawCommand }) => {
  if (!rawCommand.startsWith("/")) return;

  try {
    const parts = rawCommand.slice(1).trim().split(/\s+/);

    const commandName = parts[0].toLowerCase();
    const args = parts.slice(1);

    const command = commands.find((command) => command.name === commandName);

    if (!command) {
      return socket.emit("command:error", "Unknown command");
    }

    const requiresRoom = command.requiresRoom !== false;

    let room = null;

    if (requiresRoom) {
      const roomName = socket.currentRoom;

      if (!roomName) {
        return socket.emit("command:error", "You are not in a room");
      }

      room = await Room.findOne({ name: roomName });

      if (!room) {
        return socket.emit("command:error", "Room not found");
      }
    }

    if (command.roles?.includes("owner")) {
      if (!room || !room.ownerId.equals(socket.user._id)) {
        return socket.emit("command:error", "Not authorized");
      }
    }

    await command.execute({
      socket,
      args,
      io,
      room,
      commands,
    });
  } catch (error) {
    console.error(error);
    socket.emit("command:error", "Command failed");
  }
};
