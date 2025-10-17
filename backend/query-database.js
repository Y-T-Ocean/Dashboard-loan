const sqlite3 = require("sqlite3").verbose();
const readline = require("readline");
const path = require("path");

// Path to your database
const dbPath = path.join(__dirname, "database.sqlite");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Error opening database:", err.message);
    process.exit(1);
  }
  console.log("✅ Connected to SQLite database!");
  console.log(
    '📝 You can now run SQL queries. Type "help" for common queries or "exit" to quit.\n'
  );
  promptUser();
});

function promptUser() {
  rl.question("SQL> ", (query) => {
    const trimmedQuery = query.trim().toLowerCase();

    if (trimmedQuery === "exit" || trimmedQuery === "quit") {
      db.close();
      rl.close();
      console.log("👋 Goodbye!");
      return;
    }

    if (trimmedQuery === "help") {
      showHelp();
      promptUser();
      return;
    }

    if (trimmedQuery === "tables") {
      showTables();
      return;
    }

    if (trimmedQuery.startsWith("desc ")) {
      const tableName = trimmedQuery.split(" ")[1];
      describeTable(tableName);
      return;
    }

    if (!query.trim()) {
      promptUser();
      return;
    }

    executeQuery(query);
  });
}

function showHelp() {
  console.log(`
📚 COMMON QUERIES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 General:
  tables              - Show all tables
  desc <table_name>   - Describe table structure
  help                - Show this help
  exit                - Exit the program

👥 Users:
  SELECT * FROM users;
  SELECT * FROM users WHERE role = 'admin';
  SELECT username, email, role FROM users;

🏢 Teams:
  SELECT * FROM teams;
  SELECT t.name, u.username as manager FROM teams t 
    LEFT JOIN users u ON t.manager_id = u.id;

💰 Loans:
  SELECT * FROM loans LIMIT 10;
  SELECT * FROM loans WHERE status = 'pending';
  SELECT status, COUNT(*) FROM loans GROUP BY status;

💳 Repayments:
  SELECT * FROM repayments LIMIT 10;
  SELECT l.borrower_name, r.amount, r.payment_date 
    FROM loans l JOIN repayments r ON l.id = r.loan_id;

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
}

function showTables() {
  db.all(
    `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`,
    [],
    (err, tables) => {
      if (err) {
        console.error("❌ Error:", err.message);
      } else {
        console.log("\n📋 TABLES:");
        tables.forEach((table, index) => {
          console.log(`  ${index + 1}. ${table.name}`);
        });
        console.log();
      }
      promptUser();
    }
  );
}

function describeTable(tableName) {
  db.all(`PRAGMA table_info(${tableName})`, [], (err, columns) => {
    if (err) {
      console.error("❌ Error:", err.message);
    } else if (columns.length === 0) {
      console.log(`❌ Table '${tableName}' not found`);
    } else {
      console.log(`\n📊 STRUCTURE OF ${tableName.toUpperCase()}:`);
      console.log("━".repeat(60));
      console.log(
        "Column Name".padEnd(20) +
          "Type".padEnd(15) +
          "Null".padEnd(8) +
          "Default".padEnd(15)
      );
      console.log("━".repeat(60));
      columns.forEach((col) => {
        const nullable = col.notnull ? "NO" : "YES";
        const defaultVal = col.dflt_value || "";
        console.log(
          col.name.padEnd(20) +
            col.type.padEnd(15) +
            nullable.padEnd(8) +
            defaultVal.padEnd(15)
        );
      });
      console.log();
    }
    promptUser();
  });
}

function executeQuery(query) {
  // Determine if it's a SELECT query or not
  const isSelect =
    query.trim().toLowerCase().startsWith("select") ||
    query.trim().toLowerCase().startsWith("pragma");

  if (isSelect) {
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error("❌ Error:", err.message);
      } else {
        if (rows.length === 0) {
          console.log("📭 No results found");
        } else {
          console.log(`\n📊 Results (${rows.length} rows):`);
          console.log("━".repeat(80));
          console.table(rows);
        }
      }
      promptUser();
    });
  } else {
    db.run(query, [], function (err) {
      if (err) {
        console.error("❌ Error:", err.message);
      } else {
        console.log(
          `✅ Query executed successfully. Changes: ${this.changes}, Last ID: ${this.lastID}`
        );
      }
      promptUser();
    });
  }
}

// Handle Ctrl+C
process.on("SIGINT", () => {
  console.log("\n👋 Goodbye!");
  db.close();
  rl.close();
  process.exit(0);
});
