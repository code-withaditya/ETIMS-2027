'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, ThumbsUp, ThumbsDown, Trash2, ExternalLink, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { AiService, ChatMessage } from '@/services/ai.service';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import Link from 'next/link';

const QUICK_CHIPS = [
  "Registration fees?",
  "Important dates?",
  "List technical tracks",
  "Abstract word limit?",
  "Venue & contact?"
];

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState(true);
  const [speechLang, setSpeechLang] = useState<'en' | 'hi'>('en');
  const lastQueryRef = useRef<{ text: string; time: number }>({ text: '', time: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [aiEnabled, setAiEnabled] = useState(true);

  useEffect(() => {
    setAiEnabled(AiService.isAiEnabled());
    const interval = setInterval(() => {
      setAiEnabled(AiService.isAiEnabled());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load chat history from localStorage
  useEffect(() => {
    const history = StorageService.get<ChatMessage[]>(STORE_KEYS.AI_CHAT_HISTORY, []);
    if (history.length > 0) {
      setMessages(history);
    } else {
      // Welcome message
      setMessages([
        {
          id: 'welcome',
          sender: 'bot',
          text: 'Hello! Welcome to ETIMS 2027. How can I help you today?',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, []);

  // Save chat history to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      StorageService.set(STORE_KEYS.AI_CHAT_HISTORY, messages);
    }
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || inputText).trim();
    if (!textToSend || isTyping) return;

    const now = Date.now();
    if (textToSend.toLowerCase() === lastQueryRef.current.text.toLowerCase() && now - lastQueryRef.current.time < 2500) {
      return; // prevent duplicate rapid-fire sends
    }
    lastQueryRef.current = { text: textToSend, time: now };

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputText('');
    setIsTyping(true);

    try {
      const result = await AiService.queryAssistant(textToSend);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: result.text,
        sourceUrl: result.sourceUrl,
        sourceLabel: result.sourceLabel,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);

      if (voiceReplyOn && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const cleanText = result.text.replace(/[*_#|`-]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 0.95;
        utterance.lang = speechLang === 'hi' ? 'hi-IN' : 'en-IN';

        const voices = window.speechSynthesis.getVoices();
        const matchedVoice = voices.find(v => speechLang === 'hi' ? v.lang.toLowerCase().startsWith('hi') : (v.lang.toLowerCase().includes('en') || v.lang.toLowerCase().includes('in')));
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        window.speechSynthesis.speak(utterance);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text: 'An error occurred while retrieving brochure information. Please contact Dr. Atif Hussain directly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const welcome: ChatMessage = {
      id: 'welcome',
      sender: 'bot',
      text: 'Hello! Welcome to ETIMS 2027. How can I help you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([welcome]);
    StorageService.remove(STORE_KEYS.AI_CHAT_HISTORY);
  };

  const handleFeedback = (id: string, fb: 'like' | 'dislike') => {
    setMessages(prev =>
      prev.map(m => (m.id === id ? { ...m, feedback: m.feedback === fb ? undefined : fb } : m))
    );
  };

  if (!aiEnabled) return null;

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999, pointerEvents: 'auto' }}>
      {/* Floating Chat Launcher Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close AI Assistant" : "Open ETIMS 2027 AI Assistant"}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'var(--blue-600)',
            color: '#FFFFFF',
            border: 'none',
            boxShadow: '0 8px 24px rgba(29, 78, 216, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'transform 0.2s ease, background 0.2s ease'
          }}
        >
          {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        </button>
      </div>

      {/* Chatbot Window Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="ETIMS 2027 AI Assistant"
          aria-modal="true"
          style={{
            position: 'fixed',
            bottom: '9.5rem',
            right: '1.25rem',
            width: '380px',
            maxWidth: 'calc(100vw - 2.5rem)',
            height: '520px',
            maxHeight: 'calc(100vh - 12rem)',
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: '0 12px 40px rgba(11, 31, 58, 0.25)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1045,
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: 'var(--navy-900)',
              color: '#FFFFFF',
              padding: '1rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--blue-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Bot size={18} color="#FFFFFF" />
              </div>
               <div>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
                  ETIMS 2027 AI Assistant
                </h3>
                <span style={{ fontSize: '0.6875rem', color: 'var(--amber-500)', fontWeight: 600 }}>
                  Live RAG-Grounded · ETIMS 2027
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              {/* Language Selector Toggle */}
              <button
                type="button"
                onClick={() => setSpeechLang(speechLang === 'en' ? 'hi' : 'en')}
                title="Switch Language (EN / HI)"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.15rem 0.5rem',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                {speechLang === 'en' ? 'EN 🌐' : 'हिंदी 🌐'}
              </button>

              <button
                type="button"
                onClick={() => setVoiceReplyOn(!voiceReplyOn)}
                title={voiceReplyOn ? "Voice Reply ON (Click to mute)" : "Voice Reply OFF (Click to unmute)"}
                style={{ background: 'none', border: 'none', color: voiceReplyOn ? '#60A5FA' : '#94A3B8', cursor: 'pointer', padding: '0.25rem' }}
              >
                {voiceReplyOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                onClick={clearChat}
                title="Clear conversation"
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '0.25rem' }}
              >
                <Trash2 size={16} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: '0.25rem' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Quick Query Chips */}
          <div
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: 'var(--surface-alt)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              gap: '0.375rem',
              overflowX: 'auto',
              whiteSpace: 'nowrap'
            }}
          >
            {QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(chip)}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.25rem 0.65rem',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  color: 'var(--navy-900)',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Message History Region */}
          <div
            aria-live="polite"
            style={{
              flex: 1,
              padding: '1rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.875rem',
              backgroundColor: '#FAFAFA'
            }}
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                    backgroundColor: msg.sender === 'user' ? 'var(--blue-600)' : 'var(--surface)',
                    color: msg.sender === 'user' ? '#FFFFFF' : 'var(--text)',
                    boxShadow: msg.sender === 'user' ? 'none' : 'var(--shadow-sm)',
                    border: msg.sender === 'user' ? 'none' : '1px solid var(--border)',
                    whiteSpace: 'pre-line'
                  }}
                >
                  {msg.text}

                  {/* Clickable Source Citation Link */}
                  {msg.sourceUrl && (
                    <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)', fontSize: '0.75rem' }}>
                      <Link
                        href={msg.sourceUrl}
                        onClick={() => setIsOpen(false)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          color: 'var(--blue-600)',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        <ExternalLink size={12} />
                        Source: {msg.sourceLabel || 'Brochure'}
                      </Link>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.6875rem',
                    color: 'var(--muted)',
                    marginTop: '0.25rem',
                    padding: '0 0.25rem'
                  }}
                >
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'bot' && msg.id !== 'welcome' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'like')}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: msg.feedback === 'like' ? 'var(--green-600)' : 'var(--muted)',
                          padding: '0.1rem'
                        }}
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'dislike')}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: msg.feedback === 'dislike' ? 'var(--red-600)' : 'var(--muted)',
                          padding: '0.1rem'
                        }}
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', animation: 'bounce 1s infinite' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', animation: 'bounce 1s infinite 0.2s' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', animation: 'bounce 1s infinite 0.4s' }} />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            style={{
              padding: '0.75rem',
              backgroundColor: 'var(--surface)',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={isListening ? "Listening... Speak now..." : (speechLang === 'hi' ? "ETIMS 2027 के बारे में पूछें..." : "Ask anything about ETIMS 2027...")}
              aria-label="Message to ETIMS 2027 Assistant"
              style={{
                flex: 1,
                padding: '0.5rem 0.85rem',
                fontSize: '0.875rem',
                border: isListening ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                borderRadius: 'var(--radius-pill)',
                outline: 'none',
                backgroundColor: isListening ? 'var(--blue-50)' : 'var(--surface)'
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (typeof window === 'undefined') return;
                const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                if (!SpeechRecognition) {
                  alert('Speech recognition is not supported in this browser. Please try Chrome or Edge.');
                  return;
                }
                const recognition = new SpeechRecognition();
                recognition.lang = speechLang === 'hi' ? 'hi-IN' : 'en-IN';
                recognition.interimResults = true;
                recognition.maxAlternatives = 1;

                if (isListening) {
                  setIsListening(false);
                  return;
                }

                setIsListening(true);
                setInputText(speechLang === 'hi' ? 'सुन रहा हूँ... बोलिए...' : 'Listening... Speak now...');

                let finalTranscript = '';
                let silenceTimer: NodeJS.Timeout | null = null;

                recognition.onresult = (event: any) => {
                  let interim = '';
                  for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                      finalTranscript += event.results[i][0].transcript;
                    } else {
                      interim += event.results[i][0].transcript;
                    }
                  }

                  const currentOutput = finalTranscript || interim;
                  if (currentOutput) {
                    setInputText(currentOutput);
                  }

                  if (silenceTimer) clearTimeout(silenceTimer);
                  silenceTimer = setTimeout(() => {
                    recognition.stop();
                  }, 1100);
                };

                recognition.onerror = () => {
                  setIsListening(false);
                  setInputText('');
                };

                recognition.onend = () => {
                  setIsListening(false);
                  const cleaned = finalTranscript.trim();
                  if (cleaned) {
                    const noiseWords = ['yeah', 'uh', 'um', 'what', 'with', 'hm', 'ah'];
                    if (cleaned.split(/\s+/).length === 1 && noiseWords.includes(cleaned.toLowerCase())) {
                      setInputText('');
                      return;
                    }
                    setInputText(cleaned);
                    handleSend(cleaned);
                  } else {
                    setInputText('');
                  }
                };

                try {
                  recognition.start();
                } catch {
                  setIsListening(false);
                  setInputText('');
                }
              }}
              title={isListening ? "Listening... Click to stop" : "Voice input (Speak your query in EN or HI)"}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: isListening ? 'var(--red-500)' : 'var(--surface-alt)',
                color: isListening ? '#FFFFFF' : 'var(--navy-900)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setIsListening(false);
                setIsTyping(false);
              }}
              title="Stop Speech & Reset"
              style={{
                padding: '0.4rem 0.75rem',
                backgroundColor: 'var(--red-50)',
                color: 'var(--red-600)',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 750,
                cursor: 'pointer'
              }}
            >
              Stop ⏹
            </button>
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              aria-label="Send message"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: inputText.trim() && !isTyping ? 'var(--blue-600)' : 'var(--border)',
                color: '#FFFFFF',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputText.trim() && !isTyping ? 'pointer' : 'default'
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <style jsx>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
};
