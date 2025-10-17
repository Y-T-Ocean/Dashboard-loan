import express from "express";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController";
import { authenticateToken, adminOnly } from "../middleware/auth";

const router = express.Router();

/**
 * User Management Routes
 * All routes require authentication and admin privileges
 */

// GET /api/users - Get all users with filtering and pagination
router.get("/", authenticateToken, adminOnly, getUsers);

// GET /api/users/:id - Get single user by ID
router.get("/:id", authenticateToken, adminOnly, getUserById);

// POST /api/users - Create new user
router.post("/", authenticateToken, adminOnly, createUser);

// PUT /api/users/:id - Update user
router.put("/:id", authenticateToken, adminOnly, updateUser);

// DELETE /api/users/:id - Delete user
router.delete("/:id", authenticateToken, adminOnly, deleteUser);

export default router;
