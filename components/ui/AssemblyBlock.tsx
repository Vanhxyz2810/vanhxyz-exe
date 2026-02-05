'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface AssemblyInstruction {
  /** Memory address */
  address?: string;
  /** Machine bytes */
  bytes?: string;
  /** Opcode (mov, push, call, etc.) */
  opcode: string;
  /** Operands */
  operands?: string;
  /** Comment */
  comment?: string;
  /** Label for jump targets */
  label?: string;
  /** Is this a breakpoint line */
  isBreakpoint?: boolean;
  /** Is this the current instruction pointer */
  isCurrent?: boolean;
}

export interface AssemblyBlockProps {
  /** Array of instructions */
  instructions: AssemblyInstruction[];
  /** Starting address for auto-generated addresses */
  baseAddress?: string;
  /** Show machine bytes column */
  showBytes?: boolean;
  /** Show address column */
  showAddress?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Title for the block */
  title?: string;
}

/**
 * Assembly code display component
 * 
 * Displays assembly instructions in IDA/Ghidra style
 * 
 * @example
 * <AssemblyBlock
 *   title="main function"
 *   instructions={[
 *     { opcode: 'push', operands: 'rbp', comment: 'Save base pointer' },
 *     { opcode: 'mov', operands: 'rbp, rsp', comment: 'Set stack frame' },
 *     { opcode: 'sub', operands: 'rsp, 0x20', comment: 'Allocate locals' },
 *   ]}
 * />
 */
export function AssemblyBlock({
  instructions,
  baseAddress = '0x00401000',
  showBytes = true,
  showAddress = true,
  className,
  title,
}: AssemblyBlockProps) {
  const baseAddr = parseInt(baseAddress, 16);

  const getOpcodeColor = (opcode: string): string => {
    const lower = opcode.toLowerCase();
    
    // Data movement
    if (['mov', 'movzx', 'movsx', 'lea', 'push', 'pop', 'xchg'].includes(lower)) {
      return 'text-cyber-cyan';
    }
    
    // Arithmetic
    if (['add', 'sub', 'mul', 'div', 'imul', 'idiv', 'inc', 'dec'].includes(lower)) {
      return 'text-cyber-amber';
    }
    
    // Logic
    if (['and', 'or', 'xor', 'not', 'shl', 'shr', 'sar'].includes(lower)) {
      return 'text-cyber-cyan';
    }
    
    // Control flow
    if (['jmp', 'je', 'jne', 'jg', 'jl', 'jge', 'jle', 'ja', 'jb', 'call', 'ret', 'nop'].includes(lower)) {
      return 'text-matrix';
    }
    
    // Comparison
    if (['cmp', 'test'].includes(lower)) {
      return 'text-cyber-amber';
    }
    
    return 'text-text-primary';
  };

  return (
    <div className={cn('font-mono text-sm', className)}>
      {title && (
        <div className="text-text-muted mb-2 border-b border-terminal-border pb-1">
          ; {title}
        </div>
      )}
      
      <div className="space-y-0.5">
        {instructions.map((inst, index) => {
          const address = inst.address || 
            `0x${(baseAddr + index * 4).toString(16).toUpperCase().padStart(8, '0')}`;
          
          return (
            <div
              key={index}
              className={cn(
                'flex items-center gap-3 py-0.5 px-2 -mx-2',
                inst.isBreakpoint && 'bg-cyber-red/20 border-l-2 border-cyber-red',
                inst.isCurrent && 'bg-matrix/10 border-l-2 border-matrix',
                'hover:bg-terminal-surface/50 transition-colors'
              )}
            >
              {/* Breakpoint indicator */}
              <span className="w-4 text-center select-none">
                {inst.isBreakpoint ? '●' : ''}
              </span>
              
              {/* Address */}
              {showAddress && (
                <span className="text-text-muted select-none min-w-[90px]">
                  {address}
                </span>
              )}
              
              {/* Machine bytes */}
              {showBytes && (
                <span className="text-text-muted text-xs min-w-[80px]">
                  {inst.bytes || '??'}
                </span>
              )}
              
              {/* Label */}
              {inst.label && (
                <span className="text-matrix mr-2">{inst.label}:</span>
              )}
              
              {/* Opcode */}
              <span className={cn('min-w-[60px] font-semibold', getOpcodeColor(inst.opcode))}>
                {inst.opcode}
              </span>
              
              {/* Operands */}
              {inst.operands && (
                <span className="text-text-primary flex-1">
                  {inst.operands}
                </span>
              )}
              
              {/* Comment */}
              {inst.comment && (
                <span className="text-text-muted italic">
                  ; {inst.comment}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Simple inline assembly snippet
 */
export interface AssemblySnippetProps {
  code: string;
  className?: string;
}

export function AssemblySnippet({ code, className }: AssemblySnippetProps) {
  const lines = code.split('\n').filter(Boolean);
  
  return (
    <code className={cn('font-mono text-sm block', className)}>
      {lines.map((line, i) => (
        <div key={i} className="text-cyber-cyan">
          <span className="text-text-muted mr-2">{'>'}</span>
          {line}
        </div>
      ))}
    </code>
  );
}
