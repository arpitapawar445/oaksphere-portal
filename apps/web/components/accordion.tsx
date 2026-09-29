'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from './ui';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className={cn('divide-y divide-border overflow-hidden rounded-xl border border-border bg-card', className)}>
      {items.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`faq-panel-${item.id}`}
                id={`faq-trigger-${item.id}`}
                onClick={() => setOpen(expanded ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-secondary/70"
              >
                <span className="font-display text-base font-bold text-primary">{item.question}</span>
                <ChevronDown
                  size={18}
                  className={cn(
                    'shrink-0 text-muted-foreground transition-transform',
                    expanded && 'rotate-180 text-cta',
                  )}
                />
              </button>
            </h3>
            {expanded ? (
              <div
                id={`faq-panel-${item.id}`}
                role="region"
                aria-labelledby={`faq-trigger-${item.id}`}
                className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground"
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
