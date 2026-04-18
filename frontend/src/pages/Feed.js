import React, { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import './Feed.css';

function ProfileCard({ profile, onLike, onPass }) {
  const photoUrl = profile.photo ? `http://localhost:5000${profile.photo}` : null;
  return (
    <div className="profile-card">
      <div className="card-photo" style={{ background: photoUrl ? `url(${photoUrl}) center/cover` : 'linear-gradient(135deg, #fce4ec, #f8bbd0)' }}>
        {!photoUrl && <div className="card-photo-placeholder">👤</div>}
        <div className="card-overlay">
          <h2>{profile.name}, {profile.age}</h2>
          {profile.bio && <p>{profile.bio}</p>}
        </div>
      </div>
      <div className="card-actions">
        <button className="action-btn pass" onClick={() => onPass(profile.id)} title="Pass">✕</button>
        <button className="action-btn like" onClick={() => onLike(profile.id)} title="Like">💖</button>
      </div>
    </div>
  );
}

export default function Feed() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const res = await api.get('/profiles/feed');
      setProfiles(res.data);
      setCurrentIndex(0);
    } catch (err) {
      toast.error('Failed to load profiles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeed(); }, []);

  const swipe = async (userId, action) => {
    try {
      const res = await api.post('/matches/swipe', { swipedId: userId, action });
      if (res.data.matched) {
        toast.success("🎉 It's a match! Check your matches!", { duration: 3000, icon: '💘' });
      } else if (action === 'like') {
        toast('Liked!', { icon: '💖' });
      }
    } catch (err) {
      console.error(err);
    }
    setCurrentIndex(prev => prev + 1);
  };

  if (loading) return <div className="feed-loading"><div className="pulse">💘</div><p>Finding people near you...</p></div>;

  const current = profiles[currentIndex];

  return (
    <div className="feed-page">
      <div className="feed-header">
        <h1>Discover</h1>
        <p>Swipe to find your match</p>
      </div>
      {current ? (
        <ProfileCard profile={current} onLike={id => swipe(id, 'like')} onPass={id => swipe(id, 'pass')} />
      ) : (
        <div className="no-profiles">
          <div className="no-profiles-icon">😴</div>
          <h2>No more profiles</h2>
          <p>You've seen everyone for now. Check back later!</p>
          <button className="refresh-btn" onClick={fetchFeed}>Refresh</button>
        </div>
      )}
      {profiles.length > 0 && current && (
        <div className="feed-counter">{currentIndex + 1} of {profiles.length} profiles</div>
      )}
    </div>
  );
}