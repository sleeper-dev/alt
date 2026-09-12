import { protect } from "#src/modules/auth/auth.middleware.js";
import {
  createRoom,
  deleteRoom,
  getRooms,
} from "#src/modules/rooms/room.controller.js";
import { Router } from "express";

const router = Router();

router.use(protect);

router.get("/", getRooms);
router.post("/", createRoom);
router.delete("/:roomName", deleteRoom);

export default router;
