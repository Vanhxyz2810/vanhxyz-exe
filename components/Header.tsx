"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PALETTE_EVENT } from "@/components/Palette";
import { navItems, profile } from "@/data/portfolio-data";

/** Sticky header. A mark slides to whichever section is being read. */
export function Header() {
  const path = usePathname();
  const home = path === "/" ? "" : "/";
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((section) => section !== null);
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      // On a write-up there is nothing to track: the section it belongs to is it.
      if (sections.length === 0) return setActive("writeups");
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const current = atEnd
        ? sections.at(-1)
        : sections.filter((section) => section.getBoundingClientRect().top <= line).at(-1);
      setActive(current?.id ?? null);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [path]);

  useEffect(() => {
    const bar = marker.current;
    const place = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      if (!bar) return;
      if (!link) {
        bar.style.opacity = "0";
        return;
      }
      // Coming from nowhere, appear in place instead of sliding in from the left.
      const hidden = bar.style.opacity !== "1";
      if (hidden) bar.style.transition = "none";
      bar.style.transform = `translateX(${link.offsetLeft}px)`;
      bar.style.width = `${link.offsetWidth}px`;
      if (hidden) {
        void bar.offsetWidth;
        bar.style.transition = "";
      }
      bar.style.opacity = "1";
    };
    place();
    void document.fonts.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <header className="site-header">
      <div className="page flex h-full items-center justify-between gap-2">
        <a href={`${home}#top`} className="site-name">
          <span className="site-prompt" aria-hidden="true">
            &gt;_
          </span>
          {profile.name}
        </a>
        <nav aria-label="Sections" className="flex items-center">
          <ul ref={list} className="site-nav">
            <li ref={marker} className="site-marker" aria-hidden="true" />
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`${home}#${item.id}`} aria-current={active === item.id ? "true" : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="site-search"
            aria-label="Search, Ctrl K"
            onClick={() => window.dispatchEvent(new Event(PALETTE_EVENT))}
          >
            Search <kbd>Ctrl K</kbd>
          </button>
        </nav>
      </div>
    </header>
  );
}
