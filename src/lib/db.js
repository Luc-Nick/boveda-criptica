import path from "node:path";
import fs from "node:fs";
import mysql from "mysql2/promise";
import { INITIAL_SEALS } from "./seals-data.js";
import { normalizeAnswer } from "./normalize.js";

const DB_DRIVER = (process.env.DB_DRIVER || "mysql").toLowerCase();

function getMysqlConfig() {
  return {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE || "boveda_criptica",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "Z",
  };
}

function getMysqlPool() {
  if (!globalThis.__bovedaMysqlPool) {
    globalThis.__bovedaMysqlPool = mysql.createPool(getMysqlConfig());
  }
  return globalThis.__bovedaMysqlPool;
}

async function getSqliteDb() {
  if (!globalThis.__bovedaSqliteDb) {
    const sqliteModule = await import("node:sqlite");
    const dbPath =
      process.env.SQLITE_PATH ||
      path.join(process.cwd(), "data", "boveda.db");
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new sqliteModule.DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS seals (
        id INTEGER PRIMARY KEY,
        date_label TEXT NOT NULL,
        unlock_at TEXT NOT NULL,
        gift_name TEXT NOT NULL,
        title TEXT NOT NULL,
        riddle TEXT NOT NULL,
        answer TEXT NOT NULL,
        hint TEXT NOT NULL,
        is_solved INTEGER NOT NULL DEFAULT 0,
        solved_at TEXT NULL DEFAULT NULL
      );
    `);

    const countRow = db.prepare("SELECT COUNT(*) as total FROM seals").get();
    if (!countRow || Number(countRow.total) === 0) {
      const insertStmt = db.prepare(`
        INSERT INTO seals (id, date_label, unlock_at, gift_name, title, riddle, answer, hint, is_solved, solved_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, NULL)
      `);
      for (const s of INITIAL_SEALS) {
        insertStmt.run(
          s.id,
          s.date_label,
          s.unlock_at,
          s.gift_name,
          s.title,
          s.riddle,
          s.answer
            .split("|")
            .map((a) => normalizeAnswer(a))
            .join("|"),
          s.hint
        );
      }
    }

    globalThis.__bovedaSqliteDb = db;
  }

  return globalThis.__bovedaSqliteDb;
}

function mapSealRow(row) {
  let solvedAtIso = null;
  if (row.solved_at) {
    if (row.solved_at instanceof Date) {
      solvedAtIso = row.solved_at.toISOString();
    } else {
      const raw = String(row.solved_at);
      solvedAtIso = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
    }
  }

  return {
    id: Number(row.id),
    date_label: String(row.date_label),
    unlock_at: String(row.unlock_at),
    gift_name: String(row.gift_name),
    title: String(row.title),
    riddle: String(row.riddle),
    answer: String(row.answer),
    hint: String(row.hint),
    is_solved: Boolean(Number(row.is_solved)),
    solved_at: solvedAtIso,
  };
}

export async function getAllSeals() {
  if (DB_DRIVER === "sqlite") {
    const db = await getSqliteDb();
    const rows = db.prepare("SELECT * FROM seals ORDER BY id ASC").all();
    return rows.map(mapSealRow);
  }

  const pool = getMysqlPool();
  const [rows] = await pool.query("SELECT * FROM seals ORDER BY id ASC");
  return rows.map(mapSealRow);
}

export async function getSealById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1 || numericId > 9) {
    return null;
  }

  if (DB_DRIVER === "sqlite") {
    const db = await getSqliteDb();
    const row = db.prepare("SELECT * FROM seals WHERE id = ?").get(numericId);
    return row ? mapSealRow(row) : null;
  }

  const pool = getMysqlPool();
  const [rows] = await pool.query("SELECT * FROM seals WHERE id = ? LIMIT 1", [
    numericId,
  ]);
  return rows[0] ? mapSealRow(rows[0]) : null;
}

export async function markSealSolved(id) {
  const now = new Date();

  if (DB_DRIVER === "sqlite") {
    const db = await getSqliteDb();
    db.prepare(
      "UPDATE seals SET is_solved = 1, solved_at = COALESCE(solved_at, ?) WHERE id = ?"
    ).run(now.toISOString(), Number(id));
    return getSealById(id);
  }

  const pool = getMysqlPool();
  const mysqlUtcDatetime = now.toISOString().slice(0, 19).replace("T", " ");
  await pool.query(
    "UPDATE seals SET is_solved = 1, solved_at = COALESCE(solved_at, ?) WHERE id = ?",
    [mysqlUtcDatetime, Number(id)]
  );
  return getSealById(id);
}

export async function resetAllSeals() {
  if (DB_DRIVER === "sqlite") {
    const db = await getSqliteDb();
    db.prepare("UPDATE seals SET is_solved = 0, solved_at = NULL").run();
    return getAllSeals();
  }

  const pool = getMysqlPool();
  await pool.query("UPDATE seals SET is_solved = 0, solved_at = NULL");
  return getAllSeals();
}

export async function solveSealsUpTo(maxId) {
  const now = new Date();
  const limit = Math.max(0, Math.min(9, Number(maxId)));

  if (DB_DRIVER === "sqlite") {
    const db = await getSqliteDb();
    db.prepare("UPDATE seals SET is_solved = 0, solved_at = NULL").run();
    if (limit > 0) {
      db.prepare(
        "UPDATE seals SET is_solved = 1, solved_at = ? WHERE id <= ?"
      ).run(now.toISOString(), limit);
    }
    return getAllSeals();
  }

  const pool = getMysqlPool();
  const mysqlUtcDatetime = now.toISOString().slice(0, 19).replace("T", " ");
  await pool.query("UPDATE seals SET is_solved = 0, solved_at = NULL");
  if (limit > 0) {
    await pool.query(
      "UPDATE seals SET is_solved = 1, solved_at = ? WHERE id <= ?",
      [mysqlUtcDatetime, limit]
    );
  }
  return getAllSeals();
}
