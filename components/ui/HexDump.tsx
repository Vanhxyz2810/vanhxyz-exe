'use client';

import React from 'react';
import { cn, formatHexDump } from '@/lib/utils';

export interface HexDumpProps {
  /** Text to display as hex dump */
  data: string;
  /** Starting address (default: 0x00401000) */
  address?: string;
  /** Indices to highlight */
  highlightIndices?: number[];
  /** Bytes per line */
  bytesPerLine?: number;
  /** Additional CSS classes */
  className?: string;
  /** Show ASCII representation */
  showAscii?: boolean;
}

/**
 * Hex dump display component
 * 
 * Displays text in classic hex dump format:
 * 0x00401000  48 65 6C 6C 6F  Hello
 * 
 * @example
 * <HexDump 
 *   data="Hello World" 
 *   address="0x00401000"
 *   highlightIndices={[0, 1, 2]}
 * />
 */
export function HexDump({
  data,
  address = '0x00401000',
  highlightIndices = [],
  bytesPerLine = 16,
  className,
  showAscii = true,
}: HexDumpProps) {
  const lines = formatHexDump(data, bytesPerLine);
  const baseAddr = parseInt(address, 16);

  return (
    <div 
      className={cn(
        'font-mono text-sm leading-relaxed',
        className
      )}
    >
      {lines.map((line, lineIndex) => {
        const lineOffset = lineIndex * bytesPerLine;
        const lineAddress = `0x${(baseAddr + lineOffset).toString(16).toUpperCase().padStart(8, '0')}`;
        
        const hexBytes = line.hex.split(' ');
        
        return (
          <div 
            key={lineIndex} 
            className="flex items-start gap-4 py-0.5 hover:bg-terminal-surface/30 transition-colors"
          >
            {/* Address */}
            <span className="text-text-muted select-none min-w-[90px]">
              {lineAddress}
            </span>
            
            {/* Hex bytes */}
            <div className="flex gap-1 flex-1">
              {hexBytes.map((byte, byteIndex) => {
                const globalIndex = lineIndex * bytesPerLine + byteIndex;
                const isHighlighted = highlightIndices.includes(globalIndex);
                
                return (
                  <span
                    key={byteIndex}
                    className={cn(
                      'min-w-[1.5em] text-center',
                      byte === '  ' ? 'text-transparent' : 'text-cyber-cyan',
                      isHighlighted && 'bg-matrix/20 text-matrix font-bold'
                    )}
                  >
                    {byte}
                  </span>
                );
              })}
            </div>
            
            {/* ASCII representation */}
            {showAscii && (
              <span className="text-text-secondary min-w-[130px] border-l border-terminal-border pl-4">
                {line.ascii.split('').map((char, charIndex) => {
                  const globalIndex = lineIndex * bytesPerLine + charIndex;
                  const isHighlighted = highlightIndices.includes(globalIndex);
                  
                  return (
                    <span
                      key={charIndex}
                      className={cn(
                        isHighlighted && 'text-matrix bg-matrix/20'
                      )}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Compact hex display for small data
 */
export interface CompactHexProps {
  data: string;
  className?: string;
  maxLength?: number;
}

export function CompactHex({ data, className, maxLength = 32 }: CompactHexProps) {
  const hex = data
    .slice(0, maxLength)
    .split('')
    .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
  
  const truncated = data.length > maxLength ? ' ...' : '';
  
  return (
    <span className={cn('font-mono text-cyber-cyan', className)}>
      {hex}{truncated}
    </span>
  );
}
