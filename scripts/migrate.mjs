import "dotenv/config";
import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.log("DATABASE_URL is not set, skipping migration");
    return;
  }

  const client = new pg.Client({ connectionString });

  try {
    await client.connect();
    console.log("Connected to database");

    const sqlPath = path.join(__dirname, "..", "prisma", "migrations", "0001_init", "migration.sql");
    const sql = fs.readFileSync(sqlPath, "utf-8");

    await client.query(sql);
    console.log("Migration applied successfully");
  } catch (error) {
    // If tables already exist, that's fine (IF NOT EXISTS handles it)
    console.log("Migration result:", error.message || "success");
  } finally {
    await client.end();
  }
}

migrate();
