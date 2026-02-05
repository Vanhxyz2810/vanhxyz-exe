"use client";

import { useCallback } from "react";
import { Scanlines } from "@/components/ui/Scanlines";
import { DebuggerNav } from "@/components/ui/DebuggerNav";
import { HeroSection } from "./sections/HeroSection";
import { AboutSection } from "./sections/AboutSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ContactSection } from "./sections/ContactSection";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { scrollToElement } from "@/lib/utils";
import { navItems } from "@/data/portfolio-data";

export default function Home() {
  const handleNavigate = useCallback((section: string) => {
    scrollToElement(section);
  }, []);

  // Enable F1-F5 keyboard navigation
  useKeyboardShortcuts({
    shortcuts: [
      { key: "F1", action: () => handleNavigate("hero"), preventDefault: true },
      { key: "F2", action: () => handleNavigate("about"), preventDefault: true },
      { key: "F3", action: () => handleNavigate("projects"), preventDefault: true },
      { key: "F4", action: () => handleNavigate("skills"), preventDefault: true },
      { key: "F5", action: () => handleNavigate("contact"), preventDefault: true },
    ],
  });

  return (
    <main className="min-h-screen bg-terminal-bg text-terminal-text font-sans selection:bg-matrix/30 selection:text-matrix">
      {/* CRT Scanlines Overlay */}
      <Scanlines />

      {/* Navigation */}
      <DebuggerNav items={navItems} />

      {/* Page Sections */}
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-terminal-border bg-terminal-bg">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-terminal-muted">
            <div className="flex items-center gap-4">
              <span>© 2026 Vanhxyz</span>
              <span className="hidden sm:inline">|</span>
              <span>Built with 💖 by Vanhxyz</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-matrix">48 65 78 20 72 75 6C 65 73 21</span>
              <span>|</span>
              <span>EOF</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
