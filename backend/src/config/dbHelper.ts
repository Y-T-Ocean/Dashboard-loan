import { Database } from "sqlite";
import getDatabase from "./database";

/**
 * Database helper that provides backward compatibility
 * This allows controllers to use the old callback-style API
 * while internally using the new async database connection
 */
class DatabaseHelper {
  private database: Database<any, any> | null = null;

  private async getDb() {
    if (!this.database) {
      this.database = await getDatabase();
    }
    return this.database;
  }

  async get(sql: string, params: any[] = []): Promise<any> {
    const db = await this.getDb();
    return await db.get(sql, params);
  }

  async all(sql: string, params: any[] = []): Promise<any[]> {
    const db = await this.getDb();
    return await db.all(sql, params);
  }

  async run(
    sql: string,
    params: any[] = []
  ): Promise<{ lastID?: number; changes?: number }> {
    const db = await this.getDb();
    const result = await db.run(sql, params);
    return {
      lastID: result.lastID,
      changes: result.changes,
    };
  }

  async exec(sql: string): Promise<void> {
    const db = await this.getDb();
    await db.exec(sql);
  }
}

// Export singleton instance
export default new DatabaseHelper();
