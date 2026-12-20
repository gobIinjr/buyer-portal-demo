import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_PAYMENT_STATUS,
  DEFAULT_PROCESSING_STATUS,
  ORDER_SCENARIOS,
  PAYMENT_STATUS_META,
  PAYMENT_STATUS_ORDER,
  SCENARIO_ORDER,
} from '../data/scenarios';
import { SUPPLIER_INFO } from '../data/scenarios';
import type { OrderProcessingStatus, PaymentStatus } from '../types/order';

interface DemoToolbarProps {
  processingStatus: OrderProcessingStatus;
  paymentStatus: PaymentStatus;
  hasCustomEvents: boolean;
  onSelectProcessingStatus: (status: OrderProcessingStatus) => void;
  onSelectPaymentStatus: (status: PaymentStatus) => void;
  onReset: () => void;
}

/**
 * Quiet top utility bar inspired by Stripe Hosted Invoice / Odoo Portal:
 * no borders or competing cards — just brand, training notice, and two compact
 * reviewer controls so the white document sheet below breathes completely.
 */
export function DemoToolbar({
  processingStatus,
  paymentStatus,
  hasCustomEvents,
  onSelectProcessingStatus,
  onSelectPaymentStatus,
  onReset,
}: DemoToolbarProps) {
  const isModified =
    processingStatus !== DEFAULT_PROCESSING_STATUS ||
    paymentStatus !== DEFAULT_PAYMENT_STATUS ||
    hasCustomEvents;

  return (
    <header className="no-print w-full">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 text-[12px]">
        {/* Brand mark + quiet training label */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="h-6 w-6 rounded-md bg-primary text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="7.5" />
              <circle cx="12" cy="12" r="2.6" />
            </svg>
          </div>
          <span className="font-semibold text-ink tracking-tight">{SUPPLIER_INFO.brand}</span>
          <span className="hidden sm:inline text-ink-faint">·</span>
          <span className="hidden sm:inline text-ink-muted">Учебный прототип</span>
        </div>

        {/* Reviewer state selectors (quiet, inline) */}
        <div
          aria-label="Переключатель состояний для демонстрации прототипа"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="hidden md:inline text-[11px] text-ink-faint mr-0.5">Демо:</span>

          <select
            value={processingStatus}
            onChange={(e) =>
              onSelectProcessingStatus(e.target.value as OrderProcessingStatus)
            }
            aria-label="Демо-этап обработки заявки"
            className="rounded-md bg-surface/90 px-2.5 py-1 text-[12px] font-medium text-ink-secondary shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/6 hover:text-ink focus:ring-accent cursor-pointer"
          >
            {SCENARIO_ORDER.map((id) => (
              <option key={id} value={id}>
                Этап: {ORDER_SCENARIOS[id].label}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => onSelectPaymentStatus(e.target.value as PaymentStatus)}
            aria-label="Демо-статус оплаты"
            className="rounded-md bg-surface/90 px-2.5 py-1 text-[12px] font-medium text-ink-secondary shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/6 hover:text-ink focus:ring-accent cursor-pointer"
          >
            {PAYMENT_STATUS_ORDER.map((id) => (
              <option key={id} value={id}>
                Оплата: {PAYMENT_STATUS_META[id].label}
              </option>
            ))}
          </select>

          {isModified && (
            <button
              type="button"
              onClick={onReset}
              title="Вернуть исходное состояние order.json"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Сброс</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
