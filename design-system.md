# Terminal Noir - Design System

> Design System cho Portfolio phong cách Cyber-Hacker/Security Researcher
> 
> Theme: Reverse Engineering | Assembly | Python

---

## 🎨 Philosophy

**Terminal Noir** tạo cảm giác như đang làm việc trong một môi trường terminal/debugger chuyên nghiệp. Thiết kế lấy cảm hứng từ:
- IDA Pro / Ghidra disassembler
- Terminal hacker trong phim Matrix
- Debugger tools (x64dbg, OllyDbg)
- Dark IDE themes (VS Code Dark+)

### Core Principles
1. **Function over Form** - UI phục vụ việc showcase kỹ năng RE/Security
2. **Authenticity** - Màu sắc và patterns giống tools thật
3. **Readability** - Code và text luôn dễ đọc
4. **Subtle Effects** - Glow, scanlines nhẹ nhàng, không overwhelming

---

## 🌈 Color Palette

### Primary Colors
| Color | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **Matrix Green** | `#00FF41` | rgb(0, 255, 65) | Primary accent, success, main highlights |
| **Cyber Cyan** | `#00D9FF` | rgb(0, 217, 255) | Secondary accent, links, info |
| **Amber** | `#FF9F0A` | rgb(255, 159, 10) | Warnings, important markers |
| **Alert Red** | `#FF453A` | rgb(255, 69, 58) | Errors, danger, breakpoints |

### Background Colors
| Color | Hex | Usage |
|-------|-----|-------|
| **BG Primary** | `#0D1117` | Main background |
| **BG Surface** | `#161B22` | Cards, elevated surfaces |
| **BG Elevated** | `#21262D` | Hover states, inputs |
| **Border** | `#30363D` | Dividers, borders |

### Text Colors
| Color | Hex | Usage |
|-------|-----|-------|
| **Text Primary** | `#E6EDF3` | Headings, important text |
| **Text Secondary** | `#7D8590` | Body text, descriptions |
| **Text Muted** | `#484F58` | Comments, placeholders |

### Color Usage Patterns
```
Success/Active:   Matrix Green (#00FF41)
Info/Links:       Cyber Cyan (#00D9FF)  
Warnings:         Amber (#FF9F0A)
Errors/Danger:    Red (#FF453A)

Background:       Dark layers (#0D1117 → #21262D)
Borders:          Subtle grays (#30363D)
```

---

## 🔤 Typography

### Font Families
```css
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
--font-sans: 'Inter', 'Space Grotesk', system-ui, sans-serif;
```

### Type Scale

| Level | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| **Hero** | 48px | 56px | 700 | Main headline |
| **H1** | 36px | 44px | 700 | Page titles |
| **H2** | 28px | 36px | 600 | Section headers |
| **H3** | 20px | 28px | 600 | Subsection |
| **Body** | 16px | 24px | 400 | Paragraphs |
| **Code** | 14px | 20px | 400 | Code, addresses |
| **Caption** | 12px | 16px | 400 | Labels, meta |

### Typography Patterns
- **Headings**: Font mono, weight 600-700
- **Body**: Font sans, weight 400
- **Code/Technical**: Font mono, weight 400
- **Comments**: Font mono, italic, muted color

---

## 📐 Spacing System

### Base Unit: 4px
```
4px  → xs  → 0.25rem
8px  → sm  → 0.5rem
16px → md  → 1rem
24px → lg  → 1.5rem
32px → xl  → 2rem
48px → 2xl → 3rem
64px → 3xl → 4rem
```

### Layout Spacing
- **Section padding**: 64px-96px vertical
- **Container max-width**: 1280px (7xl)
- **Card padding**: 16px-24px
- **Element gap**: 8px-16px

---

## 🧩 Components

### 1. TerminalText
Typing animation cho text.

**Props:**
- `text`: string - Text to type
- `speed`: number (50ms) - Typing speed
- `showCursor`: boolean - Show blinking cursor

**Usage:**
```tsx
<TerminalText text="Hello World" speed={50} showCursor />
```

---

### 2. HexDump
Hiển thị data dạng hex dump.

**Props:**
- `data`: string - Text to convert
- `address`: string - Starting address
- `highlightIndices`: number[] - Bytes to highlight

