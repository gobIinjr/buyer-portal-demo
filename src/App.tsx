import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
} from 'lucide-react';
import rawOrder from './data/order.json';
import {
  DEFAULT_PAYMENT_STATUS,
  DEFAULT_PROCESSING_STATUS,
  ORDER_SCENARIOS,
  PAYMENT_STATUS_META,
  SUPPLIER_INFO,
  isValidPaymentStatus,
  isValidProcessingStatus,
} from './data/scenarios';
import {
  computeOrderMetrics,
  deriveEffectiveItems,
  filterAndSortItems,
} from './lib/orderMath';
import {
  formatPositionsCount,
  formatRub,
  resolveAssetUrl,
  splitEta,
} from './lib/format';
import { DOT_TONE_CLASSES } from './lib/tones';
import type {
  EffectiveOrderItem,
  OrderData,
  OrderHistoryEvent,
  OrderProcessingStatus,
  PaymentStatus,
  PositionFilter,
  PositionSort,
} from './types/order';
import { DemoToolbar } from './components/DemoToolbar';
import { OrderStepper } from './components/OrderStepper';
import { ClarificationPanel } from './components/ClarificationPanel';
import { PositionsSection } from './components/PositionsSection';
import { OrderHistory } from './components/OrderHistory';
import { PositionDetailModal } from './components/PositionDetailModal';
import { InvoicePreviewModal } from './components/InvoicePreviewModal';
import { Toast } from './components/Toast';

const ORDER_DATA = rawOrder as OrderData;

