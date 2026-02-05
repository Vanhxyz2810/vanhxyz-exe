'use client';

import React from 'react';
import { cn, skillToHex } from '@/lib/utils';

export interface Register {
  /** Register name (EAX, EBX, etc.) */
  name: string;
  /** Skill name */
  skill: string;
  /** Skill level 0-100 */
  level: number;
  /** Category */
  category?: string;
  /** Description */
  description?: string;
}

export interface RegisterDisplayProps {
  /** Array of registers/skills */
  registers: Register[];
  /** Additional CSS classes */
  className?: string;
  /** Show descriptions */
  showDescriptions?: boolean;
  /** Show category labels */
  showCategories?: boolean;
}

/**
 * Register display component - shows skills as CPU registers
 * 
 * Visual style mimics CPU register state in a debugger:
 * EAX = 0x4B (75)  x86 Assembly
 * EBX = 0x55 (85)  Python
 * 
 * @example
 * <RegisterDisplay
 *   registers={[
 *     { name: "EAX", skill: "x86 Assembly", level: 75 },
 *     { name: "EBX", skill: "Python", level: 85 },
 *   ]}
 * />
 */
export function RegisterDisplay({
  registers,
  className,
  showDescriptions = false,
  showCategories = true,
}: RegisterDisplayProps) {
  const getLevelColor = (level: number): string => {
    if (level >= 80) return 'text-matrix';
    if (level >= 60) return 'text-cyber-cyan';
    if (level >= 40) return 'text-cyber-amber';
    return 'text-text-secondary';
  };

  const getBarColor = (level: number): string => {
    if (level >= 80) return 'bg-matrix';
    if (level >= 60) return 'bg-cyber-cyan';
    if (level >= 40) return 'bg-cyber-amber';
    return 'bg-text-muted';
  };

  // Group by category if enabled
  const grouped = showCategories
    ? registers.reduce((acc, reg) => {
        const cat = reg.category || 'General';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(reg);
        return acc;
      }, {} as Record<string, Register[]>)
    : { 'CPU State': registers };

  return (
    <div className={cn('font-mono text-sm', className)}>
      {Object.entries(grouped).map(([category, categoryRegisters]) => (
        <div key={category} className="mb-6">
          {/* Category header */}
          {showCategories && (
            <div className="text-text-muted mb-2 text-xs uppercase tracking-wider">
              ; {category}
            </div>
          )}

          {/* Registers */}
          <div className="space-y-2">
            {categoryRegisters.map((reg, index) => {
              const hexValue = skillToHex(reg.level);
              
              return (
                <div
                  key={reg.name}
                  className="group flex items-center gap-3 py-1.5 px-2 -mx-2 rounded hover:bg-terminal-surface/30 transition-colors"
                >
                  {/* Register name */}
                  <span className="text-cyber-cyan font-bold min-w-[50px]">
                    {reg.name}
                  </span>

                  {/* Equals */}
                  <span className="text-text-muted">=</span>

                  {/* Hex value */}
                  <span className={cn('min-w-[50px]', getLevelColor(reg.level))}>
                    {hexValue}
                  </span>

                  {/* Decimal in parens */}
                  <span className="text-text-muted text-xs">
                    ({reg.level})
                  </span>

                  {/* Progress bar */}
                  <div className="flex-1 mx-2">
                    <div className="h-1.5 bg-terminal-border rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full transition-all duration-500 ease-out',
                          getBarColor(reg.level)
                        )}
                        style={{ width: `${reg.level}%` }}
                      />
                    </div>
                  </div>

                  {/* Skill name */}
                  <span className="text-text-primary min-w-[140px]">
                    {reg.skill}
                  </span>

                  {/* Description tooltip on hover */}
                  {showDescriptions && reg.description && (
                    <span className="text-text-muted text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      ; {reg.description}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Footer note */}
      <div className="text-text-muted text-xs mt-4 pt-2 border-t border-terminal-border">
        ; FL = Flags register | ZF = Zero Flag | CF = Carry Flag
      </div>
    </div>
  );
}

/**
 * Compact register view (just name, value, skill)
 */
export interface CompactRegisterProps {
  registers: Register[];
  className?: string;
}

export function CompactRegister({ registers, className }: CompactRegisterProps) {
  return (
    <div className={cn('font-mono text-xs', className)}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {registers.map((reg) => (
          <div
            key={reg.name}
            className="bg-terminal-surface/50 border border-terminal-border rounded px-3 py-2"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-cyber-cyan font-bold">{reg.name}</span>
              <span className="text-matrix">{skillToHex(reg.level)}</span>
            </div>
            <div className="text-text-secondary truncate">{reg.skill}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Flag register display
 */
export interface FlagRegisterProps {
  flags: {
    name: string;
    value: boolean;
    description?: string;
  }[];
  className?: string;
}

export function FlagRegister({ flags, className }: FlagRegisterProps) {
  return (
    <div className={cn('font-mono text-sm', className)}>
      <div className="flex flex-wrap gap-3">
        {flags.map((flag) => (
          <div
            key={flag.name}
            className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded',
              'bg-terminal-surface/50 border border-terminal-border'
            )}
            title={flag.description}
          >
            <span className="text-cyber-cyan text-xs">{flag.name}</span>
            <span className={flag.value ? 'text-matrix' : 'text-text-muted'}>
              {flag.value ? '1' : '0'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
