import express from "express";
import {
  register,
  login,
  fetchProfile,
} from "../controllers/authController.js";
import { authMiddlware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", authMiddlware, fetchProfile);

export default router;
