import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import StoryViewer from './StoryViewer';
import './StoriesBar.css';

export default function StoriesBar() {
  const { user } = useAuth();
  const [storyGroups, setStoryGroups] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/stories').then(({ data }) => setStoryGroups(data)).catch(console.error);
  }, []);

  return (
    <>
      <div className="stories-bar">
        {/* Your story */}
        <div className="story-item">
          <Link to={`/${user?.username}`} className="story-avatar your-story">
            <img src={user?.avatar} alt={user?.username} />
            <span className="add-icon">+</span>
          </Link>
          <span className="story-name">Your story</span>
        </div>

        {storyGroups.map((group, i) => (
          <div key={i} className="story-item" onClick={() => setSelected(i)}>
            <div className={`story-avatar ${group.hasUnseen ? 'unseen' : 'seen'}`}>
              <img src={group.user?.avatar} alt={group.user?.username} />
            </div>
            <span className="story-name">{group.user?.username}</span>
          </div>
        ))}
      </div>

      {selected !== null && (
        <StoryViewer
          groups={storyGroups}
          initialIndex={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
