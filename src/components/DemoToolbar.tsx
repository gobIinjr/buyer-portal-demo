import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  DEFAULT_PAYMENT_STATUS,
  DEFAULT_PROCESSING_STATUS,
  ORDER_SCENARIOS,
  PAYMENT_STATUS_META,
  PAYMENT_STATUS_ORDER,
  SCENARIO_ORDER,
} from '../data/scenarios';
import type { OrderProcessingStatus, PaymentStatus } from '../types/order';
import { BADGE_TONE_CLASSES, DOT_TONE_CLASSES } from '../lib/tones';

interface DemoToolbarProps {
  processingStatus: OrderProcessingStatus;
  paymentStatus: PaymentStatus;
  hasCustomEvents: boolean;
  onSelectProcessingStatus: (status: OrderProcessingStatus) => void;
  onSelectPaymentStatus: (status: PaymentStatus) => void;
  onReset: () => void;
}

export function DemoToolbar({
  processingStatus,
  paymentStatus,
  hasCustomEvents,
  onSelectProcessingStatus,
  onSelectPaymentStatus,
  onReset,
}: DemoToolbarProps) {
  const [expandedMobile, setExpandedMobile] = useState(false);

  const isModified =
    processingStatus !== DEFAULT_PROCESSING_STATUS ||
    paymentStatus !== DEFAULT_PAYMENT_STATUS ||
    hasCustomEvents;

  const activeScenario = ORDER_SCENARIOS[processingStatus];

  return (
    <section
      aria-label="Переключатель состояний для демонстрации прототипа"
      className="no-print rounded-xl border border-dashed border-line-strong bg-surface/90 px-4 py-3 sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpandedMobile((v) => !v)}
          className="flex items-center gap-2 text-left sm:cursor-default"
          aria-expanded={expandedMobile}
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-surface-subtle border border-line text-ink-secondary shrink-0">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-wider text-ink-secondary">
            Демо-режим состояний
          </span>
          <span className="hidden lg:inline text-[12px] text-ink-muted font-normal">
            — переключайте этап обработки и оплату независимо друг от друга
          </span>
          <span className="sm:hidden ml-1 text-ink-muted">
            {expandedMobile ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex sm:hidden items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${BADGE_TONE_CLASSES[activeScenario.tone]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[activeScenario.tone]}`} />
              {activeScenario.shortLabel}
            </span>
          </div>

          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>К исходному order.json</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={`${
          expandedMobile ? 'mt-3 flex' : 'hidden sm:mt-3 sm:flex'
        } flex-col xl:flex-row xl:items-center gap-3 pt-3 border-t border-line`}
      >
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-medium text-ink-muted mb-1.5">
            Обработка заявки
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Статус обработки">
            {SCENARIO_ORDER.map((id) => {
              const scenario = ORDER_SCENARIOS[id];
              const isSelected = id === processingStatus;
              const isDefault = id === DEFAULT_PROCESSING_STATUS;

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  title={
                    isDefault
                      ? `${scenario.label} (исходное состояние из order.json)`
                      : scenario.label
                  }
                  onClick={() => onSelectProcessingStatus(id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-ink text-white border-ink shadow-xs'
                      : 'bg-surface text-ink-secondary border-line hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-white' : DOT_TONE_CLASSES[scenario.tone]
                    }`}
                  />
                  <span>{scenario.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden xl:block w-px self-stretch bg-line" aria-hidden="true" />

        <div className="shrink-0">
          <div className="text-[11px] font-medium text-ink-muted mb-1.5">
            Оплата{' '}
            <span className="font-normal">
              (отдельно от обработки)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Статус оплаты">
            {PAYMENT_STATUS_ORDER.map((id) => {
              const meta = PAYMENT_STATUS_META[id];
              const isSelected = id === paymentStatus;

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  title={meta.label}
                  onClick={() => onSelectPaymentStatus(id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? BADGE_TONE_CLASSES[meta.tone]
                      : 'bg-surface text-ink-secondary border-line hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOT_TONE_CLASSES[meta.tone]}`} />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeScenario.hasSyntheticItem10 && (
        <p className="mt-2.5 text-[11px] text-ink-muted leading-snug">
          В этом демо-состоянии для наглядности показана условная расценка позиции №10 (+6 600,00 ₽).
          Исходные данные <span className="font-mono">order.json</span> и PDF-счёт{' '}
          <span className="font-mono">DEMO-853933</span> содержат 9 позиций на 131 786,00 ₽.
        </p>
      )}
    </section>
  );
}
