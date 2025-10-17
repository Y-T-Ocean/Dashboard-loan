import { Response } from "express";
import db from "../config/dbHelper";
import {
  DashboardStats,
  LoanTrend,
  TeamPerformance,
  ApiResponse,
} from "../models/types";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * Get dashboard statistics
 * Returns overview statistics for the dashboard
 */
export const getDashboardStats = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    // Query to get loan statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as totalLoans,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approvedLoans,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pendingLoans,
        COALESCE(SUM(amount), 0) as totalAmount,
        COALESCE(SUM(CASE WHEN status = 'approved' THEN amount ELSE 0 END), 0) as approvedAmount,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) as pendingAmount
      FROM loans
    `;

    const loanStats = (await db.get(statsQuery, [])) as any;

    // Query to get repayments total
    const repaymentStats = (await db.get(
      "SELECT COALESCE(SUM(amount), 0) as totalRepayments FROM repayments",
      []
    )) as { totalRepayments: number };

    const dashboardStats: DashboardStats = {
      totalLoans: loanStats.totalLoans || 0,
      approvedLoans: loanStats.approvedLoans || 0,
      pendingLoans: loanStats.pendingLoans || 0,
      totalRepayments: repaymentStats.totalRepayments || 0,
      totalAmount: loanStats.totalAmount || 0,
      approvedAmount: loanStats.approvedAmount || 0,
      pendingAmount: loanStats.pendingAmount || 0,
    };

    res.json({
      success: true,
      data: dashboardStats,
      message: "Dashboard statistics retrieved successfully",
    } as ApiResponse<DashboardStats>);
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get loan trends by month
 * Returns loan statistics grouped by month for charts
 */
export const getLoanTrends = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { months = 12 } = req.query;

    const trendsQuery = `
      SELECT 
        strftime('%Y-%m', createdAt) as month,
        COUNT(*) as totalLoans,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approvedLoans,
        COALESCE(SUM(amount), 0) as amount
      FROM loans
      WHERE createdAt >= datetime('now', '-${months} months')
      GROUP BY strftime('%Y-%m', createdAt)
      ORDER BY month ASC
    `;

    const rows = (await db.all(trendsQuery, [])) as LoanTrend[];

    res.json({
      success: true,
      data: rows,
      message: "Loan trends retrieved successfully",
    } as ApiResponse<LoanTrend[]>);
  } catch (error) {
    console.error("Get loan trends error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get team performance for dashboard
 * Returns team statistics for performance comparison
 */
export const getTeamPerformance = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const performanceQuery = `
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
      LIMIT 10
    `;

    const rows = (await db.all(performanceQuery, [])) as TeamPerformance[];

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

/**
 * Get recent loans for dashboard
 * Returns latest loan applications
 */
export const getRecentLoans = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const recentLoansQuery = `
      SELECT 
        l.*,
        u.username as assignedUserName,
        t.name as teamName
      FROM loans l
      LEFT JOIN users u ON l.assignedUserId = u.id
      LEFT JOIN teams t ON l.teamId = t.id
      ORDER BY l.createdAt DESC
      LIMIT ?
    `;

    const rows = (await db.all(recentLoansQuery, [Number(limit)])) as any[];

    res.json({
      success: true,
      data: rows,
      message: "Recent loans retrieved successfully",
    } as ApiResponse<any[]>);
  } catch (error) {
    console.error("Get recent loans error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get loan status distribution
 * Returns count of loans by status for pie charts
 */
export const getLoanStatusDistribution = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const distributionQuery = `
      SELECT 
        status,
        COUNT(*) as count,
        COALESCE(SUM(amount), 0) as totalAmount
      FROM loans
      GROUP BY status
      ORDER BY count DESC
    `;

    const rows = (await db.all(distributionQuery, [])) as any[];

    res.json({
      success: true,
      data: rows,
      message: "Loan status distribution retrieved successfully",
    } as ApiResponse<any[]>);
  } catch (error) {
    console.error("Get loan status distribution error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};
