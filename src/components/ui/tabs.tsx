"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tab = { id: string; label: string; content: ReactNode };

/**
 * Encabezado índigo con pestañas accesibles (role="tablist", flechas para moverse) con el estilo
 * del prototipo: texto blanco sobre el encabezado índigo y línea inferior.
 */
export function Tabs({ tabs, label, top }: { tabs: Tab[]; label: string; top?: ReactNode }) {
  const ids = useId();
  const [active, setActive] = useState(tabs[0]?.id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    setActive(tabs[next].id);
    refs.current[next]?.focus();
  }

  const tablist = (
    <div role="tablist" aria-label={label} className="grid auto-cols-fr grid-flow-col">
      {tabs.map((tab, index) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`${ids}-${tab.id}-tab`}
            aria-selected={selected}
            aria-controls={`${ids}-${tab.id}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => setActive(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "h-11 border-b-2 text-sm font-semibold transition-colors focus-visible:outline-white",
              selected ? "border-white text-white" : "border-transparent text-white/70 hover:text-white",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <header className="bg-brand px-gutter pt-[max(1.25rem,env(safe-area-inset-top))] text-white lg:rounded-b-card">
        {top}
        <div className="mt-3">{tablist}</div>
      </header>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${ids}-${tab.id}-panel`}
          aria-labelledby={`${ids}-${tab.id}-tab`}
          hidden={tab.id !== active}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
