import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { AiOutlineClose, AiOutlineLeft, AiOutlineRight } from 'react-icons/ai';
import { timeAgo } from '../../utils/helpers';
import './StoryViewer.css';

export default function StoryViewer({ groups, initialIndex, onClose }) {
  const [groupIdx, setGroupIdx] = useState(initialIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef();
  const DURATION = 5000;

  const group = groups[groupIdx];
  const story = group?.stories[storyIdx];

  useEffect(() => {
    if (!story) return;
    api.post(`/stories/${story._id}/view`).catch(() => {});
    setProgress(0);
    clearInterval(timerRef.current);
    const start = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) goNext();
    }, 50);
    return () => clearInterval(timerRef.current);
  }, [storyIdx, groupIdx]);

  const goNext = () => {
    if (storyIdx < group.stories.length - 1) {
      setStoryIdx(s => s + 1);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx(g => g + 1);
      setStoryIdx(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (storyIdx > 0) {
      setStoryIdx(s => s - 1);
    } else if (groupIdx > 0) {
      setGroupIdx(g => g - 1);
      setStoryIdx(0);
    }
  };

  if (!story) return null;

  return (
    <div className="story-viewer-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="story-viewer">
        {/* Progress bars */}
        <div className="story-progress">
          {group.stories.map((_, i) => (
            <div key={i} className="progress-bar">
              <div className="progress-fill" style={{ width: i < storyIdx ? '100%' : i === storyIdx ? `${progress}%` : '0%' }} />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="story-header">
          <Link to={`/${group.user?.username}`} className="story-user">
            <img src={group.user?.avatar} alt={group.user?.username} />
            <span>{group.user?.username}</span>
            <span className="story-time">{timeAgo(story.createdAt)}</span>
          </Link>
          <button onClick={onClose} className="story-close"><AiOutlineClose /></button>
        </div>

        {/* Media */}
        <div className="story-media" onClick={goNext}>
          {story.media?.type === 'video'
            ? <video src={story.media.url} autoPlay muted loop />
            : <img src={story.media?.url} alt="story" />}
        </div>

        {/* Nav buttons */}
        <button className="story-nav prev" onClick={(e) => { e.stopPropagation(); goPrev(); }}><AiOutlineLeft /></button>
        <button className="story-nav next" onClick={(e) => { e.stopPropagation(); goNext(); }}><AiOutlineRight /></button>
      </div>
    </div>
  );
}
