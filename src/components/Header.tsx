import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';
import { SUPPLIER_INFO } from '../data/scenarios';
import type { InvoiceInfo } from '../types/order';
import { resolveAssetUrl } from '../lib/format';

interface HeaderProps {
  orderNumber: string;
  invoice: InvoiceInfo;
  invoiceAvailable: boolean;
  onDownloadInvoice: () => void;
  onCopyInvoiceNumber: () => void;
}

export function Header({
  orderNumber,
  invoice,
  invoiceAvailable,
  onDownloadInvoice,
  onCopyInvoiceNumber,
}: HeaderProps) {
  const [copied, setCopied] = useState(false);
  const pdfUrl = resolveAssetUrl(invoice.url);

  const handleCopy = () => {
    onCopyInvoiceNumber();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <header className="sticky top-0 z-15 h-[52px] bg-surface/95 backdrop-blur-sm border-b border-line px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Logo + Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0">
        <div
          className="lg:hidden h-7 w-7 rounded-md bg-primary text-white flex items-center justify-center shrink-0"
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
          </svg>
        </div>

        <nav
          aria-label="Путь к заявке"
          className="flex items-center gap-1.5 text-[12.5px] text-ink-muted min-w-0"
        >
          <span className="hidden sm:inline truncate">{SUPPLIER_INFO.brand}</span>
          <span className="hidden sm:inline text-ink-faint" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline">Заявки</span>
          <span className="hidden sm:inline text-ink-faint" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-ink font-mono tabular-nums truncate">
            №{orderNumber}
          </span>
        </nav>
      </div>

      {/* Right: Training pill + Invoice Copy + Primary PDF Button */}
      <div className="no-print flex items-center gap-2 shrink-0">
        <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Учебный режим · вымышленные реквизиты
        </span>

        <button
          type="button"
          onClick={handleCopy}
          title="Скопировать номер счёта"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-[12px] font-medium font-mono text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer tabular-nums"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-ok-dot" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          )}
          <span>{invoice.number}</span>
        </button>

        {invoiceAvailable ? (
          <a
            href={pdfUrl}
            download={invoice.filename}
            onClick={onDownloadInvoice}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-white hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Скачать счёт PDF</span>
            <span className="sm:hidden">PDF</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-[12px] font-medium text-ink-faint cursor-not-allowed whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Счёт не готов</span>
            <span className="sm:hidden">Нет PDF</span>
          </button>
        )}
      </div>
    </header>
  );
}
