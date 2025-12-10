import React, { useState, useEffect, useRef } from 'react';
import { createChatSession } from '../services/geminiService';
import { ChatbotLogo } from './ChatbotLogo';
import { Send, X, MessageSquare, Loader2, Sparkles, User, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hi! I\'m your BizGenie Assistant. How can I help you optimize your business today?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat session on mount
    const session = createChatSession();
    setChatSession(session);
  }, []);

  useEffect(() => {
    // Auto scroll to bottom
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !chatSession) return;

    const userMsg = input;
    setInput('');
    
    // Add User Message
    setMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
    setIsTyping(true);

    try {
      const result = await chatSession.sendMessage({ message: userMsg });
      const responseText = result.text;
      
      setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: new Date() }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "❌ Sorry, I encountered an error connecting to the server.", timestamp: new Date() }]);
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="pointer-events-auto bg-surface-0 dark:bg-surface-800 w-[90vw] md:w-[400px] h-[500px] rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600 to-secondary-500 p-4 flex items-center justify-between text-white">
               <div className="flex items-center gap-3">
                   <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-sm">
                       <ChatbotLogo className="h-6 w-6" />
                   </div>
                   <div>
                       <h3 className="font-bold text-sm">BizGenie Assistant</h3>
                       <div className="flex items-center gap-1.5 opacity-80">
                           <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></span>
                           <span className="text-xs">Online</span>
                       </div>
                   </div>
               </div>
               <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition"
               >
                   <Minimize2 size={18} />
               </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-50 dark:bg-surface-900/50">
                {messages.map((msg, idx) => (
                    <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
                            msg.role === 'user' 
                            ? 'bg-primary-600 text-white rounded-br-none' 
                            : 'bg-white dark:bg-surface-700 text-text-light-primary dark:text-white rounded-bl-none border border-surface-200 dark:border-surface-600'
                        }`}>
                            {msg.role === 'model' && (
                                <div className="flex items-center gap-2 mb-1 opacity-50 text-xs font-semibold">
                                    <Sparkles size={10} /> AI Assistant
                                </div>
                            )}
                            <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>
                            <div className={`text-[10px] mt-1 text-right ${msg.role === 'user' ? 'text-primary-200' : 'text-text-light-muted'}`}>
                                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                        </div>
                    </motion.div>
                ))}
                
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-surface-700 rounded-2xl rounded-bl-none p-4 border border-surface-200 dark:border-surface-600 shadow-sm flex gap-1 items-center">
                            <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-75"></span>
                            <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-150"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 bg-surface-0 dark:bg-surface-800 border-t border-surface-200 dark:border-surface-700 flex gap-2">
                <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about your business..."
                    className="flex-1 bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-600 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-text-light-primary dark:text-white"
                />
                <button 
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="p-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition shadow-lg shadow-primary-500/20"
                >
                    <Send size={18} />
                </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto h-16 w-16 bg-surface-0 dark:bg-surface-800 rounded-full shadow-2xl border-2 border-primary-500/20 flex items-center justify-center relative group"
      >
          <div className="absolute inset-0 bg-primary-500/10 rounded-full animate-ping opacity-20 group-hover:opacity-40"></div>
          {isOpen ? <X className="text-primary-600 dark:text-primary-400" size={28} /> : <ChatbotLogo className="h-10 w-10" />}
          
          {!isOpen && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-error-500 border-2 border-white"></span>
            </span>
          )}
      </motion.button>
    </div>
  );
};