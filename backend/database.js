const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'tracker.db');

let db = null;

// Initialize the database
async function initDatabase() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Member' CHECK(role IN ('Admin', 'Manager', 'Member', 'Viewer')),
      avatar_color TEXT NOT NULL DEFAULT '#6366f1',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in-progress', 'in-review', 'done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high', 'critical')),
      owner_id TEXT,
      due_date DATE,
      position INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES team_members(id) ON DELETE SET NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    )
  `);

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_owner ON tasks(owner_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_attachments_task ON attachments(task_id)`);

  // Insert default team members if table is empty
  const count = db.exec('SELECT COUNT(*) as count FROM team_members')[0];
  if (!count || count.values[0][0] === 0) {
    db.run(`INSERT INTO team_members (id, name, role, avatar_color) VALUES (?, ?, ?, ?)`,
      ['member-1', 'Ayush Tripathi', 'Admin', '#6366f1']);
    db.run(`INSERT INTO team_members (id, name, role, avatar_color) VALUES (?, ?, ?, ?)`,
      ['member-2', 'Team Member 1', 'Manager', '#ec4899']);
    db.run(`INSERT INTO team_members (id, name, role, avatar_color) VALUES (?, ?, ?, ?)`,
      ['member-3', 'Team Member 2', 'Member', '#14b8a6']);
  }

  saveDatabase();
  console.log('✅ Database initialized');
  return db;
}

// Save database to file
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Helper to run a query and get results
function all(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);

  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
}

// Helper to get a single row
function get(sql, params = []) {
  const results = all(sql, params);
  return results[0] || null;
}

// Helper to run a statement (INSERT, UPDATE, DELETE)
function run(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

// Get database instance
function getDb() {
  return db;
}

module.exports = {
  initDatabase,
  saveDatabase,
  all,
  get,
  run,
  getDb
};
