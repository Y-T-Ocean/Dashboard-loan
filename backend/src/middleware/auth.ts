import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { TokenPayload, UserRole } from "../models/types";

// JWT Secret (in production, this should be in environment variables)
const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-jwt-key-for-development";
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  "your-super-secret-refresh-key-for-development";

// Extend Request interface to include user information
export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

/**
 * Generate JWT access token
 * Short-lived token for API access (1 hour)
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
};

/**
 * Generate JWT refresh token
 * Long-lived token for renewing access tokens (7 days)
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" });
};

/**
 * Verify JWT access token
 * Returns decoded token payload or null if invalid
 */
export const verifyAccessToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
};

/**
 * Verify JWT refresh token
 * Returns decoded token payload or null if invalid
 */
export const verifyRefreshToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
};

/**
 * Authentication middleware
 * Protects routes by requiring valid JWT token
 */
export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  // Get token from Authorization header
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Format: "Bearer TOKEN"

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
    return;
  }

  // Verify token
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    res.status(403).json({
      success: false,
      message: "Invalid or expired token.",
    });
    return;
  }

  // Add user info to request object
  req.user = decoded;
  next();
};

/**
 * Role-based authorization middleware
 * Restricts access based on user roles
 */
export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Access denied. Insufficient permissions.",
      });
      return;
    }

    next();
  };
};

/**
 * Admin only middleware
 * Shorthand for admin-only routes
 */
export const adminOnly = authorizeRoles(UserRole.ADMIN);

/**
 * Staff and Admin middleware
 * Allows staff and admin access
 */
export const staffOrAdmin = authorizeRoles(UserRole.STAFF, UserRole.ADMIN);
