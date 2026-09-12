export default {
  name: "help",
  description: "Shows available commands",
  usage: "/help [command]",

  async execute({ socket, args, commands, room }) {
    const isOwner = room.ownerId.equals(socket.user._id);

    const canUseCommand = (command) =>
      !command.roles?.includes("owner") || isOwner;

    if (args.length > 0) {
      const commandName = args[0].toLowerCase();

      const command = commands.find((item) => item.name === commandName);

      if (!command || !canUseCommand(command)) {
        return socket.emit("system:message", {
          roomName: room.name,
          content: `Command "${commandName}" not found.`,
          createdAt: new Date(),
          system: true,
        });
      }

      return socket.emit("system:message", {
        roomName: room.name,
        content:
          `/${command.name}\n` +
          `${command.description}\n` +
          `Usage: ${command.usage}`,
        createdAt: new Date(),
        system: true,
      });
    }

    const list = commands
      .filter(canUseCommand)
      .map((command) => `/${command.name} — ${command.description}`)
      .join("\n");

    return socket.emit("system:message", {
      roomName: room.name,
      content: `Available commands:\n${list}`,
      createdAt: new Date(),
      system: true,
    });
  },
};
