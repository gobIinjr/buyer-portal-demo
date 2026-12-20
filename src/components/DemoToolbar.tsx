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
      className="no-print rounded-lg border border-dashed border-line-strong bg-surface px-3.5 py-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpandedMobile((v) => !v)}
          className="flex items-center gap-2 text-left sm:cursor-default"
          aria-expanded={expandedMobile}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Демо-режим состояний
          </span>
          <span className="hidden xl:inline text-[11px] text-ink-muted font-normal">
            — независимое переключение обработки и оплаты
          </span>
          <span className="sm:hidden ml-1 text-ink-muted">
            {expandedMobile ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex sm:hidden items-center">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${BADGE_TONE_CLASSES[activeScenario.tone]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[activeScenario.tone]}`} />
              {activeScenario.shortLabel}
            </span>
          </div>

          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-subtle px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>К исходному order.json</span>
            </button>
          )}
        </div>
      </div>

      <div
        className={`${
          expandedMobile ? 'mt-2.5 flex' : 'hidden sm:mt-2 sm:flex'
        } flex-col min-[1400px]:flex-row min-[1400px]:items-center gap-2 pt-2 border-t border-line`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Статус обработки">
            <span className="text-[10px] font-semibold text-ink-faint uppercase tracking-wide mr-0.5">
              Этап:
            </span>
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
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface text-ink-secondary border-line hover:bg-surface-subtle hover:text-ink'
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

        <div className="hidden min-[1400px]:block w-px h-4 bg-line shrink-0 mx-0.5" aria-hidden="true" />

        <div className="shrink-0">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Статус оплаты">
            <span className="text-[10px] font-semibold text-ink-faint uppercase tracking-wide mr-0.5">
              Оплата:
            </span>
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
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? BADGE_TONE_CLASSES[meta.tone]
                      : 'bg-surface text-ink-secondary border-line hover:bg-surface-subtle hover:text-ink'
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
        <p className="mt-2 text-[11px] text-ink-muted leading-snug">
          Демо-превью: у позиции №10 показана условная расценка (+6 600,00 ₽). Исходные{' '}
          <span className="font-mono">order.json</span> и PDF{' '}
          <span className="font-mono">DEMO-853933</span> содержат 9 позиций на 131 786,00 ₽.
        </p>
      )}
    </section>
  );
}
