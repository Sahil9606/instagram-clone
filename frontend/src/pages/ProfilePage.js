import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { AiOutlineAppstore, AiOutlineVideoCamera, AiOutlineBook, AiOutlineSetting } from 'react-icons/ai';
import PostModal from '../components/post/PostModal';
import './ProfilePage.css';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [tab, setTab] = useState('posts');
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    if (!username) return;

    setLoading(true);
    api.get(`/users/${username}`)
      .then(({ data }) => {
        setProfile(data.user);
        setPosts(data.posts || []);

        const followers = data.user.followers || [];
        setIsFollowing(
          followers.some(f => (f._id || f) === authUser?._id)
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [username, authUser]); // ✅ added authUser

  const handleFollow = async () => {
    if (!profile || !authUser) return;

    const prevState = isFollowing;
    const prevFollowers = profile.followers || [];

    // Optimistic update
    setIsFollowing(!prevState);
    setProfile(p => ({
      ...p,
      followers: prevState
        ? prevFollowers.filter(f => (f._id || f) !== authUser._id)
        : [...prevFollowers, { _id: authUser._id, username: authUser.username }]
    }));

    try {
      await api.post(`/users/follow/${profile._id}`);
    } catch (err) {
      console.error(err);

      // rollback if failed
      setIsFollowing(prevState);
      setProfile(p => ({
        ...p,
        followers: prevFollowers
      }));
    }
  };

  if (loading) return (
    <div className="profile-loading">
      <div className="skeleton" style={{ width: 150, height: 150, borderRadius: '50%' }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 20, width: 200, marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 14, width: 300 }} />
      </div>
    </div>
  );

  if (!profile) return <div className="not-found">User not found.</div>;

  const isOwn = authUser?._id === profile._id;

  return (
    <div className="profile-page">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar-wrap">
          <img src={profile.avatar} alt={profile.username} className="profile-avatar" />
        </div>

        <div className="profile-info">
          <div className="profile-top">
            <h2 className="profile-username">{profile.username}</h2>

            {isOwn ? (
              <>
                <Link to="/accounts/edit" className="btn-secondary">Edit profile</Link>
                <Link to="/accounts/edit"><AiOutlineSetting /></Link>
              </>
            ) : (
              <button
                className={`btn-follow ${isFollowing ? 'following' : ''}`}
                onClick={handleFollow}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <div className="profile-stats">
            <div><strong>{posts.length}</strong> posts</div>
            <div><strong>{profile.followers?.length || 0}</strong> followers</div>
            <div><strong>{profile.following?.length || 0}</strong> following</div>
          </div>

          <div className="profile-bio">
            <strong>{profile.fullName}</strong>
            {profile.bio && <p>{profile.bio}</p>}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="website-link">
                {profile.website}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button className={tab === 'posts' ? 'active' : ''} onClick={() => setTab('posts')}>
          <AiOutlineAppstore /> POSTS
        </button>

        <button className={tab === 'reels' ? 'active' : ''} onClick={() => setTab('reels')}>
          <AiOutlineVideoCamera /> REELS
        </button>

        {isOwn && (
          <button className={tab === 'saved' ? 'active' : ''} onClick={() => setTab('saved')}>
            <AiOutlineBook /> SAVED
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="profile-grid">
        {posts.map(post => (
          <div
            key={post._id || Math.random()} // ✅ fallback key
            className="grid-item"
            onClick={() => setSelectedPost(post)}
          >
            {post.media?.[0]?.type === 'video'
              ? <video src={post.media[0].url} />
              : <img src={post.media?.[0]?.url} alt="post" />
            }

            <div className="grid-overlay">
              <span>❤️ {post.likes?.length || 0}</span>
              <span>💬 {post.comments?.length || 0}</span>
            </div>
          </div>
        ))}

        {posts.length === 0 && (
          <div className="no-posts">
            <AiOutlineAppstore className="no-posts-icon" />
            <p>No posts yet</p>
          </div>
        )}
      </div>

      {selectedPost && (
        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </div>
  );
}