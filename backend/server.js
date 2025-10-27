const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { getChatbotReply } = require("./chatbotLogic");
const authRoutes = require("./routes/auth");
// sqlite removed; using MongoDB only
const auth = require("./middleware/auth");

// Load environment variables
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const { connectMongoDB } = require('./config/db');

// Connect to databases
let db;

// Start both DB connections then start the server to avoid race conditions
async function startServer() {
  try {
    await connectMongoDB();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Routes
app.use('/api/auth', authRoutes);

// Chat routes (moved to router)
const chatRoutes = require('./routes/chat');
app.use('/api/chat', chatRoutes);

// Admin routes (manage knowledge base)
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

// Chat service (persist messages)
const chatService = require('./services/chatService');

// Feedback endpoint uses chatService to persist feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { user, message } = req.body;
    await chatService.saveFeedback({ user, message });
    res.json({ success: true });
  } catch (err) {
    console.error('Feedback error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Kick off startup
startServer();
