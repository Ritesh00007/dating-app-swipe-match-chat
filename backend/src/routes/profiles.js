const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/me', authMiddleware, (req, res) => {
  try {
    const db = getDB();
    const user = db.prepare('SELECT id, email, name, age, bio, photo FROM users WHERE id = ?').get(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/me', authMiddleware, (req, res) => {
  try {
    const { name, age, bio } = req.body;
    const db = getDB();
    db.prepare('UPDATE users SET name = ?, age = ?, bio = ? WHERE id = ?').run(name, parseInt(age), bio, req.userId);
    const user = db.prepare('SELECT id, email, name, age, bio, photo FROM users WHERE id = ?').get(req.userId);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/me/photo', authMiddleware, upload.single('photo'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const photoUrl = `/uploads/${req.file.filename}`;
    const db = getDB();
    db.prepare('UPDATE users SET photo = ? WHERE id = ?').run(photoUrl, req.userId);
    res.json({ photo: photoUrl });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/feed', authMiddleware, (req, res) => {
  try {
    const db = getDB();
    const swiped = db.prepare('SELECT swiped_id FROM swipes WHERE swiper_id = ?').all(req.userId).map(r => r.swiped_id);
    const excludeIds = [req.userId, ...swiped];
    const placeholders = excludeIds.map(() => '?').join(',');
    const users = db.prepare(`SELECT id, name, age, bio, photo FROM users WHERE id NOT IN (${placeholders}) ORDER BY RANDOM() LIMIT 20`).all(...excludeIds);
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;