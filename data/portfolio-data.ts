/**
 * All content on the site lives here. Change a project or the role line and the
 * hero program is reassembled from it at build time (see lib/elf.ts), so keep
 * `profile.name`, `profile.role`, `profile.email` and project slugs plain ASCII.
 */

import type { IconName } from "@/lib/icons.generated";

// ----- Profile --------------------------------------------------------------

export const profile = {
  name: "Vanhxyz",
  /** Printed by the hero program, so it stays on one line. */
  role: "Reverse Engineer & Security Researcher",
  statement: "I analyze malware, reverse engineer firmware and play CTFs.",
  email: "vanhxyz@proton.me",
};

// ----- Navigation -----------------------------------------------------------

export interface NavItem {
  id: string;
  label: string;
}

export const navItems: NavItem[] = [
  { id: "projects", label: "Projects" },
  { id: "writeups", label: "Write-ups" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

// ----- Projects -------------------------------------------------------------

export interface Project {
  id: string;
  /** Repository name. It is the link text and is compiled into the hero program. */
  slug: string;
  /** Public repository. Leave it out until the link works for a visitor. */
  url?: string;
  kind: "Tool" | "Research" | "Malware analysis";
  year: number;
  description: string;
  /** Names match `tools` below where the tool is listed there. */
  stack: string[];
}

export const projects: Project[] = [
  {
    id: "crackme-solver",
    slug: "crackme-solver",
    kind: "Tool",
    year: 2024,
    description:
      "Solves crackmes automatically with symbolic execution. Gets through layered protections, including VM-based obfuscation and anti-debugging checks.",
    stack: ["Python", "angr", "Z3", "IDA Pro"],
  },
  {
    id: "pe-unpacker",
    slug: "pe-unpacker",
    kind: "Tool",
    year: 2024,
    description:
      "Unpacks Windows PE files protected with UPX, ASProtect or Themida, then rebuilds the original executable from a memory dump.",
    stack: ["Python", "pefile", "YARA", "Frida"],
  },
  {
    id: "ctf-writeups",
    slug: "ctf-writeups",
    kind: "Research",
    year: 2024,
    description:
      "Write-ups of reverse engineering and binary exploitation challenges from CTF competitions.",
    stack: ["Markdown", "Python", "Assembly"],
  },
  {
    id: "protocol-re",
    slug: "protocol-re",
    kind: "Research",
    year: 2023,
    description:
      "A proprietary game protocol, reverse engineered. Documents more than 40 packet types and includes a compatible proxy for traffic analysis.",
    stack: ["Wireshark", "IDA Pro", "C++", "WinSock"],
  },
  {
    id: "stealer-re",
    slug: "stealer-re",
    kind: "Malware analysis",
    year: 2023,
    description:
      "Analysis of an info-stealer malware family. C2 servers, indicators of compromise and decryption routines extracted, with a technical write-up.",
    stack: ["Ghidra", "x64dbg", "Python", "YARA"],
  },
  {
    id: "arm-iot",
    slug: "arm-iot-re",
    kind: "Research",
    year: 2023,
    description:
      "Firmware reverse engineering for an ARM Cortex-M4 IoT device. Found hardcoded credentials and buffer overflows in the UART handler.",
    stack: ["Ghidra", "QEMU", "GDB", "Binwalk"],
  },
];

// ----- Write-ups -------------------------------------------------------------

export interface Writeup {
  slug: string;
  title: string;
  summary: string;
  /** ISO date. */
  date: string;
  kind: string;
}

/** Newest first. Each one is a page at app/writeups/<slug>/page.tsx. */
export const writeups: Writeup[] = [
  {
    slug: "anti-debug-elf",
    title: "A tiny ELF that refuses to be debugged",
    summary:
      "The program on the front page, taken apart: how it spots a debugger with one system call, two ways past that check, and how to read its text without running it.",
    date: "2026-12-17",
    kind: "Reverse engineering",
  },
];

// ----- Skills ---------------------------------------------------------------

export interface Skill {
  name: string;
  detail: string;
}

/** The first three are what the work is about. They are set larger. */
export const skills: Skill[] = [
  {
    name: "Reverse engineering",
    detail: "Static and dynamic analysis, unpacking and deobfuscation, in IDA Pro, Ghidra and x64dbg.",
  },
  {
    name: "Malware analysis",
    detail: "PE structure, API hooking, sandbox evasion, persistence mechanisms.",
  },
  {
    name: "x86/x64 assembly",
    detail: "Calling conventions, shellcode, and reading x86_64 without a decompiler.",
  },
  {
    name: "Binary exploitation",
    detail: "ROP chains, heap exploits, buffer overflows, ret2libc, format strings.",
  },
  {
    name: "Debuggers",
    detail: "GDB, x64dbg, OllyDbg, WinDbg and LLDB, in user mode and kernel mode.",
  },
  {
    name: "Python",
    detail: "Automation, scripting and exploit development with pwntools, angr and z3-solver.",
  },
  {
    name: "C and C++",
    detail: "Low-level programming, WinAPI, Linux internals, driver development.",
  },
  {
    name: "Cryptography",
    detail: "AES and RSA, hash cracking, custom algorithms, protocol analysis.",
  },
];

// ----- Tools ----------------------------------------------------------------

export interface Tool {
  name: string;
  /** Omit when there is no faithful icon; the name is shown on its own. */
  icon?: IconName;
}

export interface ToolGroup {
  title: string;
  /** Folded away behind "More tools". */
  secondary?: boolean;
  tools: Tool[];
}

/** The first group is shown large. */
export const toolGroups: ToolGroup[] = [
  {
    title: "Reversing",
    tools: [
      { name: "IDA Pro", icon: "ida" },
      { name: "Ghidra", icon: "ghidra" },
      { name: "x64dbg", icon: "x64dbg" },
      { name: "GDB", icon: "gdb" },
      { name: "WinDbg", icon: "windbg" },
      { name: "OllyDbg", icon: "ollydbg" },
      { name: "angr", icon: "angr" },
      { name: "pwntools", icon: "pwntools" },
      { name: "Frida", icon: "frida" },
      { name: "YARA", icon: "yara" },
      { name: "Wireshark", icon: "wireshark" },
      { name: "QEMU", icon: "qemu" },
    ],
  },
  {
    title: "Languages",
    tools: [
      { name: "Assembly", icon: "assembly" },
      { name: "Python", icon: "python" },
      { name: "C", icon: "c" },
      { name: "C++", icon: "cpp" },
      { name: "C#", icon: "csharp" },
      { name: "Rust", icon: "rust" },
      { name: "Go", icon: "go" },
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
    ],
  },
  {
    title: "Backend",
    tools: [
      { name: "Node.js", icon: "nodejs" },
      { name: "NestJS", icon: "nestjs" },
      { name: "Django", icon: "django" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "GraphQL", icon: "graphql" },
    ],
  },
  {
    title: "Data",
    tools: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MySQL", icon: "mysql" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Redis", icon: "redis" },
      { name: "SQLite", icon: "sqlite" },
      { name: "Firebase", icon: "firebase" },
    ],
  },
  {
    title: "Frontend",
    secondary: true,
    tools: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Vue", icon: "vue" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
    ],
  },
  {
    title: "Infrastructure",
    tools: [
      { name: "Docker", icon: "docker" },
      { name: "Nginx", icon: "nginx" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Bash", icon: "bash" },
      { name: "Linux", icon: "linux" },
      { name: "Vercel", icon: "vercel" },
    ],
  },
  {
    title: "Machine learning",
    secondary: true,
    tools: [
      { name: "PyTorch", icon: "pytorch" },
      { name: "TensorFlow", icon: "tensorflow" },
      { name: "OpenCV", icon: "opencv" },
      { name: "NumPy", icon: "numpy" },
      { name: "pandas", icon: "pandas" },
      { name: "Jupyter", icon: "jupyter" },
    ],
  },
];

