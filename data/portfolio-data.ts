// ============================================
// Portfolio Data - Vanhxyz
// Theme: Assembly, Reverse Engineering, Python
// Author: Vanhxyz
// ============================================

// ----- Types -----

export interface Project {
  id: string;
  name: string;        // → MemoryCard.title
  address: string;     // → MemoryCard.address  
  description: string; // → MemoryCard.description
  tags: string[];      // → MemoryCard.tags
  type: "CTF" | "Tool" | "Research" | "Malware";
  techStack: string[];
  githubUrl?: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Insane";
  year: number;
}

export interface SkillRegister {
  name: string;        // EAX, EBX, ECX, EDX...
  skill: string;       // → RegisterDisplay
  level: number;       // 0-100
  category: string;
  description: string;
}

export interface TimelineEvent {
  address: string;
  year: string;
  title: string;
  description: string;
  category: "Education" | "Work" | "Achievement" | "Research";
}

export interface NavItem {
  key: string;
  label: string;
  shortcut: string;
  href: string;
}

// ----- Navigation Data -----

export const navItems: NavItem[] = [
  { key: "F1", label: "Hero", shortcut: "F1", href: "#hero" },
  { key: "F2", label: "About", shortcut: "F2", href: "#about" },
  { key: "F3", label: "Projects", shortcut: "F3", href: "#projects" },
  { key: "F4", label: "Skills", shortcut: "F4", href: "#skills" },
  { key: "F5", label: "Contact", shortcut: "F5", href: "#contact" },
];

// ----- Skills Data (CPU Registers Style) -----

export const skills: SkillRegister[] = [
  {
    name: "EAX",
    skill: "x86/x64 Assembly",
    level: 85,
    category: "Assembly",
    description: "IDA Pro, Ghidra, x86_64 instructions, calling conventions, shellcoding"
  },
  {
    name: "EBX",
    skill: "Python",
    level: 90,
    category: "Languages",
    description: "Automation, scripting, pwntools, angr, z3-solver, exploit development"
  },
  {
    name: "ECX",
    skill: "Reverse Engineering",
    level: 82,
    category: "Core",
    description: "Static/dynamic analysis, unpacking, deobfuscation, malware analysis"
  },
  {
    name: "EDX",
    skill: "Binary Exploitation",
    level: 78,
    category: "Security",
    description: "ROP chains, heap exploits, buffer overflow, ret2libc, format string"
  },
  {
    name: "ESI",
    skill: "C/C++",
    level: 70,
    category: "Languages",
    description: "Low-level programming, WinAPI, Linux internals, driver development"
  },
  {
    name: "EDI",
    skill: "Malware Analysis",
    level: 75,
    category: "Security",
    description: "PE structure, API hooking, sandbox evasion, persistence mechanisms"
  },
  {
    name: "ESP",
    skill: "Debuggers",
    level: 88,
    category: "Tools",
    description: "GDB, x64dbg, OllyDbg, WinDbg, LLDB - both user & kernel mode"
  },
  {
    name: "EBP",
    skill: "Cryptography",
    level: 65,
    category: "Security",
    description: "AES/RSA, hash cracking, custom crypto algorithms, protocol analysis"
  },
];

// ----- Projects Data -----

