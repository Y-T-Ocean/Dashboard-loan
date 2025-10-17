import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import path from "path";
import bcrypt from "bcrypt";

// Database connection
const dbPath = path.join(__dirname, "../../database.sqlite");
let db: Database<sqlite3.Database, sqlite3.Statement> | null = null;

// Initialize database connection
const getDatabase = async (): Promise<
  Database<sqlite3.Database, sqlite3.Statement>
> => {
  if (!db) {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    // Enable foreign keys
    await db.run("PRAGMA foreign_keys = ON");
  }
  return db;
};

/**
 * Initialize database tables and seed data
 * This function creates all necessary tables for the loan management system
 */
export const initDatabase = async (): Promise<void> => {
  try {
    console.log("🔄 Initializing database...");

    const database = await getDatabase();

    // Create Users table
    await database.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('admin', 'staff', 'viewer')) DEFAULT 'viewer',
        teamId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (teamId) REFERENCES teams (id)
      )
    `);

    // Create Teams table
    await database.run(`
      CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        managerId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (managerId) REFERENCES users (id)
      )
    `);

    // Create Loans table
    await database.run(`
      CREATE TABLE IF NOT EXISTS loans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        borrowerName TEXT NOT NULL,
        borrowerEmail TEXT NOT NULL,
        borrowerPhone TEXT NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        interestRate DECIMAL(5,2) NOT NULL,
        termMonths INTEGER NOT NULL,
        status TEXT CHECK(status IN ('pending', 'approved', 'rejected', 'disbursed', 'completed')) DEFAULT 'pending',
        purpose TEXT NOT NULL,
        assignedUserId INTEGER,
        teamId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (assignedUserId) REFERENCES users (id),
        FOREIGN KEY (teamId) REFERENCES teams (id)
      )
    `);

    // Create Repayments table
    await database.run(`
      CREATE TABLE IF NOT EXISTS repayments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        loanId INTEGER NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        paymentDate DATETIME NOT NULL,
        paymentMethod TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (loanId) REFERENCES loans (id)
      )
    `);

    // Seed initial data
    await seedDatabase();

    console.log("✅ Database initialized successfully!");
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    throw error;
  }
};

/**
 * Seed database with initial data for development
 * This creates sample admin user, teams, and loans for testing
 */
const seedDatabase = async (): Promise<void> => {
  try {
    const database = await getDatabase();

    // Check if admin user exists
    const existingAdmin = await database.get(
      "SELECT id FROM users WHERE email = ?",
      ["admin@loanapp.com"]
    );

    if (!existingAdmin) {
      console.log("🌱 Seeding database with initial data...");

      // Create admin user
      const hashedPassword = await bcrypt.hash("admin123", 10);

      const adminResult = await database.run(
        `INSERT INTO users (username, email, password, role)
         VALUES (?, ?, ?, ?)`,
        ["admin", "admin@loanapp.com", hashedPassword, "admin"]
      );

      const adminId = adminResult.lastID;

      // Create sample teams
      const teams = [
        {
          name: "Loan Processing Team",
          description: "Handles loan applications and approvals",
        },
        {
          name: "Risk Assessment Team",
          description: "Evaluates loan risks and creditworthiness",
        },
        {
          name: "Customer Service Team",
          description: "Manages customer relations and support",
        },
      ];

      for (let index = 0; index < teams.length; index++) {
        const team = teams[index];

        // Create team
        const teamResult = await database.run(
          `INSERT INTO teams (name, description, managerId)
           VALUES (?, ?, ?)`,
          [team.name, team.description, adminId]
        );

        const teamId = teamResult.lastID;

        // Create sample staff users for each team
        const staffPassword = await bcrypt.hash("staff123", 10);
        await database.run(
          `INSERT INTO users (username, email, password, role, teamId)
           VALUES (?, ?, ?, ?, ?)`,
          [
            `staff${index + 1}`,
            `staff${index + 1}@loanapp.com`,
            staffPassword,
            "staff",
            teamId,
          ]
        );

        // Create sample loans for each team
        const sampleLoan = {
          borrowerName: `John Doe ${index + 1}`,
          borrowerEmail: `john${index + 1}@example.com`,
          borrowerPhone: `+1-555-000${index + 1}`,
          amount: 50000 + index * 25000,
          interestRate: 5.5 + index * 0.5,
          termMonths: 36 + index * 12,
          purpose: ["Home Purchase", "Business Loan", "Education"][index],
          status: ["pending", "approved", "disbursed"][index],
          teamId: teamId,
        };

        await database.run(
          `INSERT INTO loans (borrowerName, borrowerEmail, borrowerPhone, amount, interestRate, termMonths, purpose, status, teamId)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sampleLoan.borrowerName,
            sampleLoan.borrowerEmail,
            sampleLoan.borrowerPhone,
            sampleLoan.amount,
            sampleLoan.interestRate,
            sampleLoan.termMonths,
            sampleLoan.purpose,
            sampleLoan.status,
            sampleLoan.teamId,
          ]
        );
      }

      console.log("✅ Database seeding completed!");
      console.log("👤 Admin login: admin@loanapp.com / admin123");
    }
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
};

export default getDatabase;
