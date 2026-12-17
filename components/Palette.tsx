"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sendToProgram, type ProgramCommand } from "@/components/hero/command";
import { contact, navItems, profile, projects, writeups } from "@/data/portfolio-data";

export const PALETTE_EVENT = "palette";

interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  /** Extra words to match that are not shown. */
  terms?: string;
  run: (home: string) => void | Promise<void>;
}

const go = (href: string) => {
  window.location.href = href;
};

const program = (command: ProgramCommand) => (home: string) => {
  // The program lives on the front page.
  if (home) go("/");
  else sendToProgram(command);
};

const commands: Command[] = [
  ...navItems.map((item) => ({
    id: `section-${item.id}`,
    group: "Go to",
    label: item.label,
    run: (home: string) => go(`${home}#${item.id}`),
  })),
  {
    id: "section-shape",
    group: "Go to",
    label: "Every file has a shape",
    terms: "entropy trigram cloud binary visualisation",
    run: (home: string) => go(`${home}#shape`),
  },
  {
    id: "section-call",
    group: "Go to",
    label: "Every call leaves a frame",
    terms: "stack registers debugger step rsp rbp",
    run: (home: string) => go(`${home}#call`),
  },
  ...projects.map((project) => ({
    id: `project-${project.id}`,
    group: "Projects",
    label: project.slug,
    hint: project.kind,
    terms: `${project.description} ${project.stack.join(" ")}`,
    run: (home: string) => go(`${home}#${project.id}`),
  })),
  ...writeups.map((writeup) => ({
    id: `writeup-${writeup.slug}`,
    group: "Write-ups",
    label: writeup.title,
    terms: writeup.summary,
    run: () => go(`/writeups/${writeup.slug}/`),
  })),
  { id: "run", group: "Program", label: "Run vanhxyz.elf", run: program({ run: "normal", view: "graph" }) },
  { id: "trace", group: "Program", label: "Run vanhxyz.elf under a debugger", terms: "ptrace anti-debug", run: program({ run: "traced", view: "graph" }) },
  { id: "assembly", group: "Program", label: "Show the assembly", terms: "disassembly listing", run: program({ view: "assembly" }) },
  { id: "hex", group: "Program", label: "Show the hex dump", terms: "bytes", run: program({ view: "hex" }) },
  {
    id: "copy-mail",
    group: "Contact",
    label: "Copy email address",
    hint: profile.email,
    run: () => navigator.clipboard.writeText(profile.email),
  },
  ...contact.socials.flatMap(({ platform, handle, url }) =>
    url
      ? [{ id: `social-${platform}`, group: "Contact", label: platform, hint: handle, run: () => go(url) }]
      : [],
  ),
];

/** Ctrl+K, or Cmd+K. Finds a section, a project, a write-up or an action. */
export function Palette() {
  const home = usePathname() === "/" ? "" : "/";
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const toggle = () => {
      const el = dialog.current!;
      if (el.open) return el.close();
      setQuery("");
      setIndex(0);
      el.showModal();
    };
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener(PALETTE_EVENT, toggle);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener(PALETTE_EVENT, toggle);
    };
  }, []);

  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const has = (text: string) => words.every((word) => text.toLowerCase().includes(word));
    // Names first, then things that merely mention the words.
    const named = commands.filter((command) => has(`${command.label} ${command.hint ?? ""}`));
    const mentioned = commands.filter(
      (command) => !named.includes(command) && has(`${command.group} ${command.label} ${command.terms ?? ""}`),
    );
    return [...named, ...mentioned];
  }, [query]);

  const choose = (command: Command | undefined) => {
    if (!command) return;
    dialog.current!.close();
    void command.run(home);
  };

  const select = (next: number) => {
    setIndex(next);
    list.current?.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (found.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      select((index + step + found.length) % found.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(found[index]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Find anything on this site"
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="palette-box" onKeyDown={onKeyDown}>
        <input
          type="text"
          name="query"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={found[index] ? `palette-${found[index].id}` : undefined}
          aria-label="Search projects, write-ups and actions"
          placeholder="Search projects, write-ups and actions"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
        />
        <ul id="palette-list" role="listbox" aria-label="Results" ref={list}>
          {found.map((command, i) => (
            <li
              key={command.id}
              id={`palette-${command.id}`}
              role="option"
              aria-selected={i === index}
              onPointerMove={() => setIndex(i)}
              onClick={() => choose(command)}
            >
              <span className="palette-group">
                {i === 0 || found[i - 1].group !== command.group ? command.group : ""}
              </span>
              <span className="palette-label">{command.label}</span>
              {command.hint && <span className="palette-hint">{command.hint}</span>}
            </li>
          ))}
        </ul>
        {found.length === 0 && (
          <p className="palette-empty">Nothing matches “{query}”. Try a tool name, such as Ghidra.</p>
        )}
      </div>
    </dialog>
  );
}
