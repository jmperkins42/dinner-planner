// Local SQLite database using Node's built-in sqlite module (no native build needed).
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const { app } = require('electron');

let db;

function init() {
  const file = path.join(app.getPath('userData'), 'dinners.db');
  db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS dishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      notes TEXT DEFAULT '',
      last_planned TEXT
    );
    CREATE TABLE IF NOT EXISTS plan (
      day INTEGER PRIMARY KEY,            -- 0 = Monday ... 6 = Sunday
      dish_id INTEGER REFERENCES dishes(id) ON DELETE SET NULL
    );
  `);
  const insert = db.prepare('INSERT OR IGNORE INTO plan (day, dish_id) VALUES (?, NULL)');
  for (let d = 0; d < 7; d++) insert.run(d);
}

const listDishes = () => db.prepare('SELECT * FROM dishes ORDER BY name COLLATE NOCASE').all();

function addDish(name, notes) {
  db.prepare('INSERT INTO dishes (name, notes) VALUES (?, ?)').run(name.trim(), (notes || '').trim());
}

function deleteDish(id) {
  db.prepare('DELETE FROM dishes WHERE id = ?').run(id);
}

const getPlan = () =>
  db.prepare(`
    SELECT plan.day, plan.dish_id, dishes.name
    FROM plan LEFT JOIN dishes ON dishes.id = plan.dish_id
    ORDER BY plan.day
  `).all();

function setPlan(day, dishId) {
  db.prepare('UPDATE plan SET dish_id = ? WHERE day = ?').run(dishId || null, day);
  if (dishId) {
    db.prepare("UPDATE dishes SET last_planned = date('now') WHERE id = ?").run(dishId);
  }
}

// Random picks, preferring dishes not planned in the last 14 days.
function shuffle() {
  const dishes = db.prepare(`
    SELECT id, (last_planned IS NULL OR last_planned < date('now', '-14 days')) AS fresh
    FROM dishes
  `).all();
  for (let i = dishes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [dishes[i], dishes[j]] = [dishes[j], dishes[i]];
  }
  dishes.sort((a, b) => b.fresh - a.fresh);
  for (let d = 0; d < 7; d++) {
    setPlan(d, dishes.length ? dishes[d % dishes.length].id : null);
  }
}

module.exports = { init, listDishes, addDish, deleteDish, getPlan, setPlan, shuffle };
