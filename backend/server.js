const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize database and start server
async function startServer() {
    try {
        await initDatabase();

        // Routes
        app.use('/api/tasks', require('./routes/tasks'));
        app.use('/api/team', require('./routes/team'));
        app.use('/api/attachments', require('./routes/attachments'));
        app.use('/api/export', require('./routes/export'));
        app.use('/api/share', require('./routes/share'));

        // Health check
        app.get('/api/health', (req, res) => {
            res.json({ status: 'ok', timestamp: new Date().toISOString() });
        });

        // Serve frontend in production
        if (process.env.NODE_ENV === 'production') {
            const frontendPath = path.join(__dirname, '..', 'frontend', 'dist');
            console.log('Serving frontend from:', frontendPath);
            app.use(express.static(frontendPath));

            // Handle client-side routing
            app.get('*', (req, res) => {
                res.sendFile(path.join(frontendPath, 'index.html'));
            });
        }

        // Error handling middleware
        app.use((err, req, res, next) => {
            console.error('Error:', err.message);
            res.status(500).json({ error: err.message || 'Internal server error' });
        });

        app.listen(PORT, () => {
            console.log(`🚀 TrackMate API running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
