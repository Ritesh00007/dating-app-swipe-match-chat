const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db');
const authMiddleware = require('../middleware/auth');

router.post('/swipe', authMiddleware, (req, res) => {
  try {
    const { swipedId, action } = req.body;
    if (!swipedId || !['like', 'pass'].includes(action)) {
      return res.status(400).json({ error: 'Invalid swipe data' });
    }
    const db = getDB();
    const existing = db.prepare('SELECT id FROM swipes WHERE swiper_id = ? AND swiped_id = ?').get(req.userId, swipedId);
    if (existing) return res.status(400).json({ error: 'Already swiped' });
    db.prepare('INSERT INTO swipes (id, swiper_id, swiped_id, action) VALUES (?, ?, ?, ?)').run(uuidv4(), req.userId, swipedId, action);
    let matched = false;
    let matchId = null;
    if (action === 'like') {
      const reverse = db.prepare("SELECT id FROM swipes WHERE swiper_id = ? AND swiped_id = ? AND action = 'like'").get(swipedId, req.userId);
      if (reverse) {
        matchId = uuidv4();
        db.prepare('INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)').run(matchId, req.userId, swipedId);
        matched = true;
      }
    }
    res.json({ matched, matchId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDB();
    const matches = db.prepare(`
      SELECT m.id as matchId, m.created_at,
        CASE WHEN m.user1_id = ? THEN m.user2_id ELSE m.user1_id END as partnerId,
        u.name, u.age, u.bio, u.photo
      FROM matches m
      JOIN users u ON u.id = CASE WHEN m.user1_id = ? THEN m.user2_id ELSE m.user1_id END
      WHERE m.user1_id = ? OR m.user2_id = ?
      ORDER BY m.created_at DESC
    `).all(req.userId, req.userId, req.userId, req.userId);
    res.json(matches);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;