function getInitialStatuses(): {
  processing: OrderProcessingStatus;
  payment: PaymentStatus;
} {
  if (typeof window === 'undefined') {
    return {
      processing: DEFAULT_PROCESSING_STATUS,
      payment: DEFAULT_PAYMENT_STATUS,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const stateParam = params.get('state');
  const paymentParam = params.get('payment');

  const processing = isValidProcessingStatus(stateParam)
    ? stateParam
    : DEFAULT_PROCESSING_STATUS;
  const payment = isValidPaymentStatus(paymentParam)
    ? paymentParam
    : ORDER_SCENARIOS[processing].defaultPaymentStatus;

  return { processing, payment };
}

export function App() {
  const initial = useMemo(() => getInitialStatuses(), []);
  const [processingStatus, setProcessingStatus] = useState<OrderProcessingStatus>(
    initial.processing,
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(initial.payment);
  const [filter, setFilter] = useState<PositionFilter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<PositionSort>('number');
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [customEvents, setCustomEvents] = useState<OrderHistoryEvent[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const pdfUrl = resolveAssetUrl(ORDER_DATA.invoice.url);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (processingStatus === DEFAULT_PROCESSING_STATUS) {
      url.searchParams.delete('state');
    } else {
      url.searchParams.set('state', processingStatus);
    }
    if (paymentStatus === ORDER_SCENARIOS[processingStatus].defaultPaymentStatus) {
      url.searchParams.delete('payment');
    } else {
      url.searchParams.set('payment', paymentStatus);
    }
    window.history.replaceState(null, '', url.toString());
  }, [processingStatus, paymentStatus]);

  const scenario = ORDER_SCENARIOS[processingStatus];
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus];

  const effectiveItems = useMemo(
    () => deriveEffectiveItems(ORDER_DATA, processingStatus),
    [processingStatus],
  );

  const metrics = useMemo(
    () => computeOrderMetrics(effectiveItems),
    [effectiveItems],
  );

  const visibleItems = useMemo(
    () => filterAndSortItems(effectiveItems, { filter, query, sort }),
    [effectiveItems, filter, query, sort],
  );

  const selectedItem: EffectiveOrderItem | null = useMemo(
    () =>
      selectedItemId !== null
        ? effectiveItems.find((item) => item.id === selectedItemId) ?? null
        : null,
    [effectiveItems, selectedItemId],
  );

  const combinedHistory = useMemo(
    () => [...customEvents, ...scenario.history],
    [customEvents, scenario.history],
  );

  const appendUserEvent = useCallback(
    (title: string, detail: string, tone: OrderHistoryEvent['tone'] = 'accent') => {
      const now = new Date();
      const timeLabel = now.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setCustomEvents((prev) => [
        {
          id: `usr-${Date.now()}-${prev.length}`,
          timeLabel,
          title,
          detail,
          tone,
          isUserAction: true,
        },
        ...prev,
      ]);
    },
    [],
  );

  const handleSelectProcessingStatus = (next: OrderProcessingStatus) => {
    setProcessingStatus(next);
    setPaymentStatus(ORDER_SCENARIOS[next].defaultPaymentStatus);
    setFilter('all');
  };

  const handleReset = () => {
    setProcessingStatus(DEFAULT_PROCESSING_STATUS);
    setPaymentStatus(DEFAULT_PAYMENT_STATUS);
    setFilter('all');
    setQuery('');
    setSort('number');
    setCustomEvents([]);
    showToast('Возвращены исходные данные order.json (9 из 10 · 131 786,00 ₽)');
  };

  const handleCopy = async (field: string, label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 1600);
      showToast(`${label} скопирован: ${value}`);
    } catch {
      showToast(`Не удалось автоматически скопировать ${label}`);
    }
  };

  const handleDownloadInvoice = () => {
    showToast(`Скачивается учебный счёт ${ORDER_DATA.invoice.filename}`);
  };

  const handleSubmitClarification = (optionLabel: string, comment: string) => {
    appendUserEvent(
      'Отправлен ответ по позиции №10',
      comment ? `${optionLabel}. Комментарий: ${comment}` : optionLabel,
      'ok',
    );
    setProcessingStatus('awaiting_confirmation');
    showToast('Ответ сохранён (демо). Переход в «Согласование».');
  };

  const handleApproveOffer = () => {
    appendUserEvent(
      'Предложение согласовано покупателем',
      'Состав из 10 позиций подтверждён. Заказ переведён в комплектацию.',
      'ok',
    );
    setProcessingStatus('fulfillment');
    showToast('Предложение согласовано (демо). Переход в «Отгрузка».');
  };

  const handleRequestChange = (comment: string) => {
    appendUserEvent('Запрошено изменение предложения', comment, 'warn');
    showToast('Запрос добавлен в историю обработки (демо).');
  };

  const handleSendPositionQuestion = (itemId: number, question: string) => {
    appendUserEvent(`Вопрос по позиции №${itemId}`, question, 'accent');
    showToast(`Вопрос по позиции №${itemId} добавлен в историю (демо).`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Quiet top bar: Brand + Reviewer demo dropdowns */}
      <DemoToolbar
        processingStatus={processingStatus}
        paymentStatus={paymentStatus}
        hasCustomEvents={customEvents.length > 0}
        onSelectProcessingStatus={handleSelectProcessingStatus}
        onSelectPaymentStatus={setPaymentStatus}
        onReset={handleReset}
      />

      {/* Single calm centered document sheet (Stripe Hosted Invoice × Odoo Portal) */}
      <main className="flex-1 w-full mx-auto max-w-[980px] px-4 sm:px-6 pb-10">
        <article className="print-sheet rounded-xl bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_28px_rgba(15,23,42,0.03)] ring-1 ring-black/[0.04] px-5 sm:px-10 py-7 sm:py-9 space-y-7">
          {/* 1. Document Header: Order + Amount + Single PDF Action */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="space-y-3 min-w-0">
              <div>
                <p className="text-[12px] text-ink-muted">
                  Заявка на поставку · Счёт{' '}
                  <button
                    type="button"
                    onClick={() => handleCopy('invoice', 'Номер счёта', ORDER_DATA.invoice.number)}
                    title="Скопировать номер счёта"
                    className="font-mono text-ink-secondary hover:text-ink transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{ORDER_DATA.invoice.number}</span>
                    {copiedField === 'invoice' ? (
                      <Check className="h-3 w-3 text-ok-dot" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3 text-ink-faint" aria-hidden="true" />
                    )}
                  </button>
                </p>
                <h1 className="mt-1 text-[26px] sm:text-[28px] font-semibold tracking-[-0.02em] text-ink leading-tight">
                  Заявка №{ORDER_DATA.number}
                </h1>
              </div>

              {/* Clean inline dual statuses (no heavy boxes!) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-ink-muted">Обработка:</span>
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${DOT_TONE_CLASSES[scenario.tone]}`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-ink">{scenario.label}</span>
                  {scenario.id === 'partial_ready' && (
                    <span className="text-ink-muted tabular-nums">
                      ({metrics.matchedCount} из {metrics.totalCount})
                    </span>
                  )}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <span className="text-ink-muted">Оплата:</span>
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${DOT_TONE_CLASSES[paymentMeta.tone]}`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-ink">{paymentMeta.label}</span>
                </span>
              </div>
            </div>

            {/* Right: Amount + Single Primary PDF Button */}
            <div className="sm:text-right space-y-2.5 shrink-0">
              <div>
                <div className="text-[11.5px] text-ink-muted">
                  {metrics.matchedCount === 0
                    ? 'Стоимость заявки'
                    : metrics.unprocessedCount > 0
                      ? `По ${metrics.matchedCount} подобранным позициям`
                      : `Итого по ${metrics.totalCount} позициям`}
                  {metrics.hasSyntheticItems && (
                    <span className="ml-1.5 text-accent font-medium">· демо</span>
                  )}
                </div>
                <div className="mt-0.5 text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-ink tabular-nums leading-none">
                  {metrics.matchedCount === 0
                    ? 'Рассчитывается'
                    : formatRub(metrics.matchedTotalKopecks)}
                </div>
              </div>

              <div className="no-print flex flex-wrap sm:justify-end items-center gap-2">
                {scenario.invoiceAvailable ? (
                  <>
                    <a
                      href={pdfUrl}
                      download={ORDER_DATA.invoice.filename}
                      onClick={handleDownloadInvoice}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-white hover:bg-primary-hover transition-colors whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Скачать счёт PDF</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      aria-label="Предпросмотр счёта"
                      title="Просмотр PDF"
                      className="inline-flex items-center justify-center rounded-lg p-2 text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Открыть PDF в новой вкладке"
                      title="Открыть в новой вкладке"
                      className="inline-flex items-center justify-center rounded-lg p-2 text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-2 rounded-lg bg-surface-subtle px-4 py-2 text-[13px] font-medium text-ink-faint cursor-not-allowed whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Счёт ещё не готов</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2. Minimal 5-Segment Progress Bar */}
          <OrderStepper scenario={scenario} metrics={metrics} />

          {/* Contextual Action Banner (only in clarification_needed / awaiting_confirmation) */}
          <ClarificationPanel
            status={processingStatus}
            onSubmitClarification={handleSubmitClarification}
            onApproveOffer={handleApproveOffer}
            onRequestChange={handleRequestChange}
          />

          {/* 3. Borderless 4-Column Metadata Strip (Stripe Invoice style) */}
          <section
            aria-label="Реквизиты и сроки отгрузки"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 py-5 border-y border-line text-[12.5px]"
          >
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-ink-faint mb-1">
                Плательщик
              </div>
              <div className="font-medium text-ink leading-snug">{ORDER_DATA.payer.name}</div>
              <div className="text-ink-muted mt-0.5 leading-snug">{ORDER_DATA.payer.address}</div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-ink-faint mb-1">
                ИНН / КПП
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[12px] text-ink tabular-nums">
                <span>{ORDER_DATA.payer.inn}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('inn', 'ИНН', ORDER_DATA.payer.inn)}
                  aria-label="Скопировать ИНН"
                  className="no-print text-ink-faint hover:text-accent cursor-pointer"
                >
                  {copiedField === 'inn' ? (
                    <Check className="h-3 w-3 text-ok-dot" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[12px] text-ink-muted tabular-nums mt-0.5">
                <span>{ORDER_DATA.payer.kpp}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('kpp', 'КПП', ORDER_DATA.payer.kpp)}
                  aria-label="Скопировать КПП"
                  className="no-print text-ink-faint hover:text-accent cursor-pointer"
                >
                  {copiedField === 'kpp' ? (
                    <Check className="h-3 w-3 text-ok-dot" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-ink-faint mb-1">
                Контакты и поставщик
              </div>
              <a
                href={`mailto:${ORDER_DATA.payer.email}`}
                className="text-accent hover:underline break-all"
              >
                {ORDER_DATA.payer.email}
              </a>
              <div className="text-ink-muted mt-0.5 leading-snug">{SUPPLIER_INFO.name}</div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-ink-faint mb-1">
                Сроки отгрузки
              </div>
              {metrics.shippingGroups.length === 0 ? (
                <div className="text-ink-muted">После подбора позиций</div>
              ) : (
                <ul className="space-y-0.5 text-ink-secondary tabular-nums">
                  {metrics.shippingGroups.map((group) => (
                    <li key={group.eta}>
                      {splitEta(group.eta).window}{' '}
                      <span className="text-ink-faint">({group.count})</span>
                    </li>
                  ))}
                  {metrics.unprocessedCount > 0 && (
                    <li className="text-warn">
                      Уточняется ({formatPositionsCount(metrics.unprocessedCount)})
                    </li>
                  )}
                </ul>
              )}
            </div>
          </section>

          {/* 4. Clean Line Items Table */}
          <PositionsSection
            items={visibleItems}
            metrics={metrics}
            filter={filter}
            query={query}
            sort={sort}
            onFilterChange={setFilter}
            onQueryChange={setQuery}
            onSortChange={setSort}
            onSelectItem={(item) => setSelectedItemId(item.id)}
          />

          {/* 5. Collapsible History (quiet until expanded) */}
          <OrderHistory
            events={combinedHistory}
            hasUserActions={customEvents.length > 0}
          />
        </article>

        {/* Quiet single footer line */}
        <footer className="mt-5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px] text-ink-faint">
          <p>
            Вымышленные учебные данные · Счёт {ORDER_DATA.invoice.number} не предназначен для
            оплаты.
          </p>
          <p>{SUPPLIER_INFO.bankNote}</p>
        </footer>
      </main>

      <PositionDetailModal
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onSendQuestion={handleSendPositionQuestion}
      />

      <InvoicePreviewModal
        open={previewOpen}
        invoice={ORDER_DATA.invoice}
        onClose={() => setPreviewOpen(false)}
        onDownload={handleDownloadInvoice}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
