'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface ScanlinesProps {
  /** Additional CSS classes */
  className?: string;
  /** Scanline opacity (0-1) */
  opacity?: number;
  /** Enable moving scanline effect */
  enableMovingScan?: boolean;
  /** Enable static scanlines */
  enableStaticScan?: boolean;
  /** Enable subtle noise */
  enableNoise?: boolean;
  /** Enable vignette effect */
  enableVignette?: boolean;
}

/**
 * CRT scanline overlay component
 * 
 * Creates authentic CRT monitor look with:
 * - Horizontal scanlines
 * - Moving scan beam
 * - Vignette darkening at edges
 * - Subtle noise texture
 * 
 * @example
 * <Scanlines 
 *   opacity={0.15}
 *   enableMovingScan 
 *   enableStaticScan 
 *   enableVignette 
 * />
 */
export function Scanlines({
  className,
  opacity = 0.15,
  enableMovingScan = true,
  enableStaticScan = true,
  enableNoise = false,
  enableVignette = true,
}: ScanlinesProps) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 z-[100] overflow-hidden',
        className
      )}
      aria-hidden="true"
    >
      {/* Static scanlines */}
      {enableStaticScan && (
        <div
          className="absolute inset-0"
          style={{
            background: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(0, 255, 65, ${opacity * 0.3}) 2px,
              rgba(0, 255, 65, ${opacity * 0.3}) 4px
            )`,
          }}
        />
      )}

      {/* Moving scan beam */}
      {enableMovingScan && (
        <div
          className="absolute left-0 right-0 h-px animate-scan"
          style={{
            background: `linear-gradient(
              90deg,
              transparent 0%,
              rgba(0, 255, 65, ${opacity}) 50%,
              transparent 100%
            )`,
            boxShadow: `0 0 10px rgba(0, 255, 65, ${opacity}),
                       0 0 20px rgba(0, 255, 65, ${opacity * 0.5})`,
          }}
        />
      )}

      {/* Noise texture */}
      {enableNoise && (
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* Vignette */}
      {enableVignette && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(
              ellipse at center,
              transparent 0%,
              transparent 60%,
              rgba(13, 17, 23, 0.4) 100%
            )`,
          }}
        />
      )}

      {/* Screen flicker (subtle) */}
      <div
        className="absolute inset-0 opacity-[0.02] animate-pulse"
        style={{
          background: 'rgba(0, 255, 65, 0.1)',
        }}
      />
    </div>
  );
}

/**
 * Terminal window frame component
 */
export interface TerminalFrameProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  showControls?: boolean;
}

export function TerminalFrame({
  children,
  title = 'terminal',
  className,
  showControls = true,
}: TerminalFrameProps) {
  return (
    <div
      className={cn(
        'border border-terminal-border rounded-lg overflow-hidden',
        'bg-terminal-surface/30',
        'shadow-terminal',
        className
      )}
    >
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-terminal-surface border-b border-terminal-border">
        <div className="flex items-center gap-2">
          {showControls && (
            <div className="flex items-center gap-1.5 mr-3">
              <span className="w-3 h-3 rounded-full bg-cyber-red" />
              <span className="w-3 h-3 rounded-full bg-cyber-amber" />
              <span className="w-3 h-3 rounded-full bg-matrix" />
            </div>
          )}
          <span className="font-mono text-xs text-text-muted">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-matrix animate-pulse" />
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}

/**
 * Grid overlay for that "technical blueprint" look
 */
export interface GridOverlayProps {
  className?: string;
  opacity?: number;
  gridSize?: number;
}

export function GridOverlay({
  className,
  opacity = 0.03,
  gridSize = 40,
}: GridOverlayProps) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 z-0',
        className
      )}
      style={{
        backgroundImage: `
          linear-gradient(rgba(0, 255, 65, ${opacity}) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 255, 65, ${opacity}) 1px, transparent 1px)
        `,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      }}
      aria-hidden="true"
    />
  );
}
