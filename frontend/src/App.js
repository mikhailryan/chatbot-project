import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import Chat from "./components/Chat";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          {/* Default route goes straight to Chat so guests can start chatting immediately */}
          <Route path="/" element={<Chat />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