**Usage:**
```tsx
<HexDump data="Hello" address="0x00401000" />
```

---

### 3. AssemblyBlock
Hiển thị assembly code.

**Props:**
- `instructions`: AssemblyInstruction[]
- `showBytes`: boolean
- `showAddress`: boolean

**Usage:**
```tsx
<AssemblyBlock
  instructions={[
    { opcode: 'mov', operands: 'rax, rbx', comment: 'Copy value' },
  ]}
/>
```

---

### 4. GlowButton
Button với glow effect.

**Variants:** `green` | `cyan` | `amber` | `red` | `ghost`

**Sizes:** `sm` | `md` | `lg`

**Usage:**
```tsx
<GlowButton variant="green" size="md">
  Click Me
</GlowButton>
```

---

### 5. MemoryCard
Project card dạng memory region.

**Props:**
- `title`: string
- `description`: string
- `tags`: string[]
- `address`: string (e.g., "0x00401000")
- `type`: 'CTF' | 'Tool' | 'Research' | ...

**Usage:**
```tsx
<MemoryCard
  title="crackme.exe"
  address="0x00401000"
  description="RE challenge"
  tags={["x86", "Ghidra"]}
  type="CTF"
/>
```

---

### 6. DebuggerNav
Navigation bar dạng debugger toolbar.

**Props:**
- `items`: NavItem[] - Navigation items
- `brand`: string - Logo text

**Usage:**
```tsx
<DebuggerNav
  brand="portfolio.exe"
  items={[
    { label: "About", href: "#about", shortcut: "F1" },
  ]}
/>
```

---

### 7. RegisterDisplay
Hiển thị skills dạng CPU registers.

**Props:**
- `registers`: Register[] - Các register/skill
- `showDescriptions`: boolean

**Usage:**
```tsx
<RegisterDisplay
  registers={[
    { name: "EAX", skill: "x86 Assembly", level: 75 },
  ]}
/>
```

---

### 8. Scanlines
CRT scanline overlay.

**Props:**
- `opacity`: number
- `enableMovingScan`: boolean
- `enableStaticScan`: boolean
- `enableVignette`: boolean

**Usage:**
```tsx
<Scanlines opacity={0.15} enableMovingScan enableVignette />
```

---

## ✨ Effects & Animations

### Glow Effects
```css
/* Text glow */
.text-glow {
  text-shadow: 0 0 10px rgba(0, 255, 65, 0.5);
}

/* Box glow */
.box-glow-green {
  box-shadow: 0 0 20px rgba(0, 255, 65, 0.3);
}
```

### Animations
| Name | Duration | Usage |
|------|----------|-------|
| `blink` | 1s | Cursor |
| `glow-pulse` | 2s | Active states |
| `glitch` | 200ms | Hover effects |
| `scan` | 8s | Moving scanline |

### CSS Custom Properties
```css
--terminal-bg: #0D1117;
--terminal-surface: #161B22;
--terminal-border: #30363D;
--matrix: #00FF41;
--cyber-cyan: #00D9FF;
--cyber-amber: #FF9F0A;
```

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Usage |
|------------|-------|-------|
| `sm` | 640px | Mobile landscape |
| `md` | 768px | Tablet |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Large desktop |
| `2xl` | 1536px | Extra large |

### Mobile Adaptations
- Hide scanlines trên mobile (performance)
- Stack grid layouts
- Reduce animation complexity
- Touch-friendly tap targets (min 44px)

---

## ♿ Accessibility

### Color Contrast
- Text primary: 7:1 (passes AAA)
- Text secondary: 4.5:1 (passes AA)

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  /* Disable animations */
}
```

### Focus States
- Visible focus ring: 2px solid matrix green
- Focus offset: 2px

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 + React 19
- **Styling**: Tailwind CSS
- **Typography**: JetBrains Mono, Inter
- **Animation**: Framer Motion, CSS animations
- **Icons**: Lucide React

---

## 📋 Checklist

Before deploying:

- [ ] All components render correctly
- [ ] Animations smooth 60fps
- [ ] Responsive trên mobile
- [ ] Color contrast đạt chuẩn
- [ ] Reduced motion supported
- [ ] Focus states visible
- [ ] No console errors
- [ ] Build thành công

---

*Design System created by Agent 1 for Terminal Noir Portfolio*
