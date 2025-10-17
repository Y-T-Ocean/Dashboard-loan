// User related types
export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  teamId?: number;
  teamName?: string;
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

export const UserRole = {
  ADMIN: "admin",
  STAFF: "staff",
  VIEWER: "viewer",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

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
  assignedUserName?: string;
  teamId?: number;
  teamName?: string;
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

export const LoanStatus = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  DISBURSED: "disbursed",
  COMPLETED: "completed",
} as const;

export type LoanStatus = (typeof LoanStatus)[keyof typeof LoanStatus];

// Team related types
export interface Team {
  id: number;
  name: string;
  description: string;
  managerId: number;
  managerName?: string;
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

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  teamId?: number;
  teamName?: string;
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

export interface LoanStatusDistribution {
  status: LoanStatus;
  count: number;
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

// Form types
export interface LoanFormData {
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  amount: string;
  interestRate: string;
  termMonths: string;
  purpose: string;
  assignedUserId?: string;
  teamId?: string;
}

export interface UserFormData {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  teamId?: string;
}

export interface TeamFormData {
  name: string;
  description: string;
  managerId: string;
}

// Filter and query types
export interface LoanFilters {
  search?: string;
  status?: LoanStatus | "";
  teamId?: number | "";
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface UserFilters {
  search?: string;
  teamId?: number | "";
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

// Component prop types
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}
