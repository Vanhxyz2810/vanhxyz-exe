'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// Devicon base URL
export const DEVICON_URL = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

// Tech category with items
export interface TechCategory {
  title: string;
  items: TechItem[];
}

export interface TechItem {
  name: string;
  iconUrl: string;
  url?: string;
}

export interface TechStackProps {
  className?: string;
}

// Tech stack data for Vanhxyz
const techCategories: TechCategory[] = [
  {
    title: 'Languages',
    items: [
      { name: 'Python', iconUrl: `${DEVICON_URL}/python/python-original.svg` },
      { name: 'Go', iconUrl: `${DEVICON_URL}/go/go-original-wordmark.svg` },
      { name: 'JavaScript', iconUrl: `${DEVICON_URL}/javascript/javascript-original.svg` },
      { name: 'TypeScript', iconUrl: `${DEVICON_URL}/typescript/typescript-original.svg` },
      { name: 'C', iconUrl: `${DEVICON_URL}/c/c-original.svg` },
      { name: 'C++', iconUrl: `${DEVICON_URL}/cplusplus/cplusplus-original.svg` },
      { name: 'C#', iconUrl: `${DEVICON_URL}/csharp/csharp-original.svg` },
      { name: 'Rust', iconUrl: `${DEVICON_URL}/rust/rust-original.svg` },
      { name: 'Assembly', iconUrl: `${DEVICON_URL}/aarch64/aarch64-original.svg` },
    ],
  },
  {
    title: 'Reverse Engineering',
    items: [
      { name: 'IDA Pro', iconUrl: `${DEVICON_URL}/jetbrains/jetbrains-original.svg` },
      { name: 'Ghidra', iconUrl: `${DEVICON_URL}/java/java-original.svg` },
      { name: 'x64dbg', iconUrl: `${DEVICON_URL}/windows8/windows8-original.svg` },
      { name: 'GDB', iconUrl: `${DEVICON_URL}/gnubash/gnubash-original.svg` },
      { name: 'WinDbg', iconUrl: `${DEVICON_URL}/windows11/windows11-original.svg` },
      { name: 'Linux', iconUrl: `${DEVICON_URL}/linux/linux-original.svg` },
    ],
  },
  {
    title: 'Backend & APIs',
    items: [
      { name: 'Node.js', iconUrl: `${DEVICON_URL}/nodejs/nodejs-original.svg` },
      { name: 'NestJS', iconUrl: `${DEVICON_URL}/nestjs/nestjs-original.svg` },
      { name: 'Django', iconUrl: `${DEVICON_URL}/django/django-plain.svg` },
      { name: 'FastAPI', iconUrl: `${DEVICON_URL}/fastapi/fastapi-original.svg` },
      { name: 'GraphQL', iconUrl: `${DEVICON_URL}/graphql/graphql-plain.svg` },
    ],
  },
  {
    title: 'Frontend',
    items: [
      { name: 'React', iconUrl: `${DEVICON_URL}/react/react-original.svg` },
      { name: 'Next.js', iconUrl: `${DEVICON_URL}/nextjs/nextjs-original.svg` },
      { name: 'Vue', iconUrl: `${DEVICON_URL}/vuejs/vuejs-original.svg` },
      { name: 'TailwindCSS', iconUrl: `${DEVICON_URL}/tailwindcss/tailwindcss-original.svg` },
    ],
  },
  {
    title: 'Databases',
    items: [
      { name: 'PostgreSQL', iconUrl: `${DEVICON_URL}/postgresql/postgresql-original.svg` },
      { name: 'MySQL', iconUrl: `${DEVICON_URL}/mysql/mysql-original.svg` },
      { name: 'MongoDB', iconUrl: `${DEVICON_URL}/mongodb/mongodb-original.svg` },
      { name: 'Redis', iconUrl: `${DEVICON_URL}/redis/redis-original.svg` },
      { name: 'SQLite', iconUrl: `${DEVICON_URL}/sqlite/sqlite-original.svg` },
      { name: 'Firebase', iconUrl: `${DEVICON_URL}/firebase/firebase-plain.svg` },
    ],
  },
  {
    title: 'Infra & DevOps',
    items: [
      { name: 'Docker', iconUrl: `${DEVICON_URL}/docker/docker-original.svg` },
      { name: 'Nginx', iconUrl: `${DEVICON_URL}/nginx/nginx-original.svg` },
      { name: 'Git', iconUrl: `${DEVICON_URL}/git/git-original.svg` },
      { name: 'GitHub', iconUrl: `${DEVICON_URL}/github/github-original-wordmark.svg` },
      { name: 'Bash', iconUrl: `${DEVICON_URL}/bash/bash-original.svg` },
      { name: 'Vercel', iconUrl: `${DEVICON_URL}/vercel/vercel-original.svg` },
    ],
  },
  {
    title: 'ML / Vision',
    items: [
      { name: 'PyTorch', iconUrl: `${DEVICON_URL}/pytorch/pytorch-original.svg` },
      { name: 'TensorFlow', iconUrl: `${DEVICON_URL}/tensorflow/tensorflow-original.svg` },
      { name: 'OpenCV', iconUrl: `${DEVICON_URL}/opencv/opencv-original.svg` },
      { name: 'NumPy', iconUrl: `${DEVICON_URL}/numpy/numpy-original.svg` },
      { name: 'Pandas', iconUrl: `${DEVICON_URL}/pandas/pandas-original.svg` },
      { name: 'Jupyter', iconUrl: `${DEVICON_URL}/jupyter/jupyter-original.svg` },
    ],
  },
];

