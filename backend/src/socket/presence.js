import { User } from "#src/modules/users/user.model.js";

export const userConnections = new Map();
export const roomPresence = new Map();

export const addUserConnection = async (userId, username, socketId) => {
  const isFirstConnection = !userConnections.has(userId);

  if (isFirstConnection) {
    userConnections.set(userId, {
      username,
      sockets: new Set(),
    });

    await User.findByIdAndUpdate(userId, {
      status: "online",
    });
  }

  userConnections.get(userId).sockets.add(socketId);
};

export const removeUserConnection = async (userId, socketId) => {
  const data = userConnections.get(userId);

  if (!data) return;

  data.sockets.delete(socketId);

  if (data.sockets.size === 0) {
    userConnections.delete(userId);

    await User.findByIdAndUpdate(userId, {
      status: "offline",
      lastSeen: new Date(),
    });
  }
};

export const isUserOnline = (userId) => {
  return userConnections.has(userId);
};

export const getUsername = (userId) => {
  return userConnections.get(userId)?.username || "Unknown";
};

export const addUserToRoom = (roomName, userId) => {
  if (!roomPresence.has(roomName)) {
    roomPresence.set(roomName, new Map());
  }

  const room = roomPresence.get(roomName);

  room.set(userId, (room.get(userId) || 0) + 1);
};

export const removeUserFromRoom = (roomName, userId) => {
  const room = roomPresence.get(roomName);

  if (!room?.has(userId)) return;

  const count = room.get(userId) - 1;

  if (count <= 0) {
    room.delete(userId);
  } else {
    room.set(userId, count);
  }

  if (room.size === 0) {
    roomPresence.delete(roomName);
  }
};

export const getRoomUsers = (roomName) => {
  const room = roomPresence.get(roomName);

  if (!room) return [];

  return Array.from(room.keys()).map((userId) => ({
    userId,
    username: getUsername(userId),
  }));
};
