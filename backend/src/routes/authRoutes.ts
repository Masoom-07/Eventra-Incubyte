
import { Router } from "express";

import {
  registerUser,
  loginUser,
} from "../controllers/authController";

import {
  loginRateLimiter,
  registerRateLimiter,
} from "../middleware/authRateLimiter";

const router = Router();


router.post("/register", registerRateLimiter, registerUser);


router.post("/login", loginRateLimiter, loginUser);

export default router;
