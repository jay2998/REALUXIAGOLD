const express = require('express');
const router = express.Router();
const messageController = require('./src/controllers/message.controller');
const protect = require('./src/middlewares/protect.middleware');

router.use(protect);

router.post('/', messageController.create);
router.get('/', messageController.list);
router.get('/conversations', messageController.listConversations);
router.get('/:conversationId', messageController.getConversation);

module.exports = router;