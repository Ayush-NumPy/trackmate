const express = require('express');
const router = express.Router();
const { all, get, run } = require('../database');
const { v4: uuidv4 } = require('uuid');

// Get all tasks with filtering
router.get('/', (req, res) => {
    try {
        const { status, priority, owner_id, from_date, to_date, search } = req.query;

        let sql = `
      SELECT t.*, 
             tm.name as owner_name, 
             tm.avatar_color as owner_avatar_color,
             (SELECT COUNT(*) FROM attachments WHERE task_id = t.id) as attachment_count
      FROM tasks t
      LEFT JOIN team_members tm ON t.owner_id = tm.id
      WHERE 1=1
    `;
        const params = [];

        if (status) {
            sql += ' AND t.status = ?';
            params.push(status);
        }
        if (priority) {
            sql += ' AND t.priority = ?';
            params.push(priority);
        }
        if (owner_id) {
            sql += ' AND t.owner_id = ?';
            params.push(owner_id);
        }
        if (from_date) {
            sql += ' AND t.created_at >= ?';
            params.push(from_date);
        }
        if (to_date) {
            sql += ' AND t.created_at <= ?';
            params.push(to_date + ' 23:59:59');
        }
        if (search) {
            sql += ' AND (t.title LIKE ? OR t.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        sql += ' ORDER BY t.position ASC, t.created_at DESC';

        const tasks = all(sql, params);
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single task
router.get('/:id', (req, res) => {
    try {
        const task = get(`
      SELECT t.*, 
             tm.name as owner_name, 
             tm.avatar_color as owner_avatar_color
      FROM tasks t
      LEFT JOIN team_members tm ON t.owner_id = tm.id
      WHERE t.id = ?
    `, [req.params.id]);

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Get attachments
        const attachments = all(`SELECT * FROM attachments WHERE task_id = ?`, [req.params.id]);

        res.json({ ...task, attachments });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create task
router.post('/', (req, res) => {
    try {
        const { title, description, status, priority, owner_id, due_date } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }

        const id = uuidv4();
        const taskStatus = status || 'todo';

        // Get max position for the status column
        const maxPosResult = get(
            'SELECT COALESCE(MAX(position), 0) + 1 as pos FROM tasks WHERE status = ?',
            [taskStatus]
        );
        const maxPos = maxPosResult?.pos || 1;

        run(`
      INSERT INTO tasks (id, title, description, status, priority, owner_id, due_date, position, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `, [
            id,
            title,
            description || null,
            taskStatus,
            priority || 'medium',
            owner_id || null,
            due_date || null,
            maxPos
        ]);

        const task = get('SELECT * FROM tasks WHERE id = ?', [id]);
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update task
router.put('/:id', (req, res) => {
    try {
        const { title, description, status, priority, owner_id, due_date } = req.body;
        const { id } = req.params;

        const existing = get('SELECT * FROM tasks WHERE id = ?', [id]);
        if (!existing) {
            return res.status(404).json({ error: 'Task not found' });
        }

        run(`
      UPDATE tasks SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        status = COALESCE(?, status),
        priority = COALESCE(?, priority),
        owner_id = ?,
        due_date = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `, [
            title,
            description,
            status,
            priority,
            owner_id !== undefined ? owner_id : existing.owner_id,
            due_date !== undefined ? due_date : existing.due_date,
            id
        ]);

        const task = get(`
      SELECT t.*, tm.name as owner_name, tm.avatar_color as owner_avatar_color
      FROM tasks t
      LEFT JOIN team_members tm ON t.owner_id = tm.id
      WHERE t.id = ?
    `, [id]);

        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update task status (for drag-drop)
router.patch('/:id/status', (req, res) => {
    try {
        const { status, position } = req.body;
        const { id } = req.params;

        const existing = get('SELECT * FROM tasks WHERE id = ?', [id]);
        if (!existing) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Update positions of other tasks in the new column
        if (position !== undefined) {
            run(`
        UPDATE tasks SET position = position + 1
        WHERE status = ? AND position >= ? AND id != ?
      `, [status, position, id]);
        }

        run(`
      UPDATE tasks SET
        status = ?,
        position = COALESCE(?, position),
        updated_at = datetime('now')
      WHERE id = ?
    `, [status, position, id]);

        const task = get(`
      SELECT t.*, tm.name as owner_name, tm.avatar_color as owner_avatar_color
      FROM tasks t
      LEFT JOIN team_members tm ON t.owner_id = tm.id
      WHERE t.id = ?
    `, [id]);

        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete task
router.delete('/:id', (req, res) => {
    try {
        const existing = get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
        if (!existing) {
            return res.status(404).json({ error: 'Task not found' });
        }

        run('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
