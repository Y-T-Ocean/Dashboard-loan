import { Response } from "express";
import bcrypt from "bcrypt";
import db from "../config/dbHelper";
import {
  User,
  UserCreate,
  UserUpdate,
  ApiResponse,
  PaginatedResponse,
  QueryOptions,
} from "../models/types";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * Get all users with filtering and pagination
 */
export const getUsers = async (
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
      teamId,
    } = req.query as any;

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    // Add search filter
    if (search) {
      whereClause += " AND (username LIKE ? OR email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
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
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    )) as { total: number };

    // Get users with pagination (exclude password)
    const query = `
      SELECT u.id, u.username, u.email, u.role, u.teamId, u.createdAt, u.updatedAt, t.name as teamName
      FROM users u
      LEFT JOIN teams t ON u.teamId = t.id
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const rows = (await db.all(query, [
      ...params,
      Number(limit),
      offset,
    ])) as Omit<User, "password">[];

    const totalPages = Math.ceil(countRow.total / Number(limit));

    const response: PaginatedResponse<Omit<User, "password">> = {
      data: rows,
      total: countRow.total,
      page: Number(page),
      limit: Number(limit),
      totalPages,
    };

    res.json({
      success: true,
      data: response,
      message: "Users retrieved successfully",
    } as ApiResponse<PaginatedResponse<Omit<User, "password">>>);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get single user by ID
 */
export const getUserById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const row = (await db.get(
      `SELECT u.id, u.username, u.email, u.role, u.teamId, u.createdAt, u.updatedAt, t.name as teamName
       FROM users u
       LEFT JOIN teams t ON u.teamId = t.id
       WHERE u.id = ?`,
      [id]
    )) as Omit<User, "password">;

    if (!row) {
      res.status(404).json({
        success: false,
        message: "User not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      data: row,
      message: "User retrieved successfully",
    } as ApiResponse<Omit<User, "password">>);
  } catch (error) {
    console.error("Get user by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Create new user (Admin only)
 */
export const createUser = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userData: UserCreate = req.body;

    // Validate required fields
    const requiredFields = ["username", "email", "password", "role"];
    for (const field of requiredFields) {
      if (!(field in userData)) {
        res.status(400).json({
          success: false,
          message: `${field} is required`,
        } as ApiResponse<null>);
        return;
      }
    }

    const { username, email, password, role, teamId } = userData;

    // Check if user already exists
    const existingUser = await db.get(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "User with this email or username already exists",
      } as ApiResponse<null>);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const result = await db.run(
      "INSERT INTO users (username, email, password, role, teamId) VALUES (?, ?, ?, ?, ?)",
      [username, email, hashedPassword, role, teamId]
    );

    res.status(201).json({
      success: true,
      data: { id: result.lastID, username, email, role, teamId },
      message: "User created successfully",
    } as ApiResponse<any>);
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Update user (Admin only)
 */
export const updateUser = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData: UserUpdate = req.body;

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
      `UPDATE users SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "User updated successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Delete user (Admin only)
 */
export const deleteUser = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await db.run("DELETE FROM users WHERE id = ?", [id]);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "User deleted successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};
