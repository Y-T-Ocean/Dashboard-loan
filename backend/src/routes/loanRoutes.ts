import express from "express";
import {
  getLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan,
} from "../controllers/loanController";
import { authenticateToken, staffOrAdmin, adminOnly } from "../middleware/auth";

const router = express.Router();

/**
 * Loan Management Routes
 * All routes require authentication
 */

// GET /api/loans - Get all loans with filtering and pagination
router.get("/", authenticateToken, getLoans);

// GET /api/loans/:id - Get single loan by ID
router.get("/:id", authenticateToken, getLoanById);

// POST /api/loans - Create new loan (Staff and Admin only)
router.post("/", authenticateToken, staffOrAdmin, createLoan);

// PUT /api/loans/:id - Update loan (Staff and Admin only)
router.put("/:id", authenticateToken, staffOrAdmin, updateLoan);

// DELETE /api/loans/:id - Delete loan (Admin only)
router.delete("/:id", authenticateToken, adminOnly, deleteLoan);

export default router;
