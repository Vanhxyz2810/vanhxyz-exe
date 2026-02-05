'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface TerminalTextProps {
  /** Text to type out */
  text: string;
  /** Typing speed in ms per character */
  speed?: number;
  /** Show blinking cursor at the end */
  showCursor?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Callback when typing is complete */
  onComplete?: () => void;
  /** Start typing immediately or wait for trigger */
  autoStart?: boolean;
  /** Cursor character */
  cursorChar?: string;
}

/**
 * Terminal typing effect component
 * 
 * @example
 * <TerminalText 
 *   text="Hello, World!" 
 *   speed={50} 
 *   showCursor 
 *   className="text-matrix font-mono"
 * />
 */
export function TerminalText({
  text,
  speed = 50,
  showCursor = true,
  className,
  onComplete,
  autoStart = true,
  cursorChar = '█',
}: TerminalTextProps) {
  const [displayText, setDisplayText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  
  // Use refs to prevent multiple typing instances
  const hasStartedRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef(0);

  const clearTypingTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const startTyping = useCallback(() => {
    // Prevent multiple typing instances
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    
    currentIndexRef.current = 0;
    setDisplayText('');
    setIsComplete(false);
    
    const typeNextChar = () => {
      if (currentIndexRef.current < text.length) {
        setDisplayText(text.slice(0, currentIndexRef.current + 1));
        currentIndexRef.current++;
        timeoutRef.current = setTimeout(typeNextChar, speed);
      } else {
        setIsComplete(true);
        onComplete?.();
      }
    };
    
    typeNextChar();
  }, [text, speed, onComplete]);

  const reset = useCallback(() => {
    clearTypingTimeout();
    hasStartedRef.current = false;
    currentIndexRef.current = 0;
    setDisplayText('');
    setIsComplete(false);
  }, [clearTypingTimeout]);

  // Start typing on mount
  useEffect(() => {
    if (autoStart && !hasStartedRef.current) {
      // Small delay to ensure clean start
      const startTimer = setTimeout(startTyping, 50);
      return () => {
        clearTimeout(startTimer);
        clearTypingTimeout();
      };
    }
  }, [autoStart, startTyping, clearTypingTimeout]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTypingTimeout();
    };
  }, [clearTypingTimeout]);

  return (
    <span className={cn('inline-flex items-center', className)}>
      <span className="whitespace-pre-wrap">{displayText}</span>
      {showCursor && (
        <span 
          className={cn(
            'ml-0.5 animate-blink',
            isComplete && 'opacity-0 animate-none'
          )}
          aria-hidden="true"
        >
          {cursorChar}
        </span>
      )}
    </span>
  );
}

/**
 * Multi-line terminal text with sequence support
 */
export interface TerminalLinesProps {
  lines: string[];
  speed?: number;
  lineDelay?: number;
  showCursor?: boolean;
  className?: string;
  onComplete?: () => void;
}

export function TerminalLines({
  lines,
  speed = 30,
  lineDelay = 500,
  showCursor = true,
  className,
  onComplete,
}: TerminalLinesProps) {
  const [currentLine, setCurrentLine] = useState(0);
  const [completedLines, setCompletedLines] = useState<string[]>([]);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (currentLine >= lines.length) {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onComplete?.();
      }
      return;
    }

    const timer = setTimeout(() => {
      setCompletedLines((prev) => [...prev, lines[currentLine]]);
      setCurrentLine((prev) => prev + 1);
    }, lineDelay + lines[currentLine].length * speed);

    return () => clearTimeout(timer);
  }, [currentLine, lines, speed, lineDelay, onComplete]);

  return (
    <div className={cn('font-mono', className)}>
      {completedLines.map((line, index) => (
        <div key={index} className="min-h-[1.5em]">
          {line}
        </div>
      ))}
      {currentLine < lines.length && (
        <div className="min-h-[1.5em]">
          <TerminalText
            text={lines[currentLine]}
            speed={speed}
            showCursor={showCursor}
          />
        </div>
      )}
    </div>
  );
}
