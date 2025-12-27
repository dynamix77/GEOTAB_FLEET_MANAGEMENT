/**
 * Fox Fuel AI Assistant - Main Overlay Component
 *
 * Combines the floating button and chat window with:
 * - State management for messages
 * - API integration for Claude responses
 * - Conversation history
 * - Context passing
 */

import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AssistantButton from './AssistantButton';
import AssistantChat from './AssistantChat';
import api from '../../services/api';

// Maximum messages to keep in history
const MAX_HISTORY = 20;

// Local storage key for conversation persistence
const STORAGE_KEY = 'foxfuel_assistant_conversation';

// Page name mapping
const PAGE_NAMES = {
  '/': 'Fleet Dashboard',
  '/vehicles': 'Fleet Overview',
  '/pairings': 'Tractor-Trailer Pairings',
  '/projects': 'Capital Projects',
  '/geotab': 'Geotab Integration',
  '/analytics': 'Analytics & Reports',
  '/notifications': 'Notifications',
  '/predictions': 'ML Predictions',
  '/login': 'Login'
};

function getPageName(pathname) {
  if (pathname.startsWith('/vehicles/') && pathname !== '/vehicles') {
    return 'Vehicle Detail';
  }
  return PAGE_NAMES[pathname] || 'Dashboard';
}

export default function AssistantOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [hasUnread, setHasUnread] = useState(false);

  // Get current location for context
  const location = useLocation();
  const pageName = getPageName(location.pathname);

  // Load conversation from storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Only restore if less than 1 hour old
        if (parsed.timestamp && Date.now() - parsed.timestamp < 3600000) {
          setMessages(parsed.messages || []);
        }
      }
    } catch (e) {
      console.error('Failed to load conversation:', e);
    }
  }, []);

  // Save conversation to storage on change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          messages,
          timestamp: Date.now()
        }));
      } catch (e) {
        console.error('Failed to save conversation:', e);
      }
    }
  }, [messages]);

  // Clear unread when opening
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
    }
  }, [isOpen]);

  // Build context for API
  const buildContext = useCallback(() => {
    return {
      currentPage: location.pathname,
      pageName,
      userRole: 'owner'
    };
  }, [location.pathname, pageName]);

  // Send message to backend
  const sendMessage = useCallback(async (content) => {
    if (!content.trim() || isLoading) return;

    // Add user message
    const userMessage = {
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev.slice(-MAX_HISTORY + 1), userMessage]);
    setIsLoading(true);
    setSuggestions([]);

    try {
      // Build conversation history for context
      const conversationHistory = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await api.post('/assistant/chat', {
        message: content.trim(),
        context: buildContext(),
        conversationHistory
      });

      const { message: assistantResponse, suggestions: newSuggestions } = response.data;

      // Add assistant message
      const assistantMessage = {
        role: 'assistant',
        content: assistantResponse,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev.slice(-MAX_HISTORY + 1), assistantMessage]);

      // Update suggestions
      if (newSuggestions && newSuggestions.length > 0) {
        setSuggestions(newSuggestions.slice(0, 4));
      }

      // Set unread if chat is closed
      if (!isOpen) {
        setHasUnread(true);
      }

    } catch (err) {
      console.error('Assistant error:', err);

      let errorMessage = 'Sorry, I encountered an error. Please try again.';

      if (err.response?.status === 429) {
        errorMessage = "I'm receiving too many requests. Please wait a moment and try again.";
      } else if (err.response?.status === 503) {
        errorMessage = "The AI service is temporarily unavailable. Please try again later.";
      } else if (!err.response) {
        errorMessage = "Can't reach the assistant. Make sure the backend is running.";
      }

      const errorMsg = {
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date().toISOString(),
        isError: true
      };

      setMessages(prev => [...prev.slice(-MAX_HISTORY + 1), errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading, isOpen, buildContext]);

  // Toggle chat open/close
  const toggleChat = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  // Close chat
  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Current context for display
  const displayContext = {
    pageName
  };

  return (
    <>
      <AssistantButton
        onClick={toggleChat}
        hasUnread={hasUnread}
        isOpen={isOpen}
      />
      <AssistantChat
        isOpen={isOpen}
        onClose={closeChat}
        messages={messages}
        onSendMessage={sendMessage}
        isLoading={isLoading}
        suggestions={suggestions}
        currentContext={displayContext}
      />
    </>
  );
}
