const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  session_id: { type: String },
  user_id: { type: String },
  role: { type: String, enum: ['user','bot'], required: true },
  message: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', MessageSchema);
