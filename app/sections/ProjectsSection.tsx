"use client";

import { useState, useMemo } from "react";
import { MemoryCard } from "@/components/ui/MemoryCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { HexDump } from "@/components/ui/HexDump";
import { projects, type Project } from "@/data/portfolio-data";
import { getDifficultyColor, getDifficultyByte, formatAddress } from "@/lib/utils";

type FilterType = "All" | Project["type"];

const filters: FilterType[] = ["All", "CTF", "Tool", "Research", "Malware"];

export function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    return projects.filter((p) => p.type === activeFilter);
  }, [activeFilter]);

  const projectStats = useMemo(() => {
    return {
      total: projects.length,
      ctf: projects.filter((p) => p.type === "CTF").length,
      tools: projects.filter((p) => p.type === "Tool").length,
      research: projects.filter((p) => p.type === "Research").length,
      malware: projects.filter((p) => p.type === "Malware").length,
    };
  }, []);

  return (
    <section
      id="projects"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-terminal-bg"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-mono font-bold text-terminal-text">
            <span className="text-cyber-cyan">SECTION:</span>{" "}
            <span className="text-matrix">.projects</span>
          </h2>
          <p className="text-terminal-muted font-mono text-sm max-w-2xl mx-auto">
            ; Memory-mapped I/O of reverse engineering challenges and tools
          </p>
        </div>

        {/* Stats Bar */}
        <div className="flex flex-wrap justify-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 border border-terminal-border rounded-lg bg-terminal-surface/20">
            <span className="text-terminal-muted text-xs font-mono">TOTAL:</span>
            <span className="text-matrix font-mono font-bold">{projectStats.total}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 border border-terminal-border rounded-lg bg-terminal-surface/20">
            <span className="text-terminal-muted text-xs font-mono">CTF:</span>
            <span className="text-cyber-cyan font-mono font-bold">{projectStats.ctf}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 border border-terminal-border rounded-lg bg-terminal-surface/20">
            <span className="text-terminal-muted text-xs font-mono">TOOLS:</span>
            <span className="text-cyber-amber font-mono font-bold">{projectStats.tools}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 border border-terminal-border rounded-lg bg-terminal-surface/20">
            <span className="text-terminal-muted text-xs font-mono">RESEARCH:</span>
            <span className="text-matrix font-mono font-bold">{projectStats.research}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-2">
          {filters.map((filter) => (
            <GlowButton
              key={filter}
              variant={activeFilter === filter ? "green" : "cyan"}
              size="sm"
              onClick={() => setActiveFilter(filter)}
            >
              <span className="font-mono text-xs">
                {filter === "All" ? "*.*" : filter.toUpperCase()}
              </span>
            </GlowButton>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project, index) => (
            <MemoryCard
              key={project.id}
              title={project.name}
              description={project.description}
              tags={project.tags}
              address={project.address}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="text-center py-12 border border-terminal-border rounded-lg bg-terminal-surface/10">
            <p className="text-terminal-muted font-mono">
              ; No projects found for filter: {activeFilter}
            </p>
            <GlowButton
              variant="cyan"
              size="sm"
              onClick={() => setActiveFilter("All")}
              className="mt-4"
            >
              Reset Filter
            </GlowButton>
          </div>
        )}

        {/* Memory Map Visualization */}
        <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
          <h3 className="font-mono text-sm text-terminal-muted mb-4">
            ; Memory Map Visualization
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {projects.map((project) => (
              <a
                key={project.id}
                href={`#${project.id}`}
                className="group relative p-3 border border-terminal-border rounded bg-terminal-bg hover:border-matrix transition-colors"
              >
                <div className="text-xs font-mono text-terminal-muted group-hover:text-matrix transition-colors">
                  {formatAddress(parseInt(project.address, 16))}
                </div>
                <div className="text-xs font-mono text-terminal-text truncate">
                  {project.name.slice(0, 12)}...
                </div>
                <div className={`text-xs font-mono ${getDifficultyColor(project.difficulty)}`}>
                  {getDifficultyByte(project.difficulty)}
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Hex Footer */}
        <div className="text-center">
          <HexDump
            data="Projects loaded into memory. Ready for analysis."
            address="0x0040A000"
            bytesPerLine={32}
            showAscii={false}
          />
        </div>
      </div>
    </section>
  );
}
