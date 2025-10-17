import express from "express";
import {
  login,
  register,
  refreshToken,
  getProfile,
} from "../controllers/authController";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

/**
 * Authentication Routes
 * These routes handle user login, registration, and token management
 */

// POST /api/auth/login - User login
router.post("/login", login);

// POST /api/auth/register - User registration
router.post("/register", register);

// POST /api/auth/refresh - Refresh access token
router.post("/refresh", refreshToken);

// GET /api/auth/profile - Get current user profile (protected)
router.get("/profile", authenticateToken, getProfile);

export default router;
