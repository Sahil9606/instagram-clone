import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './Suggestions.css';

export default function Suggestions() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [following, setFollowing] = useState({});

  useEffect(() => {
    api.get('/users/suggestions').then(({ data }) => setSuggestions(data)).catch(() => {});
  }, []);

  const handleFollow = async (userId) => {
    setFollowing(f => ({ ...f, [userId]: !f[userId] }));
    try {
      await api.post(`/users/follow/${userId}`);
    } catch {
      setFollowing(f => ({ ...f, [userId]: !f[userId] }));
    }
  };

  return (
    <div className="suggestions-sidebar">
      {/* Current user */}
      <div className="sidebar-user">
        <Link to={`/${user?.username}`} className="sidebar-avatar">
          <img src={user?.avatar} alt={user?.username} />
        </Link>
        <div className="sidebar-info">
          <Link to={`/${user?.username}`} className="sidebar-username">{user?.username}</Link>
          <span className="sidebar-fullname">{user?.fullName}</span>
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="suggestions-list">
          <div className="suggestions-header">
            <span>Suggestions for you</span>
            <Link to="/explore" className="see-all">See All</Link>
          </div>
          {suggestions.map(s => (
            <div key={s._id} className="suggestion-item">
              <Link to={`/${s.username}`} className="suggestion-avatar">
                <img src={s.avatar} alt={s.username} />
              </Link>
              <div className="suggestion-info">
                <Link to={`/${s.username}`} className="suggestion-username">{s.username}</Link>
                <span className="suggestion-meta">
                  {s.followers?.length > 0 ? `${s.followers.length} followers` : 'Suggested for you'}
                </span>
              </div>
              <button
                className={`follow-btn ${following[s._id] ? 'following' : ''}`}
                onClick={() => handleFollow(s._id)}
              >
                {following[s._id] ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="sidebar-footer">© 2024 Instagram Clone</p>
    </div>
  );
}
