// ============================================
// Utility Functions - Terminal Noir
// Merged from Agent 1 & Agent 2
// ============================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with proper precedence
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// Address & Hex Formatting
// ============================================

/**
 * Format index to hex address format (0x00401000)
 */
export function formatAddress(address: number | string, base?: number): string {
  if (typeof address === 'string') {
    const num = parseInt(address, 16);
    return `0x${num.toString(16).toUpperCase().padStart(8, '0')}`;
  }
  if (base !== undefined) {
    return `0x${(base + address * 0x1000).toString(16).toUpperCase().padStart(8, '0')}`;
  }
  return `0x${address.toString(16).toUpperCase().padStart(8, '0')}`;
}

/**
 * Generate a random memory address in valid range
 */
export function generateRandomAddress(base: number = 0x00400000): string {
  const offset = Math.floor(Math.random() * 0x100000);
  return formatAddress(base + offset);
}

/**
 * Convert skill level (0-100) to hex string
 */
export function skillToHex(level: number): string {
  return `0x${Math.floor(level * 2.55).toString(16).toUpperCase().padStart(2, '0')}`;
}

// ============================================
// Hex Dump & Text Conversion
// ============================================

/**
 * Convert string to hex dump format
 */
export function textToHex(text: string): string {
  return text
    .split('')
    .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
}

/**
 * Convert string to hex dump with ASCII representation
 */
export function formatHexDump(
  text: string,
  bytesPerLine: number = 16
): { offset: string; hex: string; ascii: string }[] {
  const lines: { offset: string; hex: string; ascii: string }[] = [];
  
  for (let i = 0; i < text.length; i += bytesPerLine) {
    const chunk = text.slice(i, i + bytesPerLine);
    const offset = `0x${i.toString(16).padStart(8, '0')}`;
    
    const hexBytes = chunk
      .split('')
      .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase());
    
    while (hexBytes.length < bytesPerLine) {
      hexBytes.push('  ');
    }
    
    const hex = hexBytes.join(' ');
    
    const ascii = chunk
      .split('')
      .map((c) => {
        const code = c.charCodeAt(0);
        return code >= 32 && code < 127 ? c : '.';
      })
      .join('');
    
    lines.push({ offset, hex, ascii });
  }
  
  return lines;
}

/**
 * Full text to hex dump with options
 */
export function textToHexFull(
  text: string,
  options: {
    bytesPerLine?: number;
    showAscii?: boolean;
    showAddress?: boolean;
    baseAddress?: number;
  } = {}
): string {
  const {
    bytesPerLine = 16,
    showAscii = true,
    showAddress = true,
    baseAddress = 0x00401000,
  } = options;

  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  const lines: string[] = [];

  for (let i = 0; i < bytes.length; i += bytesPerLine) {
    const chunk = bytes.slice(i, i + bytesPerLine);
    const address = formatAddress(baseAddress + i);

    const hexBytes = Array.from(chunk)
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');

    const ascii = Array.from(chunk)
      .map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.'))
      .join('');

    let line = '';
    if (showAddress) {
      line += `${address}  `;
    }
    line += hexBytes.padEnd(bytesPerLine * 3 - 1, ' ');
    if (showAscii) {
      line += `  |${ascii}|`;
    }

    lines.push(line);
  }

  return lines.join('\n');
}

/**
 * Convert hex string back to text
 */
export function hexToText(hexString: string): string {
  const cleanHex = hexString
    .replace(/0x/g, '')
    .replace(/\s/g, '')
    .replace(/\|/g, '');

  let text = '';
  for (let i = 0; i < cleanHex.length; i += 2) {
    const byte = parseInt(cleanHex.slice(i, i + 2), 16);
    if (!isNaN(byte)) {
      text += String.fromCharCode(byte);
    }
  }
  return text;
}

// ============================================
// Formatting Helpers
// ============================================

/**
 * Format bytes to human readable size
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Generate assembly-style timestamp
 */
export function getAssemblyTimestamp(): string {
  const now = new Date();
  return `; Generated at ${now.toISOString()} ; Timestamp: 0x${Math.floor(
    now.getTime() / 1000
  ).toString(16)}`;
}

/**
 * Calculate percentage bar for skills
 */
export function getSkillBar(level: number, width: number = 20): string {
  const filled = Math.round((level / 100) * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Sanitize string for use as ID
 */
export function sanitizeId(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ============================================
// UI Helpers
// ============================================

/**
 * Get difficulty color class
 */
export function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    Easy: 'text-matrix',
    Medium: 'text-cyber-cyan',
    Hard: 'text-cyber-amber',
    Insane: 'text-cyber-red',
  };
  return colors[difficulty] || 'text-text-muted';
}

/**
 * Get difficulty byte value (for visual flair)
 */
export function getDifficultyByte(difficulty: string): string {
  const bytes: Record<string, string> = {
    Easy: '0x01',
    Medium: '0x02',
    Hard: '0x03',
    Insane: '0xFF',
  };
  return bytes[difficulty] || '0x00';
}

/**
 * Scroll to element with offset
 */
export function scrollToElement(
  elementId: string,
  offset: number = 80
): void {
  const element = document.getElementById(elementId);
  if (element) {
    const top = element.offsetTop - offset;
    window.scrollTo({
      top,
      behavior: 'smooth',
    });
  }
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * Format instruction for assembly block
 */
export function formatAssemblyInstruction(
  address: string,
  instruction: string,
  comment?: string
): string {
  const addr = formatAddress(address);
  const instr = instruction.padEnd(20, ' ');
  const cmt = comment ? ` ${comment}` : '';
  return `${addr}  ${instr}${cmt}`;
}

// ============================================
// General Utilities
// ============================================

/**
 * Generate random hex string
 */
export function randomHex(length: number = 8): string {
  return Array.from({ length }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('').toUpperCase();
}

/**
 * Delay utility for animations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
