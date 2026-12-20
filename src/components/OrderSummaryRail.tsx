import {
  Building2,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Mail,
  MapPin,
  Printer,
  Truck,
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
}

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
        ? `Итого по подобранным (${metrics.matchedCount} из ${metrics.totalCount})`
        : `Итого по всем позициям (${metrics.totalCount})`;

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      {/* Main summary & invoice card */}
      <div className="print-card rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[12px] font-medium text-ink-muted">{totalTitle}</span>
          {metrics.hasSyntheticItems && (
            <span className="inline-flex items-center rounded-md border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent shrink-0">
              Демо-расчёт
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
          {metrics.matchedCount === 0 ? (
            <span className="text-[26px] font-semibold tracking-tight text-ink-muted">
              Рассчитывается
            </span>
          ) : (
            <span className="text-[30px] font-semibold tracking-tight text-ink tabular-nums leading-none">
              {formatRub(metrics.matchedTotalKopecks, { showKopecks: true })}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-[12px] text-ink-muted leading-snug">
          {SUPPLIER_INFO.vatNote}
        </p>

        {/* Partial total explanation */}
        {metrics.matchedCount > 0 && hasUnprocessed ? (
          <div className="mt-3.5 rounded-xl border border-warn-border bg-warn-soft px-3 py-2.5 flex items-start gap-2">
            <Info className="h-4 w-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-[12px] text-warn leading-snug">
              <span className="font-semibold">Итог может измениться.</span>{' '}
              {scenario.summaryNote}
            </div>
          </div>
        ) : metrics.hasSyntheticItems ? (
          <div className="mt-3.5 rounded-xl border border-accent-border bg-accent-soft px-3 py-2.5 flex items-start gap-2">
            <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[12px] text-slate-700 leading-snug">
              Включена условная расценка позиции №10 (+{formatRub(metrics.syntheticDeltaKopecks)}).
              Сумма 9 исходных позиций из <span className="font-mono">order.json</span> —{' '}
              <span className="font-medium tabular-nums">131 786,00 ₽</span>.
            </p>
          </div>
        ) : (
          <div className="mt-3.5 rounded-xl border border-line bg-surface-subtle px-3 py-2.5 flex items-start gap-2">
            <Info className="h-4 w-4 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[12px] text-ink-secondary leading-snug">
              {scenario.summaryNote}
            </p>
          </div>
        )}

        {/* Separate Payment Status Block */}
        <div className="mt-4 pt-4 border-t border-line">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Оплата счёта</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${BADGE_TONE_CLASSES[paymentMeta.tone]}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[paymentMeta.tone]}`} />
              {paymentMeta.label}
            </span>
          </div>
          <p className="mt-1.5 text-[12px] text-ink-muted leading-snug">
            {paymentMeta.description}
          </p>
        </div>

        {/* Invoice Download Actions */}
        <div className="mt-4 pt-4 border-t border-line space-y-2.5 no-print">
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
              <FileText className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Счёт {invoice.number}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">{invoice.filename}</span>
          </div>

          {scenario.invoiceAvailable ? (
            <>
              <a
                href={pdfUrl}
                download={invoice.filename}
                onClick={onDownloadInvoice}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-accent-hover transition-colors shadow-xs"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Скачать счёт (PDF)</span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onPreviewInvoice}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Просмотр</span>
                </button>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors"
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-subtle px-4 py-2.5 text-[14px] font-medium text-ink-muted cursor-not-allowed"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Счёт ещё не сформирован</span>
            </button>
          )}

          <p className="text-[11px] text-ink-muted leading-snug">
            {scenario.invoiceCaption} {invoice.note}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-transparent py-1.5 text-[12px] font-medium text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Распечатать карточку заявки</span>
        </button>
      </div>

      {/* Shipping ETA summary card */}
      <div className="print-card rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 mb-3">
          <Truck className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h3 className="text-[13px] font-semibold text-ink">Сроки отгрузки</h3>
        </div>

        {metrics.shippingGroups.length === 0 ? (
          <p className="text-[13px] text-ink-muted leading-snug">
            Сроки появятся после подбора позиций поставщиков.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {metrics.shippingGroups.map((group) => (
              <li
                key={group.eta}
                className="flex items-start justify-between gap-3 text-[13px]"
              >
                <span className="text-ink-secondary leading-snug">{group.eta}</span>
                <span className="shrink-0 rounded-md bg-surface-subtle border border-line px-2 py-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                  {formatPositionsCount(group.count)}
                </span>
              </li>
            ))}
            {metrics.unprocessedCount > 0 && (
              <li className="flex items-start justify-between gap-3 text-[13px] pt-2 border-t border-line">
                <span className="inline-flex items-center gap-1.5 text-warn leading-snug">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Уточняется после подбора</span>
                </span>
                <span className="shrink-0 rounded-md bg-warn-soft border border-warn-border px-2 py-0.5 text-[11px] font-medium text-warn tabular-nums">
                  {formatPositionsCount(metrics.unprocessedCount)}
                </span>
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Payer & Supplier requisites */}
      <div className="print-card rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <h3 className="text-[13px] font-semibold text-ink">Реквизиты плательщика</h3>
          </div>
          {payer.isFictional && (
            <span className="rounded-md bg-surface-subtle border border-line px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
              Учебные
            </span>
          )}
        </div>

        <dl className="space-y-2.5 text-[13px]">
          <div>
            <dt className="text-[11px] text-ink-muted">Организация</dt>
            <dd className="font-medium text-ink leading-snug mt-0.5">{payer.name}</dd>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-[11px] text-ink-muted">ИНН</dt>
              <dd className="mt-0.5 flex items-center gap-1.5">
                <span className="font-mono text-[12px] text-ink tabular-nums">{payer.inn}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('inn', 'ИНН', payer.inn)}
                  aria-label="Скопировать ИНН"
                  className="no-print text-ink-muted hover:text-accent transition-colors cursor-pointer"
                >
                  {copiedField === 'inn' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-muted">КПП</dt>
              <dd className="mt-0.5 flex items-center gap-1.5">
                <span className="font-mono text-[12px] text-ink tabular-nums">{payer.kpp}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('kpp', 'КПП', payer.kpp)}
                  aria-label="Скопировать КПП"
                  className="no-print text-ink-muted hover:text-accent transition-colors cursor-pointer"
                >
                  {copiedField === 'kpp' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2 pt-1">
            <MapPin className="h-3.5 w-3.5 text-ink-muted mt-0.5 shrink-0" aria-hidden="true" />
            <dd className="text-ink-secondary leading-snug">{payer.address}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${payer.email}`}
                className="text-accent hover:underline truncate"
              >
                {payer.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('email', 'Email', payer.email)}
              aria-label="Скопировать email"
              className="no-print text-ink-muted hover:text-accent transition-colors shrink-0 cursor-pointer"
            >
              {copiedField === 'email' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="pt-2.5 border-t border-line space-y-1">
            <div className="text-[11px] text-ink-muted">
              Поставщик: <span className="text-ink-secondary">{SUPPLIER_INFO.name}</span>
            </div>
            <div className="text-[11px] text-ink-muted">
              Номер заявки: <span className="font-mono text-ink-secondary">№{orderNumber}</span>
            </div>
            <p className="text-[11px] text-ink-muted leading-snug pt-0.5">
              {payer.note} {SUPPLIER_INFO.bankNote}
            </p>
          </div>
        </dl>
      </div>
    </aside>
  );
}
