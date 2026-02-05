"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseTypingAnimationOptions {
  text: string;
  speed?: number; // ms per character
  startDelay?: number;
  showCursor?: boolean;
  onComplete?: () => void;
  trigger?: boolean | number; // Re-trigger when this changes
}

interface UseTypingAnimationReturn {
  displayText: string;
  isTyping: boolean;
  isComplete: boolean;
  showCursor: boolean;
  reset: () => void;
  start: () => void;
}

export function useTypingAnimation({
  text,
  speed = 50,
  startDelay = 0,
  showCursor: showCursorProp = true,
  onComplete,
  trigger = true,
}: UseTypingAnimationOptions): UseTypingAnimationReturn {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showCursor, setShowCursor] = useState(showCursorProp);
  const [hasStarted, setHasStarted] = useState(false);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef(0);
  const triggerRef = useRef(trigger);

  const reset = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setDisplayText("");
    setIsTyping(false);
    setIsComplete(false);
    setShowCursor(showCursorProp);
    currentIndexRef.current = 0;
    setHasStarted(false);
  }, [showCursorProp]);

  const start = useCallback(() => {
    if (hasStarted || !text) return;
    
    setHasStarted(true);
    setIsTyping(true);
    setShowCursor(true);
    currentIndexRef.current = 0;

    const typeNextChar = () => {
      if (currentIndexRef.current < text.length) {
        setDisplayText(text.slice(0, currentIndexRef.current + 1));
        currentIndexRef.current++;
        
        // Randomize speed slightly for more natural feel
        const randomizedSpeed = speed + (Math.random() * 20 - 10);
        timeoutRef.current = setTimeout(typeNextChar, Math.max(10, randomizedSpeed));
      } else {
        setIsTyping(false);
        setIsComplete(true);
        if (!showCursorProp) {
          setShowCursor(false);
        }
        onComplete?.();
      }
    };

    if (startDelay > 0) {
      timeoutRef.current = setTimeout(typeNextChar, startDelay);
    } else {
      typeNextChar();
    }
  }, [text, speed, startDelay, showCursorProp, onComplete, hasStarted]);

  // Auto-start on mount or trigger change
  useEffect(() => {
    if (trigger !== triggerRef.current) {
      triggerRef.current = trigger;
      reset();
      if (trigger) {
        start();
      }
    }
  }, [trigger, reset, start]);

  // Initial start
  useEffect(() => {
    if (trigger && !hasStarted) {
      start();
    }
  }, [trigger, hasStarted, start]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    displayText,
    isTyping,
    isComplete,
    showCursor,
    reset,
    start,
  };
}

// Hook for multiple sequential typing animations
interface SequentialTypingOptions {
  items: { id: string; text: string }[];
  speed?: number;
  delayBetween?: number;
  onAllComplete?: () => void;
}

export function useSequentialTyping({
  items,
  speed = 50,
  delayBetween = 500,
  onAllComplete,
}: SequentialTypingOptions) {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleItemComplete = useCallback(() => {
    if (currentIndex < items.length - 1) {
      setCompletedIds((prev) => [...prev, items[currentIndex].id]);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, delayBetween);
    } else {
      setCompletedIds((prev) => [...prev, items[currentIndex].id]);
      onAllComplete?.();
    }
  }, [currentIndex, items, delayBetween, onAllComplete]);

  const reset = useCallback(() => {
    setCompletedIds([]);
    setCurrentIndex(0);
  }, []);

  return {
    currentItem: items[currentIndex],
    currentIndex,
    completedIds,
    handleItemComplete,
    reset,
    isComplete: completedIds.length === items.length,
  };
}
