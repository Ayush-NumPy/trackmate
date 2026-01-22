const express = require('express');
const router = express.Router();

// Generate shareable link
router.get('/link', (req, res) => {
    try {
        // Get current filter state from query params
        const { status, priority, owner_id, from_date, to_date, search } = req.query;

        // Build shareable URL with filters
        const baseUrl = req.get('origin') || `http://localhost:${process.env.PORT || 3000}`;
        const params = new URLSearchParams();

        if (status) params.append('status', status);
        if (priority) params.append('priority', priority);
        if (owner_id) params.append('owner_id', owner_id);
        if (from_date) params.append('from_date', from_date);
        if (to_date) params.append('to_date', to_date);
        if (search) params.append('search', search);

        const shareableUrl = params.toString()
            ? `${baseUrl}?${params.toString()}`
            : baseUrl;

        res.json({
            url: shareableUrl,
            filters: { status, priority, owner_id, from_date, to_date, search }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
