const Message = require('../models/Message');
const Feedback = require('../models/Feedback');

async function saveMessage({ sessionId = null, userId = null, role = 'user', message = '' }) {
  const msg = new Message({ session_id: sessionId || userId || null, user_id: userId, role, message });
  const res = await msg.save();
  return res;
}

async function getConversation({ sessionId = null, userId = null, limit = 100 }) {
  let query = {};
  if (sessionId) query.session_id = sessionId;
  else if (userId) query.user_id = userId;
  const rows = await Message.find(query).sort({ created_at: 1 }).limit(limit).lean();
  return rows;
}

async function saveFeedback({ user = null, message = '' }) {
  const fb = new Feedback({ user, message });
  const res = await fb.save();
  return res;
}

module.exports = { saveMessage, getConversation, saveFeedback };
