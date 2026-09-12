const onlineUsers = new Map();

const IDLE_TIMEOUT = 5 * 60 * 1000;

export const getUserSessions = (userId) => {
  return Array.from(onlineUsers.values()).filter(
    (user) => user.userId === userId,
  );
};

export const registerUserHandlers = (io, socket) => {
  const userId = socket.user._id.toString();

  const userData = {
    userId,
    username: socket.user.username,
    isIdle: false,
    idleSince: null,
    idleTimer: null,
  };

  onlineUsers.set(socket.id, userData);

  const broadcastUsers = () => {
    io.emit(
      "onlineUsers",
      Array.from(onlineUsers.values()).map(({ idleTimer, ...user }) => user),
    );
  };

  const setIdle = () => {
    const user = onlineUsers.get(socket.id);

    if (!user || user.isIdle) return;

    user.isIdle = true;
    user.idleSince = new Date();

    broadcastUsers();
    console.log(`${user.username} is now idle!`);
  };

  const resetIdleTimer = () => {
    const user = onlineUsers.get(socket.id);

    if (!user) return;

    clearTimeout(user.idleTimer);

    if (user.isIdle) {
      user.isIdle = false;
      user.idleSince = null;

      broadcastUsers();
      console.log(`${user.username} is no longer idle!`);
    }

    user.idleTimer = setTimeout(setIdle, IDLE_TIMEOUT);
  };

  resetIdleTimer();

  socket.on("user:activity", () => {
    resetIdleTimer();
  });

  broadcastUsers();

  socket.on("disconnect", () => {
    const user = onlineUsers.get(socket.id);

    if (user) {
      clearTimeout(user.idleTimer);
    }

    onlineUsers.delete(socket.id);

    broadcastUsers();
  });
};
