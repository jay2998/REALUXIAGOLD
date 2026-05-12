const { prisma } = require('../lib/prisma');

async function createMessage({ text, senderId, receiverId }) {
  return prisma.message.create({
    data: { text, senderId, receiverId },
    include: { 
      sender: { select: { id: true, name: true } },
      receiver: { select: { id: true, name: true } }
    },
  });
}

async function listMessagesForUser({ userId, limit = 100, skip = 0 }) {
  return prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip,
    include: { sender: { select: { name: true } } }
  });
}

async function listMessagesByConversation({ userId, otherId, limit = 50, skip = 0 }) {
  return prisma.message.findMany({
    where: {
      OR: [
        { senderId: userId, receiverId: otherId },
        { senderId: otherId, receiverId: userId },
      ],
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip,
    include: { sender: { select: { id: true, name: true } } }
  });
}

async function listConversations(userId) {
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    orderBy: { createdAt: 'desc' },
    include: {
      sender: { select: { id: true, name: true } },
      receiver: { select: { id: true, name: true } },
    },
  });

  const conversationsMap = new Map();

  messages.forEach(msg => {
    const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
    if (!conversationsMap.has(otherUser.id)) {
      conversationsMap.set(otherUser.id, {
        otherUser,
        lastMessage: msg,
        unreadCount: 0
      });
    }
    if (msg.receiverId === userId && !msg.readAt) {
      conversationsMap.get(otherUser.id).unreadCount += 1;
    }
  });

  return Array.from(conversationsMap.values());
}

async function markConversationAsRead(userId, otherId) {
  return prisma.message.updateMany({
    where: { senderId: otherId, receiverId: userId, readAt: null },
    data: { readAt: new Date() }
  });
}

module.exports = {
  createMessage,
  listMessagesForUser,
  listMessagesByConversation,
  listConversations,
  markConversationAsRead,
};
