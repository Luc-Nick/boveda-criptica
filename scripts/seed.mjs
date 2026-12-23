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
        title VARCHAR(150) NOT NULL,
        riddle TEXT NOT NULL,
        answer VARCHAR(255) NOT NULL,
        explanation TEXT NOT NULL,
        is_solved TINYINT(1) NOT NULL DEFAULT 0,
        solved_at DATETIME NULL DEFAULT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [columns] = await connection.query("SHOW COLUMNS FROM seals");
    const columnNames = new Set(columns.map((col) => col.Field));

    let addedNullableExplanation = false;
    if (!columnNames.has("explanation")) {
      await connection.query(
        "ALTER TABLE seals ADD COLUMN explanation TEXT NULL AFTER answer"
      );
      addedNullableExplanation = true;
      console.log("[seed:mysql] Migración: columna 'explanation' agregada.");
    }
    if (columnNames.has("gift_name")) {
      await connection.query("ALTER TABLE seals DROP COLUMN gift_name");
      console.log("[seed:mysql] Migración: columna 'gift_name' eliminada.");
    }
    if (columnNames.has("hint")) {
      await connection.query("ALTER TABLE seals DROP COLUMN hint");
      console.log("[seed:mysql] Migración: columna 'hint' eliminada.");
    }

    for (const seal of INITIAL_SEALS) {
      const normalizedAnswer = prepareNormalizedAnswer(seal.answer);
      const resetClause = shouldResetProgress
        ? ", is_solved = 0, solved_at = NULL"
        : "";

      await connection.query(
        `
        INSERT INTO seals (id, date_label, unlock_at, title, riddle, answer, explanation, is_solved, solved_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL)
        ON DUPLICATE KEY UPDATE
          date_label = VALUES(date_label),
          unlock_at = VALUES(unlock_at),
          title = VALUES(title),
          riddle = VALUES(riddle),
          answer = VALUES(answer),
          explanation = VALUES(explanation)
          ${resetClause}
        `,
        [
          seal.id,
          seal.date_label,
          seal.unlock_at,
          seal.title,
          seal.riddle,
          normalizedAnswer,
          seal.explanation,
        ]
      );
    }

    if (addedNullableExplanation) {
      await connection.query(
        "ALTER TABLE seals MODIFY COLUMN explanation TEXT NOT NULL"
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

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS seals (
      id INTEGER PRIMARY KEY,
      date_label TEXT NOT NULL,
      unlock_at TEXT NOT NULL,
      title TEXT NOT NULL,
      riddle TEXT NOT NULL,
      answer TEXT NOT NULL,
      explanation TEXT NOT NULL,
      is_solved INTEGER NOT NULL DEFAULT 0,
      solved_at TEXT NULL DEFAULT NULL
    );
  `;

  db.exec(createTableSql);

  const existingCols = new Set(
    db.prepare("PRAGMA table_info(seals)").all().map((c) => c.name)
  );
  let migratedProgress = new Map();

  if (
    !existingCols.has("explanation") ||
    existingCols.has("gift_name") ||
    existingCols.has("hint")
  ) {
    if (!shouldResetProgress) {
      const prevRows = db
        .prepare("SELECT id, is_solved, solved_at FROM seals")
        .all();
      migratedProgress = new Map(prevRows.map((r) => [Number(r.id), r]));
    }
    db.exec("DROP TABLE seals");
    db.exec(createTableSql);
    console.log("[seed:sqlite] Migración: tabla 'seals' actualizada al esquema con 'explanation'.");
  }

  const resetClause = shouldResetProgress
    ? ", is_solved = 0, solved_at = NULL"
    : "";

  const stmt = db.prepare(`
    INSERT INTO seals (id, date_label, unlock_at, title, riddle, answer, explanation, is_solved, solved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      date_label = excluded.date_label,
      unlock_at = excluded.unlock_at,
      title = excluded.title,
      riddle = excluded.riddle,
      answer = excluded.answer,
      explanation = excluded.explanation
      ${resetClause}
  `);

  for (const seal of INITIAL_SEALS) {
    const prev = migratedProgress.get(seal.id);
    stmt.run(
      seal.id,
      seal.date_label,
      seal.unlock_at,
      seal.title,
      seal.riddle,
      prepareNormalizedAnswer(seal.answer),
      seal.explanation,
      prev ? Number(prev.is_solved) : 0,
      prev ? prev.solved_at : null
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
