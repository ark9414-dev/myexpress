import path from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databasePath = path.join(__dirname, '../data/electricity.db');

const database = new sqlite3.Database(databasePath);

database.serialize(() => {
  database.run(`
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      item_name TEXT NOT NULL,
      price REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.run(sql, params, function errorHandler(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.all(sql, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row || null);
    });
  });
}

export async function listRecords(searchText = '') {
  const trimmedText = searchText.trim();

  if (!trimmedText) {
    return all(
      `
        SELECT id, date, item_name AS itemName, price, created_at AS createdAt, updated_at AS updatedAt
        FROM records
        ORDER BY date DESC, id DESC
      `
    );
  }

  const searchPattern = `%${trimmedText}%`;
  return all(
    `
      SELECT id, date, item_name AS itemName, price, created_at AS createdAt, updated_at AS updatedAt
      FROM records
      WHERE date LIKE ? OR item_name LIKE ?
      ORDER BY date DESC, id DESC
    `,
    [searchPattern, searchPattern]
  );
}

export async function createRecord({ date, itemName, price }) {
  const result = await run(
    `
      INSERT INTO records (date, item_name, price, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `,
    [date, itemName, price]
  );

  return {
    id: result.id,
    date,
    itemName,
    price,
  };
}

export async function getRecordById(id) {
  return get(
    `
      SELECT id, date, item_name AS itemName, price, created_at AS createdAt, updated_at AS updatedAt
      FROM records
      WHERE id = ?
    `,
    [id]
  );
}

export async function updateRecordById(id, { date, itemName, price }) {
  const result = await run(
    `
      UPDATE records
      SET date = ?, item_name = ?, price = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [date, itemName, price, id]
  );

  if (!result.changes) {
    return null;
  }

  return getRecordById(id);
}

export async function deleteRecordById(id) {
  const result = await run(
    `
      DELETE FROM records
      WHERE id = ?
    `,
    [id]
  );

  return result.changes > 0;
}