const express = require('express');
const router = express.Router();
const { tryRequest, getStats } = require('../store/rateLimitStore');

// POST /request
router.post('/request', (req, res) => {
  const { user_id, payload } = req.body;

  // Validate input
  if (!user_id || typeof user_id !== 'string' || user_id.trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'user_id is required and must be a non-empty string'
    });
  }

  if (payload === undefined || payload === null) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'payload is required'
    });
  }

  // Try to accept the request
  const allowed = tryRequest(user_id);

  if (!allowed) {
    return res.status(429).json({
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Max 5 requests per minute for user: ${user_id}`
    });
  }

  return res.status(201).json({
    success: true,
    message: 'Request accepted',
    user_id,
    payload
  });
});

// GET /stats
router.get('/stats', (req, res) => {
  const stats = getStats();

  const formatted = Object.entries(stats).map(([userId, data]) => ({
    user_id: userId,
    accepted_this_window: data.accepted,
    rejected_total: data.rejected,
    window_started_at: new Date(data.windowStart).toISOString()
  }));

  return res.status(200).json({ stats: formatted });
});

module.exports = router;