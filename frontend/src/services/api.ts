import axios from "axios";
import type { AxiosInstance, AxiosResponse } from "axios";
import type {
  LoginRequest,
  LoginResponse,
  User,
  UserCreate,
  UserUpdate,
  Loan,
  LoanCreate,
  LoanUpdate,
  Team,
  TeamCreate,
  TeamUpdate,
  DashboardStats,
  LoanTrend,
  TeamPerformance,
  LoanStatusDistribution,
  ApiResponse,
  PaginatedResponse,
  LoanFilters,
  UserFilters,
} from "../types";

// API Base URL - update this to match your backend URL
const API_BASE_URL = "http://localhost:3001/api";

// Create axios instance with default config
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add authentication token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If token is expired, try to refresh it
    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { token } = response.data.data;
          localStorage.setItem("accessToken", token);

          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// Auth API calls
export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response: AxiosResponse<ApiResponse<LoginResponse>> =
      await apiClient.post("/auth/login", credentials);
    return response.data.data!;
  },

  register: async (userData: UserCreate): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await apiClient.post(
      "/auth/register",
      userData
    );
    return response.data.data!;
  },

  getProfile: async (): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await apiClient.get(
      "/auth/profile"
    );
    return response.data.data!;
  },

  refreshToken: async (refreshToken: string): Promise<{ token: string }> => {
    const response: AxiosResponse<ApiResponse<{ token: string }>> =
      await apiClient.post("/auth/refresh", { refreshToken });
    return response.data.data!;
  },
};

// Loans API calls
export const loansApi = {
  getLoans: async (filters?: LoanFilters): Promise<PaginatedResponse<Loan>> => {
    const response: AxiosResponse<ApiResponse<PaginatedResponse<Loan>>> =
      await apiClient.get("/loans", { params: filters });
    return response.data.data!;
  },

  getLoanById: async (id: number): Promise<Loan> => {
    const response: AxiosResponse<ApiResponse<Loan>> = await apiClient.get(
      `/loans/${id}`
    );
    return response.data.data!;
  },

  createLoan: async (loanData: LoanCreate): Promise<Loan> => {
    const response: AxiosResponse<ApiResponse<Loan>> = await apiClient.post(
      "/loans",
      loanData
    );
    return response.data.data!;
  },

  updateLoan: async (id: number, updateData: LoanUpdate): Promise<void> => {
    await apiClient.put(`/loans/${id}`, updateData);
  },

  deleteLoan: async (id: number): Promise<void> => {
    await apiClient.delete(`/loans/${id}`);
  },
};

// Users API calls
export const usersApi = {
  getUsers: async (filters?: UserFilters): Promise<PaginatedResponse<User>> => {
    const response: AxiosResponse<ApiResponse<PaginatedResponse<User>>> =
      await apiClient.get("/users", { params: filters });
    return response.data.data!;
  },

  getUserById: async (id: number): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await apiClient.get(
      `/users/${id}`
    );
    return response.data.data!;
  },

  createUser: async (userData: UserCreate): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await apiClient.post(
      "/users",
      userData
    );
    return response.data.data!;
  },

  updateUser: async (id: number, updateData: UserUpdate): Promise<void> => {
    await apiClient.put(`/users/${id}`, updateData);
  },

  deleteUser: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};

// Teams API calls
export const teamsApi = {
  getTeams: async (filters?: any): Promise<PaginatedResponse<Team>> => {
    const response: AxiosResponse<ApiResponse<PaginatedResponse<Team>>> =
      await apiClient.get("/teams", { params: filters });
    return response.data.data!;
  },

  getTeamById: async (id: number): Promise<Team> => {
    const response: AxiosResponse<ApiResponse<Team>> = await apiClient.get(
      `/teams/${id}`
    );
    return response.data.data!;
  },

  createTeam: async (teamData: TeamCreate): Promise<Team> => {
    const response: AxiosResponse<ApiResponse<Team>> = await apiClient.post(
      "/teams",
      teamData
    );
    return response.data.data!;
  },

  updateTeam: async (id: number, updateData: TeamUpdate): Promise<void> => {
    await apiClient.put(`/teams/${id}`, updateData);
  },

  deleteTeam: async (id: number): Promise<void> => {
    await apiClient.delete(`/teams/${id}`);
  },

  getTeamPerformance: async (): Promise<TeamPerformance[]> => {
    const response: AxiosResponse<ApiResponse<TeamPerformance[]>> =
      await apiClient.get("/teams/performance/stats");
    return response.data.data!;
  },
};

// Dashboard API calls
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response: AxiosResponse<ApiResponse<DashboardStats>> =
      await apiClient.get("/dashboard/stats");
    return response.data.data!;
  },

  getLoanTrends: async (months?: number): Promise<LoanTrend[]> => {
    const response: AxiosResponse<ApiResponse<LoanTrend[]>> =
      await apiClient.get("/dashboard/trends", { params: { months } });
    return response.data.data!;
  },

  getTeamPerformance: async (): Promise<TeamPerformance[]> => {
    const response: AxiosResponse<ApiResponse<TeamPerformance[]>> =
      await apiClient.get("/dashboard/team-performance");
    return response.data.data!;
  },

  getRecentLoans: async (limit?: number): Promise<Loan[]> => {
    const response: AxiosResponse<ApiResponse<Loan[]>> = await apiClient.get(
      "/dashboard/recent-loans",
      { params: { limit } }
    );
    return response.data.data!;
  },

  getStatusDistribution: async (): Promise<LoanStatusDistribution[]> => {
    const response: AxiosResponse<ApiResponse<LoanStatusDistribution[]>> =
      await apiClient.get("/dashboard/status-distribution");
    return response.data.data!;
  },
};

export default apiClient;
