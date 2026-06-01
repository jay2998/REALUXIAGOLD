const express = require('express');

const protect = require('../middlewares/protect.middleware');
const messageController = require('../controllers/message.controller');

const router = express.Router();

router.post('/messages', protect, messageController.create);
router.get('/messages', protect, messageController.list);
router.get('/messages/conversations', protect, messageController.listConversations);
router.get('/messages/:conversationId', protect, messageController.getConversation);

module.exports = router;
