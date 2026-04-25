import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { timeAgo, formatCount } from '../../utils/helpers';
import {
  AiOutlineHeart, AiFillHeart,
  AiOutlineComment, AiOutlineSend,
  AiOutlineMore, AiOutlineBook, AiFillBook
} from 'react-icons/ai';
import CommentInput from './CommentInput';
import './PostCard.css';

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [saved, setSaved] = useState(user?.savedPosts?.includes(post._id));
  const [comments, setComments] = useState(post.comments || []);
  const [showOptions, setShowOptions] = useState(false);
  const [mediaIndex, setMediaIndex] = useState(0);

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try {
      await api.post(`/posts/${post._id}/like`);
    } catch {
      setLiked(liked);
      setLikeCount(likeCount);
    }
  };

  const handleSave = async () => {
    setSaved(!saved);
    try { await api.post(`/posts/${post._id}/save`); }
    catch { setSaved(saved); }
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this post?')) {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
    }
  };

  const handleComment = (newComment) => {
    setComments([...comments, newComment]);
  };

  const media = post.media || [];

  return (
    <article className="post-card fade-in">
      {/* Header */}
      <div className="post-header">
        <Link to={`/${post.user?.username}`} className="post-user">
          <img src={post.user?.avatar} alt={post.user?.username} />
          <div>
            <span className="username">{post.user?.username}</span>
            {post.location && <span className="location">{post.location}</span>}
          </div>
        </Link>
        <div className="post-options">
          <button onClick={() => setShowOptions(!showOptions)}><AiOutlineMore /></button>
          {showOptions && (
            <div className="options-menu">
              {post.user?._id === user?._id && <button onClick={handleDelete} className="danger">Delete</button>}
              <button onClick={() => setShowOptions(false)}>Cancel</button>
            </div>
          )}
        </div>
      </div>

      {/* Media */}
      <div className="post-media">
        {media.length > 0 && (
          <>
            {media[mediaIndex]?.type === 'video'
              ? <video src={media[mediaIndex]?.url} controls />
              : <img src={media[mediaIndex]?.url} alt="post" onDoubleClick={handleLike} />}
            {media.length > 1 && (
              <div className="media-dots">
                {media.map((_, i) => <span key={i} className={i === mediaIndex ? 'active' : ''} onClick={() => setMediaIndex(i)} />)}
              </div>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      <div className="post-actions">
        <div className="actions-left">
          <button onClick={handleLike} className={`like-btn ${liked ? 'liked' : ''}`}>
            {liked ? <AiFillHeart /> : <AiOutlineHeart />}
          </button>
          <Link to={`/p/${post._id}`}><AiOutlineComment /></Link>
          <button><AiOutlineSend /></button>
        </div>
        <button onClick={handleSave} className="save-btn">
          {saved ? <AiFillBook /> : <AiOutlineBook />}
        </button>
      </div>

      {/* Likes */}
      <div className="post-likes">
        <strong>{formatCount(likeCount)} {likeCount === 1 ? 'like' : 'likes'}</strong>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="post-caption">
          <Link to={`/${post.user?.username}`}><strong>{post.user?.username}</strong></Link>
          {' '}{post.caption}
        </div>
      )}

      {/* Comments */}
      {comments.length > 0 && (
        <div className="post-comments">
          {comments.length > 2 && (
            <Link to={`/p/${post._id}`} className="view-all">View all {comments.length} comments</Link>
          )}
          {comments.slice(-2).map((c, i) => (
            <div key={i} className="comment">
              <Link to={`/${c.user?.username}`}><strong>{c.user?.username}</strong></Link>
              {' '}{c.text}
            </div>
          ))}
        </div>
      )}

      {/* Timestamp */}
      <div className="post-time">{timeAgo(post.createdAt)}</div>

      {/* Comment Input */}
      <CommentInput postId={post._id} onComment={handleComment} />
    </article>
  );
}
