import app from "#src/app.js";
import { dbConnect } from "#src/config/db.js";
import { initSocket } from "#src/socket/index.js";
import http from "http";

const PORT = process.env.PORT;

const startServer = async () => {
  await dbConnect();

  const server = http.createServer(app);

  initSocket(server);

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
