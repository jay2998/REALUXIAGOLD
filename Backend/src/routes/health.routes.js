const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

// Render uses this endpoint as a liveness probe. Keep it independent from
// Postgres so a slow database cannot make a healthy Node process look dead.
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'Realuxia Gold API is active and reachable',
  });
});

router.get('/ready', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready', database: 'ok' });
  } catch (_) {
    res.status(503).json({ status: 'not_ready', database: 'degraded' });
  }
});

module.exports = router;
