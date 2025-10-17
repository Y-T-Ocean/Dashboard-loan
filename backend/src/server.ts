import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import loanRoutes from "./routes/loanRoutes";
import userRoutes from "./routes/userRoutes";
import teamRoutes from "./routes/teamRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import getDatabase, { initDatabase } from "./config/database";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database when server starts
initDatabase().catch(console.error);

export { getDatabase };
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ message: "Loan Management API is running!" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Loan Management Dashboard Backend`);
});

export default app;
