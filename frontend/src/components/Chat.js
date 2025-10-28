import React, { useState, useEffect, useRef } from "react";
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  AppBar,
  Toolbar,
  Link,
  IconButton,
  CircularProgress,
  Fade,
} from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';

function Chat() {
  const { token, user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // If user is logged in, load conversation history on mount
  useEffect(() => {
    let mounted = true;
    const loadHistory = async () => {
      if (!token) return; // guests have no saved history
      setLoading(true);
      try {
        const res = await fetch('/api/chat/history?limit=200', {
          headers: { 'x-auth-token': token }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        // map DB rows to UI messages
        const mapped = (data.history || []).map(row => ({ sender: row.role === 'user' ? 'user' : 'bot', text: row.message }));
        // Merge persisted history with any in-memory messages without losing the current session
        setMessages(prev => {
          // filter out any history messages that already exist in prev (by text+sender)
          const uniqHistory = mapped.filter(h => !prev.some(p => p.sender === h.sender && p.text === h.text));
          return [...uniqHistory, ...prev];
        });
      } catch (err) {
        // ignore — keep guest mode offline
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadHistory();
    return () => { mounted = false; };
  }, [token]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['x-auth-token'] = token;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: input }),
      });

      const data = await res.json();
      const botMessage = { sender: 'bot', text: data.reply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const botMessage = { sender: 'bot', text: 'Server unreachable.' };
      setMessages((prev) => [...prev, botMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static" color="primary" elevation={1}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" component="div">
            School Chatbot
          </Typography>
          <Box>
            {user ? (
              <>
                <Typography variant="body2" component="span" sx={{ mr: 2 }}>
                  Signed in as {user.username}
                </Typography>
                <Button color="inherit" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" component={RouterLink} to="/login" sx={{ mr: 1 }}>
                  Sign In
                </Button>
                <Button color="inherit" component={RouterLink} to="/signup">
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ flex: 1, display: 'flex', flexDirection: 'column', py: 2 }}>
        <Paper
          elevation={2}
          sx={{
            flex: 1,
            mb: 2,
            p: 2,
            overflowY: 'auto',
            bgcolor: 'grey.50',
            position: 'relative',
          }}
        >
          {messages.map((msg, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                mb: 1,
              }}
            >
              <Paper
                elevation={1}
                sx={{
                  p: 1.5,
                  maxWidth: '70%',
                  bgcolor: msg.sender === 'user' ? 'primary.main' : 'white',
                  color: msg.sender === 'user' ? 'white' : 'text.primary',
                  borderRadius: msg.sender === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                }}
              >
                <Typography variant="body1">{msg.text}</Typography>
              </Paper>
            </Box>
          ))}
          <div ref={messagesEndRef} />
          <Fade in={loading}>
            <CircularProgress
              size={40}
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                marginLeft: '-20px',
              }}
            />
          </Fade>
        </Paper>

        <Paper elevation={2} sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
            <IconButton
              color="primary"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
            >
              <SendIcon />
            </IconButton>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default Chat;