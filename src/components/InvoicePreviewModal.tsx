import { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import type { InvoiceInfo } from '../types/order';
import { resolveAssetUrl } from '../lib/format';

interface InvoicePreviewModalProps {
  open: boolean;
  invoice: InvoiceInfo;
  onClose: () => void;
  onDownload: () => void;
}

export function InvoicePreviewModal({
  open,
  invoice,
  onClose,
  onDownload,
}: InvoicePreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const pdfUrl = resolveAssetUrl(invoice.url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[1px] p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-preview-title"
    >
      <div
        className="w-full max-w-4xl h-[86vh] rounded-2xl border border-line bg-surface shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-line flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h3
                id="invoice-preview-title"
                className="text-[14px] font-semibold text-ink truncate"
              >
                Учебный счёт {invoice.number}
              </h3>
              <p className="text-[11px] text-ink-muted truncate">{invoice.note}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>В новой вкладке</span>
            </a>
            <a
              href={pdfUrl}
              download={invoice.filename}
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Скачать</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть просмотр счёта"
              className="rounded-lg p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-surface-subtle relative">
          <object
            data={pdfUrl}
            type="application/pdf"
            aria-label={`Предпросмотр счёта ${invoice.number}`}
            className="h-full w-full"
          >
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <FileText className="h-10 w-10 text-ink-muted mb-3" aria-hidden="true" />
              <p className="text-[15px] font-semibold text-ink">
                Встроенный просмотр PDF недоступен в этом браузере
              </p>
              <p className="mt-1 text-[13px] text-ink-muted max-w-sm leading-relaxed">
                Вы можете скачать учебный счёт {invoice.number} ({invoice.filename}) или открыть
                его в новой вкладке.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a
                  href={pdfUrl}
                  download={invoice.filename}
                  onClick={onDownload}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-[13px] font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Скачать PDF</span>
                </a>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-[13px] font-medium text-ink-secondary hover:bg-surface-subtle transition-colors"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Открыть в новой вкладке</span>
                </a>
              </div>
            </div>
          </object>
        </div>

        <div className="px-4 sm:px-5 py-2.5 border-t border-line bg-surface-subtle flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
          <span>
            Если браузер не отображает PDF встроенно (часто на мобильных), нажмите «Скачать» или
            «Открыть».
          </span>
          <span className="font-mono">{invoice.filename}</span>
        </div>
      </div>
    </div>
  );
}
