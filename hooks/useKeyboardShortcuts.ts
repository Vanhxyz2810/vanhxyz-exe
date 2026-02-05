"use client";

import { useEffect, useCallback } from "react";

interface ShortcutConfig {
  key: string;
  action: () => void;
  preventDefault?: boolean;
  requireCtrl?: boolean;
  requireAlt?: boolean;
  requireShift?: boolean;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: ShortcutConfig[];
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      for (const shortcut of shortcuts) {
        const keyMatch = event.key === shortcut.key || 
                        event.code === `Key${shortcut.key.toUpperCase()}` ||
                        event.code === `F${shortcut.key.replace("F", "")}`;
        
        const ctrlMatch = shortcut.requireCtrl ? event.ctrlKey : !event.ctrlKey;
        const altMatch = shortcut.requireAlt ? event.altKey : !event.altKey;
        const shiftMatch = shortcut.requireShift ? event.shiftKey : !event.shiftKey;

        // Special case for F-keys
        const isFKey = shortcut.key.startsWith("F") && /^F\d+$/.test(shortcut.key);
        const fKeyMatch = isFKey && event.key === shortcut.key;

        if ((keyMatch || fKeyMatch) && ctrlMatch && altMatch && shiftMatch) {
          if (shortcut.preventDefault !== false) {
            event.preventDefault();
          }
          shortcut.action();
          break;
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

// Pre-configured navigation shortcuts for portfolio
interface UseNavigationShortcutsOptions {
  onNavigate: (section: string) => void;
  enabled?: boolean;
}

export function useNavigationShortcuts({
  onNavigate,
  enabled = true,
}: UseNavigationShortcutsOptions) {
  useKeyboardShortcuts({
    enabled,
    shortcuts: [
      { key: "F1", action: () => onNavigate("hero"), preventDefault: true },
      { key: "F2", action: () => onNavigate("about"), preventDefault: true },
      { key: "F3", action: () => onNavigate("projects"), preventDefault: true },
      { key: "F4", action: () => onNavigate("skills"), preventDefault: true },
      { key: "F5", action: () => onNavigate("contact"), preventDefault: true },
      { key: "h", action: () => onNavigate("hero"), preventDefault: false },
      { key: "a", action: () => onNavigate("about"), preventDefault: false },
      { key: "p", action: () => onNavigate("projects"), preventDefault: false },
      { key: "s", action: () => onNavigate("skills"), preventDefault: false },
      { key: "c", action: () => onNavigate("contact"), preventDefault: false },
      { key: "Home", action: () => onNavigate("hero"), preventDefault: false },
    ],
  });
}

// Hook for scroll spy - detecting which section is in view
interface UseScrollSpyOptions {
  sectionIds: string[];
  offset?: number;
  onSectionChange?: (sectionId: string) => void;
}

export function useScrollSpy({
  sectionIds,
  offset = 100,
  onSectionChange,
}: UseScrollSpyOptions) {
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + offset;

      for (const sectionId of sectionIds) {
        const element = document.getElementById(sectionId);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            onSectionChange?.(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds, offset, onSectionChange]);
}
