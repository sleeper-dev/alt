import { protect } from "#src/modules/auth/auth.middleware.js";
import { getMessages } from "#src/modules/messages/message.controller.js";
import { Router } from "express";

const router = Router();

router.use(protect);

router.get("/:roomName", getMessages);

export default router;
