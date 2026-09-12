import {
  login,
  logout,
  me,
  refresh,
  register,
} from "#src/modules/auth/auth.controller.js";
import { protect } from "#src/modules/auth/auth.middleware.js";
import { Router } from "express";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, me);
router.post("/logout", protect, logout);
router.post("/refresh", refresh);

export default router;
