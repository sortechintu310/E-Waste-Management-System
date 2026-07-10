import { Router } from "express";
import {
  register,
  login,
  logout,
  getMe,
  refreshToken,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.post("/refresh-token", refreshToken);

export default router;
