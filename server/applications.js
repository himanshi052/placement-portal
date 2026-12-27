const router = require('express').Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./User');

const schema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  drive: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive' },
  status: { type: String, default: 'Applied' }
});
schema.index({ student: 1, drive: 1 }, { unique: true });
const Application = mongoose.model('Application', schema);

router.use((req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
});

router.post('/:driveId', async (req, res) => {
  try {
    const s = await User.findById(req.user.id);
    const d = await mongoose.model('Drive').findById(req.params.driveId);
    const ok = d && s.cgpa >= d.minCgpa && s.backlogs <= d.maxBacklogs && d.branches.includes(s.branch);
    if (!ok) return res.status(403).json({ message: 'You are not eligible' });
    await Application.create({ student: s._id, drive: d._id });
    res.status(201).json({ message: 'Applied' });
  } catch {
    res.status(400).json({ message: 'Already applied or invalid drive' });
  }
});

router.get('/', async (req, res) => {
  res.json(await Application.find({ student: req.user.id }).populate('drive', 'company role').lean());
});

module.exports = router;