"use client";

import { useState, useEffect } from "react";
import { AssemblyBlock } from "@/components/ui/AssemblyBlock";
import { HexDump } from "@/components/ui/HexDump";
import { aboutContent, timeline } from "@/data/portfolio-data";
import { formatAddress } from "@/lib/utils";

export function AboutSection() {
  const [timestamp, setTimestamp] = useState("; Loading...");
  
  useEffect(() => {
    const now = new Date();
    setTimestamp(`; Generated at ${now.toISOString()} ; Timestamp: 0x${Math.floor(now.getTime() / 1000).toString(16)}`);
  }, []);

  return (
    <section
      id="about"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-terminal-bg"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-mono font-bold text-text-primary">
            <span className="text-cyber-cyan">SECTION:</span>{" "}
            <span className="text-matrix">.about</span>
          </h2>
          <p className="text-text-muted font-mono text-sm">
            ; whoami - Getting to know Vanhxyz
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Bio & Story */}
          <div className="space-y-8">
            {/* Identity Card */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-matrix/30 to-cyber-cyan/30 border border-matrix/50 flex items-center justify-center">
                  <span className="text-xl">👾</span>
                </div>
                <div>
                  <h3 className="font-mono text-lg text-text-primary">
                    {aboutContent.bio.name}
                  </h3>
                  <p className="text-sm text-text-muted font-mono">
                    {aboutContent.bio.handle}
                  </p>
                </div>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                {aboutContent.bio.philosophy}
              </p>
              <div className="space-y-2 font-mono text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Role:</span>
                  <span className="text-cyber-cyan">{aboutContent.bio.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Location:</span>
                  <span className="text-matrix">{aboutContent.bio.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Status:</span>
                  <span className="text-matrix animate-pulse">● Debugging</span>
                </div>
              </div>
            </div>

            {/* Personal Story */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
              <h3 className="font-mono text-lg text-cyber-cyan mb-4">
                {aboutContent.headline}
              </h3>
              <div className="space-y-4 text-text-secondary text-sm leading-relaxed">
                {aboutContent.story.map((paragraph, index) => (
                  <p key={index} className={paragraph === "" ? "hidden" : ""}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Interests */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
              <h4 className="font-mono text-sm text-text-muted mb-4">
                ; Interests & Focus Areas
              </h4>
              <div className="flex flex-wrap gap-2">
                {aboutContent.interests.map((interest, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-xs font-mono bg-terminal-bg border border-terminal-border text-cyber-cyan rounded"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Assembly Bio */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-mono text-lg text-cyber-cyan">
                  Life.asm
                </h3>
                <span className="text-xs text-text-muted font-mono">
                  {timestamp}
                </span>
              </div>
              <AssemblyBlock
                instructions={aboutContent.assemblyBio}
                showBytes={false}
              />
            </div>

            {/* Quote */}
            <div className="border-l-4 border-cyber-amber pl-4 py-2">
              <p className="text-text-muted italic">
                &ldquo;The quieter you become, the more you are able to hear.&rdquo;
              </p>
              <p className="text-xs text-text-muted mt-1">— Ram Dass (modified for RE)</p>
            </div>
          </div>

          {/* Right: Journey Timeline */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xl">🗺️</span>
              <h3 className="font-mono text-lg text-text-primary">
                Journey Timeline
              </h3>
              <div className="flex-1 h-px bg-terminal-border" />
            </div>

            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-4 top-0 bottom-0 w-px bg-terminal-border" />

              {/* Timeline Events */}
              <div className="space-y-6">
                {timeline.map((event, index) => (
                  <div
                    key={event.address}
                    className="relative pl-12 group"
                  >
                    {/* Timeline Dot */}
                    <div className="absolute left-2 top-1 w-2 h-2 rounded-full bg-matrix group-hover:scale-150 transition-transform" />

                    {/* Event Card */}
                    <div className="border border-terminal-border rounded-lg p-4 bg-terminal-surface/20 hover:border-matrix/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-text-muted">
                          {formatAddress(parseInt(event.address, 16))}
                        </span>
                        <span className="text-xs font-mono text-cyber-cyan">
                          {event.year}
                        </span>
                      </div>
                      <h4 className="font-mono text-sm text-text-primary mb-1">
                        {event.title}
                      </h4>
                      <p className="text-xs text-text-muted">
                        {event.description}
                      </p>
                      <div className="mt-2">
                        <span className="inline-block px-2 py-0.5 text-xs font-mono rounded bg-terminal-bg border border-terminal-border text-cyber-cyan">
                          {event.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              {aboutContent.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border border-terminal-border rounded-lg p-4 text-center bg-terminal-surface/20"
                >
                  <div className="text-2xl font-mono font-bold text-matrix">
                    {stat.value}
                  </div>
                  <div className="text-xs text-text-muted font-mono">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Current Focus */}
            <div className="border border-terminal-border rounded-lg p-4 bg-terminal-surface/20">
              <h4 className="font-mono text-sm text-matrix mb-2">
                ; Currently Learning
              </h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li className="flex items-center gap-2">
                  <span className="text-matrix">→</span>
                  Windows Kernel Exploitation
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-matrix">→</span>
                  Advanced Malware Techniques
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-matrix">→</span>
                  Automated Fuzzing & Analysis
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom: Hex ASCII Art */}
        <div className="border-t border-terminal-border pt-8">
          <div className="font-mono text-xs text-text-muted text-center space-y-1 opacity-60">
            <div>
              01010110 01100001 01101110 01101000 01111000 01111001 01111010
            </div>
            <div className="text-matrix">
              &ldquo;Curiosity is the whetstone of the mind&rdquo;
            </div>
            <div>
              01010010 01100101 01110110 01100101 01110010 01110011 01100101
              00100000 01000101 01101110 01100111 01101001 01101110 01100101 01100101 01110010
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
