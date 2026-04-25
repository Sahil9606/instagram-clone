import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { timeAgo } from '../utils/helpers';
import './NotificationsPage.css';

const icons = { like: '❤️', comment: '💬', follow: '👤', mention: '@', tag: '🏷️' };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications')
      .then(({ data }) => {
        setNotifications(data);
        api.put('/notifications/mark-read');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const grouped = notifications.reduce((acc, n) => {
    const date = new Date(n.createdAt).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(n);
    return acc;
  }, {});

  return (
    <div className="notifications-page">
      <h2>Notifications</h2>
      {loading ? (
        <div className="notif-loading">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 8 }} />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="no-notifications">
          <span>🔔</span>
          <p>No notifications yet</p>
        </div>
      ) : (
        Object.entries(grouped).map(([date, items]) => (
          <div key={date} className="notif-group">
            <h4>{date === new Date().toDateString() ? 'Today' : date}</h4>
            {items.map(n => (
              <div key={n._id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                <Link to={`/${n.sender?.username}`}>
                  <img src={n.sender?.avatar} alt={n.sender?.username} className="notif-avatar" />
                </Link>
                <div className="notif-content">
                  <p>
                    <Link to={`/${n.sender?.username}`}><strong>{n.sender?.username}</strong></Link>
                    {n.type === 'like' && ' liked your post'}
                    {n.type === 'comment' && ` commented: ${n.comment}`}
                    {n.type === 'follow' && ' started following you'}
                    {n.type === 'mention' && ' mentioned you in a comment'}
                  </p>
                  <span className="notif-time">{timeAgo(n.createdAt)}</span>
                </div>
                <span className="notif-icon">{icons[n.type]}</span>
                {n.post?.media?.[0]?.url && (
                  <Link to={`/p/${n.post._id}`}>
                    <img src={n.post.media[0].url} alt="post" className="notif-thumb" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
