// User related types
export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  teamId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserCreate {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  teamId?: number;
}

export interface UserUpdate {
  username?: string;
  email?: string;
  role?: UserRole;
  teamId?: number;
}

export enum UserRole {
  ADMIN = "admin",
  STAFF = "staff",
  VIEWER = "viewer",
}

// Loan related types
export interface Loan {
  id: number;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  amount: number;
  interestRate: number;
  termMonths: number;
  status: LoanStatus;
  purpose: string;
  assignedUserId?: number;
  teamId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LoanCreate {
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  amount: number;
  interestRate: number;
  termMonths: number;
  purpose: string;
  assignedUserId?: number;
  teamId?: number;
}

export interface LoanUpdate {
  borrowerName?: string;
  borrowerEmail?: string;
  borrowerPhone?: string;
  amount?: number;
  interestRate?: number;
  termMonths?: number;
  status?: LoanStatus;
  purpose?: string;
  assignedUserId?: number;
  teamId?: number;
}

export enum LoanStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  DISBURSED = "disbursed",
  COMPLETED = "completed",
}

// Team related types
export interface Team {
  id: number;
  name: string;
  description: string;
  managerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamCreate {
  name: string;
  description: string;
  managerId: number;
}

export interface TeamUpdate {
  name?: string;
  description?: string;
  managerId?: number;
}

// Repayment related types
export interface Repayment {
  id: number;
  loanId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  createdAt: string;
}

export interface RepaymentCreate {
  loanId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, "password">;
  token: string;
  refreshToken: string;
}

export interface TokenPayload {
  userId: number;
  email: string;
  role: UserRole;
}

// Dashboard analytics types
export interface DashboardStats {
  totalLoans: number;
  approvedLoans: number;
  pendingLoans: number;
  totalRepayments: number;
  totalAmount: number;
  approvedAmount: number;
  pendingAmount: number;
}

export interface LoanTrend {
  month: string;
  totalLoans: number;
  approvedLoans: number;
  amount: number;
}

export interface TeamPerformance {
  teamId: number;
  teamName: string;
  totalLoans: number;
  approvedLoans: number;
  totalAmount: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Database query types
export interface QueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  search?: string;
  status?: string;
  teamId?: number;
  startDate?: string;
  endDate?: string;
}
