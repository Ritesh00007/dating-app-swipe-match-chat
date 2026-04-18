const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../db');

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age, bio } = req.body;
    if (!email || !password || !name || !age) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const db = getDB();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const id = uuidv4();
    db.prepare('INSERT INTO users (id, email, password, name, age, bio) VALUES (?, ?, ?, ?, ?, ?)').run(id, email, hashed, name, parseInt(age), bio || '');
    const token = jwt.sign({ userId: id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
    res.json({ token, user: { id, email, name, age: parseInt(age), bio: bio || '', photo: '' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Missing email or password' });
    }
    const db = getDB();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, age: user.age, bio: user.bio, photo: user.photo } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});