export const projects: Project[] = [
  {
    id: "crackme-solver",
    name: "crackme_solver.exe",
    address: "0x00401000",
    description: "Automated crackme solver using symbolic execution. Defeats multiple protection layers including VM-based obfuscation and anti-debugging techniques.",
    tags: ["CTF", "Symbolic", "angr", "Automation"],
    type: "Tool",
    techStack: ["Python", "angr", "Z3", "IDA Pro"],
    githubUrl: "https://github.com/vanhxyz/crackme-solver",
    difficulty: "Hard",
    year: 2024
  },
  {
    id: "pe-unpacker",
    name: "pe_unpacker.py",
    address: "0x00402000",
    description: "Universal PE unpacker supporting UPX, ASProtect, Themida. Uses memory forensic techniques and reconstructs original PE from memory dump.",
    tags: ["Tool", "PE", "Unpacking", "Windows"],
    type: "Tool",
    techStack: ["Python", "pefile", "yara", "frida"],
    githubUrl: "https://github.com/vanhxyz/pe-unpacker",
    difficulty: "Hard",
    year: 2024
  },
  {
    id: "protocol-re",
    name: "protocol_re.dll",
    address: "0x00403000",
    description: "Reverse engineered proprietary game protocol. Documented 40+ packet types and built compatible proxy for traffic analysis.",
    tags: ["Research", "Network", "Protocol", "Game"],
    type: "Research",
    techStack: ["Wireshark", "IDA Pro", "C++", "WinSock"],
    githubUrl: "https://github.com/vanhxyz/protocol-re",
    difficulty: "Medium",
    year: 2023
  },
  {
    id: "stealer-re",
    name: "stealer_analysis.bin",
    address: "0x00404000",
    description: "Deep analysis of info-stealer malware family. Extracted C2 servers, IOCs, and decryption routines. Published technical writeup.",
    tags: ["Malware", "Stealer", "IOC", "Report"],
    type: "Malware",
    techStack: ["Ghidra", "x64dbg", "Python", "YARA"],
    githubUrl: "https://github.com/vanhxyz/stealer-re",
    difficulty: "Hard",
    year: 2023
  },
  {
    id: "arm-iot",
    name: "arm_firmware.bin",
    address: "0x00405000",
    description: "IoT firmware RE for ARM Cortex-M4. Identified hardcoded credentials and buffer overflow vulnerabilities in UART handler.",
    tags: ["Research", "ARM", "IoT", "Firmware"],
    type: "Research",
    techStack: ["Ghidra", "QEMU", "ARM-GDB", "Binwalk"],
    githubUrl: "https://github.com/vanhxyz/arm-iot-re",
    difficulty: "Medium",
    year: 2023
  },
  {
    id: "ctf-writeups",
    name: "ctf_writeups.md",
    address: "0x00406000",
    description: "Collection of CTF writeups focusing on reverse engineering and binary exploitation challenges from various competitions.",
    tags: ["CTF", "Writeup", "Education", "RE"],
    type: "Research",
    techStack: ["Markdown", "Python", "Assembly"],
    githubUrl: "https://github.com/vanhxyz/ctf-writeups",
    difficulty: "Medium",
    year: 2024
  },
];

// ----- Timeline / Journey Data -----

export const timeline: TimelineEvent[] = [
  {
    address: "0x401000",
    year: "2018",
    title: "First Code",
    description: "Started programming journey with Python. Fell in love with automation and scripting.",
    category: "Education"
  },
  {
    address: "0x402000",
    year: "2019",
    title: "Assembly Discovery",
    description: "First encounter with x86 assembly. Realized the beauty of low-level programming.",
    category: "Education"
  },
  {
    address: "0x403000",
    year: "2020",
    title: "First CTF",
    description: "Participated in first CTF competition. Got hooked on reverse engineering challenges.",
    category: "Achievement"
  },
  {
    address: "0x404000",
    year: "2021",
    title: "Malware Analysis",
    description: "Started analyzing real-world malware samples. Learned PE structure and Windows internals.",
    category: "Work"
  },
  {
    address: "0x405000",
    year: "2022",
    title: "Bug Bounty",
    description: "Found first valid bug through reverse engineering. Reward: $2,500.",
    category: "Achievement"
  },
  {
    address: "0x406000",
    year: "2023",
    title: "Open Source",
    description: "Started publishing RE tools and CTF writeups on GitHub. Building community.",
    category: "Achievement"
  },
  {
    address: "0x407000",
    year: "2024",
    title: "Continuous Learning",
    description: "Diving deeper into kernel exploitation and advanced persistent threats.",
    category: "Education"
  },
];

// ----- Hero Content -----

export const heroContent = {
  headline: "> Initializing Vanhxyz profile...",
  subheadline: "Reverse Engineering × Backend Development",
  description: "Security researcher by curiosity, reverse engineer by passion. I dissect binaries to understand how things work under the hood.",
  ctaPrimary: {
    label: "Explore Projects",
    href: "#projects",
    variant: "green" as const
  },
  ctaSecondary: {
    label: "Get in Touch",
    href: "#contact",
    variant: "cyan" as const
  },
  typingSpeed: 50,
};

// ----- About Content -----

