const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { all, get, run } = require('../database');
const { v4: uuidv4 } = require('uuid');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        // Allow images and common document types
        const allowedTypes = [
            'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'text/plain',
            'text/csv'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('File type not allowed'), false);
        }
    }
});

// Upload attachment to a task
router.post('/task/:taskId', upload.array('files', 5), (req, res) => {
    try {
        const { taskId } = req.params;

        // Check if task exists
        const task = get('SELECT * FROM tasks WHERE id = ?', [taskId]);
        if (!task) {
            // Clean up uploaded files
            req.files?.forEach(file => {
                fs.unlinkSync(file.path);
            });
            return res.status(404).json({ error: 'Task not found' });
        }

        const attachments = [];

        for (const file of req.files) {
            const id = uuidv4();
            run(`
        INSERT INTO attachments (id, task_id, filename, original_name, file_type, file_size, created_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `, [id, taskId, file.filename, file.originalname, file.mimetype, file.size]);

            const attachment = get('SELECT * FROM attachments WHERE id = ?', [id]);
            attachments.push(attachment);
        }

        res.status(201).json(attachments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get attachment info
router.get('/:id', (req, res) => {
    try {
        const attachment = get('SELECT * FROM attachments WHERE id = ?', [req.params.id]);
        if (!attachment) {
            return res.status(404).json({ error: 'Attachment not found' });
        }
        res.json(attachment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Download attachment
router.get('/:id/download', (req, res) => {
    try {
        const attachment = get('SELECT * FROM attachments WHERE id = ?', [req.params.id]);
        if (!attachment) {
            return res.status(404).json({ error: 'Attachment not found' });
        }

        const filePath = path.join(__dirname, '..', 'uploads', attachment.filename);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found on server' });
        }

        res.download(filePath, attachment.original_name);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete attachment
router.delete('/:id', (req, res) => {
    try {
        const attachment = get('SELECT * FROM attachments WHERE id = ?', [req.params.id]);
        if (!attachment) {
            return res.status(404).json({ error: 'Attachment not found' });
        }

        // Delete file from filesystem
        const filePath = path.join(__dirname, '..', 'uploads', attachment.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        run('DELETE FROM attachments WHERE id = ?', [req.params.id]);

        res.json({ message: 'Attachment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all attachments for a task
router.get('/task/:taskId', (req, res) => {
    try {
        const attachments = all(`
      SELECT * FROM attachments WHERE task_id = ? ORDER BY created_at DESC
    `, [req.params.taskId]);

        res.json(attachments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
