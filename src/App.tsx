import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rawOrder from './data/order.json';
import {
  DEFAULT_PAYMENT_STATUS,
  DEFAULT_PROCESSING_STATUS,
  ORDER_SCENARIOS,
  PAYMENT_STATUS_META,
  isValidPaymentStatus,
  isValidProcessingStatus,
} from './data/scenarios';
import {
  computeOrderMetrics,
  deriveEffectiveItems,
  filterAndSortItems,
} from './lib/orderMath';
import type {
  EffectiveOrderItem,
  OrderData,
  OrderHistoryEvent,
  OrderProcessingStatus,
  PaymentStatus,
  PositionFilter,
  PositionSort,
} from './types/order';
import { BADGE_TONE_CLASSES, DOT_TONE_CLASSES } from './lib/tones';
import { Header } from './components/Header';
import { DemoToolbar } from './components/DemoToolbar';
import { OrderStepper } from './components/OrderStepper';
import { ClarificationPanel } from './components/ClarificationPanel';
import { PositionsSection } from './components/PositionsSection';
import { OrderSummaryRail } from './components/OrderSummaryRail';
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

  const toastTimerRef = useRef<number | null>(null);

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

  // Keep query string in sync for easy bookmarking/sharing of demo states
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
    showToast('Возвращены исходные данные order.json (9 из 10 позиций · 131 786,00 ₽)');
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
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
    showToast('Ответ сохранён (демо). Заявка переведена в «Согласование».');
  };

  const handleApproveOffer = () => {
    appendUserEvent(
      'Предложение согласовано покупателем',
      'Состав из 10 позиций подтверждён. Заказ переведён в комплектацию.',
      'ok',
    );
    setProcessingStatus('fulfillment');
    showToast('Предложение согласовано (демо). Переход в «Комплектация и отгрузка».');
  };

  const handleRequestChange = (comment: string) => {
    appendUserEvent(
      'Запрошено изменение предложения',
      comment,
      'warn',
    );
    showToast('Запрос передан менеджеру и записан в события (демо).');
  };

  const handleSendPositionQuestion = (itemId: number, question: string) => {
    appendUserEvent(
      `Вопрос по позиции №${itemId}`,
      question,
      'accent',
    );
    showToast(`Вопрос по позиции №${itemId} добавлен в историю (демо).`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        payerName={ORDER_DATA.payer.name}
        orderNumber={ORDER_DATA.number}
      />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
        {/* Reviewer State Switcher */}
        <DemoToolbar
          processingStatus={processingStatus}
          paymentStatus={paymentStatus}
          hasCustomEvents={customEvents.length > 0}
          onSelectProcessingStatus={handleSelectProcessingStatus}
          onSelectPaymentStatus={setPaymentStatus}
          onReset={handleReset}
        />

        {/* Order Heading & Two Separate Status Badges */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-ink-muted">
              Заявка на поставку · {ORDER_DATA.payer.name}
            </p>
            <h1 className="mt-0.5 text-[24px] sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
              Заявка №{ORDER_DATA.number}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border bg-surface px-1 py-1 border-line shadow-[0_1px_1px_rgba(15,23,42,0.03)]">
              <span className="pl-2 text-[11px] font-medium text-ink-muted">
                Обработка
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${BADGE_TONE_CLASSES[scenario.tone]}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[scenario.tone]}`} />
                {scenario.label}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border bg-surface px-1 py-1 border-line shadow-[0_1px_1px_rgba(15,23,42,0.03)]">
              <span className="pl-2 text-[11px] font-medium text-ink-muted">
                Оплата
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${BADGE_TONE_CLASSES[paymentMeta.tone]}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE_CLASSES[paymentMeta.tone]}`} />
                {paymentMeta.shortLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Main 2-column grid (single column on mobile with summary first!) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_348px] gap-5 items-start">
          {/* Primary Workspace Column */}
          <div className="order-2 lg:order-1 space-y-5 min-w-0">
            <OrderStepper scenario={scenario} metrics={metrics} />

            <ClarificationPanel
              status={processingStatus}
              onSubmitClarification={handleSubmitClarification}
              onApproveOffer={handleApproveOffer}
              onRequestChange={handleRequestChange}
            />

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

            <OrderHistory events={combinedHistory} />
          </div>

          {/* Summary, Invoice & Requisites Rail (top on mobile) */}
          <div className="order-1 lg:order-2 min-w-0">
            <OrderSummaryRail
              orderNumber={ORDER_DATA.number}
              invoice={ORDER_DATA.invoice}
              payer={ORDER_DATA.payer}
              scenario={scenario}
              paymentStatus={paymentStatus}
              metrics={metrics}
              onDownloadInvoice={handleDownloadInvoice}
              onPreviewInvoice={() => setPreviewOpen(true)}
              onCopy={handleCopy}
            />
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t border-line bg-surface">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-ink-muted">
          <p>
            Фронтенд-прототип кабинета покупателя · Данные загружены из учебного{' '}
            <span className="font-mono">order.json</span>.
          </p>
          <p>
            Все реквизиты и документ <span className="font-mono">DEMO-{ORDER_DATA.number}</span>{' '}
            вымышленные.
          </p>
        </div>
      </footer>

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
