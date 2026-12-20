import { AlertCircle, ArrowRight, Check, Clock, Info } from 'lucide-react';
import { ORDER_STEPS, PAYMENT_STATUS_META, SUPPLIER_INFO } from '../data/scenarios';
import type {
  InvoiceInfo,
  OrderScenario,
  PayerInfo,
  PaymentStatus,
} from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';
import { DOT_TONE_CLASSES } from '../lib/tones';

interface OrderStepperProps {
  orderNumber: string;
  invoice: InvoiceInfo;
  payer: PayerInfo;
  scenario: OrderScenario;
  paymentStatus: PaymentStatus;
  metrics: OrderMetrics;
}

export function OrderStepper({
  orderNumber,
  invoice,
  payer,
  scenario,
  paymentStatus,
  metrics,
}: OrderStepperProps) {
  const isAllDone = scenario.stepState === 'done';
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus];

  const actionNoteStyle = {
    none: 'text-ink-secondary bg-surface-hover border-line',
    optional: 'text-warn bg-warn-soft/75 border-warn-border',
    required: 'text-action bg-action-soft border-action-border',
  }[scenario.buyerActionRequired];

  const actionIcon = {
    none: <Info className="h-3.5 w-3.5 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />,
    optional: <Clock className="h-3.5 w-3.5 text-warn shrink-0 mt-0.5" aria-hidden="true" />,
    required: (
      <AlertCircle className="h-3.5 w-3.5 text-action shrink-0 mt-0.5" aria-hidden="true" />
    ),
  }[scenario.buyerActionRequired];

  return (
    <section
      aria-label="Сводка и этапы обработки заявки"
      className="print-card rounded-lg border border-line bg-surface"
    >
      {/* Top Order Identity & Dual Separate Status Boxes */}
      <div className="px-4 sm:px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-line">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-ink leading-tight">
              Заявка №{orderNumber}
            </h1>
            <span className="inline-flex items-center rounded-md border border-line bg-surface-hover px-2 py-0.5 font-mono text-[11.5px] font-medium text-ink-secondary tabular-nums">
              Счёт {invoice.number}
            </span>
          </div>
          <p className="mt-1 text-[12px] text-ink-muted leading-snug">
            Поставщик: <span className="text-ink-secondary">{SUPPLIER_INFO.name}</span>
            <span className="mx-1.5 text-ink-faint">·</span>
            Плательщик: <span className="text-ink-secondary font-medium">{payer.name}</span>
            <span className="mx-1.5 text-ink-faint">·</span>
            <span className="tabular-nums whitespace-nowrap">
              {metrics.totalCount}&nbsp;позиций · {metrics.totalQuantity}&nbsp;шт.
            </span>
          </p>
        </div>

        {/* Two unmistakably separated status boxes */}
        <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-2 shrink-0">
          <div className="rounded-md border border-line bg-surface-hover px-3 py-1.5 min-w-[164px]">
            <div className="text-[9.5px] font-semibold uppercase tracking-wider text-ink-faint">
              Обработка
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-ink whitespace-nowrap">
              <span
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_TONE_CLASSES[scenario.tone]}`}
              />
              <span>{scenario.label}</span>
              {scenario.id === 'partial_ready' && (
                <span className="text-[11px] font-normal text-ink-muted tabular-nums">
                  ({metrics.matchedCount} из {metrics.totalCount})
                </span>
              )}
            </div>
          </div>

          <div className="rounded-md border border-line bg-surface-hover px-3 py-1.5 min-w-[132px]">
            <div className="text-[9.5px] font-semibold uppercase tracking-wider text-ink-faint">
              Оплата
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-ink whitespace-nowrap">
              <span
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_TONE_CLASSES[paymentMeta.tone]}`}
              />
              <span>{paymentMeta.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Horizontal 5-Step Timeline (sm+) */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-line">
        <ol className="hidden md:grid md:grid-cols-5 gap-2">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = isAllDone || index < scenario.stepIndex;
            const isCurrent = !isAllDone && index === scenario.stepIndex;
            const isPaused = isCurrent && scenario.stepState === 'paused';

            return (
              <li key={step.id} className="flex items-start gap-2 min-w-0">
                <div
                  className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border text-[10.5px] font-semibold ${
                    isCompleted
                      ? 'bg-accent border-accent text-white'
                      : isPaused
                        ? 'bg-action-soft border-orange-500 text-action'
                        : isCurrent
                          ? 'bg-surface border-accent text-accent ring-3 ring-accent-soft'
                          : 'bg-surface border-line-strong text-ink-faint'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
                  ) : isPaused ? (
                    <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[12px] font-semibold truncate leading-tight ${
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
                    </span>
                    {index < ORDER_STEPS.length - 1 && (
                      <span
                        className={`hidden xl:block h-px flex-1 ${
                          isCompleted ? 'bg-accent/50' : 'bg-line'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-ink-muted leading-tight">
                    {index === 1 && isCurrent && !isPaused ? (
                      <>
                        <span>{metrics.matchedCount} из {metrics.totalCount}</span>
                        <span className="hidden xl:inline"> · №10 в работе</span>
                      </>
                    ) : isPaused ? (
                      'Нужен ответ'
                    ) : isCompleted ? (
                      'Завершён'
                    ) : isCurrent ? (
                      'Сейчас'
                    ) : (
                      'Далее'
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Compact Mobile Vertical Timeline */}
        <ol className="md:hidden space-y-2">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = isAllDone || index < scenario.stepIndex;
            const isCurrent = !isAllDone && index === scenario.stepIndex;
            const isPaused = isCurrent && scenario.stepState === 'paused';

            return (
              <li key={step.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${
                      isCompleted
                        ? 'bg-accent border-accent text-white'
                        : isPaused
                          ? 'bg-action-soft border-orange-500 text-action'
                          : isCurrent
                            ? 'bg-surface border-accent text-accent ring-2 ring-accent-soft'
                            : 'bg-surface border-line-strong text-ink-faint'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-2.5 w-2.5 stroke-[2.75]" aria-hidden="true" />
                    ) : isPaused ? (
                      <AlertCircle className="h-2.5 w-2.5" aria-hidden="true" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span
                    className={`text-[12.5px] truncate ${
                      isPaused
                        ? 'text-action font-semibold'
                        : isCurrent
                          ? 'text-accent font-semibold'
                          : isCompleted
                            ? 'text-ink font-medium'
                            : 'text-ink-muted'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
                <span className="text-[11px] text-ink-muted shrink-0 tabular-nums">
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
              </li>
            );
          })}
        </ol>
      </div>

      {/* Concise Buyer Explanation: Now / Next / Action */}
      <div className="px-4 sm:px-5 py-3 bg-[#FAFAFB] rounded-b-lg grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="flex items-start gap-2 rounded-md border border-line bg-surface px-3 py-2">
          <ArrowRight className="h-3.5 w-3.5 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Что происходит · Что дальше
            </div>
            <p className="mt-0.5 text-[12px] text-ink-secondary leading-snug">
              {scenario.nextStepExplanation}
            </p>
          </div>
        </div>

        <div className={`flex items-start gap-2 rounded-md border px-3 py-2 ${actionNoteStyle}`}>
          {actionIcon}
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider">
              {scenario.buyerActionLabel}
            </div>
            <p className="mt-0.5 text-[12px] leading-snug opacity-90">
              {scenario.buyerActionDescription}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
