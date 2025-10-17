import express from "express";
import {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamPerformance,
} from "../controllers/teamController";
import { authenticateToken, staffOrAdmin, adminOnly } from "../middleware/auth";

const router = express.Router();

/**
 * Team Management Routes
 * Most routes require authentication and admin privileges
 */

// GET /api/teams - Get all teams with filtering and pagination
router.get("/", authenticateToken, getTeams);

// GET /api/teams/:id - Get single team by ID
router.get("/:id", authenticateToken, getTeamById);

// GET /api/teams/performance/stats - Get team performance statistics
router.get(
  "/performance/stats",
  authenticateToken,
  staffOrAdmin,
  getTeamPerformance
);

// POST /api/teams - Create new team (Admin only)
router.post("/", authenticateToken, adminOnly, createTeam);

// PUT /api/teams/:id - Update team (Admin only)
router.put("/:id", authenticateToken, adminOnly, updateTeam);

// DELETE /api/teams/:id - Delete team (Admin only)
router.delete("/:id", authenticateToken, adminOnly, deleteTeam);

export default router;
