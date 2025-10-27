const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  user: { type: String },
  message: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Feedback', FeedbackSchema);
