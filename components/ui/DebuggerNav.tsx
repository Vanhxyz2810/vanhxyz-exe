'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface NavItem {
  /** Display label */
  label: string;
  /** Section ID to scroll to */
  href: string;
  /** Keyboard shortcut (F1, F2, etc.) */
  shortcut?: string;
  /** Is this the active section */
  isActive?: boolean;
}

export interface DebuggerNavProps {
  /** Navigation items */
  items: NavItem[];
  /** Additional CSS classes */
  className?: string;
  /** Brand/logo text */
  brand?: string;
  /** Current active section */
  activeSection?: string;
}

/**
 * Debugger-style navigation bar
 * 
 * Mimics a debugger toolbar with F-key shortcuts
 * 
 * @example
 * <DebuggerNav
 *   brand="portfolio.exe"
 *   items={[
 *     { label: "About", href: "#about", shortcut: "F1" },
 *     { label: "Projects", href: "#projects", shortcut: "F2" },
 *     { label: "Skills", href: "#skills", shortcut: "F3" },
 *     { label: "Contact", href: "#contact", shortcut: "F4" },
 *   ]}
 * />
 */
export function DebuggerNav({
  items,
  className,
  brand = 'vanhxyz.exe',
  activeSection,
}: DebuggerNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [currentSection, setCurrentSection] = useState(activeSection);

  // Track scroll for background opacity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track current section
  useEffect(() => {
    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setCurrentSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, {
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0,
    });

    items.forEach((item) => {
      const element = document.querySelector(item.href);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [items]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.startsWith('F') && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const fKey = e.key;
        const item = items.find((i) => i.shortcut === fKey);
        if (item) {
          e.preventDefault();
          document.querySelector(item.href)?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50',
        'border-b border-terminal-border',
        'transition-all duration-300',
        scrolled 
          ? 'bg-terminal-bg/95 backdrop-blur-sm' 
          : 'bg-terminal-bg/80',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-matrix font-bold">
              &gt;_
            </span>
            <span className="font-mono text-sm text-text-primary">
              {brand}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 ml-4 px-2 py-0.5 bg-terminal-surface rounded text-xs font-mono text-text-muted">
              <span className="w-2 h-2 rounded-full bg-matrix animate-pulse" />
              RUNNING
            </span>
          </div>

          {/* Navigation items */}
          <div className="flex items-center gap-1">
            {items.map((item) => {
              const isActive = currentSection === item.href.slice(1);
              
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleClick(e, item.href)}
                  className={cn(
                    'relative px-3 py-1.5 rounded',
                    'font-mono text-sm',
                    'flex items-center gap-2',
                    'transition-all duration-200',
                    'hover:bg-terminal-surface',
                    isActive 
                      ? 'text-matrix bg-matrix/10' 
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <span className="absolute -bottom-px left-2 right-2 h-0.5 bg-matrix rounded-full" />
                  )}
                  
                  {/* Shortcut key */}
                  {item.shortcut && (
                    <span className={cn(
                      'hidden md:inline text-xs px-1.5 py-0.5 rounded',
                      'bg-terminal-surface-elevated',
                      isActive ? 'text-matrix' : 'text-text-muted'
                    )}>
                      {item.shortcut}
                    </span>
                  )}
                  
                  {/* Label */}
                  <span>{item.label}</span>
                  
                  {/* Breakpoint dot for active */}
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyber-amber" />
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

/**
 * Simple debugger status bar
 */
export interface StatusBarProps {
  /** Status message */
  message?: string;
  /** Current operation */
  operation?: string;
  /** Progress percentage */
  progress?: number;
  className?: string;
}

export function StatusBar({
  message = 'Ready',
  operation,
  progress,
  className,
}: StatusBarProps) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        'bg-terminal-surface border-t border-terminal-border',
        'px-4 py-1',
        'flex items-center justify-between',
        'font-mono text-xs',
        className
      )}
    >
      <div className="flex items-center gap-4">
        <span className="text-matrix">●</span>
        <span className="text-text-primary">{message}</span>
        {operation && (
          <span className="text-text-muted">| {operation}</span>
        )}
      </div>
      
      {progress !== undefined && (
        <div className="flex items-center gap-2">
          <div className="w-32 h-1.5 bg-terminal-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-matrix transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-text-muted w-10 text-right">{progress}%</span>
        </div>
      )}
      
      <div className="flex items-center gap-4 text-text-muted">
        <span>UTF-8</span>
        <span>x86_64</span>
      </div>
    </div>
  );
}
