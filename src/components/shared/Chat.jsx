import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Send, MessageSquare, X } from 'lucide-react';

export default function Chat({ partnerId, partnerName, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadMessages();
    scrollToBottom();
  }, [partnerId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check if messages table exists
  useEffect(() => {
    const checkTable = async () => {
      try {
        const { error } = await supabase
          .from('messages')
          .select('id')
          .limit(1);

        if (error && error.code === 'PGRST116') {
          setError('Messages table does not exist. Please run the database migration.');
        }
      } catch (err) {
        console.warn('Table check failed:', err);
      }
    };

    checkTable();
  }, []);

  // Real-time subscription for new messages
  useEffect(() => {
    if (!user || !partnerId) return;

    const channel = supabase
      .channel(`chat-${user.id}-${partnerId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `or(and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id}))`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, partnerId]);

  async function loadMessages() {
    if (!user || !partnerId) return;

    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Load messages error:', error);
        if (error.code === 'PGRST116') {
          setError('Messages table does not exist. Please create the messages table in your database.');
        } else {
          setError('Failed to load messages: ' + error.message);
        }
        return;
      }

      setMessages(data || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
      setError('Failed to load messages: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!newMessage.trim() || !user || !partnerId || sending) return;

    setSending(true);
    setError('');

    try {
      console.log('Sending message:', {
        sender_id: user.id,
        receiver_id: partnerId,
        content: newMessage.trim()
      });

      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: partnerId,
          content: newMessage.trim(),
        })
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Message sent successfully:', data);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="glass-card w-full max-w-2xl h-[600px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold">
              {partnerName?.[0] || '?'}
            </div>
            <div>
              <h3 className="font-semibold">{partnerName || 'Chat'}</h3>
              <p className="text-xs text-muted">Online</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={18} />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-muted">Loading messages...</div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare size={48} className="text-muted mb-4" />
              <p className="text-muted">No messages yet</p>
              <p className="text-sm text-muted">Start a conversation!</p>
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((message, index) => {
                const isMine = message.sender_id === user.id;
                return (
                  <motion.div
                    key={message.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                        isMine
                          ? 'bg-indigo-500 text-white'
                          : 'bg-white/10 text-white border border-white/20'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-1 ${isMine ? 'text-indigo-200' : 'text-muted'}`}>
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={sendMessage} className="p-4 border-t border-white/10">
          {error && (
            <div className="mb-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
              {error.includes('table does not exist') && (
                <div className="mt-2 text-xs">
                  <p>To fix this:</p>
                  <ol className="list-decimal list-inside mt-1 space-y-1">
                    <li>Go to your Supabase dashboard</li>
                    <li>Open the SQL Editor</li>
                    <li>Run the SQL from <code className="bg-red-500/20 px-1 rounded">database/messages.sql</code></li>
                  </ol>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1"
              disabled={sending}
            />
            <Button type="submit" disabled={!newMessage.trim() || sending} loading={sending}>
              <Send size={16} />
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}