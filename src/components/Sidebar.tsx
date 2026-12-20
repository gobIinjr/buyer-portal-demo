import {
  Building2,
  ClipboardList,
  Clock,
  FileDown,
  FileText,
  FolderOpen,
  Receipt,
} from 'lucide-react';
import { SUPPLIER_INFO } from '../data/scenarios';
import type { InvoiceInfo, PayerInfo } from '../types/order';
import { resolveAssetUrl } from '../lib/format';

interface SidebarProps {
  payer: PayerInfo;
  invoice: InvoiceInfo;
  invoiceAvailable: boolean;
  totalCount: number;
  unprocessedCount: number;
  activeFilter: 'all' | 'matched' | 'unprocessed';
  onGoToSpec: () => void;
  onGoToPending: () => void;
  onPreviewInvoice: () => void;
  onGoToRequisites: () => void;
  onDownloadInvoice: () => void;
}

export function Sidebar({
  payer,
  invoice,
  invoiceAvailable,
  totalCount,
  unprocessedCount,
  activeFilter,
  onGoToSpec,
  onGoToPending,
  onPreviewInvoice,
  onGoToRequisites,
  onDownloadInvoice,
}: SidebarProps) {
  const pdfUrl = resolveAssetUrl(invoice.url);

  const initials = payer.name
    .replace(/^(ООО|ИП|АО|ПАО)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside
      aria-label="Навигация кабинета покупателя"
      className="no-print hidden lg:flex lg:flex-col w-[216px] 2xl:w-[228px] shrink-0 bg-surface border-r border-line sticky top-0 h-screen z-20"
    >
      {/* Brand Header */}
      <div className="h-[52px] px-4 flex items-center gap-2.5 border-b border-line shrink-0">
        <div
          className="h-7 w-7 rounded-md bg-primary text-white flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2.6" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" />
          </svg>
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-[13.5px] font-semibold tracking-tight text-ink">
            {SUPPLIER_INFO.brand}
          </div>
          <div className="text-[10.5px] text-ink-muted truncate">
            {SUPPLIER_INFO.name}
          </div>
        </div>
      </div>

      {/* Primary Portal Nav */}
      <nav className="px-2.5 pt-4 pb-2 space-y-0.5" aria-label="Разделы кабинета">
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
          Кабинет покупателя
        </div>

        <button
          type="button"
          onClick={onGoToSpec}
          className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-accent-soft text-accent text-[12.5px] font-semibold transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <ClipboardList className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
            <span className="truncate">Заявки</span>
          </span>
          <span className="rounded-full bg-blue-100 text-blue-700 px-1.5 py-0.2 text-[10.5px] font-medium tabular-nums">
            1
          </span>
        </button>

        <button
          type="button"
          disabled={!invoiceAvailable}
          onClick={onPreviewInvoice}
          className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary disabled:opacity-50 disabled:cursor-not-allowed text-[12.5px] font-medium transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Receipt className="h-[15px] w-[15px] shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate">Счета</span>
          </span>
          <span className="text-[9.5px] uppercase tracking-wide text-ink-faint">демо</span>
        </button>

        <button
          type="button"
          disabled={!invoiceAvailable}
          onClick={onPreviewInvoice}
          className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary disabled:opacity-50 disabled:cursor-not-allowed text-[12.5px] font-medium transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <FolderOpen className="h-[15px] w-[15px] shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate">Документы</span>
          </span>
          <span className="text-[9.5px] uppercase tracking-wide text-ink-faint">демо</span>
        </button>

        <button
          type="button"
          onClick={onGoToRequisites}
          className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary text-[12.5px] font-medium transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Building2 className="h-[15px] w-[15px] shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate">Реквизиты</span>
          </span>
          <span className="text-[9.5px] uppercase tracking-wide text-ink-faint">демо</span>
        </button>
      </nav>

      <div className="h-px bg-line mx-4 my-2.5" aria-hidden="true" />

      {/* Current Order Quick Links */}
      <nav className="px-2.5 pb-2 space-y-0.5" aria-label="Текущая заявка">
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
          Текущая заявка
        </div>

        <button
          type="button"
          onClick={onGoToSpec}
          className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-[12.5px] font-medium transition-colors cursor-pointer ${
            activeFilter === 'all'
              ? 'text-ink bg-surface-subtle/80'
              : 'text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <FileText className="h-[15px] w-[15px] shrink-0 opacity-75" aria-hidden="true" />
            <span className="truncate">Спецификация ({totalCount})</span>
          </span>
        </button>

        {unprocessedCount > 0 && (
          <button
            type="button"
            onClick={onGoToPending}
            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-[12.5px] font-medium transition-colors cursor-pointer ${
              activeFilter === 'unprocessed'
                ? 'bg-warn-soft text-warn'
                : 'text-ink-muted hover:bg-warn-soft/60 hover:text-warn'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Clock className="h-[15px] w-[15px] shrink-0 opacity-85" aria-hidden="true" />
              <span className="truncate">Ожидает подбора</span>
            </span>
            <span className="font-mono text-[11px] font-semibold text-warn tabular-nums">
              {unprocessedCount}
            </span>
          </button>
        )}

        {invoiceAvailable ? (
          <a
            href={pdfUrl}
            download={invoice.filename}
            onClick={onDownloadInvoice}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary text-[12.5px] font-medium transition-colors"
          >
            <FileDown className="h-[15px] w-[15px] shrink-0 opacity-75" aria-hidden="true" />
            <span className="font-mono text-[11.5px] truncate">{invoice.filename}</span>
          </a>
        ) : (
          <span className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-ink-faint text-[12px] cursor-not-allowed">
            <FileDown className="h-[15px] w-[15px] shrink-0 opacity-60" aria-hidden="true" />
            <span className="truncate">Счёт не готов</span>
          </span>
        )}
      </nav>

      {/* Payer Organization Card (full untruncated name) */}
      <div className="mt-auto p-3.5 border-t border-line bg-[#FAFAFB]">
        <div className="flex items-start gap-2.5">
          <div className="h-7 w-7 rounded-md border border-line bg-surface flex items-center justify-center text-[10.5px] font-semibold text-ink-secondary shrink-0 mt-0.5">
            {initials || 'УП'}
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-ink leading-snug">
              {payer.name}
            </div>
            <div className="text-[10.5px] text-ink-muted font-mono tabular-nums mt-0.5">
              ИНН {payer.inn}
            </div>
          </div>
        </div>

        <div className="mt-2.5 rounded-md border border-line bg-surface-subtle px-2 py-1.5 text-[10.5px] text-ink-secondary leading-snug">
          Учебные данные · Не для реальных платежей
        </div>
      </div>
    </aside>
  );
}
