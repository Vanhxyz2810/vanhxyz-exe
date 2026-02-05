'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { GlowButton } from './GlowButton';

export interface MemoryCardProps {
  /** Project name (used as title) */
  title: string;
  /** Project description */
  description: string;
  /** Tags/tech stack */
  tags: string[];
  /** Memory address format (e.g., "0x00401000") */
  address: string;
  /** Project type */
  type?: 'CTF' | 'Tool' | 'Research' | 'Malware' | 'Exploit' | 'Other';
  /** Difficulty level */
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Insane';
  /** GitHub URL */
  githubUrl?: string;
  /** Demo/live URL */
  demoUrl?: string;
  /** Writeup/blog URL */
  writeupUrl?: string;
  /** Additional CSS classes */
  className?: string;
  /** Click handler for the card */
  onClick?: () => void;
}

/**
 * Memory card component - displays project as a memory region
 * 
 * Visual style mimics a memory dump region:
 * 0x00401000 | [TAGS] | Title
 *           | Description...
 *           | [Links]
 * 
 * @example
 * <MemoryCard
 *   title="crackme_level1.exe"
 *   address="0x00401000"
 *   description="Reverse engineered a simple keygenme"
 *   tags={["x86", "Ghidra", "Python"]}
 *   type="CTF"
 *   difficulty="Medium"
 * />
 */
export function MemoryCard({
  title,
  description,
  tags,
  address,
  type = 'Other',
  difficulty = 'Medium',
  githubUrl,
  demoUrl,
  writeupUrl,
  className,
  onClick,
}: MemoryCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const typeColors: Record<string, string> = {
    CTF: 'text-matrix',
    Tool: 'text-cyber-cyan',
    Research: 'text-cyber-amber',
    Malware: 'text-cyber-red',
    Exploit: 'text-cyber-red',
    Other: 'text-text-secondary',
  };

  const difficultyColors: Record<string, string> = {
    Easy: 'text-matrix',
    Medium: 'text-cyber-cyan',
    Hard: 'text-cyber-amber',
    Insane: 'text-cyber-red',
  };

  return (
    <div
      className={cn(
        'relative group',
        'border border-terminal-border rounded',
        'bg-terminal-surface/30',
        'hover:border-matrix/50 hover:bg-terminal-surface/50',
        'transition-all duration-300',
        'cursor-pointer',
        isHovered && 'shadow-glow-green',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Memory address header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-terminal-border bg-terminal-surface/50">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm text-text-muted select-none">
            {address}
          </span>
          <span className="text-text-muted">|</span>
          <span className={cn('font-mono text-xs font-bold', typeColors[type])}>
            [{type.toUpperCase()}]
          </span>
        </div>
        <span className={cn('font-mono text-xs', difficultyColors[difficulty])}>
          {difficulty}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <h3 className="font-mono text-lg font-semibold text-text-primary group-hover:text-matrix transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-text-secondary text-sm leading-relaxed line-clamp-3">
          {description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-0.5 text-xs font-mono bg-terminal-surface-elevated text-text-muted rounded border border-terminal-border"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Links */}
        {(githubUrl || demoUrl || writeupUrl) && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-terminal-border/50">
            {githubUrl && (
              <GlowButton
                variant="ghost"
                size="sm"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  window.open(githubUrl, '_blank');
                }}
              >
                GitHub
              </GlowButton>
            )}
            {demoUrl && (
              <GlowButton
                variant="cyan"
                size="sm"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  window.open(demoUrl, '_blank');
                }}
              >
                Live Demo
              </GlowButton>
            )}
            {writeupUrl && (
              <GlowButton
                variant="amber"
                size="sm"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  window.open(writeupUrl, '_blank');
                }}
              >
                Writeup
              </GlowButton>
            )}
          </div>
        )}
      </div>

      {/* Hover indicator line */}
      <div 
        className={cn(
          'absolute left-0 top-0 bottom-0 w-0.5 bg-matrix transition-opacity duration-300',
          isHovered ? 'opacity-100' : 'opacity-0'
        )} 
      />
    </div>
  );
}

/**
 * Compact memory row for list views
 */
export interface MemoryRowProps {
  title: string;
  address: string;
  type: string;
  size?: string;
  className?: string;
  onClick?: () => void;
}

export function MemoryRow({
  title,
  address,
  type,
  size = '0x1000',
  className,
  onClick,
}: MemoryRowProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-4 px-4 py-2',
        'font-mono text-sm',
        'border-b border-terminal-border',
        'hover:bg-terminal-surface/50 cursor-pointer',
        'transition-colors',
        className
      )}
    >
      <span className="text-text-muted min-w-[100px]">{address}</span>
      <span className="text-text-muted text-xs min-w-[60px]">{size}</span>
      <span className="text-cyber-cyan text-xs min-w-[80px]">[{type}]</span>
      <span className="text-text-primary flex-1">{title}</span>
    </div>
  );
}
