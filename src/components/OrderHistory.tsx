import { History } from 'lucide-react';
import type { OrderHistoryEvent } from '../types/order';
import { DOT_TONE_CLASSES } from '../lib/tones';

interface OrderHistoryProps {
  events: OrderHistoryEvent[];
}

export function OrderHistory({ events }: OrderHistoryProps) {
  return (
    <section
      aria-label="История обработки заявки"
      className="print-card rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-ink tracking-tight">
            События по заявке
          </h2>
        </div>
        <span className="text-[12px] text-ink-muted tabular-nums">
          {events.length}
        </span>
      </div>

      <ol className="space-y-4">
        {events.map((event, idx) => (
          <li key={event.id} className="relative flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${DOT_TONE_CLASSES[event.tone]}`}
                aria-hidden="true"
              />
              {idx < events.length - 1 && (
                <span
                  className="mt-1.5 w-px flex-1 bg-line"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-[13px] font-medium text-ink leading-snug">
                  {event.title}
                  {event.isUserAction && (
                    <span className="ml-2 inline-flex rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent align-middle">
                      Ваше действие
                    </span>
                  )}
                </p>
                <span className="text-[11px] text-ink-muted shrink-0">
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
    </section>
  );
}
