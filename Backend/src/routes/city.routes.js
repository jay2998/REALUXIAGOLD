const express = require('express');
const { prisma } = require('../lib/prisma');
const protect = require('../middlewares/protect.middleware');

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Public: list active cities for customer app filters
router.get('/cities', async (req, res, next) => {
  try {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, sortOrder: true },
    });
    res.json(cities);
  } catch (err) {
    next(err);
  }
});

// Admin: add a city
router.post('/cities', protect, adminOnly, async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: 'City name must be 2-60 characters' });
    }
    const max = await prisma.city.aggregate({ _max: { sortOrder: true } });
    const city = await prisma.city.create({
      data: {
        name,
        sortOrder: (max._max.sortOrder ?? 0) + 1,
      },
    });
    res.status(201).json(city);
  } catch (err) {
    if (err?.code === 'P2002') {
      return res.status(409).json({ message: 'City already exists' });
    }
    next(err);
  }
});

// Admin: reorder cities — body { ids: [cityId, ...] } sets sortOrder by position
router.patch('/cities/reorder', protect, adminOnly, async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((x) => typeof x === 'string') : [];
    if (ids.length === 0) {
      return res.status(400).json({ message: 'ids array is required' });
    }
    await prisma.$transaction(
      ids.map((id, i) =>
        prisma.city.update({ where: { id }, data: { sortOrder: i + 1 } })
      )
    );
    res.json({ message: 'Cities reordered' });
  } catch (err) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ message: 'City not found' });
    }
    next(err);
  }
});

// Admin: delete a city
router.delete('/cities/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await prisma.city.delete({ where: { id: req.params.id } });
    res.json({ message: 'City deleted' });
  } catch (err) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ message: 'City not found' });
    }
    next(err);
  }
});

module.exports = router;
