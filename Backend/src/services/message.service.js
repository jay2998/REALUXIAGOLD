const messageRepository = require('../repositories/message.repository');

async function createMessage({ user, text, receiverId, io }) {
  const message = await messageRepository.createMessage({
    text,
    senderId: user.id,
    receiverId,
  });

  // Emit to receiver's room
  io.to(receiverId).emit('new_message', {
    id: message.id,
    text: message.text,
    senderId: message.senderId,
    createdAt: message.createdAt,
    senderName: message.sender.name
  });

  // Emit confirmation to sender
  io.to(user.id).emit('message_sent', {
    id: message.id,
    text: message.text,
    status: 'sent'
  });

  return message;
}

function clampInt(v, d, max) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 1) return d;
  return Math.min(Math.floor(n), max);
}

async function getMessages({ userId, query }) {
  const limit = clampInt(query.limit, 100, 200);
  const skip = Math.max(Number.isFinite(Number(query.skip)) ? Math.floor(Number(query.skip)) : 0, 0);
  return messageRepository.listMessagesForUser({ userId, limit, skip });
}

async function getConversation({ userId, otherId, query }) {
  const limit = clampInt(query.limit, 50, 200);
  const skip = Math.max(Number.isFinite(Number(query.skip)) ? Math.floor(Number(query.skip)) : 0, 0);
  await messageRepository.markConversationAsRead(userId, otherId);
  return messageRepository.listMessagesByConversation({ userId, otherId, limit, skip });
}

async function getConversations(userId) {
  return messageRepository.listConversations(userId);
}

module.exports = {
  createMessage,
  getMessages,
  getConversation,
  getConversations,
};
