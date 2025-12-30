import React, { useState, useRef, useEffect } from 'react';
import api from '../../api/axiosConfig';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import VoiceInput from './VoiceInput';

// Typewriter effect for streaming AI replies
const TypewriterText = ({ text, speed = 30 }) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <>{displayText}</>;
};

const ChatBox = () => {
  const [messages, setMessages] = useState([
    { id: 0, sender: 'ai', text: "Hello. I'm Nebo." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState(null);

  const { changeMood, currentTheme } = useTheme();
  const { currentUser } = useAuth();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleVoiceTranscript = (transcript) => {
    setInput(transcript);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await api.post('/chat', {
        message: userMsg.text,
        uid: currentUser ? currentUser.uid : 'guest'
      });

      const { response: aiText, mood } = response.data;
      const aiId = Date.now();
      const aiMessage = { id: aiId, sender: 'ai', text: aiText, mood };
      setTypingMessageId(aiId);
      setMessages((prev) => [...prev, aiMessage]);
      changeMood(mood);
    } catch (error) {
      setMessages((prev) => [...prev, { id: Date.now(), sender: 'ai', text: "I'm having trouble connecting. Let's try again in a moment." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-full w-full rounded-3xl overflow-hidden shadow-xl border backdrop-blur-xl transition-all duration-1000 ${currentTheme.glass}`}>
      {/* Header */}
      <div className={`p-4 border-b ${currentTheme.glass.split(' ')[1]} flex items-center justify-between`}>
        <span className={`text-sm font-bold uppercase tracking-wider opacity-60 ${currentTheme.text}`}>Session Active</span>
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
              msg.sender === 'user'
                ? `${currentTheme.accent} text-white rounded-br-none`
                : 'bg-white/80 text-gray-800 rounded-bl-none border border-white/50'
            }`}>
              {msg.sender === 'ai' && msg.id === typingMessageId ? (
                <TypewriterText text={msg.text} speed={30} />
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs opacity-50 ml-4">
            <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-75"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-150"></div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className={`p-4 border-t ${currentTheme.glass.split(' ')[1]}`}>
        <div className="relative flex items-center gap-2">
          <VoiceInput onTranscript={handleVoiceTranscript} />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your thoughts..."
            className={`flex-1 pl-5 pr-24 py-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-opacity-50 transition-all shadow-inner ${currentTheme.input}`}
          />
          <button
            type="submit"
            disabled={isLoading}
            className={`absolute right-2 px-6 py-2 rounded-lg font-bold text-xs text-white uppercase tracking-wide transition-transform active:scale-95 ${currentTheme.accent}`}
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox;
