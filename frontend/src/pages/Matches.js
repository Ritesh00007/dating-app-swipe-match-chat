import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import './Matches.css';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get('/matches');
        setMatches(res.data);
      } catch (err) {
        toast.error('Failed to load matches');
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  if (loading) return <div className="matches-loading"><div className="pulse">💝</div><p>Loading your matches...</p></div>;

  return (
    <div className="matches-page">
      <div className="matches-header">
        <h1>Your Matches</h1>
        <p>{matches.length} {matches.length === 1 ? 'match' : 'matches'} so far</p>
      </div>
      {matches.length === 0 ? (
        <div className="no-matches">
          <div className="no-matches-icon">💔</div>
          <h2>No matches yet</h2>
          <p>Keep swiping to find your perfect match!</p>
          <button className="go-discover" onClick={() => navigate('/')}>Start Discovering</button>
        </div>
      ) : (
        <div className="matches-grid">
          {matches.map(match => {
            const photoUrl = match.photo ? `http://localhost:5000${match.photo}` : null;
            return (
              <div key={match.matchId} className="match-card" onClick={() => navigate(`/chat/${match.matchId}`)}>
                <div className="match-photo" style={{ background: photoUrl ? `url(${photoUrl}) center/cover` : 'linear-gradient(135deg, #fce4ec, #f8bbd0)' }}>
                  {!photoUrl && <span className="match-photo-placeholder">👤</span>}
                </div>
                <div className="match-info">
                  <h3>{match.name}</h3>
                  <p>{match.age} years old</p>
                  {match.bio && <p className="match-bio">{match.bio.substring(0, 50)}{match.bio.length > 50 ? '...' : ''}</p>}
                </div>
                <div className="match-chat-icon">💬</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}