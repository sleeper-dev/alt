import { Room } from "#src/modules/rooms/room.model.js";

export default {
  name: "help",
  description: "Shows available commands",
  usage: "/help [command]",
  requiresRoom: false,

  async execute({ socket, args, commands }) {
    const room = socket.currentRoom
      ? await Room.findOne({ name: socket.currentRoom })
      : null;

    const isOwner = room?.ownerId?.equals(socket.user._id) ?? false;

    const canUseCommand = (command) =>
      !command.roles?.includes("owner") || isOwner;

    const sendMessage = (content) => {
      socket.emit("system:message", {
        roomName: null,
        content,
        createdAt: new Date(),
        system: true,
      });
    };

    if (args.length > 0) {
      const commandName = args[0].toLowerCase();

      const command = commands.find((item) => item.name === commandName);

      if (!command || !canUseCommand(command)) {
        return sendMessage(`Command "${commandName}" not found.`);
      }

      return sendMessage(
        `/${command.name}\n` +
          `${command.description}\n` +
          `Usage: ${command.usage}`,
      );
    }

    const list = commands
      .filter(canUseCommand)
      .map((command) => `/${command.name} — ${command.description}`)
      .join("\n");

    return sendMessage(`Available commands:\n${list}`);
  },
};
