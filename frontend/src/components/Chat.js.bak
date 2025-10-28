import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";

function Chat() {
  const { token, user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // If user is logged in, load conversation history on mount
  useEffect(() => {
    let mounted = true;
    const loadHistory = async () => {
      if (!token) return; // guests have no saved history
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
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '20px auto', fontFamily: 'Arial' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>School Chatbot</h2>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: 12 }}>Signed in as {user.username}</span>
              <button onClick={() => logout()} style={{ marginRight: 8 }}>Logout</button>
            </>
            ) : (
            <>
              <Link to="/login" style={{ marginRight: 8 }}>Sign In</Link>
              <Link to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
      <div style={{ border: '1px solid #ccc', padding: 10, height: 400, overflowY: 'auto', marginBottom: 10 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '6px 0' }}>
            <strong>{msg.sender === 'user' ? 'You: ' : 'Bot: '}</strong>
            {msg.text}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{ flex: 1, padding: 8 }}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage} style={{ padding: '8px 16px' }} disabled={!input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}

export default Chat;