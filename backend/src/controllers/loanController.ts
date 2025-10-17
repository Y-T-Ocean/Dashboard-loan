import { Response } from "express";
import db from "../config/dbHelper";
import {
  Loan,
  LoanCreate,
  LoanUpdate,
  ApiResponse,
  PaginatedResponse,
  QueryOptions,
} from "../models/types";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * Get all loans with filtering and pagination
 */
export const getLoans = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
      search = "",
      status = "",
      teamId,
    } = req.query as any;

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    // Add search filter
    if (search) {
      whereClause +=
        " AND (borrowerName LIKE ? OR borrowerEmail LIKE ? OR purpose LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Add status filter
    if (status) {
      whereClause += " AND status = ?";
      params.push(status);
    }

    // Add team filter
    if (teamId) {
      whereClause += " AND teamId = ?";
      params.push(teamId);
    }

    // Calculate offset for pagination
    const offset = (Number(page) - 1) * Number(limit);

    // Get total count for pagination
    const countRow = (await db.get(
      `SELECT COUNT(*) as total FROM loans ${whereClause}`,
      params
    )) as { total: number };

    // Get loans with pagination
    const query = `
      SELECT l.*, u.username as assignedUserName, t.name as teamName
      FROM loans l
      LEFT JOIN users u ON l.assignedUserId = u.id
      LEFT JOIN teams t ON l.teamId = t.id
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const rows = (await db.all(query, [
      ...params,
      Number(limit),
      offset,
    ])) as Loan[];

    const totalPages = Math.ceil(countRow.total / Number(limit));

    const response: PaginatedResponse<Loan> = {
      data: rows,
      total: countRow.total,
      page: Number(page),
      limit: Number(limit),
      totalPages,
    };

    res.json({
      success: true,
      data: response,
      message: "Loans retrieved successfully",
    } as ApiResponse<PaginatedResponse<Loan>>);
  } catch (error) {
    console.error("Get loans error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get single loan by ID
 */
export const getLoanById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const row = (await db.get(
      `SELECT l.*, u.username as assignedUserName, t.name as teamName
       FROM loans l
       LEFT JOIN users u ON l.assignedUserId = u.id
       LEFT JOIN teams t ON l.teamId = t.id
       WHERE l.id = ?`,
      [id]
    )) as Loan;

    if (!row) {
      res.status(404).json({
        success: false,
        message: "Loan not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      data: row,
      message: "Loan retrieved successfully",
    } as ApiResponse<Loan>);
  } catch (error) {
    console.error("Get loan by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Create new loan
 */
export const createLoan = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const loanData: LoanCreate = req.body;

    // Validate required fields
    const requiredFields = [
      "borrowerName",
      "borrowerEmail",
      "borrowerPhone",
      "amount",
      "interestRate",
      "termMonths",
      "purpose",
    ];
    for (const field of requiredFields) {
      if (!(field in loanData)) {
        res.status(400).json({
          success: false,
          message: `${field} is required`,
        } as ApiResponse<null>);
        return;
      }
    }

    const {
      borrowerName,
      borrowerEmail,
      borrowerPhone,
      amount,
      interestRate,
      termMonths,
      purpose,
      assignedUserId,
      teamId,
    } = loanData;

    const result = await db.run(
      `INSERT INTO loans (borrowerName, borrowerEmail, borrowerPhone, amount, interestRate, termMonths, purpose, assignedUserId, teamId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        borrowerName,
        borrowerEmail,
        borrowerPhone,
        amount,
        interestRate,
        termMonths,
        purpose,
        assignedUserId,
        teamId,
      ]
    );

    res.status(201).json({
      success: true,
      data: { id: result.lastID, ...loanData },
      message: "Loan created successfully",
    } as ApiResponse<any>);
  } catch (error) {
    console.error("Create loan error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Update loan
 */
export const updateLoan = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData: LoanUpdate = req.body;

    // Build dynamic update query
    const fields = Object.keys(updateData);
    if (fields.length === 0) {
      res.status(400).json({
        success: false,
        message: "No fields to update",
      } as ApiResponse<null>);
      return;
    }

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const values = Object.values(updateData);

    const result = await db.run(
      `UPDATE loans SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "Loan not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "Loan updated successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Update loan error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Delete loan
 */
export const deleteLoan = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await db.run("DELETE FROM loans WHERE id = ?", [id]);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "Loan not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "Loan deleted successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Delete loan error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};
