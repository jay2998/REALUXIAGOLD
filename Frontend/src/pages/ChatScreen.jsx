import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, Send, User, Loader2, Check, CheckCheck, ChevronLeft, Phone, Info, MoreVertical, MessageSquare, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getJson, postJson } from '../lib/api';
import io from 'socket.io-client';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';

const ChatScreen = () => {
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true); // For mobile responsiveness
  const socketRef = useRef(null); // Ref to hold the socket instance
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Fetch conversation list on mount
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await getJson('/messages/conversations', token);
        setConversations(data);
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchConversations();
    }
  }, [token]); // Only run once when token is available

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOtherTyping, scrollToBottom]);

  const fetchMessages = async (chatId) => {
    if (!token || !chatId) return;
    try {
      const data = await getJson(`/messages/${chatId}`, token);
      setMessages(data.reverse()); // Backend sends desc, UI needs asc
      
      // Update local unread count
      setConversations(prev => prev.map(c => 
        c.otherUser.id === chatId ? { ...c, unreadCount: 0 } : c
      ));
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  useEffect(() => {
    if (!token || !user) return;

    socketRef.current = io('http://localhost:5002', {
      auth: {
        token: token,
      },
      transports: ['websocket', 'polling'], // Ensure compatibility
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('Socket.io connected!');
      socket.emit('join', user.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket.io disconnected!');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket.io connection error:', err.message);
    });

    socket.on('new_message', (message) => {
      if (selectedChat && message.senderId === selectedChat.otherUser.id) {
        setMessages((prevMessages) => [...prevMessages, message]);
        setIsOtherTyping(false);
      }
      
      // Update conversation list preview and unread count
      setConversations((prev) =>
        prev.map((c) => {
          if (c.otherUser.id === message.senderId) {
            return { 
              ...c, 
              lastMessage: { text: message.text, createdAt: message.createdAt },
              unreadCount: selectedChat?.otherUser.id === message.senderId ? 0 : (c.unreadCount + 1)
            };
          }
          return c;
        })
      );
    });

    socket.on('typing', ({ senderId, isTyping }) => {
      if (selectedChat && senderId === selectedChat.otherUser.id) {
        setIsOtherTyping(isTyping);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token, user, selectedChat]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.otherUser.id);
      setIsOtherTyping(false);
      if (window.innerWidth < 1024) setShowSidebar(false);
    }
  }, [selectedChat]);

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (!socketRef.current || !selectedChat) return;

    socketRef.current.emit('typing_start', { 
      receiverId: selectedChat.otherUser.id, 
      senderId: user.id 
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current.emit('typing_stop', { 
        receiverId: selectedChat.otherUser.id, 
        senderId: user.id 
      });
    }, 2000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || sending) return;

    const text = newMessage;
    setNewMessage('');
    setSending(true);

    try {
      const message = await postJson('/messages', { 
        text, 
        receiverId: selectedChat.otherUser.id 
      }, token);
      
      setMessages((prev) => [...prev, message]);
      
      // Update conversation list preview
      setConversations(prev => {
        const list = prev.map(c => 
          c.otherUser.id === selectedChat.otherUser.id 
            ? { ...c, lastMessage: { text, createdAt: new Date() } } 
            : c
        );
        // Move active conversation to top
        const index = list.findIndex(c => c.otherUser.id === selectedChat.otherUser.id);
        if (index > -1) {
          const item = list.splice(index, 1)[0];
          list.unshift(item);
        }
        return list;
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-theme-bg flex items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-theme-bg text-theme-text font-sans flex flex-col lg:flex-row pt-[72px]">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/3 -left-48 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 right-1/4 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      {/* Navbar placeholder - Navbar is rendered via App */}
      {/* Sidebar for conversations */}
      <aside className={`${showSidebar ? 'flex' : 'hidden'} lg:flex w-full lg:w-96 bg-theme-bg/70 backdrop-blur-xl border-r border-theme-border p-6 flex flex-col shrink-0 transition-all relative z-10`}>
        <h2 className="text-2xl font-bold text-theme-text mb-6 flex items-center gap-2">
          <MessageCircle size={24} className="text-primary-500" /> Chats
        </h2>
        <div className="flex-1 overflow-y-auto space-y-3">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
               <MessageSquare size={48} className="mb-4" />
               <p>No conversations yet</p>
            </div>
          ) : (
            conversations.map(chat => (
              <button
                key={chat.otherUser.id}
                onClick={() => setSelectedChat(chat)}
                className={`w-full flex items-center gap-4 p-4 rounded-[1.5rem] transition-all relative ${
                  selectedChat?.otherUser.id === chat.otherUser.id ?                     'bg-accent-gold text-white shadow-lg' : 'glass-card hover:bg-slate-100'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-primary-600">
                  {chat.otherUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 text-left overflow-hidden">
                  <div className="flex justify-between items-center mb-1">
                    <p className="font-bold text-theme-text truncate">{chat.otherUser.name}</p>
                    <span className="text-[10px] text-slate-500">{chat.lastMessage ? new Date(chat.lastMessage.createdAt).toLocaleDateString() : ''}</span>
                  </div>
                  <p className="text-xs text-theme-text truncate">{chat.lastMessage?.text || 'No messages yet'}</p>
                </div>
                {chat.unreadCount > 0 && (
                  <span className="absolute top-4 right-4 w-5 h-5 bg-accent-gold text-black rounded-full flex items-center justify-center text-[10px] font-black">
                    {chat.unreadCount}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className={`${!showSidebar ? 'flex' : 'hidden'} lg:flex flex-1 flex flex-col bg-theme-bg relative z-10`}>
        {selectedChat ? (
          <>
              <header className="bg-theme-bg/70 backdrop-blur-xl p-5 border-b border-theme-border flex items-center justify-between sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <button onClick={() => setShowSidebar(true)} className="lg:hidden p-2 -ml-2 text-theme-text"><ChevronLeft /></button>
                <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center font-bold text-primary-500">
                  {selectedChat.otherUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-theme-text leading-tight">{selectedChat.otherUser.name}</h3>
                  <p className="text-[10px] text-primary-500 font-bold tracking-widest uppercase">Verified Agent</p>
                </div>
              </div>
              <div className="flex gap-2">
                 <button className="p-2.5 rounded-xl glass-card text-theme-text hover:text-white"><Phone size={18}/></button>
                 <button className="p-2.5 rounded-xl glass-card text-theme-text hover:text-white"><Info size={18}/></button>
              </div>
            </header>
            
            <div className="flex-1 p-6 overflow-y-auto space-y-6 custom-scrollbar">
              {messages.length === 0 && (
                <div className="text-center text-theme-text py-10">
                  Start a conversation!
                </div>
              )}
              {messages.map(msg => (
                <div
                  key={msg.id || msg.timestamp}
                  className={`flex ${msg.sender === user.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="max-w-[80%] md:max-w-[60%]">
                    <div className={`p-4 rounded-3xl shadow-2xl relative ${
                      msg.senderId === user.id
                        ? 'bg-primary-600 text-white rounded-tr-none'
                        : 'bg-slate-100 text-theme-text rounded-tl-none'
                    }`}>
                      <p className="text-sm leading-relaxed break-words">{msg.text}</p>
                    </div>
                    <div className={`flex items-center gap-2 mt-1.5 px-1 ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {new Date(msg.createdAt || msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.senderId === user.id && (
                         msg.readAt 
                           ? <CheckCheck size={14} className="text-primary-600" />
                           : <Check size={14} className="text-theme-text" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {isOtherTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 p-4 rounded-3xl rounded-tl-none flex gap-1 items-center">
                    <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-6 bg-theme-bg/70 backdrop-blur-xl border-t border-theme-border">
              <form onSubmit={handleSendMessage} className="flex gap-4 items-end">
                <textarea
                  value={newMessage}
                  onChange={handleTyping}
                  placeholder="Write your message..."
                  rows="1"
                  className="flex-1 p-4 rounded-2xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none max-h-32 transition-all outline-none text-slate-800 placeholder-slate-400"
                />
                <button type="submit" className="btn-primary p-4 rounded-2xl shadow-xl shadow-primary-600/30" disabled={!newMessage.trim() || sending}>
                  {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-theme-text">
            <div className="w-24 h-24 rounded-[2rem] bg-slate-100 flex items-center justify-center mb-6">
              <MessageSquare size={40} className="opacity-20" />
            </div>
            <p className="text-xl font-bold text-theme-text">Select a conversation to start messaging</p>
            <p className="text-sm mt-2 opacity-60">All your communications are encrypted and secure.</p>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default ChatScreen;