export function TechStack({ className }: TechStackProps) {
  return (
    <div className={cn('space-y-8', className)}>
      {/* Section Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-cyber-cyan font-mono text-sm">[Tech]</span>
          <h2 className="font-mono text-xl text-text-primary">Stack</h2>
        </div>
        <p className="text-text-secondary text-sm font-mono">
          Tools I reach for to build, break, and analyze systems.
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-6">
        {techCategories.map((category, idx) => (
          <TechCategoryRow 
            key={category.title} 
            category={category}
            index={idx}
          />
        ))}
      </div>
    </div>
  );
}

// Individual category row
function TechCategoryRow({ 
  category, 
  index 
}: { 
  category: TechCategory; 
  index: number;
}) {
  // Alternate colors for categories
  const accentColors = [
    'text-matrix border-matrix/30',
    'text-cyber-cyan border-cyber-cyan/30',
    'text-cyber-amber border-cyber-amber/30',
    'text-cyber-red border-cyber-red/30',
  ];
  const accentColor = accentColors[index % accentColors.length];

  return (
    <div className="group">
      {/* Category Title */}
      <div className="flex items-center gap-2 mb-2">
        <span className={cn(
          'text-xs font-mono uppercase tracking-wider',
          accentColor.split(' ')[0]
        )}>
          {category.title}
        </span>
        <div className={cn(
          'flex-1 h-px',
          accentColor.split(' ')[1].replace('border-', 'bg-').replace('/30', '/20')
        )} />
      </div>

      {/* Items with dot separators */}
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {category.items.map((item, itemIdx) => (
          <React.Fragment key={item.name}>
            <TechIcon item={item} />
            {itemIdx < category.items.length - 1 && (
              <span className="text-text-muted mx-1">·</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// Individual tech icon with name
function TechIcon({ item }: { item: TechItem }) {
  return (
    <div 
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded
                 bg-terminal-surface/30 border border-terminal-border/50
                 hover:border-matrix/50 hover:bg-terminal-surface/60
                 transition-all duration-200 cursor-default group/icon"
      title={item.name}
    >
      <img 
        src={item.iconUrl} 
        alt={item.name}
        className="w-4 h-4 object-contain opacity-80 group-hover/icon:opacity-100
                   group-hover/icon:scale-110 transition-all duration-200"
        loading="lazy"
      />
      <span className="font-mono text-xs text-text-secondary group-hover/icon:text-text-primary transition-colors">
        {item.name}
      </span>
    </div>
  );
}

// Compact version for footer/sidebar
export function TechStackCompact({ className }: { className?: string }) {
  // Get top items from each category
  const topItems = techCategories.flatMap(cat => cat.items.slice(0, 2));

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {topItems.slice(0, 12).map((item) => (
        <span
          key={item.name}
          className="inline-flex items-center gap-1 px-2 py-1 
                     bg-terminal-surface/50 border border-terminal-border rounded
                     font-mono text-[10px] text-text-secondary
                     hover:border-matrix hover:text-matrix transition-colors"
        >
          <img 
            src={item.iconUrl} 
            alt={item.name}
            className="w-3 h-3 object-contain"
            loading="lazy"
          />
          <span>{item.name}</span>
        </span>
      ))}
    </div>
  );
}

export default TechStack;
export { techCategories };
