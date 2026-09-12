import { protect } from "#src/modules/auth/auth.middleware.js";
import { searchUsers } from "#src/modules/users/user.controller.js";
import { Router } from "express";

const router = Router();

router.get("/search", protect, searchUsers);

export default router;
