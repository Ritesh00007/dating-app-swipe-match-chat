const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db');
const authMiddleware = require('../middleware/auth');

router.get('/:matchId/messages', authMiddleware, (req, res) => {
  try {
    const { matchId } = req.params;
    const db = getDB();
    const match = db.prepare('SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)').get(matchId, req.userId, req.userId);
    if (!match) return res.status(403).json({ error: 'Not authorized' });
    const messages = db.prepare('SELECT m.*, u.name as senderName FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.match_id = ? ORDER BY m.created_at ASC').all(matchId);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:matchId/messages', authMiddleware, (req, res) => {
  try {
    const { matchId } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: 'Empty message' });
    const db = getDB();
    const match = db.prepare('SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)').get(matchId, req.userId, req.userId);
    if (!match) return res.status(403).json({ error: 'Not authorized' });
    const id = uuidv4();
    db.prepare('INSERT INTO messages (id, match_id, sender_id, content) VALUES (?, ?, ?, ?)').run(id, matchId, req.userId, content.trim());
    const message = db.prepare('SELECT m.*, u.name as senderName FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.id = ?').get(id);
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;