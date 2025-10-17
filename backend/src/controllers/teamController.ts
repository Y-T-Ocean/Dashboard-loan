import { Response } from "express";
import db from "../config/dbHelper";
import {
  Team,
  TeamCreate,
  TeamUpdate,
  ApiResponse,
  PaginatedResponse,
  TeamPerformance,
} from "../models/types";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * Get all teams with filtering and pagination
 */
export const getTeams = async (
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
    } = req.query as any;

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    // Add search filter
    if (search) {
      whereClause += " AND (name LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    // Calculate offset for pagination
    const offset = (Number(page) - 1) * Number(limit);

    // Get total count for pagination
    const countRow = (await db.get(
      `SELECT COUNT(*) as total FROM teams ${whereClause}`,
      params
    )) as { total: number };

    // Get teams with pagination
    const query = `
      SELECT t.*, u.username as managerName
      FROM teams t
      LEFT JOIN users u ON t.managerId = u.id
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const rows = (await db.all(query, [
      ...params,
      Number(limit),
      offset,
    ])) as Team[];

    const totalPages = Math.ceil(countRow.total / Number(limit));

    const response: PaginatedResponse<Team> = {
      data: rows,
      total: countRow.total,
      page: Number(page),
      limit: Number(limit),
      totalPages,
    };

    res.json({
      success: true,
      data: response,
      message: "Teams retrieved successfully",
    } as ApiResponse<PaginatedResponse<Team>>);
  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get single team by ID
 */
export const getTeamById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const row = (await db.get(
      `SELECT t.*, u.username as managerName
       FROM teams t
       LEFT JOIN users u ON t.managerId = u.id
       WHERE t.id = ?`,
      [id]
    )) as Team;

    if (!row) {
      res.status(404).json({
        success: false,
        message: "Team not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      data: row,
      message: "Team retrieved successfully",
    } as ApiResponse<Team>);
  } catch (error) {
    console.error("Get team by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Create new team
 */
export const createTeam = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const teamData: TeamCreate = req.body;

    // Validate required fields
    const requiredFields = ["name", "managerId"];
    for (const field of requiredFields) {
      if (!(field in teamData)) {
        res.status(400).json({
          success: false,
          message: `${field} is required`,
        } as ApiResponse<null>);
        return;
      }
    }

    const { name, description, managerId } = teamData;

    // Check if team name already exists
    const existingTeam = await db.get("SELECT id FROM teams WHERE name = ?", [
      name,
    ]);

    if (existingTeam) {
      res.status(409).json({
        success: false,
        message: "Team with this name already exists",
      } as ApiResponse<null>);
      return;
    }

    // Create new team
    const result = await db.run(
      "INSERT INTO teams (name, description, managerId) VALUES (?, ?, ?)",
      [name, description, managerId]
    );

    res.status(201).json({
      success: true,
      data: { id: result.lastID, name, description, managerId },
      message: "Team created successfully",
    } as ApiResponse<any>);
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Update team
 */
export const updateTeam = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData: TeamUpdate = req.body;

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
      `UPDATE teams SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "Team not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "Team updated successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Update team error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Delete team
 */
export const deleteTeam = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await db.run("DELETE FROM teams WHERE id = ?", [id]);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        message: "Team not found",
      } as ApiResponse<null>);
      return;
    }

    res.json({
      success: true,
      message: "Team deleted successfully",
    } as ApiResponse<null>);
  } catch (error) {
    console.error("Delete team error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get team performance statistics
 */
export const getTeamPerformance = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const query = `
      SELECT 
        t.id as teamId,
        t.name as teamName,
        COUNT(l.id) as totalLoans,
        COUNT(CASE WHEN l.status = 'approved' THEN 1 END) as approvedLoans,
        COALESCE(SUM(l.amount), 0) as totalAmount
      FROM teams t
      LEFT JOIN loans l ON t.id = l.teamId
      GROUP BY t.id, t.name
      ORDER BY totalAmount DESC
    `;

    const rows = (await db.all(query, [])) as TeamPerformance[];

    res.json({
      success: true,
      data: rows,
      message: "Team performance retrieved successfully",
    } as ApiResponse<TeamPerformance[]>);
  } catch (error) {
    console.error("Get team performance error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};
