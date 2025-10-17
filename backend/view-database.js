const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// Path to your database
const dbPath = path.join(__dirname, "database.sqlite");

console.log("🔍 Opening database:", dbPath);
console.log("=".repeat(50));

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Error opening database:", err.message);
    return;
  }
  console.log("✅ Connected to SQLite database successfully!\n");

  // Show all tables
  db.all(
    `SELECT name FROM sqlite_master WHERE type='table'`,
    [],
    (err, tables) => {
      if (err) {
        console.error("Error getting tables:", err.message);
        return;
      }

      console.log("📋 TABLES IN DATABASE:");
      console.log("-".repeat(30));
      tables.forEach((table, index) => {
        console.log(`${index + 1}. ${table.name}`);
      });
      console.log();

      // Show users table content
      console.log("👥 USERS TABLE:");
      console.log("-".repeat(50));
      db.all(`SELECT * FROM users LIMIT 10`, [], (err, users) => {
        if (err) {
          console.error("Error getting users:", err.message);
        } else {
          if (users.length === 0) {
            console.log("No users found in database");
          } else {
            users.forEach((user) => {
              console.log(
                `ID: ${user.id} | Username: ${user.username} | Email: ${user.email} | Role: ${user.role}`
              );
            });
          }
        }
        console.log();

        // Show teams table content
        console.log("🏢 TEAMS TABLE:");
        console.log("-".repeat(50));
        db.all(`SELECT * FROM teams LIMIT 10`, [], (err, teams) => {
          if (err) {
            console.error("Error getting teams:", err.message);
          } else {
            if (teams.length === 0) {
              console.log("No teams found in database");
            } else {
              teams.forEach((team) => {
                console.log(
                  `ID: ${team.id} | Name: ${team.name} | Manager ID: ${
                    team.manager_id || "None"
                  }`
                );
              });
            }
          }
          console.log();

          // Show loans table content
          console.log("💰 LOANS TABLE:");
          console.log("-".repeat(50));
          db.all(`SELECT * FROM loans LIMIT 5`, [], (err, loans) => {
            if (err) {
              console.error("Error getting loans:", err.message);
            } else {
              if (loans.length === 0) {
                console.log("No loans found in database");
              } else {
                loans.forEach((loan) => {
                  console.log(
                    `ID: ${loan.id} | Amount: $${loan.amount} | Status: ${loan.status} | Borrower: ${loan.borrower_name}`
                  );
                });
              }
            }

            // Close database
            db.close((err) => {
              if (err) {
                console.error("Error closing database:", err.message);
              } else {
                console.log("\n✅ Database connection closed.");
              }
            });
          });
        });
      });
    }
  );
});
