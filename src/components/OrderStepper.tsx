import { AlertCircle, Check } from 'lucide-react';
import { ORDER_STEPS } from '../data/scenarios';
import type { OrderScenario } from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';

interface OrderStepperProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
}

/**
 * Minimal hairline progress track with zero outer border or nested boxes.
 */
export function OrderStepper({ scenario, metrics }: OrderStepperProps) {
  const isAllDone = scenario.stepState === 'done';

  return (
    <section aria-label="Этапы обработки заявки" className="space-y-3">
      <ol className="hidden sm:grid sm:grid-cols-5 gap-3">
        {ORDER_STEPS.map((step, index) => {
          const isCompleted = isAllDone || index < scenario.stepIndex;
          const isCurrent = !isAllDone && index === scenario.stepIndex;
          const isPaused = isCurrent && scenario.stepState === 'paused';

          return (
            <li key={step.id} className="space-y-2">
              <div
                className={`h-[3px] w-full rounded-full transition-colors ${
                  isCompleted
                    ? 'bg-ink'
                    : isPaused
                      ? 'bg-orange-500'
                      : isCurrent
                        ? 'bg-accent'
                        : 'bg-line'
                }`}
                aria-hidden="true"
              />
              <div className="flex items-center gap-1.5 min-w-0">
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5 text-ink shrink-0" aria-hidden="true" />
                ) : isPaused ? (
                  <AlertCircle className="h-3.5 w-3.5 text-action shrink-0" aria-hidden="true" />
                ) : null}
                <span
                  className={`text-[12px] truncate ${
                    isPaused
                      ? 'font-semibold text-action'
                      : isCurrent
                        ? 'font-semibold text-ink'
                        : isCompleted
                          ? 'font-medium text-ink-secondary'
                          : 'text-ink-faint'
                  }`}
                >
                  {step.shortTitle}
                </span>
                {index === 1 && isCurrent && !isPaused && (
                  <span className="text-[11px] text-ink-muted tabular-nums shrink-0">
                    {metrics.matchedCount}/{metrics.totalCount}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Mobile compact single progress bar */}
      <div className="sm:hidden space-y-2">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-semibold text-ink">
            {isAllDone
              ? 'Все этапы завершены'
              : `Этап ${scenario.stepIndex + 1} из ${ORDER_STEPS.length}: ${ORDER_STEPS[scenario.stepIndex].shortTitle}`}
          </span>
          <span className="text-ink-muted tabular-nums">
            {metrics.matchedCount}/{metrics.totalCount} поз.
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = isAllDone || index < scenario.stepIndex;
            const isCurrent = !isAllDone && index === scenario.stepIndex;
            const isPaused = isCurrent && scenario.stepState === 'paused';
            return (
              <div
                key={step.id}
                className={`h-[3px] rounded-full ${
                  isCompleted
                    ? 'bg-ink'
                    : isPaused
                      ? 'bg-orange-500'
                      : isCurrent
                        ? 'bg-accent'
                        : 'bg-line'
                }`}
              />
            );
          })}
        </div>
      </div>

      <p className="text-[13px] text-ink-secondary leading-relaxed">
        {scenario.nextStepExplanation}
      </p>
    </section>
  );
}
