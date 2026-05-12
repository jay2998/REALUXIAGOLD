const messageService = require('../services/message.service');
const catchAsync = require('../../utils/catchAsync');

function getIo(req) {
  return req.app.locals.io;
}

const create = catchAsync(async (req, res) => {
  const { text, receiverId } = req.body;
  const message = await messageService.createMessage({
    user: req.user,
    text,
    receiverId,
    io: getIo(req),
  });
  res.status(201).json(message);
});

const list = catchAsync(async (req, res) => {
  const messages = await messageService.getMessages({ userId: req.user.id, query: req.query });
  res.json(messages);
});

const getConversation = catchAsync(async (req, res) => {
  const messages = await messageService.getConversation({
    userId: req.user.id,
    otherId: req.params.conversationId,
    query: req.query,
  });
  res.json(messages);
});

const listConversations = catchAsync(async (req, res) => {
  const conversations = await messageService.listConversations(req.user.id);
  res.json(conversations);
});

module.exports = {
  create,
  list,
  getConversation,
  listConversations,
};