export const aboutContent = {
  headline: "> whoami",
  bio: {
    name: "Vanhxyz",
    handle: "@vanhxyz",
    role: "Reverse Engineer & Security Researcher",
    location: "0x7FFE0000 (The Stack)",
    philosophy: "Curiosity-driven security researcher with a passion for low-level analysis",
  },
  story: [
    "My journey started with a simple question: 'How does this work?'",
    "",
    "From Python scripts to assembly code, from user-mode debuggers to kernel exploits - every binary tells a story. My job is to read between the bytes.",
    "",
    "I believe in the hacker mindset: not breaking things, but understanding them deeply enough that breaking becomes optional.",
    "",
    "When I'm not staring at IDA Pro, you'll find me participating in CTFs, writing technical blogs, or mentoring newcomers in the security community."
  ],
  interests: [
    "Low-level system analysis",
    "Malware reverse engineering", 
    "Binary exploitation",
    "Automated vulnerability discovery",
    "Teaching & mentoring"
  ],
  assemblyBio: [
    { address: "0x00401000", opcode: "push", operands: "ebp", comment: "Save base pointer" },
    { address: "0x00401001", opcode: "mov", operands: "ebp, esp", comment: "Setup stack frame" },
    { address: "0x00401003", opcode: "sub", operands: "esp, 0x414", comment: "Allocate local vars" },
    { address: "0x00401009", opcode: "mov", operands: "eax, [curiosity]", comment: "Load curiosity" },
    { address: "0x0040100E", opcode: "xor", operands: "ebx, ebx", comment: "Clear doubts" },
    { address: "0x00401010", opcode: "inc", operands: "skill_level", comment: "Daily improvement" },
    { address: "0x00401015", opcode: "call", operands: "_analyze_binary", comment: "RE tasks" },
    { address: "0x0040101A", opcode: "jmp", operands: "_infinite_loop", comment: "while(1) learn()" },
    { address: "0x0040101F", opcode: "leave", operands: "", comment: "Cleanup" },
    { address: "0x00401020", opcode: "ret", operands: "0x0", comment: "Return to OS" },
  ],
  stats: [
    { label: "CTFs Played", value: "30+" },
    { label: "Binaries Analyzed", value: "500+" },
    { label: "Tools Built", value: "15+" },
    { label: "Bugs Found", value: "50+" },
  ],
};

// ----- Contact Content -----

export const contactContent = {
  headline: "> establish_connection()",
  description: "Always interested in discussing reverse engineering, security research, or potential collaborations. Let's decode something together.",
  email: "vanhxyz@proton.me",
  availability: "Open to CTF teams, research collaborations, and interesting projects",
  socials: [
    { 
      platform: "GitHub", 
      handle: "@vanhxyz2810", 
      url: "https://github.com/vanhxyz2810",
      iconUrl: "https://nedsifox.nedsion.xyz/static/images/github.svg"
    },
    { 
      platform: "Telegram", 
      handle: "@Vanhxyz", 
      url: "https://t.me/Vanhxyz",
      iconUrl: "https://www.svgrepo.com/show/354443/telegram.svg"
    },
    { 
      platform: "CTFtime", 
      handle: "Vanhxyz", 
      url: "https://ctftime.org/user/vanhxyz",
      iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23FF6B6B'%3E%3Cpath d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E"
    },
    { 
      platform: "Hack The Box", 
      handle: "vanhxyz", 
      url: "https://app.hackthebox.com/users/vanhxyz",
      iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%239FEF00'%3E%3Cpath d='M12 2L2 12l10 10 10-10L12 2zm0 3.5L18.5 12 12 18.5 5.5 12 12 5.5z'/%3E%3C/svg%3E"
    },
  ],
  formFields: [
    { name: "name", label: "Handle/Name", type: "text", placeholder: "0x41414141..." },
    { name: "email", label: "Email", type: "email", placeholder: "hacker@example.com" },
    { name: "subject", label: "Subject", type: "text", placeholder: "RE: Binary Analysis" },
    { name: "message", label: "Message", type: "textarea", placeholder: "Enter your payload..." },
  ],
};

// ----- Footer Content -----

export const footerContent = {
  copyright: "© 2026 Vanhxyz. All rights reserved.",
  buildInfo: "Built with 💖 by Vanhxyz",
  quote: "The quieter you become, the more you are able to hear.",
  hexSignature: "56 61 6E 68 78 79 7A", // "Vanhxyz"
};
