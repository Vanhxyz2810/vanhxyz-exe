'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface GlowButtonProps {
  /** Button variant - determines glow color */
  variant?: 'green' | 'cyan' | 'amber' | 'red' | 'ghost';
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Button content */
  children: React.ReactNode;
  /** Click handler */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Additional CSS classes */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Type attribute */
  type?: 'button' | 'submit' | 'reset';
  /** Full width */
  fullWidth?: boolean;
  /** Show glitch effect on hover */
  glitchOnHover?: boolean;
  /** Icon before text */
  leftIcon?: React.ReactNode;
  /** Icon after text */
  rightIcon?: React.ReactNode;
}

/**
 * Glow effect button component
 * 
 * @example
 * <GlowButton variant="green" size="md">
 *   Explore Work
 * </GlowButton>
 * 
 * <GlowButton variant="cyan" glitchOnHover leftIcon={<Icon />}>
 *   View Code
 * </GlowButton>
 */
export function GlowButton({
  variant = 'green',
  size = 'md',
  children,
  onClick,
  className,
  disabled = false,
  type = 'button',
  fullWidth = false,
  glitchOnHover = true,
  leftIcon,
  rightIcon,
}: GlowButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const variantStyles = {
    green: {
      base: 'border-matrix text-matrix',
      glow: 'shadow-glow-green hover:shadow-[0_0_30px_rgba(0,255,65,0.5)]',
      text: 'hover:text-glow',
      bg: 'hover:bg-matrix/10',
    },
    cyan: {
      base: 'border-cyber-cyan text-cyber-cyan',
      glow: 'shadow-glow-cyan hover:shadow-[0_0_30px_rgba(0,217,255,0.5)]',
      text: 'hover:text-glow-cyan',
      bg: 'hover:bg-cyber-cyan/10',
    },
    amber: {
      base: 'border-cyber-amber text-cyber-amber',
      glow: 'shadow-glow-amber hover:shadow-[0_0_30px_rgba(255,159,10,0.5)]',
      text: 'hover:text-glow-amber',
      bg: 'hover:bg-cyber-amber/10',
    },
    red: {
      base: 'border-cyber-red text-cyber-red',
      glow: 'hover:shadow-[0_0_20px_rgba(255,69,58,0.4)]',
      text: '',
      bg: 'hover:bg-cyber-red/10',
    },
    ghost: {
      base: 'border-text-muted text-text-secondary',
      glow: 'hover:shadow-[0_0_15px_rgba(125,133,144,0.3)]',
      text: '',
      bg: 'hover:bg-text-muted/10 hover:text-text-primary',
    },
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const style = variantStyles[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      className={cn(
        // Base styles
        'relative inline-flex items-center justify-center gap-2',
        'font-mono font-medium',
        'border rounded',
        'transition-all duration-200 ease-out',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-terminal-bg',
        
        // Size
        sizeStyles[size],
        
        // Variant styles
        style.base,
        style.glow,
        style.text,
        style.bg,
        
        // States
        isPressed && 'scale-[0.98]',
        disabled && 'opacity-50 cursor-not-allowed',
        fullWidth && 'w-full',
        
        // Glitch effect
        glitchOnHover && isHovered && !disabled && 'animate-glitch',
        
        // Custom classes
        className
      )}
      style={{
        ['--tw-ring-color' as string]: variant === 'green' ? '#00FF41' : 
                                       variant === 'cyan' ? '#00D9FF' : 
                                       variant === 'amber' ? '#FF9F0A' : '#7D8590',
      }}
    >
      {/* Glow overlay */}
      <span 
        className={cn(
          'absolute inset-0 rounded opacity-0 transition-opacity duration-200',
          isHovered && !disabled && 'opacity-100',
          variant === 'green' && 'bg-matrix/5',
          variant === 'cyan' && 'bg-cyber-cyan/5',
          variant === 'amber' && 'bg-cyber-amber/5',
        )} 
      />
      
      {/* Content */}
      <span className="relative flex items-center gap-2">
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </span>
    </button>
  );
}

/**
 * Group of glow buttons
 */
export interface GlowButtonGroupProps {
  children: React.ReactNode;
  className?: string;
  vertical?: boolean;
}

export function GlowButtonGroup({ 
  children, 
  className,
  vertical = false 
}: GlowButtonGroupProps) {
  return (
    <div 
      className={cn(
        'flex',
        vertical ? 'flex-col gap-2' : 'flex-row gap-3',
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Icon-only glow button
 */
export interface GlowIconButtonProps extends Omit<GlowButtonProps, 'children' | 'leftIcon' | 'rightIcon'> {
  icon: React.ReactNode;
  'aria-label': string;
}

export function GlowIconButton({
  icon,
  size = 'md',
  className,
  ...props
}: GlowIconButtonProps) {
  const sizeStyles = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  };

  return (
    <GlowButton
      size={size}
      className={cn(sizeStyles[size], className)}
      {...props}
    >
      {icon}
    </GlowButton>
  );
}
