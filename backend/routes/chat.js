const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { getChatbotReply } = require('../chatbotLogic');
const chatService = require('../services/chatService');

// POST /api/chat  -> expects { message, sessionId }
// Use optionalAuth so guests may call this endpoint (their messages won't be persisted)
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { message, sessionId = null } = req.body;
    if (!message) return res.status(400).json({ reply: 'No message provided.' });

    // If user is authenticated, persist both user and bot messages. Guests receive a reply but
    // their messages are not saved (no personalization/history).
    const isAuthenticated = !!req.user && !!req.user.id;

    if (isAuthenticated) {
      await chatService.saveMessage({ sessionId, userId: req.user.id, role: 'user', message });
    }

    // Get reply from chatbot logic (pass sessionId for context if available)
    const reply = await getChatbotReply(message, sessionId || (isAuthenticated ? req.user.id : null));

    if (isAuthenticated) {
      await chatService.saveMessage({ sessionId, userId: req.user.id, role: 'bot', message: reply });
    }

    res.json({ reply });
  } catch (err) {
    console.error('Chat route error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/chat/history?sessionId=...&limit=...
// Conversation history is only available to authenticated users
router.get('/history', auth, async (req, res) => {
  try {
    const { sessionId = null, limit = 100 } = req.query;
    const history = await chatService.getConversation({ sessionId, userId: req.user.id, limit: Number(limit) });
    res.json({ history });
  } catch (err) {
    console.error('Chat history error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
