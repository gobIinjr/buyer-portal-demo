import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Printer,
} from 'lucide-react';
import { useState } from 'react';
import { PAYMENT_STATUS_META, SUPPLIER_INFO } from '../data/scenarios';
import type {
  InvoiceInfo,
  OrderScenario,
  PayerInfo,
  PaymentStatus,
} from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';
import { formatPositionsCount, formatRub, resolveAssetUrl } from '../lib/format';
import { BADGE_TONE_CLASSES, DOT_TONE_CLASSES } from '../lib/tones';

interface OrderSummaryRailProps {
  orderNumber: string;
  invoice: InvoiceInfo;
  payer: PayerInfo;
  scenario: OrderScenario;
  paymentStatus: PaymentStatus;
  metrics: OrderMetrics;
  onDownloadInvoice: () => void;
  onPreviewInvoice: () => void;
  onCopy: (label: string, value: string) => void;
  onFocusUnprocessed: () => void;
}

const SEGMENT_COLORS = ['bg-primary', 'bg-accent', 'bg-slate-500'];

export function OrderSummaryRail({
  orderNumber,
  invoice,
  payer,
  scenario,
  paymentStatus,
  metrics,
  onDownloadInvoice,
  onPreviewInvoice,
  onCopy,
  onFocusUnprocessed,
}: OrderSummaryRailProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus];
  const pdfUrl = resolveAssetUrl(invoice.url);

  const handleCopy = (field: string, label: string, value: string) => {
    onCopy(label, value);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((curr) => (curr === field ? null : curr));
    }, 1800);
  };

  const hasUnprocessed = metrics.unprocessedCount > 0;
  const totalTitle =
    metrics.matchedCount === 0
      ? 'Стоимость заявки'
      : hasUnprocessed
        ? `Итого (${metrics.matchedCount} подобранных)`
        : `Итого (${metrics.totalCount} позиций)`;

  const showPendingCallout =
    metrics.pendingCount > 0 || metrics.clarificationCount > 0;

  return (
    <aside className="space-y-3 xl:sticky xl:top-[68px]">
      {/* Primary Summary + Invoice + Shipments Card */}
      <div className="print-card rounded-lg border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {totalTitle}
          </span>
          {metrics.hasSyntheticItems ? (
            <span className="inline-flex items-center rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent shrink-0">
              Демо-расчёт
            </span>
          ) : (
            <span className="font-mono text-[11px] text-ink-faint">RUB</span>
          )}
        </div>

        <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
          {metrics.matchedCount === 0 ? (
            <span className="text-[24px] font-semibold tracking-tight text-ink-muted">
              Рассчитывается
            </span>
          ) : (
            <span className="text-[28px] font-bold tracking-[-0.025em] text-ink tabular-nums leading-tight">
              {formatRub(metrics.matchedTotalKopecks, { showKopecks: true })}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-[12px] text-ink-muted leading-snug">
          {SUPPLIER_INFO.vatNote} {hasUnprocessed && metrics.matchedCount > 0
            ? 'Итог может измениться после подбора позиции №10.'
            : ''}
        </p>

        {metrics.hasSyntheticItems && (
          <p className="mt-2 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1.5 text-[11.5px] text-slate-700 leading-snug">
            Включена условная расценка позиции №10 (+{formatRub(metrics.syntheticDeltaKopecks)}).
            Сумма 9 исходных позиций — <span className="font-semibold tabular-nums">131 786,00 ₽</span>.
          </p>
        )}

        {/* Primary PDF Buttons */}
        <div className="no-print mt-3.5 space-y-1.5">
          {scenario.invoiceAvailable ? (
            <>
              <a
                href={pdfUrl}
                download={invoice.filename}
                onClick={onDownloadInvoice}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3.5 py-2 text-[13px] font-medium text-white hover:bg-primary-hover transition-colors"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Скачать счёт PDF</span>
              </a>

              <button
                type="button"
                onClick={() => handleCopy('invoice', 'Номер счёта', invoice.number)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-[12.5px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
              >
                {copiedField === 'invoice' ? (
                  <Check className="h-3.5 w-3.5 text-ok-dot" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                )}
                <span>
                  {copiedField === 'invoice' ? 'Скопировано' : 'Скопировать номер счёта'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={onPreviewInvoice}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-surface-hover px-2.5 py-1.5 text-[11.5px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Просмотр</span>
                </button>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-surface-hover px-2.5 py-1.5 text-[11.5px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Открыть</span>
                </a>
              </div>
            </>
          ) : (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-line bg-surface-subtle px-3.5 py-2 text-[13px] font-medium text-ink-faint cursor-not-allowed"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Счёт ещё не сформирован</span>
            </button>
          )}
          <p className="text-[11px] text-ink-muted leading-snug pt-0.5">
            {scenario.invoiceCaption} {invoice.note}
          </p>
        </div>

        {/* Independent Payment Track */}
        <div className="mt-3.5 pt-3 border-t border-line">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Оплата счёта</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold ${BADGE_TONE_CLASSES[paymentMeta.tone]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[paymentMeta.tone]}`} />
              {paymentMeta.label}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] text-ink-muted leading-snug">
            {paymentMeta.description}
          </p>
        </div>

        {/* Proportional Shipment Batches */}
        <div className="mt-3.5 pt-3 border-t border-line">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[12px] font-semibold text-ink">Партии отгрузки</span>
            <span className="text-[11px] text-ink-muted tabular-nums">
              {metrics.totalCount} поз.
            </span>
          </div>

          {/* Stacked proportional bar */}
          <div
            className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle gap-[2px] mb-3"
            aria-hidden="true"
          >
            {metrics.shippingGroups.map((group, idx) => (
              <div
                key={group.eta}
                className={`h-full rounded-full ${SEGMENT_COLORS[idx % SEGMENT_COLORS.length]}`}
                style={{ width: `${(group.count / Math.max(metrics.totalCount, 1)) * 100}%` }}
              />
            ))}
            {metrics.unprocessedCount > 0 && (
              <div
                className="h-full rounded-full bg-amber-500"
                style={{
                  width: `${(metrics.unprocessedCount / Math.max(metrics.totalCount, 1)) * 100}%`,
                }}
              />
            )}
          </div>

          <ul className="space-y-2.5 text-[12px]">
            {metrics.shippingGroups.map((group, idx) => (
              <li key={group.eta} className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 rounded-[2px] shrink-0 ${SEGMENT_COLORS[idx % SEGMENT_COLORS.length]}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-ink-secondary font-medium leading-snug">
                      {group.eta}
                    </div>
                    <div className="text-[11px] text-ink-faint tabular-nums">
                      {formatPositionsCount(group.count)} · {group.totalQuantity} шт.
                    </div>
                  </div>
                </div>
                <span className="font-semibold text-ink tabular-nums shrink-0 whitespace-nowrap">
                  {formatRub(group.subtotalKopecks)}
                </span>
              </li>
            ))}

            {metrics.unprocessedCount > 0 && (
              <li className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 rounded-[2px] shrink-0 bg-amber-500"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-ink-secondary font-medium leading-snug">
                      {metrics.queuedCount > 0
                        ? 'В очереди на подбор'
                        : 'Уточняется после подбора'}
                    </div>
                    <div className="text-[11px] text-ink-faint tabular-nums">
                      {formatPositionsCount(metrics.unprocessedCount)} · {metrics.unprocessedQuantity} шт.
                    </div>
                  </div>
                </div>
                <span className="text-[11.5px] font-medium text-warn shrink-0 whitespace-nowrap">
                  {metrics.queuedCount > 0 ? 'Ожидается' : 'В подборе'}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Amber Pending Item #10 Callout Card */}
      {showPendingCallout && (
        <div className="print-card rounded-lg border border-warn-border bg-warn-soft p-3.5">
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-warn leading-snug">
                {metrics.clarificationCount > 0
                  ? 'Позиция №10 ждёт уточнения'
                  : 'Позиция №10 ожидает подбора'}
              </p>
              <p className="mt-1 text-[12px] text-amber-900/90 leading-snug">
                <span className="font-semibold">Тройник DN160/110 45°</span> · 4 шт. Стоимость и
                срок отгрузки не включены в текущий итог и добавятся после расценки.
              </p>
              <button
                type="button"
                onClick={onFocusUnprocessed}
                className="no-print mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-warn underline underline-offset-2 hover:text-amber-900 cursor-pointer"
              >
                <span>Выделить позицию №10</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Payer Requisites Card */}
      <div
        id="requisites-card"
        className="print-card scroll-mt-16 rounded-lg border border-line bg-surface p-4"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Реквизиты плательщика
          </h3>
          {payer.isFictional && (
            <span className="font-mono text-[10px] font-medium uppercase tracking-wide text-ink-faint">
              DEMO
            </span>
          )}
        </div>

        <dl className="space-y-2 text-[12px]">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-muted shrink-0">Организация</dt>
            <dd className="text-right font-medium text-ink leading-snug">{payer.name}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-muted shrink-0">ИНН</dt>
            <dd className="flex items-center gap-1.5">
              <span className="font-mono text-[11.5px] text-ink tabular-nums">{payer.inn}</span>
              <button
                type="button"
                onClick={() => handleCopy('inn', 'ИНН', payer.inn)}
                aria-label="Скопировать ИНН"
                className="no-print text-ink-faint hover:text-accent transition-colors cursor-pointer"
              >
                {copiedField === 'inn' ? (
                  <Check className="h-3.5 w-3.5 text-ok-dot" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-muted shrink-0">КПП</dt>
            <dd className="flex items-center gap-1.5">
              <span className="font-mono text-[11.5px] text-ink tabular-nums">{payer.kpp}</span>
              <button
                type="button"
                onClick={() => handleCopy('kpp', 'КПП', payer.kpp)}
                aria-label="Скопировать КПП"
                className="no-print text-ink-faint hover:text-accent transition-colors cursor-pointer"
              >
                {copiedField === 'kpp' ? (
                  <Check className="h-3.5 w-3.5 text-ok-dot" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-muted shrink-0">Адрес</dt>
            <dd className="text-right text-ink-secondary leading-snug">{payer.address}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-ink-muted shrink-0">Email</dt>
            <dd className="flex items-center gap-1.5 min-w-0">
              <a
                href={`mailto:${payer.email}`}
                className="text-accent hover:underline truncate"
              >
                {payer.email}
              </a>
              <button
                type="button"
                onClick={() => handleCopy('email', 'Email', payer.email)}
                aria-label="Скопировать email"
                className="no-print text-ink-faint hover:text-accent transition-colors shrink-0 cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <Check className="h-3.5 w-3.5 text-ok-dot" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-muted shrink-0">Файл счёта</dt>
            <dd className="font-mono text-[11.5px] text-ink-secondary">{invoice.filename}</dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-muted shrink-0">Заявка</dt>
            <dd className="font-mono text-[11.5px] text-ink-secondary">№{orderNumber}</dd>
          </div>
        </dl>

        <p className="mt-3 pt-2.5 border-t border-line text-[11px] text-ink-faint leading-snug">
          {payer.note} {SUPPLIER_INFO.bankNote}
        </p>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-surface-hover py-1.5 text-[11.5px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Распечатать заявку</span>
        </button>
      </div>
    </aside>
  );
}
