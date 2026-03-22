import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, ChevronRight, MessageSquare, Lightbulb, CheckCircle, RefreshCcw, Sparkles, Home, ArrowLeft } from 'lucide-react';
import questionsData from './data/questions.json';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind class merging
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Typing Indicator Component
const TypingIndicator = () => (
  <div className="flex space-x-1 p-2 bg-white rounded-2xl w-fit shadow-sm border border-slate-100">
    <motion.div className="w-2 h-2 bg-blue-500 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
    <motion.div className="w-2 h-2 bg-blue-500 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
    <motion.div className="w-2 h-2 bg-blue-500 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
  </div>
);

// Message Bubble Component
const MessageBubble = ({ message, isLast }) => {
  const isBot = message.sender === 'bot';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(
        "flex w-full mb-4",
        isBot ? "justify-start" : "justify-end"
      )}
    >
      <div className={cn(
        "max-w-[80%] px-4 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed",
        isBot ? "bg-white text-slate-800 border border-slate-100 rounded-tl-none" : "bg-blue-600 text-white rounded-tr-none"
      )}>
        {message.text}
      </div>
    </motion.div>
  );
};

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' or 'chat'
  const [category, setCategory] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const chatEndRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const addBotMessage = (text, delay = 1000) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now(), sender: 'bot', text }]);
      setIsTyping(false);
    }, delay);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text }]);
  };

  const startInterview = (selectedCat) => {
    setCategory(selectedCat);
    setView('chat');
    setMessages([]);
    setCurrentQuestionIndex(0);
    
    // Initial bot sequence
    const greeting = `Great! Let's practice some ${selectedCat} questions. 🚀`;
    const firstQ = questionsData[selectedCat][0];
    setCurrentQuestion(firstQ);

    setIsTyping(true);
    setTimeout(() => {
      setMessages([{ id: Date.now(), sender: 'bot', text: greeting }]);
      setTimeout(() => {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: firstQ.question }]);
        setIsTyping(false);
      }, 1000);
    }, 500);
  };

  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < questionsData[category].length) {
      setCurrentQuestionIndex(nextIndex);
      const nextQ = questionsData[category][nextIndex];
      setCurrentQuestion(nextQ);
      addUserMessage("Next Question ➜");
      addBotMessage(nextQ.question);
    } else {
      addUserMessage("Next Question ➜");
      addBotMessage("That's all for now in this category! Why not try another one? 😊");
    }
  };

  const handleShowHint = () => {
    if (!currentQuestion) return;
    addUserMessage("Show Hint 💡");
    addBotMessage(`Hint: ${currentQuestion.hint}`);
  };

  const handleShowAnswer = () => {
    if (!currentQuestion) return;
    addUserMessage("Show Answer ✅");
    addBotMessage(currentQuestion.answer);
  };

  const handleExplainMore = async () => {
    if (!currentQuestion) return;
    addUserMessage("Explain More ✨");
    setIsTyping(true);
    
    // Simulating AI response for explain more
    // In a real app, this would be a fetch call to an API
    setTimeout(() => {
      const detailedExplanation = `The concept here involves ${currentQuestion.question.split(' ').slice(0, 3).join(' ')}... To dive deeper, you should understand that browsers interpret these tags to create the DOM structure. For example, if you use semantic tags, engines like Google can rank your content better because they know exactly which part is the article and which is the footer.`;
      addBotMessage(`[AI Insight]: ${detailedExplanation}`);
      setIsTyping(false);
    }, 1500);
  };

  const handleGenerateAnother = () => {
    if (!currentQuestion) return;
    addUserMessage("Generate Another Question 🪄");
    setIsTyping(true);
    
    setTimeout(() => {
      const extraQ = {
        question: `How does ${category} handle specific edge cases like memory leaks or performance bottlenecks?`,
        hint: "Think about reference counts or DOM manipulation overhead.",
        answer: "This varies but usually involves avoiding recursive logic without exit conditions or batching DOM updates."
      };
      setCurrentQuestion(extraQ);
      addBotMessage(`[AI Generated]: ${extraQ.question}`);
      setIsTyping(false);
    }, 1500);
  };

  const resetInterview = () => {
    setView('landing');
    setCategory(null);
    setMessages([]);
    setCurrentQuestion(null);
  };

  if (view === 'landing') {
    return (
      <div className="min-h-screen chat-gradient flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-lg p-8 rounded-3xl shadow-2xl max-w-md w-full text-center"
        >
          <div className="mb-6 inline-flex p-4 bg-blue-100 rounded-full text-blue-600">
            <Sparkles size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Frontend Coach 🚀</h1>
          <p className="text-slate-600 mb-8">Master your next interview with guided practice and AI-powered insights.</p>
          
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(questionsData).map((cat) => (
              <button
                key={cat}
                onClick={() => startInterview(cat)}
                className="group relative flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative font-semibold text-slate-700 group-hover:text-blue-600">{cat}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar - Desktop */}
      <div className="hidden md:flex w-64 bg-white border-r border-slate-200 p-6 flex-col">
        <button 
          onClick={resetInterview}
          className="flex items-center space-x-2 text-slate-400 hover:text-slate-600 transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </button>
        
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Category</h2>
          <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
            {category}
          </div>
          
          <div className="mt-12 space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 italic text-slate-500 text-sm">
              "Practice makes perfect. Don't be afraid to click 'Explain More' if you're stuck!"
            </div>
          </div>
        </div>
        
        <div className="text-xs text-slate-300">
          Frontend Interview Coach v1.0
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-slate-50 relative">
        {/* Header - Mobile */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
          <button onClick={resetInterview} className="text-slate-500"><Home size={24} /></button>
          <h2 className="font-bold text-slate-800">{category} Prep</h2>
          <div className="w-6" />
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg, idx) => (
              <MessageBubble key={msg.id} message={msg} isLast={idx === messages.length - 1} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Action Controls */}
        <div className="p-4 md:p-8 bg-white/80 backdrop-blur-md border-t border-slate-100">
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              <ActionButton icon={<Lightbulb size={18} />} label="Hint" onClick={handleShowHint} color="bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100" />
              <ActionButton icon={<CheckCircle size={18} />} label="Answer" onClick={handleShowAnswer} color="bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100" />
              <ActionButton icon={<Sparkles size={18} />} label="Explain More" onClick={handleExplainMore} color="bg-violet-50 text-violet-600 border-violet-100 hover:bg-violet-100" />
              <ActionButton icon={<RefreshCcw size={18} />} label="Generate Extra" onClick={handleGenerateAnother} color="bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100" />
            </div>
            
            <button 
              onClick={handleNextQuestion}
              className="w-full flex items-center justify-center space-x-2 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
            >
              <span>Next Question</span>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub-component for buttons
const ActionButton = ({ icon, label, onClick, color }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center space-x-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all active:scale-95",
      color
    )}
  >
    {icon}
    <span>{label}</span>
  </button>
);
