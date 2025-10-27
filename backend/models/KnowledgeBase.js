const mongoose = require('mongoose');

const KnowledgeBaseSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  context: { type: String },
  questions: [{ type: String }],
  responses: [{ type: String }],
  description: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('KnowledgeBase', KnowledgeBaseSchema);
