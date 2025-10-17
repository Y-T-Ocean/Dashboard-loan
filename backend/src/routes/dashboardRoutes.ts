import express from "express";
import {
  getDashboardStats,
  getLoanTrends,
  getTeamPerformance,
  getRecentLoans,
  getLoanStatusDistribution,
} from "../controllers/dashboardController";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

/**
 * Dashboard Analytics Routes
 * All routes require authentication
 */

// GET /api/dashboard/stats - Get dashboard overview statistics
router.get("/stats", authenticateToken, getDashboardStats);

// GET /api/dashboard/trends - Get loan trends by month
router.get("/trends", authenticateToken, getLoanTrends);

// GET /api/dashboard/team-performance - Get team performance statistics
router.get("/team-performance", authenticateToken, getTeamPerformance);

// GET /api/dashboard/recent-loans - Get recent loan applications
router.get("/recent-loans", authenticateToken, getRecentLoans);

// GET /api/dashboard/status-distribution - Get loan status distribution
router.get(
  "/status-distribution",
  authenticateToken,
  getLoanStatusDistribution
);

export default router;
