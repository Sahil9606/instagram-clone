import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import { timeAgo } from '../utils/helpers';
import { AiOutlineSend } from 'react-icons/ai';
import './MessagesPage.css';

export default function MessagesPage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    api.get('/messages/conversations').then(({ data }) => setConversations(data));
  }, []);

  useEffect(() => {
    if (userId) openConversation(userId);
  }, [userId]);

  useEffect(() => {
    if (!socket) return;
    socket.on('receiveMessage', ({ senderId, message }) => {
      if (active?.participants?.find(p => p._id === senderId)) {
        setMessages(prev => [...prev, { sender: { _id: senderId }, content: message, createdAt: new Date() }]);
      }
    });
    return () => socket.off('receiveMessage');
  }, [socket, active]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openConversation = async (uid) => {
    setLoading(true);
    const { data } = await api.get(`/messages/conversations/${uid}`);
    setActive(data);
    setMessages(data.messages || []);
    setLoading(false);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const receiver = active.participants.find(p => p._id !== user._id);
    const tempMsg = { sender: { _id: user._id }, content: text, createdAt: new Date(), _temp: true };
    setMessages(prev => [...prev, tempMsg]);
    setText('');
    socket?.emit('sendMessage', { senderId: user._id, receiverId: receiver._id, message: text });
    await api.post(`/messages/conversations/${active._id}`, { content: text });
  };

  const otherUser = active?.participants?.find(p => p._id !== user._id);

  return (
    <div className="messages-page">
      {/* Sidebar */}
      <div className="messages-sidebar">
        <div className="messages-header">
          <strong>{user?.username}</strong>
        </div>
        <div className="conversations-list">
          {conversations.length === 0 && (
            <p className="no-convos">No messages yet</p>
          )}
          {conversations.map(c => {
            const other = c.participants?.find(p => p._id !== user._id);
            const isOnline = onlineUsers.includes(other?._id);
            return (
              <div
                key={c._id}
                className={`conversation-item ${active?._id === c._id ? 'active' : ''}`}
                onClick={() => { setActive(c); setMessages(c.messages || []); navigate(`/messages/${other?._id}`); }}
              >
                <div className="convo-avatar">
                  <img src={other?.avatar} alt={other?.username} />
                  {isOnline && <span className="online-dot" />}
                </div>
                <div className="convo-info">
                  <strong>{other?.username}</strong>
                  <span>{c.messages?.at(-1)?.content || 'Start a conversation'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      <div className="messages-chat">
        {!active ? (
          <div className="no-chat">
            <AiOutlineSend className="no-chat-icon" />
            <h3>Your Messages</h3>
            <p>Send private photos and messages to a friend or group.</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <Link to={`/${otherUser?.username}`} className="chat-user">
                <img src={otherUser?.avatar} alt={otherUser?.username} />
                <div>
                  <strong>{otherUser?.username}</strong>
                  {onlineUsers.includes(otherUser?._id) && <span className="online-text">Active now</span>}
                </div>
              </Link>
            </div>
            <div className="chat-messages">
              {loading ? <div className="chat-loading">Loading…</div> : messages.map((m, i) => {
                const isOwn = (m.sender?._id || m.sender) === user._id;
                return (
                  <div key={i} className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
                    {!isOwn && <img src={otherUser?.avatar} alt="" className="bubble-avatar" />}
                    <div className="bubble">
                      <p>{m.content}</p>
                      <span className="bubble-time">{timeAgo(m.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
            <form className="chat-input" onSubmit={sendMessage}>
              <input
                type="text"
                placeholder="Message…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              {text.trim() && (
                <button type="submit" className="send-btn">Send</button>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
