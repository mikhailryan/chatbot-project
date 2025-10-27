const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const KnowledgeBase = require('../models/KnowledgeBase');

// GET /api/admin/intents -> list intents with responses and questions
router.get('/intents', auth, async (req, res) => {
  try {
    const intents = await KnowledgeBase.find({}).sort({ createdAt: -1 }).lean();
    res.json({ intents });
  } catch (err) {
    console.error('Admin list intents error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/admin/intents -> create intent
router.post('/intents', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const doc = await KnowledgeBase.create({ name, description: description || '', questions: [], responses: [] });
    res.json({ intent: doc });
  } catch (err) {
    console.error('Admin create intent error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/admin/intents/:id -> update intent
router.put('/intents/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const updated = await KnowledgeBase.findByIdAndUpdate(id, { name, description }, { new: true }).lean();
    res.json({ intent: updated });
  } catch (err) {
    console.error('Admin update intent error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/admin/intents/:id -> delete intent
router.delete('/intents/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await KnowledgeBase.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    console.error('Admin delete intent error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST response to intent
router.post('/intents/:id/responses', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { response } = req.body;
    if (!response) return res.status(400).json({ message: 'Response text required' });
    const intent = await KnowledgeBase.findById(id);
    if (!intent) return res.status(404).json({ message: 'Intent not found' });
    if (!intent.responses) intent.responses = [];
    if (intent.responses.includes(response)) return res.status(200).json({ message: 'Already exists' });
    intent.responses.push(response);
    await intent.save();
    res.json({ response: response });
  } catch (err) {
    console.error('Admin add response error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE response
router.delete('/responses/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    // id here is response id? We store responses as array; client should send intentId and response text or index.
    // For simplicity, accept query params intentId & responseText
    const { intentId, responseText } = req.query;
    if (!intentId || !responseText) return res.status(400).json({ message: 'intentId and responseText required' });
    const intent = await KnowledgeBase.findById(intentId);
    if (!intent) return res.status(404).json({ message: 'Intent not found' });
    intent.responses = (intent.responses || []).filter(r => r !== responseText);
    await intent.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Admin delete response error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST question variation
router.post('/intents/:id/questions', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { question } = req.body;
    if (!question) return res.status(400).json({ message: 'Question text required' });
    const intent = await KnowledgeBase.findById(id);
    if (!intent) return res.status(404).json({ message: 'Intent not found' });
    intent.questions = Array.from(new Set([...(intent.questions || []), question]));
    await intent.save();
    res.json({ question });
  } catch (err) {
    console.error('Admin add question error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE question
router.delete('/questions/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { intentId } = req.query;
    if (!intentId) return res.status(400).json({ message: 'intentId required' });
    const intent = await KnowledgeBase.findById(intentId);
    if (!intent) return res.status(404).json({ message: 'Intent not found' });
    intent.questions = (intent.questions || []).filter(q => q !== id);
    await intent.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Admin delete question error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
