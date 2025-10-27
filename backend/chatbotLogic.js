const natural = require('natural');
const stringSimilarity = require('string-similarity');
const Filter = require('bad-words');

// Initialize profanity filter
const filter = new Filter();

// We'll load the knowledge base from MongoDB using the KnowledgeBase model.
const KnowledgeBase = require('./models/KnowledgeBase');
let kbCache = null; // cached array of { questions, responses, context }

async function loadKnowledgeBase() {
  if (kbCache) return kbCache;
  const docs = await KnowledgeBase.find({}).lean();
  // Normalize docs into entries with questions array and responses array
  kbCache = docs.map(d => ({ questions: d.questions || [], responses: d.responses || [], context: d.context || d.name || '' }));
  return kbCache;
}

// Session storage for conversation context
const sessions = new Map();

const INAPPROPRIATE_RESPONSE = "I aim to be helpful and respectful. Please rephrase your question appropriately.";
const FALLBACK_RESPONSES = [
  "I'm not quite sure about that. Could you rephrase your question?",
  "I don't have that information yet. Would you like to know about something else?",
  "I'm still learning! Please contact the admin for more detailed information.",
  "That's an interesting question, but it's a bit outside my knowledge. Can I help you with something else?"
];

async function getChatbotReply(userMessage, sessionId = null) {
  // Handle empty messages
  if (!userMessage) return FALLBACK_RESPONSES[0];

  // Check for inappropriate content
  if (filter.isProfane(userMessage)) {
    return INAPPROPRIATE_RESPONSE;
  }

  // Normalize input
  const normalized = userMessage.toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!normalized) return FALLBACK_RESPONSES[0];

  // Get session context if available
  const sessionContext = sessionId ? (sessions.get(sessionId) || {}) : {};
  const prevContext = sessionContext.context;

  // Load KB from DB
  const knowledgeBase = await loadKnowledgeBase();

  // Find best matching response using multiple methods
  const matches = [];

  // Try exact matches first
  for (let entry of knowledgeBase) {
    for (let question of entry.questions) {
      if (normalized === question.toLowerCase()) {
        updateSession(sessionId, entry.context);
        // pick first response if available
        return (entry.responses && entry.responses[0]) || FALLBACK_RESPONSES[0];
      }
    }
  }

  // Calculate similarity scores for each question variation
  for (let entry of knowledgeBase) {
    for (let question of entry.questions) {
      // String similarity score
      const simScore = stringSimilarity.compareTwoStrings(normalized, question.toLowerCase());
      
      // Natural language similarity score
      const jaroScore = natural.JaroWinklerDistance(normalized, question.toLowerCase());
      
      // Keyword matching score
      const tokenizer = new natural.WordTokenizer();
      const userWords = tokenizer.tokenize(normalized);
      const faqWords = tokenizer.tokenize(question.toLowerCase());
      const commonWords = faqWords.filter(w => userWords.includes(w)).length;
      const keywordScore = faqWords.length > 0 ? commonWords / faqWords.length : 0;

      // Context boost
      const contextBoost = entry.context === prevContext ? 0.1 : 0;

      // Combined score with weights
      const totalScore = (simScore * 0.4) + (jaroScore * 0.3) + (keywordScore * 0.3) + contextBoost;

      matches.push({
        score: totalScore,
        // choose first response
        answer: (entry.responses && entry.responses[0]) || null,
        context: entry.context
      });
    }
  }

  // Sort matches by score
  matches.sort((a, b) => b.score - a.score);

  // If we have a good match, use it
  if (matches.length > 0 && matches[0].score >= 0.6) {
    updateSession(sessionId, matches[0].context);
    return matches[0].answer || FALLBACK_RESPONSES[0];
  }

  // Return random fallback response
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
}

// Helper function to update session context
function updateSession(sessionId, context) {
  if (!sessionId) return;
  
  sessions.set(sessionId, {
    context,
    timestamp: Date.now()
  });

  // Clean up old sessions (older than 30 minutes)
  const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  for (const [id, session] of sessions.entries()) {
    if (Date.now() - session.timestamp > SESSION_TIMEOUT) {
      sessions.delete(id);
    }
  }
}

function clearKnowledgeBaseCache() {
  kbCache = null;
}

module.exports = { getChatbotReply, loadKnowledgeBase, clearKnowledgeBaseCache };
