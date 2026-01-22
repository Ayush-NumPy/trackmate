const express = require('express');
const router = express.Router();
const { all, get, run } = require('../database');
const { v4: uuidv4 } = require('uuid');

// Get all team members
router.get('/', (req, res) => {
    try {
        const members = all('SELECT * FROM team_members ORDER BY created_at ASC');
        res.json(members);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single team member
router.get('/:id', (req, res) => {
    try {
        const member = get('SELECT * FROM team_members WHERE id = ?', [req.params.id]);
        if (!member) {
            return res.status(404).json({ error: 'Team member not found' });
        }
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create team member
router.post('/', (req, res) => {
    try {
        const { name, role, avatar_color } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        const id = uuidv4();
        const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        run(`
      INSERT INTO team_members (id, name, role, avatar_color, created_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `, [id, name, role || 'Member', avatar_color || randomColor]);

        const member = get('SELECT * FROM team_members WHERE id = ?', [id]);
        res.status(201).json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update team member
router.put('/:id', (req, res) => {
    try {
        const { name, role, avatar_color } = req.body;
        const { id } = req.params;

        const existing = get('SELECT * FROM team_members WHERE id = ?', [id]);
        if (!existing) {
            return res.status(404).json({ error: 'Team member not found' });
        }

        run(`
      UPDATE team_members SET
        name = COALESCE(?, name),
        role = COALESCE(?, role),
        avatar_color = COALESCE(?, avatar_color)
      WHERE id = ?
    `, [name, role, avatar_color, id]);

        const member = get('SELECT * FROM team_members WHERE id = ?', [id]);
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete team member
router.delete('/:id', (req, res) => {
    try {
        const existing = get('SELECT * FROM team_members WHERE id = ?', [req.params.id]);
        if (!existing) {
            return res.status(404).json({ error: 'Team member not found' });
        }

        // Check if member has tasks assigned
        const taskCountResult = get('SELECT COUNT(*) as count FROM tasks WHERE owner_id = ?', [req.params.id]);

        run('DELETE FROM team_members WHERE id = ?', [req.params.id]);
        res.json({
            message: 'Team member deleted successfully',
            tasksUnassigned: taskCountResult?.count || 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
