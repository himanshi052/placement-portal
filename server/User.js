const mongoose = require('mongoose');

module.exports = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  branch: String,
  cgpa: { type: Number, min: 0, max: 10 },
  backlogs: { type: Number, min: 0 },
  skills: [String]
}));