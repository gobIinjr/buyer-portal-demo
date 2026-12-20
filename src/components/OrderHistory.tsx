import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { OrderHistoryEvent } from '../types/order';
import { DOT_TONE_CLASSES } from '../lib/tones';

interface OrderHistoryProps {
  events: OrderHistoryEvent[];
  hasUserActions: boolean;
}

/**
 * Quiet collapsible history footer — keeps the main document uncluttered
 * while letting buyers and reviewers inspect the full timeline on click
 * (and auto-expands when the user performs a demo action).
 */
export function OrderHistory({ events, hasUserActions }: OrderHistoryProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hasUserActions) setOpen(true);
  }, [hasUserActions, events.length]);

  return (
    <section aria-label="История обработки заявки" className="pt-6 border-t border-line">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 text-left text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          {open ? (
            <ChevronDown className="h-4 w-4 text-ink-faint" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-ink-faint" aria-hidden="true" />
          )}
          <span>История обработки</span>
          <span className="font-mono text-[11.5px] text-ink-faint tabular-nums">
            ({events.length})
          </span>
        </span>
        <span className="text-[11.5px] text-ink-faint">
          {open ? 'Скрыть' : 'Показать'}
        </span>
      </button>

      {open && (
        <ol className="mt-4 space-y-3 pl-5">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-3">
              <span
                className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${DOT_TONE_CLASSES[event.tone]}`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[13px] font-medium text-ink leading-snug">
                    {event.title}
                    {event.isUserAction && (
                      <span className="ml-2 text-[11px] font-medium text-accent">
                        Ваше действие
                      </span>
                    )}
                  </p>
                  <span className="text-[11.5px] text-ink-faint shrink-0">
                    {event.timeLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-ink-muted leading-snug">
                  {event.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
