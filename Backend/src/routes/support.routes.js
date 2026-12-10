const express = require('express');
const rateLimit = require('express-rate-limit');
const { prisma } = require('../lib/prisma');
const protect = require('../middlewares/protect.middleware');

const router = express.Router();

const supportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: { message: 'Too many messages, please try again later' },
});

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

/**
 * Helper to build thread messages list from message and adminReply
 */
function buildThreadList(msg) {
  const thread = [];
  if (msg.message) {
    // Check if message is a JSON array string representing multi-turn conversation
    try {
      if (msg.message.startsWith('[') && msg.message.endsWith(']')) {
        const parsed = JSON.parse(msg.message);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}

    thread.push({
      id: `${msg.id}-1`,
      sender: 'CUSTOMER',
      text: msg.message,
      createdAt: msg.createdAt,
    });
  }

  if (msg.adminReply) {
    thread.push({
      id: `${msg.id}-2`,
      sender: 'ADMIN',
      text: msg.adminReply,
      createdAt: msg.updatedAt || msg.createdAt,
    });
  }

  return thread;
}

// Public: send a message / start a chat thread with the admin team
router.post('/support', supportLimiter, async (req, res, next) => {
  try {
    const name = req.body?.name ? String(req.body.name).trim().slice(0, 80) : null;
    const contact = req.body?.contact ? String(req.body.contact).trim().slice(0, 120) : null;
    const message = String(req.body?.message || '').trim();
    if (message.length < 2 || message.length > 2000) {
      return res.status(400).json({ message: 'Message must be 2-2000 characters' });
    }

    const initialThread = [
      {
        id: 'msg-1',
        sender: 'CUSTOMER',
        text: message,
        createdAt: new Date().toISOString(),
      },
    ];

    const saved = await prisma.supportMessage.create({
      data: {
        name,
        contact,
        message: JSON.stringify(initialThread),
      },
    });

    res.status(201).json({
      id: saved.id,
      name: saved.name,
      contact: saved.contact,
      status: saved.status,
      createdAt: saved.createdAt,
      thread: initialThread,
      message: 'Message sent. Our admin team will reply shortly.',
    });
  } catch (err) {
    next(err);
  }
});

// Public: check thread conversation & replies by ticket ID
router.get('/support/:id', async (req, res, next) => {
  try {
    const msg = await prisma.supportMessage.findUnique({
      where: { id: req.params.id },
    });
    if (!msg) return res.status(404).json({ message: 'Message thread not found' });

    const thread = buildThreadList(msg);
    res.json({
      id: msg.id,
      name: msg.name,
      contact: msg.contact,
      status: msg.status,
      adminReply: msg.adminReply,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
      thread,
    });
  } catch (err) {
    next(err);
  }
});

// Public: Customer sends a follow-up reply to their chat thread
router.post('/support/:id/reply', supportLimiter, async (req, res, next) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (text.length < 1 || text.length > 2000) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const msg = await prisma.supportMessage.findUnique({
      where: { id: req.params.id },
    });
    if (!msg) return res.status(404).json({ message: 'Chat thread not found' });

    let thread = buildThreadList(msg);
    thread.push({
      id: `msg-${Date.now()}`,
      sender: 'CUSTOMER',
      text,
      createdAt: new Date().toISOString(),
    });

    const updated = await prisma.supportMessage.update({
      where: { id: req.params.id },
      data: {
        message: JSON.stringify(thread),
        status: 'OPEN', // reopen thread on new customer message
      },
    });

    res.json({
      id: updated.id,
      status: updated.status,
      thread,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list all support chat threads
router.get('/support', protect, adminOnly, async (req, res, next) => {
  try {
    const messages = await prisma.supportMessage.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 200,
    });

    const formatted = messages.map((m) => {
      const thread = buildThreadList(m);
      const lastMsg = thread.length > 0 ? thread[thread.length - 1] : null;
      return {
        id: m.id,
        name: m.name || 'Anonymous Customer',
        contact: m.contact || 'No contact specified',
        status: m.status,
        adminReply: m.adminReply,
        lastMessageText: lastMsg ? lastMsg.text : m.message,
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
        thread,
      };
    });

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// Admin: reply to / update status of a customer thread
router.patch('/support/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const msg = await prisma.supportMessage.findUnique({
      where: { id: req.params.id },
    });
    if (!msg) return res.status(404).json({ message: 'Message not found' });

    let thread = buildThreadList(msg);
    const replyText = req.body?.adminReply !== undefined ? String(req.body.adminReply || '').trim() : null;

    if (replyText) {
      thread.push({
        id: `msg-${Date.now()}`,
        sender: 'ADMIN',
        text: replyText,
        createdAt: new Date().toISOString(),
      });
    }

    const data = {
      message: JSON.stringify(thread),
      adminReply: replyText || msg.adminReply,
      status: req.body?.status ? String(req.body.status).toUpperCase() : 'REPLIED',
    };

    const updated = await prisma.supportMessage.update({
      where: { id: req.params.id },
      data,
    });

    res.json({
      id: updated.id,
      name: updated.name,
      contact: updated.contact,
      status: updated.status,
      adminReply: updated.adminReply,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
      thread,
    });
  } catch (err) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ message: 'Message not found' });
    }
    next(err);
  }
});

module.exports = router;
