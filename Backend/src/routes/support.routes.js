const express = require('express');
const rateLimit = require('express-rate-limit');
const { prisma } = require('../lib/prisma');
const protect = require('../middlewares/protect.middleware');

const router = express.Router();

const supportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { message: 'Too many messages, please try again later' },
});

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Public: send an anonymous message to the admin team
router.post('/support', supportLimiter, async (req, res, next) => {
  try {
    const name = req.body?.name ? String(req.body.name).trim().slice(0, 80) : null;
    const contact = req.body?.contact ? String(req.body.contact).trim().slice(0, 120) : null;
    const message = String(req.body?.message || '').trim();
    if (message.length < 5 || message.length > 2000) {
      return res.status(400).json({ message: 'Message must be 5-2000 characters' });
    }
    const saved = await prisma.supportMessage.create({
      data: { name, contact, message },
    });
    res.status(201).json({ id: saved.id, message: 'Message sent. Our team will get back to you.' });
  } catch (err) {
    next(err);
  }
});

// Public: check a message's status/reply (by id returned on submit)
router.get('/support/:id', async (req, res, next) => {
  try {
    const msg = await prisma.supportMessage.findUnique({
      where: { id: req.params.id },
      select: { status: true, adminReply: true, createdAt: true },
    });
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    res.json(msg);
  } catch (err) {
    next(err);
  }
});

// Admin: list all support messages
router.get('/support', protect, adminOnly, async (req, res, next) => {
  try {
    const messages = await prisma.supportMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

// Admin: reply to / update status of a message
router.patch('/support/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const data = {};
    if (req.body?.adminReply !== undefined) {
      data.adminReply = String(req.body.adminReply || '').trim().slice(0, 2000) || null;
    }
    if (req.body?.status !== undefined) {
      const s = String(req.body.status).toUpperCase();
      if (!['OPEN', 'REPLIED', 'CLOSED'].includes(s)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      data.status = s;
    }
    const updated = await prisma.supportMessage.update({
      where: { id: req.params.id },
      data,
    });
    res.json(updated);
  } catch (err) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ message: 'Message not found' });
    }
    next(err);
  }
});

module.exports = router;
