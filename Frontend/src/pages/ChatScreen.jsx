import React, { useState } from 'react';
import { MessageCircle, Send, User } from 'lucide-react';

const ChatScreen = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]); // { id, sender, text, timestamp }
  const [newMessage, setNewMessage] = useState('');

  
  const conversations = [
    { id: 'chat1', participant: 'Agent John', lastMessage: 'Sure, I can arrange a viewing.' },
    { id: 'chat2', participant: 'User Jane', lastMessage: 'Is the price negotiable?' },
    { id: 'chat3', participant: 'Support Team', lastMessage: 'How can I help you today?' },
  ];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && selectedChat) {
      const newMsg = {
        id: Date.now(),
        sender: 'You', // This would dynamically be the current user/agent
        text: newMessage,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages(prev => [...prev, newMsg]);
      setNewMessage('');
      // In a real app, you'd send this to a backend/websocket
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans flex flex-col lg:flex-row">
      {/* Sidebar for conversations */}
      <aside className="w-full lg:w-80 bg-slate-900 border-r border-slate-800 p-4 flex flex-col shrink-0">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <MessageCircle size={24} className="text-primary-500" /> Chats
        </h2>
        <div className="flex-1 overflow-y-auto space-y-3">
          {conversations.map(chat => (
            <button
              key={chat.id}
              onClick={() => setSelectedChat(chat.id)}
              className={`w-full text-left p-4 rounded-xl transition-colors ${
                selectedChat === chat.id ? 'bg-primary-600 shadow-lg' : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <p className="font-semibold text-lg">{chat.participant}</p>
              <p className="text-sm text-slate-400 truncate">{chat.lastMessage}</p>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-900">
        {selectedChat ? (
          <>
            <header className="bg-slate-800 p-4 border-b border-slate-700 flex items-center gap-3">
              <User size={24} className="text-primary-500" />
              <h3 className="text-xl font-semibold text-white">
                {conversations.find(c => c.id === selectedChat)?.participant}
              </h3>
            </header>
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-slate-500 py-10">
                  Start a conversation!
                </div>
              )}
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'You' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg shadow-md ${
                      msg.sender === 'You'
                        ? 'bg-primary-600 text-white'
                        : 'bg-slate-700 text-slate-100'
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    <span className="block text-xs text-right mt-1 opacity-70">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-700 bg-slate-800 flex gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 p-3 rounded-lg bg-slate-700 border border-slate-600 focus:ring-primary-500 focus:border-primary-500"
              />
              <button type="submit" className="btn-primary p-3 rounded-lg">
                <Send size={20} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500 text-xl">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatScreen;