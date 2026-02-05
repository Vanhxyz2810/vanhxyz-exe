"use client";

import { RegisterDisplay } from "@/components/ui/RegisterDisplay";
import { AssemblyBlock } from "@/components/ui/AssemblyBlock";
import { HexDump } from "@/components/ui/HexDump";
import { TechStack } from "@/components/ui/TechStack";
import { skills } from "@/data/portfolio-data";
import { getSkillBar } from "@/lib/utils";

export function SkillsSection() {
  // Group skills by category
  const categories = [
    { name: "Core", color: "matrix", iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg" },
    { name: "Assembly", color: "cyber-cyan", iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/aarch64/aarch64-original.svg" },
    { name: "Languages", color: "cyber-amber", iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" },
    { name: "Security", color: "matrix", iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg" },
    { name: "Tools", color: "cyber-cyan", iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg" },
  ];

  const skillCategories = categories.map((cat) => ({
    ...cat,
    skills: skills.filter((s) => s.category === cat.name),
  }));

  // CPU Flags simulation
  const flags = [
    { name: "CF", value: 0, desc: "Carry" },
    { name: "ZF", value: 1, desc: "Zero" },
    { name: "SF", value: 0, desc: "Sign" },
    { name: "OF", value: 0, desc: "Overflow" },
    { name: "PF", value: 1, desc: "Parity" },
    { name: "AF", value: 0, desc: "Aux Carry" },
    { name: "DF", value: 0, desc: "Direction" },
    { name: "IF", value: 1, desc: "Interrupt" },
  ];

  return (
    <section
      id="skills"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-terminal-bg"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-mono font-bold text-terminal-text">
            <span className="text-cyber-cyan">SECTION:</span>{" "}
            <span className="text-matrix">.skills</span>
          </h2>
          <p className="text-terminal-muted font-mono text-sm">
            ; CPU register dump of capabilities and expertise
          </p>
        </div>

        {/* Main CPU Register Display */}
        <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg" alt="" className="w-6 h-6" />
              <div>
                <h3 className="font-mono text-lg text-terminal-text">
                  CPU State
                </h3>
                <p className="text-xs text-terminal-muted font-mono">
                  x86_64 Architecture | Skills Loaded
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-matrix animate-pulse" />
              <span className="text-xs font-mono text-matrix">RUNNING</span>
            </div>
          </div>

          <RegisterDisplay registers={skills} />
        </div>

        {/* Tech Stack with Icons */}
        <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
          <TechStack />
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skillCategories.map((category) => (
            <div
              key={category.name}
              className="border border-terminal-border rounded-lg p-4 bg-terminal-surface/20 hover:border-matrix/50 transition-colors"
            >
              <div className="flex items-center gap-2 mb-4">
                <img src={category.iconUrl} alt="" className="w-4 h-4" />
                <h4 className={`font-mono text-sm text-${category.color}`}>
                  {category.name.toUpperCase()}
                </h4>
                <div className="flex-1 h-px bg-terminal-border" />
              </div>
              <div className="space-y-3">
                {category.skills.map((skill) => (
                  <div key={skill.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-terminal-text">
                        {skill.name}: {skill.skill}
                      </span>
                      <span className="font-mono text-matrix">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="font-mono text-xs text-terminal-muted">
                      {getSkillBar(skill.level, 15)}
                    </div>
                    <p className="text-xs text-terminal-muted">
                      {skill.description}
                    </p>
                  </div>
                ))}
                {category.skills.length === 0 && (
                  <p className="text-xs text-terminal-muted italic">
                    ; No skills in this category
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CPU Flags */}
        <div className="border border-terminal-border rounded-lg p-4 bg-terminal-surface/20">
          <h4 className="font-mono text-sm text-terminal-muted mb-4">
            EFLAGS Register
          </h4>
          <div className="flex flex-wrap gap-3">
            {flags.map((flag) => (
              <div
                key={flag.name}
                className={`px-3 py-1 rounded border ${
                  flag.value
                    ? "border-matrix bg-matrix/10 text-matrix"
                    : "border-terminal-border text-terminal-muted"
                }`}
              >
                <span className="font-mono text-xs">{flag.name}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-xs text-terminal-muted font-mono">
            ZF=1: Skills verified | IF=1: Learning interrupts enabled
          </div>
        </div>

        {/* Assembly Representation */}
        <div className="space-y-4">
          <h4 className="font-mono text-sm text-cyber-cyan">
            ; Skill acquisition routine
          </h4>
          <AssemblyBlock
            instructions={[
              { address: "0x0040F000", opcode: "mov", operands: "eax, passion", comment: "Load passion" },
              { address: "0x0040F005", opcode: "xor", operands: "ebx, ebx", comment: "Clear doubts" },
              { address: "0x0040F007", opcode: "inc", operands: "skill_level", comment: "Improve daily" },
              { address: "0x0040F00C", opcode: "call", operands: "practice", comment: "Hands-on RE" },
              { address: "0x0040F011", opcode: "test", operands: "eax, burnout", comment: "Check status" },
              { address: "0x0040F016", opcode: "jnz", operands: "take_break", comment: "Rest if needed" },
              { address: "0x0040F01B", opcode: "jmp", operands: "learn_loop", comment: "Continue learning" },
              { address: "0x0040F020", opcode: "call", operands: "sleep", comment: "Recharge" },
              { address: "0x0040F025", opcode: "jmp", operands: "learn_loop", comment: "Back to grind" },
            ]}
            showBytes={false}
          />
        </div>

        {/* Skill Matrix Hex */}
        <div className="text-center">
          <HexDump
            data="Skills matrix loaded. Proficiency levels normalized."
            address="0x0040F000"
            bytesPerLine={32}
            showAscii={false}
          />
        </div>
      </div>
    </section>
  );
}