// ----- About ----------------------------------------------------------------

export const about = {
  story: [
    "It started with one question: how does this work? Python scripts came first, then assembly, then user-mode debuggers, then kernel exploits.",
    "I like knowing a program well enough that breaking it becomes optional. Away from IDA Pro I play CTFs, write technical posts and mentor people who are new to security.",
  ],
  learning: [
    "Windows kernel exploitation",
    "Advanced malware techniques",
    "Automated fuzzing and analysis",
  ],
  stats: [
    { label: "CTFs played", value: "30+" },
    { label: "binaries analyzed", value: "500+" },
    { label: "tools built", value: "15+" },
    { label: "bugs found", value: "50+" },
  ],
};

export interface TimelineEvent {
  year: number;
  title: string;
  description: string;
}

export const timeline: TimelineEvent[] = [
  {
    year: 2018,
    title: "First code",
    description: "Started programming with Python. Fell for automation and scripting.",
  },
  {
    year: 2019,
    title: "Assembly",
    description: "First encounter with x86 assembly. Low-level programming turned out to be beautiful.",
  },
  {
    year: 2020,
    title: "First CTF",
    description: "Played a first CTF and got hooked on the reverse engineering challenges.",
  },
  {
    year: 2021,
    title: "Malware analysis",
    description: "Started analyzing real-world samples. Learned PE structure and Windows internals.",
  },
  {
    year: 2022,
    title: "Bug bounty",
    description: "Found a first valid bug through reverse engineering. Reward: $2,500.",
  },
  {
    year: 2023,
    title: "Open source",
    description: "Started publishing RE tools and CTF write-ups on GitHub.",
  },
  {
    year: 2024,
    title: "Kernel exploitation",
    description: "Going deeper into kernel exploitation and advanced persistent threats.",
  },
];

// ----- Contact --------------------------------------------------------------

export interface Social {
  platform: string;
  handle: string;
  /** Leave it out if there is no public profile page to open. */
  url?: string;
  icon?: IconName;
}

export const contact = {
  intro:
    "Open to CTF teams, research collaborations and interesting projects. Happy to talk reverse engineering or security research.",
  /** Each one opens the visitor's mail app with the subject filled in. */
  subjects: ["CTF team", "Research collaboration", "Project"],
  socials: [
    {
      platform: "GitHub",
      handle: "@vanhxyz2810",
      url: "https://github.com/vanhxyz2810",
      icon: "github",
    },
    {
      platform: "Telegram",
      handle: "@Vanhxyz",
      url: "https://t.me/deptrais1hp",
      icon: "telegram",
    },
    {
      platform: "CTFtime",
      handle: "Vanhxyz",
      icon: "ctftime",
    },
    {
      platform: "Hack The Box",
      handle: "vanhxyz",
      url: "https://app.hackthebox.com/users/vanhxyz",
      icon: "hackthebox",
    },
  ] satisfies Social[] as Social[],
};

/** Icon for a tool name, wherever it is mentioned. */
export const toolIcon = (name: string): IconName | undefined => {
  if (name === "Markdown") return "markdown";
  return toolGroups.flatMap((group) => group.tools).find((tool) => tool.name === name)?.icon;
};
