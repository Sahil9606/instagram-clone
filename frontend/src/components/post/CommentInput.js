import React, { useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './CommentInput.css';

export default function CommentInput({ postId, onComment }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { text });
      onComment?.({ ...data, user: { _id: user._id, username: user.username, avatar: user.avatar } });
      setText('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="comment-input" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a comment…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={500}
      />
      {text.trim() && (
        <button type="submit" disabled={loading} className="post-btn">
          {loading ? '...' : 'Post'}
        </button>
      )}
    </form>
  );
}
