import "dotenv/config";
import path from "node:path";
import fs from "node:fs";
import mysql from "mysql2/promise";
import { INITIAL_SEALS } from "../src/lib/seals-data.js";
import { normalizeAnswer } from "../src/lib/normalize.js";

const args = new Set(process.argv.slice(2));
const shouldResetProgress = args.has("--reset");
const driver = (process.env.DB_DRIVER || "mysql").toLowerCase();

function prepareNormalizedAnswer(rawAnswer) {
  return String(rawAnswer)
    .split("|")
    .map((part) => normalizeAnswer(part))
    .filter(Boolean)
    .join("|");
}

async function seedMysql() {
  const host = process.env.MYSQL_HOST || "127.0.0.1";
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || "root";
  const password = process.env.MYSQL_PASSWORD ?? "";
  const database = process.env.MYSQL_DATABASE || "boveda_criptica";

  console.log(`[seed:mysql] Conectando a MySQL en ${host}:${port} (usuario: ${user})...`);

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: false,
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, "")}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.query(`USE \`${database.replace(/`/g, "")}\``);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS seals (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        date_label VARCHAR(20) NOT NULL,
        unlock_at VARCHAR(35) NOT NULL,
        gift_name VARCHAR(120) NOT NULL,
        title VARCHAR(150) NOT NULL,
        riddle TEXT NOT NULL,
        answer VARCHAR(255) NOT NULL,
        hint TEXT NOT NULL,
        is_solved TINYINT(1) NOT NULL DEFAULT 0,
        solved_at DATETIME NULL DEFAULT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    for (const seal of INITIAL_SEALS) {
      const normalizedAnswer = prepareNormalizedAnswer(seal.answer);
      const resetClause = shouldResetProgress
        ? ", is_solved = 0, solved_at = NULL"
        : "";

      await connection.query(
        `
        INSERT INTO seals (id, date_label, unlock_at, gift_name, title, riddle, answer, hint, is_solved, solved_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, NULL)
        ON DUPLICATE KEY UPDATE
          date_label = VALUES(date_label),
          unlock_at = VALUES(unlock_at),
          gift_name = VALUES(gift_name),
          title = VALUES(title),
          riddle = VALUES(riddle),
          answer = VALUES(answer),
          hint = VALUES(hint)
          ${resetClause}
        `,
        [
          seal.id,
          seal.date_label,
          seal.unlock_at,
          seal.gift_name,
          seal.title,
          seal.riddle,
          normalizedAnswer,
          seal.hint,
        ]
      );
    }

    console.log(
      `[seed:mysql] OK — 9 sellos sincronizados en '${database}.seals'${
        shouldResetProgress ? " (progreso reiniciado a 0/9)" : " (progreso existente preservado)"
      }.`
    );
  } finally {
    await connection.end();
  }
}

async function seedSqlite() {
  const { DatabaseSync } = await import("node:sqlite");
  const dbPath =
    process.env.SQLITE_PATH || path.join(process.cwd(), "data", "boveda.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  console.log(`[seed:sqlite] Inicializando SQLite en ${dbPath}...`);
  const db = new DatabaseSync(dbPath);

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

  const resetClause = shouldResetProgress
    ? ", is_solved = 0, solved_at = NULL"
    : "";

  const stmt = db.prepare(`
    INSERT INTO seals (id, date_label, unlock_at, gift_name, title, riddle, answer, hint, is_solved, solved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, NULL)
    ON CONFLICT(id) DO UPDATE SET
      date_label = excluded.date_label,
      unlock_at = excluded.unlock_at,
      gift_name = excluded.gift_name,
      title = excluded.title,
      riddle = excluded.riddle,
      answer = excluded.answer,
      hint = excluded.hint
      ${resetClause}
  `);

  for (const seal of INITIAL_SEALS) {
    stmt.run(
      seal.id,
      seal.date_label,
      seal.unlock_at,
      seal.gift_name,
      seal.title,
      seal.riddle,
      prepareNormalizedAnswer(seal.answer),
      seal.hint
    );
  }

  db.close();
  console.log(
    `[seed:sqlite] OK — 9 sellos sincronizados en '${dbPath}'${
      shouldResetProgress ? " (progreso reiniciado a 0/9)" : " (progreso existente preservado)"
    }.`
  );
}

async function main() {
  if (driver === "sqlite") {
    await seedSqlite();
  } else {
    await seedMysql();
  }
}

main().catch((err) => {
  console.error("[seed] Error al ejecutar seed:", err.message);
  process.exit(1);
});
