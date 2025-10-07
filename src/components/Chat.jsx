import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useUser } from '../contexts/UserContext';
import './Chat.css';

const Chat = ({ friend, onBack }) => {
  const { user } = useUser();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const API_BASE = 'http://localhost:3001';

  // Create a unique chat ID
  const chatId = [user.id, friend.id].sort().join('-');

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 2000); // Poll for new messages every 2 seconds
    return () => clearInterval(interval);
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API_BASE}/messages`);
      const chatMessages = response.data.filter(msg => {
        return (
          (msg.senderId === user.id && msg.receiverId === friend.id) ||
          (msg.senderId === friend.id && msg.receiverId === user.id)
        );
      });

      // Sort messages by timestamp
      const sortedMessages = chatMessages.sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );

      setMessages(sortedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const messageData = {
        senderId: user.id,
        receiverId: friend.id,
        message: newMessage.trim(),
        timestamp: new Date().toISOString(),
        chatId
      };

      await axios.post(`${API_BASE}/messages`, messageData);
      setNewMessage('');
      fetchMessages(); // Refresh messages
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = {};
    messages.forEach(msg => {
      const date = formatDate(msg.timestamp);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    return groups;
  };

  if (loading) {
    return <div className="chat-loading">Loading chat...</div>;
  }

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="chat">
      <header className="chat-header">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        <div className="chat-title">
          <h2>{friend.username}</h2>
          <p>{friend.email}</p>
        </div>
      </header>

      <div className="messages-container">
        {Object.entries(messageGroups).map(([date, dayMessages]) => (
          <div key={date}>
            <div className="date-divider">
              <span>{date}</span>
            </div>
            {dayMessages.map(message => (
              <div
                key={message.id}
                className={`message ${message.senderId === user.id ? 'sent' : 'received'}`}
              >
                <div className="message-content">
                  <p>{message.message}</p>
                  <span className="message-time">{formatTime(message.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input">
        <div className="input-container">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={sending}
            rows="1"
          />
          <button 
            onClick={sendMessage} 
            disabled={!newMessage.trim() || sending}
            className="send-btn"
          >
            {sending ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;