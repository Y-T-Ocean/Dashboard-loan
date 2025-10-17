import { Request, Response } from "express";
import bcrypt from "bcrypt";
import db from "../config/dbHelper";
import {
  User,
  LoginRequest,
  LoginResponse,
  UserCreate,
  ApiResponse,
  TokenPayload,
  UserRole,
} from "../models/types";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../middleware/auth";

/**
 * User login controller
 * Authenticates user with email and password
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: LoginRequest = req.body;

    // Validate input
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      } as ApiResponse<null>);
      return;
    }

    // Find user by email
    const row = (await db.get("SELECT * FROM users WHERE email = ?", [
      email,
    ])) as User;

    if (!row) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      } as ApiResponse<null>);
      return;
    }

    try {
      // Verify password
      const isValidPassword = await bcrypt.compare(password, row.password);

      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        } as ApiResponse<null>);
        return;
      }

      // Create token payload
      const tokenPayload: TokenPayload = {
        userId: row.id,
        email: row.email,
        role: row.role as any,
      };

      // Generate tokens
      const accessToken = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      // Remove password from response
      const { password: _, ...userWithoutPassword } = row;

      const response: LoginResponse = {
        user: userWithoutPassword,
        token: accessToken,
        refreshToken: refreshToken,
      };

      res.json({
        success: true,
        data: response,
        message: "Login successful",
      } as ApiResponse<LoginResponse>);
    } catch (error) {
      console.error("Password verification error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      } as ApiResponse<null>);
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * User registration controller
 * Creates new user account
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      username,
      email,
      password,
      role = UserRole.VIEWER,
    }: UserCreate = req.body;

    // Validate input
    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Username, email, and password are required",
      } as ApiResponse<null>);
      return;
    }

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
      "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
      [username, email, hashedPassword, role]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: { id: result.lastID, username, email, role },
    } as ApiResponse<any>);
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Refresh token controller
 * Issues new access token using refresh token
 */
export const refreshToken = (req: Request, res: Response): void => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token is required",
      } as ApiResponse<null>);
      return;
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded) {
      res.status(403).json({
        success: false,
        message: "Invalid or expired refresh token",
      } as ApiResponse<null>);
      return;
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(decoded);

    res.json({
      success: true,
      data: { token: newAccessToken },
      message: "Token refreshed successfully",
    } as ApiResponse<{ token: string }>);
  } catch (error) {
    console.error("Token refresh error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};

/**
 * Get current user profile
 * Returns authenticated user's information
 */
export const getProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user;

    const row = (await db.get(
      "SELECT id, username, email, role, teamId, createdAt FROM users WHERE id = ?",
      [user.userId]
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
      message: "Profile retrieved successfully",
    } as ApiResponse<Omit<User, "password">>);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ApiResponse<null>);
  }
};
