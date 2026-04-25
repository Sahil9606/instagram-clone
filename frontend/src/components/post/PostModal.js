import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../utils/helpers';
import { AiOutlineHeart, AiFillHeart, AiOutlineClose } from 'react-icons/ai';
import CommentInput from './CommentInput';
import './PostModal.css';

export default function PostModal({ post: initialPost, onClose }) {
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    api.get(`/posts/${initialPost._id}`).then(({ data }) => {
      setPost(data);
      setLiked(data.likes?.some(l => (l._id || l) === user?._id));
      setLikeCount(data.likes?.length || 0);
    });
  }, [initialPost._id]);

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    await api.post(`/posts/${initialPost._id}/like`);
  };

  const handleComment = (c) => setPost(p => ({ ...p, comments: [...(p.comments || []), c] }));

  if (!post) return (
    <div className="modal-overlay">
      <div className="post-modal-loading">
        <div className="skeleton" style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="post-modal">
        <button className="post-modal-close" onClick={onClose}><AiOutlineClose /></button>
        <div className="post-modal-media">
          {post.media?.[0]?.type === 'video'
            ? <video src={post.media[0].url} controls />
            : <img src={post.media?.[0]?.url} alt="post" />}
        </div>
        <div className="post-modal-right">
          <div className="post-modal-header">
            <Link to={`/${post.user?.username}`} onClick={onClose}>
              <img src={post.user?.avatar} alt={post.user?.username} />
              <strong>{post.user?.username}</strong>
            </Link>
          </div>
          <div className="post-modal-comments">
            {post.caption && (
              <div className="modal-caption">
                <Link to={`/${post.user?.username}`} onClick={onClose}><strong>{post.user?.username}</strong></Link>
                {' '}{post.caption}
              </div>
            )}
            {(post.comments || []).map((c, i) => (
              <div key={i} className="modal-comment">
                <Link to={`/${c.user?.username}`} onClick={onClose}><strong>{c.user?.username}</strong></Link>
                {' '}{c.text}
                <span className="comment-time">{timeAgo(c.createdAt)}</span>
              </div>
            ))}
          </div>
          <div className="post-modal-actions">
            <button onClick={handleLike} className={`like-btn ${liked ? 'liked' : ''}`}>
              {liked ? <AiFillHeart /> : <AiOutlineHeart />}
            </button>
            <strong>{likeCount} likes</strong>
            <span className="post-modal-time">{timeAgo(post.createdAt)}</span>
          </div>
          <CommentInput postId={post._id} onComment={handleComment} />
        </div>
      </div>
    </div>
  );
}
