const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

router.get('/health', async (req, res) => {
  let dbStatus = 'ok';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    dbStatus = 'degraded';
  }

  res.json({
    status: 'ok',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    message: 'Realuxia Gold API is active and reachable',
  });
});

module.exports = router;
