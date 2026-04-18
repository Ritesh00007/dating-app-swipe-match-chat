import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Chat.css';

export default function Chat() {
  const { matchId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const pollRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/${matchId}/messages`);
      setMessages(res.data);
    } catch (err) {
      if (err.response?.status === 403) { toast.error('Not authorized'); navigate('/matches'); }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    pollRef.current = setInterval(fetchMessages, 3000);
    return () => clearInterval(pollRef.current);
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;
    setSending(true);
    try {
      const res = await api.post(`/chat/${matchId}/messages`, { content: newMessage });
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="chat-loading"><div className="pulse">💬</div><p>Loading chat...</p></div>;

  return (
    <div className="chat-page">
      <div className="chat-header">
        <button className="back-btn" onClick={() => navigate('/matches')}>← Back</button>
        <h2>💬 Chat</h2>
      </div>
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="no-messages"><p>No messages yet. Say hi! 👋</p></div>
        )}
        {messages.map(msg => {
          const isMe = msg.sender_id === user.id;
          return (
            <div key={msg.id} className={`message-row ${isMe ? 'me' : 'them'}`}>
              {!isMe && <div className="message-sender">{msg.senderName}</div>}
              <div className={`message-bubble ${isMe ? 'bubble-me' : 'bubble-them'}`}>{msg.content}</div>
              <div className="message-time">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="message-form">
        <input
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          disabled={sending}
        />
        <button type="submit" disabled={sending || !newMessage.trim()}>
          {sending ? '...' : '➤'}
        </button>
      </form>
    </div>
  );
}