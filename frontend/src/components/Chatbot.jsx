import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Brain, MessageSquare } from 'lucide-react';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      sender: 'ai', 
      text: 'Hello. I am Neo Onco, your clinical neuro-radiology and neuro-oncology AI assistant. How may I assist you with your brain MRI scans, tumor classifications, or diagnostic questions today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    "Glioma vs Meningioma",
    "How does Grad-CAM work?",
    "MRI precautions & next steps",
    "Pituitary adenoma symptoms"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendPrompt = (promptText) => {
    sendMessage(promptText);
  };

  const sendMessage = async (userMessageText) => {
    const textToSend = userMessageText || input;
    if (!textToSend.trim() || loading) return;

    const newHistory = [...messages, { sender: 'user', text: textToSend }];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      // Format chat history for multi-turn contextual reasoning (start from first user turn)
      const formattedHistory = newHistory.slice(0, -1).reduce((acc, m) => {
        if (m.sender === 'user') {
          acc.push({ role: 'user', text: m.text });
        } else if (m.sender === 'ai' && acc.length > 0) {
          acc.push({ role: 'model', text: m.text });
        }
        return acc;
      }, []);

      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: textToSend, 
          history: formattedHistory,
          hasImage: false 
        })
      });
      const data = await response.json();
      if (data.status === 'success') {
        setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { sender: 'system', text: "The assistant connection experienced a temporary disruption." }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'system', text: "Unable to reach the assistant service. Please verify that the backend server is running on port 8000." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!isOpen) {
    return (
      <button 
        className="neoonco-floating-sphere"
        onClick={() => setIsOpen(true)}
        title="Open Neo Onco Assistant"
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div className="glass-panel neoonco-chat-window">
      {/* Header */}
      <div style={{ 
        padding: '1.1rem 1.35rem', 
        borderBottom: '1px solid var(--border-glass)', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        background: 'rgba(15, 22, 42, 0.92)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Brain size={20} color="var(--accent-cyan)" />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: '#ffffff' }}>
              Neo Onco AI
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 500 }}>
              Clinical Neuro-Radiology Assistant
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsOpen(false)} 
          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Quick Prompts */}
      <div style={{ padding: '0.65rem 0.85rem', background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-glass)', display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendPrompt(q)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-glass)',
              color: 'var(--text-secondary)',
              padding: '0.25rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.725rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-blue)'; e.currentTarget.style.color = '#ffffff'; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border-glass)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div style={{ flex: 1, padding: '1.15rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            style={{ 
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', 
              maxWidth: '85%', 
              background: msg.sender === 'user' 
                ? 'linear-gradient(135deg, #0284c7, #6366f1)' 
                : msg.sender === 'system' 
                ? 'rgba(244, 63, 94, 0.15)' 
                : 'rgba(255, 255, 255, 0.06)', 
              color: '#ffffff', 
              padding: '0.75rem 1rem', 
              borderRadius: '14px', 
              borderBottomRightRadius: msg.sender === 'user' ? 2 : '14px', 
              borderBottomLeftRadius: msg.sender === 'ai' ? 2 : '14px', 
              border: `1px solid ${msg.sender === 'user' ? 'transparent' : 'var(--border-glass)'}`,
              fontSize: '0.875rem', 
              lineHeight: '1.55', 
              whiteSpace: 'pre-wrap'
            }}
          >
            {msg.text}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--accent-blue)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontStyle: 'italic', padding: '0.4rem 0' }}>
            <Sparkles size={14} className="nav-brand-icon" /> Neo Onco is analyzing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={handleFormSubmit} style={{ padding: '0.85rem', borderTop: '1px solid var(--border-glass)', display: 'flex', gap: '0.5rem', background: 'rgba(9, 13, 24, 0.9)' }}>
        <input 
          type="text" 
          placeholder="Ask Neo Onco anything about MRI scans, tumor types..." 
          className="stellar-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{ flex: 1, padding: '0.65rem 0.85rem' }}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || loading} 
          className="stellar-btn"
          style={{ padding: '0 1rem', width: 'auto', borderRadius: '10px' }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
