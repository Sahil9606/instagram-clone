import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import PostModal from '../components/post/PostModal';
import './ExplorePage.css';

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/posts/explore?page=1&limit=18`)
      .then(({ data }) => setPosts(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const loadMore = async () => {
    const next = page + 1;
    const { data } = await api.get(`/posts/explore?page=${next}&limit=18`);
    setPosts(prev => [...prev, ...data]);
    setPage(next);
  };

  return (
    <div className="explore-page">
      <div className="explore-grid">
        {loading
          ? Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton explore-item" />
            ))
          : posts.map((post, i) => (
              <div
                key={post._id}
                className={`explore-item ${i % 7 === 0 ? 'large' : ''}`}
                onClick={() => setSelected(post)}
              >
                {post.media?.[0]?.type === 'video'
                  ? <video src={post.media[0].url} />
                  : <img src={post.media?.[0]?.url} alt="explore" loading="lazy" />}
                <div className="explore-overlay">
                  <span>❤️ {post.likes?.length || 0}</span>
                  <span>💬 {post.comments?.length || 0}</span>
                </div>
              </div>
            ))}
      </div>

      {posts.length > 0 && (
        <button className="load-more-btn" onClick={loadMore}>Load more</button>
      )}

      {selected && <PostModal post={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
