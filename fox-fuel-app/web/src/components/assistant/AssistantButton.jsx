/**
 * Fox Fuel AI Assistant - Floating Button Component
 *
 * A floating action button that opens the AI assistant chat overlay.
 * Features:
 * - Fixed position bottom-right
 * - Pulse animation for attention
 * - Keyboard shortcut (Ctrl+/)
 * - Unread message badge
 */

import { useState, useEffect } from 'react';

export default function AssistantButton({ onClick, hasUnread = false, isOpen = false }) {
  const [isPulsing, setIsPulsing] = useState(true);

  // Stop pulsing after first click
  useEffect(() => {
    if (isOpen) {
      setIsPulsing(false);
    }
  }, [isOpen]);

  // Keyboard shortcut: Ctrl+/
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        onClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClick]);

  if (isOpen) return null;

  return (
    <button
      onClick={onClick}
      className={`
        fixed bottom-5 right-5 z-[9999]
        w-16 h-16 rounded-full
        bg-gradient-to-br from-blue-600 to-blue-700
        text-white shadow-lg
        flex flex-col items-center justify-center
        transition-all duration-300 ease-out
        hover:scale-110 hover:shadow-xl hover:from-blue-500 hover:to-blue-600
        focus:outline-none focus:ring-4 focus:ring-blue-300
        ${isPulsing ? 'animate-pulse' : ''}
      `}
      title="Open Fox Fuel Assistant (Ctrl+/)"
      aria-label="Open AI Assistant"
    >
      {/* Robot icon */}
      <span className="text-2xl" role="img" aria-hidden="true">🤖</span>
      <span className="text-[10px] font-semibold mt-0.5">Ask</span>

      {/* Unread badge */}
      {hasUnread && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-xs font-bold animate-bounce">
          !
        </span>
      )}
    </button>
  );
}
