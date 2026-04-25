import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import PostCard from '../components/post/PostCard';
import StoriesBar from '../components/story/StoriesBar';
import Suggestions from '../components/common/Suggestions';
import './HomePage.css';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchFeed = useCallback(async (p = 1) => {
    if (loading) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/posts/feed?page=${p}&limit=5`);
      if (p === 1) setPosts(data);
      else setPosts(prev => [...prev, ...data]);
      setHasMore(data.length === 5);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  useEffect(() => { fetchFeed(1); }, []);

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p._id !== id));

  const handleScroll = useCallback(() => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300 && hasMore && !loading) {
      const next = page + 1;
      setPage(next);
      fetchFeed(next);
    }
  }, [page, hasMore, loading, fetchFeed]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div className="home-page">
      <div className="home-feed">
        <StoriesBar />
        {posts.map(post => (
          <PostCard key={post._id} post={post} onDelete={handleDelete} />
        ))}
        {loading && (
          <div className="feed-loading">
            {[1,2].map(i => (
              <div key={i} className="post-skeleton">
                <div className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 400, borderRadius: 0 }} />
                <div className="skeleton" style={{ height: 80, borderRadius: 0 }} />
              </div>
            ))}
          </div>
        )}
        {!loading && posts.length === 0 && (
          <div className="empty-feed">
            <h3>Welcome to Instagram Clone!</h3>
            <p>Follow some people to see their posts here.</p>
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="end-feed">You're all caught up! 🎉</p>
        )}
      </div>
      <aside className="home-sidebar">
        <Suggestions />
      </aside>
    </div>
  );
}
