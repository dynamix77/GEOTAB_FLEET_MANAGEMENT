/**
 * Fox Fuel AI Assistant - Chat Window Component
 *
 * Full-featured chat interface with:
 * - Draggable header
 * - Message history with auto-scroll
 * - Quick suggestion buttons
 * - Loading states
 * - Context display
 * - Markdown-like message formatting
 */

import { useState, useRef, useEffect } from 'react';

// Message bubble component
function MessageBubble({ message, isUser }) {
  // Simple markdown-like formatting
  const formatMessage = (text) => {
    if (!text) return '';

    // Convert **bold** to <strong>
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Convert bullet points
    formatted = formatted.replace(/^- (.+)$/gm, '<li>$1</li>');
    if (formatted.includes('<li>')) {
      formatted = formatted.replace(/(<li>.*<\/li>)/gs, '<ul class="list-disc pl-4 my-2">$1</ul>');
    }

    // Convert newlines to breaks
    formatted = formatted.replace(/\n/g, '<br />');

    return formatted;
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div
        className={`
          max-w-[85%] px-4 py-3 rounded-xl
          ${isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-gray-100 text-gray-800 rounded-bl-sm'
          }
        `}
      >
        <div
          className="text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
        />
        {message.timestamp && (
          <div className={`text-[10px] mt-1 ${isUser ? 'text-blue-200' : 'text-gray-400'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </div>
  );
}

// Loading indicator
function TypingIndicator() {
  return (
    <div className="flex justify-start mb-3">
      <div className="bg-gray-100 px-4 py-3 rounded-xl rounded-bl-sm">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

// Suggestion buttons
function SuggestionButtons({ suggestions, onSelect }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-4 py-2 bg-gray-50 border-t border-gray-100">
      {suggestions.map((suggestion, index) => (
        <button
          key={index}
          onClick={() => onSelect(suggestion)}
          className="
            px-3 py-1.5 text-xs font-medium
            bg-orange-500 text-white rounded-full
            hover:bg-orange-600 transition-colors
            shadow-sm hover:shadow
          "
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}

export default function AssistantChat({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  isLoading,
  suggestions,
  currentContext
}) {
  const [input, setInput] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current && !isMinimized) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isMinimized]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (!isLoading) {
      onSendMessage(suggestion);
    }
  };

  const handleKeyDown = (e) => {
    // Submit on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!isOpen) return null;

  // Minimized state
  if (isMinimized) {
    return (
      <div
        className="
          fixed bottom-5 right-5 z-[9999]
          bg-blue-600 text-white
          px-4 py-2 rounded-full shadow-lg
          flex items-center gap-2 cursor-pointer
          hover:bg-blue-700 transition-colors
        "
        onClick={() => setIsMinimized(false)}
      >
        <span>🤖</span>
        <span className="text-sm font-medium">Fox Fuel Assistant</span>
        <span className="text-xs opacity-75">(click to expand)</span>
      </div>
    );
  }

  return (
    <div
      className="
        fixed bottom-5 right-5 z-[9999]
        w-[420px] h-[600px]
        bg-white rounded-xl shadow-2xl
        flex flex-col
        border border-gray-200
        overflow-hidden
      "
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 cursor-move select-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <div>
              <h2 className="font-bold text-sm">Fox Fuel Assistant</h2>
              {currentContext && (
                <p className="text-[10px] text-blue-200 truncate max-w-[200px]">
                  {currentContext.pageName}
                  {currentContext.vehicleNumber && ` → Vehicle ${currentContext.vehicleNumber}`}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {/* Minimize button */}
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1.5 hover:bg-blue-500 rounded transition-colors"
              title="Minimize"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-blue-500 rounded transition-colors"
              title="Close (Ctrl+/)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-white">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <div className="text-4xl mb-3">👋</div>
            <h3 className="font-semibold text-gray-700 mb-2">Hi! I'm your fleet assistant</h3>
            <p className="text-sm mb-4">
              Ask me anything about your vehicles, repairs, or fleet management.
            </p>
            <div className="space-y-2">
              {[
                "What's the status of my fleet?",
                "Which vehicles need attention?",
                "Explain health scores to me"
              ].map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestionClick(prompt)}
                  className="block w-full text-left px-4 py-2 bg-gray-50 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, index) => (
              <MessageBubble
                key={index}
                message={msg}
                isUser={msg.role === 'user'}
              />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Suggestions */}
      <SuggestionButtons suggestions={suggestions} onSelect={handleSuggestionClick} />

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-gray-200 bg-gray-50">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your fleet..."
            disabled={isLoading}
            maxLength={500}
            className="
              flex-1 px-4 py-2.5
              border border-gray-300 rounded-lg
              text-sm text-gray-800
              placeholder:text-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-100 disabled:cursor-not-allowed
            "
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="
              px-5 py-2.5
              bg-orange-500 text-white font-semibold
              rounded-lg
              hover:bg-orange-600 transition-colors
              disabled:bg-gray-300 disabled:cursor-not-allowed
              flex items-center gap-1
            "
          >
            {isLoading ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <>
                <span>Send</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </>
            )}
          </button>
        </div>
        <div className="flex justify-between mt-2 text-[10px] text-gray-400">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span>{input.length}/500</span>
        </div>
      </form>
    </div>
  );
}
