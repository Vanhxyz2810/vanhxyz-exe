"use client";

import { useEffect } from "react";

const CENTRE = 0.45;

/**
 * Page-wide responses that only need attributes on server-rendered markup:
 *
 * - Pointing at a tool marks every other mention of it, the way a disassembler
 *   highlights an identifier. Clicking keeps the mark until Escape or a click
 *   elsewhere.
 * - A list with data-track follows the reader: items above the middle of the
 *   screen get data-past, the latest one data-here, and --at is its offset.
 */
export function Behaviors() {
  useEffect(() => {
    let pinned: string | null = null;

    const mark = (tool: string | null) => {
      document.querySelectorAll("[data-xref]").forEach((el) => el.removeAttribute("data-xref"));
      if (!tool) return;
      document
        .querySelectorAll(`[data-tool="${CSS.escape(tool)}"]`)
        .forEach((el) => el.setAttribute("data-xref", ""));
    };
    const toolAt = (target: EventTarget | null) =>
      target instanceof Element
        ? (target.closest<HTMLElement>("[data-tool]")?.dataset.tool ?? null)
        : null;

    const over = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mark(toolAt(event.target) ?? pinned);
    };
    const focus = (event: FocusEvent) => mark(toolAt(event.target) ?? pinned);
    const click = (event: MouseEvent) => {
      pinned = toolAt(event.target);
      mark(pinned);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      pinned = null;
      mark(null);
    };

    const lists = Array.from(document.querySelectorAll<HTMLElement>("[data-track]"));
    let frame = 0;
    const track = () => {
      frame = 0;
      const line = window.innerHeight * CENTRE;
      for (const list of lists) {
        const items = Array.from(list.querySelectorAll<HTMLElement>("[data-item]"));
        let here = 0;
        items.forEach((item, i) => {
          if (item.getBoundingClientRect().top <= line) here = i;
        });
        items.forEach((item, i) => {
          item.toggleAttribute("data-past", i <= here);
          item.toggleAttribute("data-here", i === here);
        });
        list.style.setProperty("--at", `${items[here].offsetTop}px`);
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(track);
    };

    track();
    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", focus);
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return null;
}
