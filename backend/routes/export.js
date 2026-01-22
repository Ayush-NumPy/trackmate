const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const { all } = require('../database');

// Export tasks to Excel
router.get('/excel', (req, res) => {
    try {
        const { status, priority, owner_id, from_date, to_date } = req.query;

        let sql = `
      SELECT 
        t.title as "Title",
        t.description as "Description",
        CASE t.status
          WHEN 'todo' THEN 'To Do'
          WHEN 'in-progress' THEN 'In Progress'
          WHEN 'in-review' THEN 'In Review'
          WHEN 'done' THEN 'Done'
        END as "Status",
        CASE t.priority
          WHEN 'low' THEN 'Low'
          WHEN 'medium' THEN 'Medium'
          WHEN 'high' THEN 'High'
          WHEN 'critical' THEN 'Critical'
        END as "Priority",
        COALESCE(tm.name, 'Unassigned') as "Owner",
        t.due_date as "Due Date",
        t.created_at as "Created At",
        t.updated_at as "Updated At"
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

        sql += ' ORDER BY t.created_at DESC';

        const tasks = all(sql, params);

        // Create workbook
        const workbook = XLSX.utils.book_new();

        // Create worksheet from tasks
        const worksheet = XLSX.utils.json_to_sheet(tasks);

        // Set column widths
        worksheet['!cols'] = [
            { wch: 30 }, // Title
            { wch: 50 }, // Description
            { wch: 15 }, // Status
            { wch: 12 }, // Priority
            { wch: 20 }, // Owner
            { wch: 12 }, // Due Date
            { wch: 20 }, // Created At
            { wch: 20 }, // Updated At
        ];

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Tasks');

        // Generate buffer
        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        // Set headers for file download
        const filename = `tasks_export_${new Date().toISOString().split('T')[0]}.xlsx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', buffer.length);

        res.send(buffer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
