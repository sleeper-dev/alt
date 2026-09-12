import { User } from "#src/modules/users/user.model.js";

export const parseMentions = async (content) => {
  const matches = [...content.matchAll(/(?:^|\s)@([a-zA-Z0-9_]+)/g)];

  if (matches.length === 0) {
    return [];
  }

  const usernames = [
    ...new Set(matches.map((match) => match[1].toLowerCase())),
  ];

  return User.find({
    usernameLower: {
      $in: usernames,
    },
  }).select("_id username");
};
