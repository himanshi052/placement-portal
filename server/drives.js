const router = require('express').Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./User');

const Drive = mongoose.model('Drive', new mongoose.Schema({
  company: { type: String, required: true },
  role: String,
  minCgpa: { type: Number, default: 0 },
  maxBacklogs: { type: Number, default: 0 },
  branches: [String]
}));

router.use((req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
});

router.post('/', async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admins only' });
  try {
    res.status(201).json(await Drive.create(req.body));
  } catch {
    res.status(400).json({ message: 'Invalid drive details' });
  }
});

router.get('/', async (req, res) => {
  const s = await User.findById(req.user.id);
  const drives = await Drive.find().lean();
  res.json(drives.map(d => ({
    ...d,
    eligible: s.cgpa >= d.minCgpa && s.backlogs <= d.maxBacklogs && d.branches.includes(s.branch)
  })));
});

module.exports = router;