"use client";

import { useCallback, useState, useEffect } from "react";
import { TerminalText } from "@/components/ui/TerminalText";
import { GlowButton } from "@/components/ui/GlowButton";
import { HexDump } from "@/components/ui/HexDump";
import { heroContent } from "@/data/portfolio-data";
import { scrollToElement, formatAddress } from "@/lib/utils";

export function HeroSection() {
  const handlePrimaryClick = useCallback(() => {
    scrollToElement("projects");
  }, []);

  const handleSecondaryClick = useCallback(() => {
    scrollToElement("contact");
  }, []);

  const [randomAddress, setRandomAddress] = useState("0x00401000");
  
  useEffect(() => {
    setRandomAddress(formatAddress(Date.now() % 0x1000000));
  }, []);

  const bootSequence = [
    { label: "BIOS", value: "Terminal Noir v2.4.1", status: "OK" },
    { label: "CPU", value: "x86_64 Assembly Core", status: "OK" },
    { label: "MEM", value: "0xFFFFFFFF bytes available", status: "OK" },
    { label: "USER", value: "Vanhxyz [RESEARCHER]", status: "OK" },
  ];

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-terminal-bg overflow-hidden"
    >
      {/* Background grid effect */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 255, 65, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 255, 65, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Terminal Window */}
        <div className="border border-terminal-border rounded-lg bg-terminal-surface/50 backdrop-blur-sm overflow-hidden">
          {/* Terminal Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-terminal-border bg-terminal-bg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyber-red" />
              <div className="w-3 h-3 rounded-full bg-cyber-amber" />
              <div className="w-3 h-3 rounded-full bg-matrix" />
            </div>
            <span className="text-xs font-mono text-text-muted">
              vanhxyz@terminal:~ — {formatAddress(0x00401000)}
            </span>
            <div className="w-16" />
          </div>

          {/* Terminal Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Boot Sequence */}
            <div className="font-mono text-xs sm:text-sm space-y-1 border-l-2 border-matrix/30 pl-4">
              {bootSequence.map((item) => (
                <div key={item.label} className="flex gap-4">
                  <span className="text-text-muted w-12">[{item.label}]</span>
                  <span className="text-cyber-cyan flex-1">{item.value}</span>
                  <span className="text-matrix">[{item.status}]</span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-terminal-border" />

            {/* Main Headline */}
            <div className="space-y-4">
              <TerminalText
                text={heroContent.headline}
                speed={40}
                className="text-lg sm:text-xl md:text-2xl font-mono text-matrix"
              />

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-mono font-bold text-text-primary">
                <span className="text-cyber-cyan">&gt;</span> {heroContent.subheadline}
              </h1>

              <p className="text-base sm:text-lg text-text-secondary max-w-2xl font-sans leading-relaxed">
                {heroContent.description}
              </p>

              {/* Quick Info */}
              <div className="flex flex-wrap gap-3 text-xs font-mono text-text-muted pt-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-terminal-bg border border-terminal-border rounded">
                  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg" alt="" className="w-3.5 h-3.5" />
                  Reverse Engineer
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-terminal-bg border border-terminal-border rounded">
                  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" alt="" className="w-3.5 h-3.5" />
                  Python Developer
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-terminal-bg border border-terminal-border rounded">
                  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg" alt="" className="w-3.5 h-3.5" />
                  CTF Player
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              <GlowButton
                variant="green"
                size="lg"
                onClick={handlePrimaryClick}
              >
                <span className="font-mono">{heroContent.ctaPrimary.label}</span>
              </GlowButton>
              <GlowButton
                variant="cyan"
                size="lg"
                onClick={handleSecondaryClick}
              >
                <span className="font-mono">{heroContent.ctaSecondary.label}</span>
              </GlowButton>
            </div>

            {/* Hex Preview */}
            <div className="pt-6">
              <div className="text-xs text-text-muted font-mono mb-2">
                ; Initializing Vanhxyz profile...
              </div>
              <HexDump
                data="Vanhxyz - Reverse Engineer | Security Researcher | CTF Player"
                address="0x00401000"
                highlightIndices={[0, 1, 2, 3, 4, 5, 6]}
              />
            </div>

            {/* Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-terminal-border text-xs font-mono text-text-muted">
              <div className="flex items-center gap-4">
                <span>MODE: INSERT</span>
                <span>LANG: ASM/PYTHON/C</span>
                <span className="text-matrix">● ONLINE</span>
              </div>
              <div className="flex items-center gap-4">
                <span>Press F1-F5 to navigate</span>
                <span>ADDR: {randomAddress}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 animate-pulse">
          <span className="text-xs font-mono text-text-muted">Scroll to explore</span>
          <div className="w-px h-8 bg-gradient-to-b from-matrix to-transparent" />
        </div>
      </div>
    </section>
  );
}
