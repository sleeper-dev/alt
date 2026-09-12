import { Router } from "express";
import authRoutes from "#src/modules/auth/auth.routes.js";
import roomRoutes from "#src/modules/rooms/room.routes.js";
import userRoutes from "#src/modules/users/user.routes.js";
import messageRoutes from "#src/modules/messages/message.routes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

router.use("/auth", authRoutes);
router.use("/rooms", roomRoutes);
router.use("/users", userRoutes);
router.use("/messages", messageRoutes);

export default router;
