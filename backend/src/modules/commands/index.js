import banCommand from "#src/modules/commands/commands/ban.command.js";
import banlistCommand from "#src/modules/commands/commands/banlist.command.js";
import deleteCommand from "#src/modules/commands/commands/delete.command.js";
import helpCommand from "#src/modules/commands/commands/help.command.js";
import joinCommand from "#src/modules/commands/commands/join.command.js";
import kickCommand from "#src/modules/commands/commands/kick.command.js";
import leaveCommand from "#src/modules/commands/commands/leave.command.js";
import lockCommand from "#src/modules/commands/commands/lock.command.js";
import meCommand from "#src/modules/commands/commands/me.command.js";
import randomCommand from "#src/modules/commands/commands/random.command.js";
import sayCommand from "#src/modules/commands/commands/say.command.js";
import slowmodeCommand from "#src/modules/commands/commands/slowmode.command.js";
import topicCommand from "#src/modules/commands/commands/topic.command.js";
import unbanCommand from "#src/modules/commands/commands/unban.command.js";
import unlockCommand from "#src/modules/commands/commands/unlock.command.js";
import whoisCommand from "#src/modules/commands/commands/whois.command.js";

export const commands = [
  helpCommand,
  whoisCommand,
  meCommand,
  randomCommand,
  joinCommand,
  leaveCommand,
  sayCommand,
  kickCommand,
  banCommand,
  unbanCommand,
  banlistCommand,
  lockCommand,
  unlockCommand,
  deleteCommand,
  topicCommand,
  slowmodeCommand,
];
