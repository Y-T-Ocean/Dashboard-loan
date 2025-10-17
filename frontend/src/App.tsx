import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
// import { TeamProvider } from "./context/TeamContext";  // Temporarily disabled
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import LoansPage from "./pages/LoansPage";
import UsersPage from "./pages/UsersPage";
import TeamsPage from "./pages/TeamsPage";
import { UserRole } from "./types";

/**
 * Main App Component
 * Sets up routing and authentication for the Loan Management Dashboard
 */
function App() {
  return (
    <AuthProvider>
      {/* <TeamProvider> Temporarily disabled to test */}
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected routes with layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Dashboard - accessible to all authenticated users */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              {/* Loans - accessible to all authenticated users */}
              <Route path="loans" element={<LoansPage />} />

              {/* Users - admin only */}
              <Route
                path="users"
                element={
                  <ProtectedRoute roles={[UserRole.ADMIN]}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />

              {/* Teams - accessible to staff and admin */}
              <Route
                path="teams"
                element={
                  <ProtectedRoute roles={[UserRole.ADMIN, UserRole.STAFF]}>
                    <TeamsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Catch all route - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
      {/* </TeamProvider> Temporarily disabled to test */}
    </AuthProvider>
  );
}

export default App;
