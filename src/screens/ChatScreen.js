import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, RefreshControl, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { MessageSquare, Send } from 'lucide-react-native';
import { getJson, postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';

export default function ChatScreen() {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await getJson('/messages', token);
      setMessages(Array.isArray(data) ? data.reverse() : []);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Sync Error',
        text2: 'Could not load message history'
      });
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMessages();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (token) loadMessages();
  }, [token]);

  const sendMessage = async () => {
    if (!text.trim()) return;
    const messageText = text.trim();
    const newMsg = { id: Date.now(), text: messageText, senderId: user?.id, createdAt: new Date().toISOString() };
    
    setMessages(prev => [...prev, newMsg]);
    setText('');
    
    try {
      await postJson('/messages', { text: messageText }, token);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Send Failed',
        text2: 'Message was not delivered'
      });
    }
  };

  const isMyMessage = (msg) => msg.senderId === user?.id;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView
        style={styles.messages}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#d4af37" />}
      >
        {messages.length === 0 ? (
          <View style={styles.empty}>
            <MessageSquare size={40} color="#334155" />
            <Text style={styles.emptyTitle}>No Messages</Text>
            <Text style={styles.emptyDesc}>Your chat messages will appear here.</Text>
          </View>
        ) : (
          messages.map(msg => (
            <View key={msg.id} style={[styles.bubble, isMyMessage(msg) ? styles.myBubble : styles.theirBubble]}>
              <Text style={[styles.bubbleText, isMyMessage(msg) ? styles.myBubbleText : styles.theirBubbleText]}>
                {msg.text}
              </Text>
              <Text style={styles.time}>
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#475569"
          value={text}
          onChangeText={setText}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Send size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030712' },
  messages: { flex: 1, padding: 16 },
  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { color: '#94a3b8', fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyDesc: { color: '#475569', fontSize: 13, marginTop: 4, textAlign: 'center' },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 8 },
  myBubble: { alignSelf: 'flex-end', backgroundColor: '#d4af37', borderBottomRightRadius: 4 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: '#0f172a', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#1e293b' },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  myBubbleText: { color: '#030712' },
  theirBubbleText: { color: '#e2e8f0' },
  time: { fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 4, alignSelf: 'flex-end' },
  inputBar: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: '#0f172a' },
  input: { flex: 1, backgroundColor: '#0f172a', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: '#1e293b', maxHeight: 100 },
  sendBtn: { width: 44, height: 44, backgroundColor: '#d4af37', borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
});
