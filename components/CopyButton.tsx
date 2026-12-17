"use client";

import { useEffect, useRef, useState } from "react";

interface CopyButtonProps {
  text: string;
  label: string;
  done: string;
  /** Element to select when the clipboard is unavailable, so Ctrl+C works. */
  selectId?: string;
  className?: string;
}

export function CopyButton({ text, label, done, selectId, className = "key" }: CopyButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(done);
    } catch {
      const source = selectId ? document.getElementById(selectId) : null;
      if (source) {
        getSelection()?.selectAllChildren(source);
        setMessage("Press Ctrl+C to copy");
      } else {
        setMessage("Copying is blocked here");
      }
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 2200);
  };

  return (
    <button type="button" className={className} data-copied={message ? "" : undefined} onClick={copy}>
      <span aria-live="polite">{message ?? label}</span>
    </button>
  );
}
