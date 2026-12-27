const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('./User');

router.use((req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
});

router.get('/', async (req, res) => {
  res.json(await User.findById(req.user.id).select('-password'));
});

router.put('/', async (req, res) => {
  try {
    const { branch, cgpa, backlogs, skills } = req.body;
    res.json(await User.findByIdAndUpdate(req.user.id,
      { branch, cgpa, backlogs, skills },
      { new: true, runValidators: true }).select('-password'));
  } catch {
    res.status(400).json({ message: 'Invalid details' });
  }
});

module.exports = router;