import { AlertCircle, ArrowRight, Check, CircleDot, Clock, Info } from 'lucide-react';
import { ORDER_STEPS } from '../data/scenarios';
import type { OrderScenario } from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';

interface OrderStepperProps {
  scenario: OrderScenario;
  metrics: OrderMetrics;
}

export function OrderStepper({ scenario, metrics }: OrderStepperProps) {
  const isAllDone = scenario.stepState === 'done';

  const actionStyles = {
    none: {
      container: 'bg-surface-subtle border-line text-ink-secondary',
      icon: <Info className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />,
      labelClass: 'text-ink',
    },
    optional: {
      container: 'bg-warn-soft border-warn-border text-warn',
      icon: <Clock className="h-4 w-4 text-warn shrink-0" aria-hidden="true" />,
      labelClass: 'text-warn',
    },
    required: {
      container: 'bg-action-soft border-action-border text-action',
      icon: <AlertCircle className="h-4 w-4 text-action shrink-0" aria-hidden="true" />,
      labelClass: 'text-action',
    },
  }[scenario.buyerActionRequired];

  return (
    <section
      aria-label="Этапы обработки заявки"
      className="print-card rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      {/* Horizontal stepper (tablet/desktop) */}
      <ol className="hidden sm:grid sm:grid-cols-5 gap-2 mb-6">
        {ORDER_STEPS.map((step, index) => {
          const isCompleted = isAllDone || index < scenario.stepIndex;
          const isCurrent = !isAllDone && index === scenario.stepIndex;
          const isPaused = isCurrent && scenario.stepState === 'paused';

          return (
            <li key={step.id} className="relative flex flex-col">
              <div className="flex items-center">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold transition-colors ${
                    isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : isPaused
                        ? 'bg-action-soft border-orange-500 text-action'
                        : isCurrent
                          ? 'bg-accent border-accent text-white ring-4 ring-accent-soft'
                          : 'bg-surface border-line-strong text-ink-muted'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  ) : isPaused ? (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isCurrent ? (
                    <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {index < ORDER_STEPS.length - 1 && (
                  <div
                    className={`ml-2 h-[2px] flex-1 rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 'bg-line'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="mt-2.5 pr-2">
                <p
                  className={`text-[13px] font-semibold leading-snug ${
                    isPaused
                      ? 'text-action'
                      : isCurrent
                        ? 'text-accent'
                        : isCompleted
                          ? 'text-ink'
                          : 'text-ink-muted'
                  }`}
                >
                  {step.shortTitle}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {index === 1 && isCurrent && !isPaused
                    ? `${metrics.matchedCount} из ${metrics.totalCount} подобрано`
                    : isPaused
                      ? 'Нужен ваш ответ'
                      : isCompleted
                        ? 'Завершён'
                        : isCurrent
                          ? 'Текущий этап'
                          : 'Далее'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Compact vertical stepper (mobile) */}
      <ol className="sm:hidden space-y-2.5 mb-5">
        {ORDER_STEPS.map((step, index) => {
          const isCompleted = isAllDone || index < scenario.stepIndex;
          const isCurrent = !isAllDone && index === scenario.stepIndex;
          const isPaused = isCurrent && scenario.stepState === 'paused';

          return (
            <li key={step.id} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                    isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : isPaused
                        ? 'bg-action-soft border-orange-500 text-action'
                        : isCurrent
                          ? 'bg-accent border-accent text-white'
                          : 'bg-surface border-line-strong text-ink-muted'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                  ) : isPaused ? (
                    <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                {index < ORDER_STEPS.length - 1 && (
                  <div
                    className={`mt-1 w-[2px] h-3 rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 'bg-line'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="flex-1 flex items-baseline justify-between gap-2 pt-0.5">
                <span
                  className={`text-[13px] font-medium ${
                    isPaused
                      ? 'text-action'
                      : isCurrent
                        ? 'text-accent font-semibold'
                        : isCompleted
                          ? 'text-ink'
                          : 'text-ink-muted'
                  }`}
                >
                  {step.title}
                </span>
                <span className="text-[11px] text-ink-muted shrink-0">
                  {index === 1 && isCurrent && !isPaused
                    ? `${metrics.matchedCount} / ${metrics.totalCount}`
                    : isPaused
                      ? 'Пауза'
                      : isCompleted
                        ? 'Готово'
                        : isCurrent
                          ? 'Сейчас'
                          : ''}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Plain-language status explanation */}
      <div className="pt-5 border-t border-line space-y-4">
        <div>
          <h2 className="text-[16px] sm:text-[17px] font-semibold text-ink tracking-tight leading-snug">
            {scenario.headline}
          </h2>
          <p className="mt-1.5 text-[14px] text-ink-secondary leading-relaxed">
            {scenario.currentExplanation}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-surface-subtle px-3.5 py-3 flex items-start gap-2.5">
            <ArrowRight className="h-4 w-4 text-ink-muted mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Что будет дальше
              </div>
              <p className="mt-0.5 text-[13px] text-ink-secondary leading-snug">
                {scenario.nextStepExplanation}
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl border px-3.5 py-3 flex items-start gap-2.5 ${actionStyles.container}`}
          >
            <div className="mt-0.5">{actionStyles.icon}</div>
            <div className="min-w-0">
              <div
                className={`text-[11px] font-semibold uppercase tracking-wide ${actionStyles.labelClass}`}
              >
                {scenario.buyerActionLabel}
              </div>
              <p className="mt-0.5 text-[13px] leading-snug opacity-90">
                {scenario.buyerActionDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
