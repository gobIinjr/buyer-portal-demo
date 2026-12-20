import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rawOrder from './data/order.json';
import {
  DEFAULT_PAYMENT_STATUS,
  DEFAULT_PROCESSING_STATUS,
  ORDER_SCENARIOS,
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
import { Sidebar } from './components/Sidebar';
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

  // Keep query string in sync for bookmarking/sharing demo states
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

  const handleGoToSpec = () => {
    setFilter('all');
    document.getElementById('spec-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFocusUnprocessed = () => {
    setFilter('unprocessed');
    setQuery('');
    document.getElementById('spec-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGoToRequisites = () => {
    document.getElementById('requisites-card')?.scrollIntoView({ behavior: 'smooth' });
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
    appendUserEvent('Запрошено изменение предложения', comment, 'warn');
    showToast('Запрос передан менеджеру и записан в события (демо).');
  };

  const handleSendPositionQuestion = (itemId: number, question: string) => {
    appendUserEvent(`Вопрос по позиции №${itemId}`, question, 'accent');
    showToast(`Вопрос по позиции №${itemId} добавлен в историю (демо).`);
  };

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Slim Left Sidebar (lg+) */}
      <Sidebar
        payer={ORDER_DATA.payer}
        invoice={ORDER_DATA.invoice}
        invoiceAvailable={scenario.invoiceAvailable}
        totalCount={metrics.totalCount}
        unprocessedCount={metrics.unprocessedCount}
        activeFilter={filter}
        onGoToSpec={handleGoToSpec}
        onGoToPending={handleFocusUnprocessed}
        onPreviewInvoice={() => setPreviewOpen(true)}
        onGoToRequisites={handleGoToRequisites}
        onDownloadInvoice={handleDownloadInvoice}
      />

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          orderNumber={ORDER_DATA.number}
          invoice={ORDER_DATA.invoice}
          invoiceAvailable={scenario.invoiceAvailable}
          onDownloadInvoice={handleDownloadInvoice}
          onCopyInvoiceNumber={() => handleCopy('Номер счёта', ORDER_DATA.invoice.number)}
        />

        <main className="flex-1 w-full max-w-[1360px] px-4 sm:px-5 2xl:px-7 py-4 sm:py-5 space-y-3.5">
          {/* Reviewer State Switcher */}
          <DemoToolbar
            processingStatus={processingStatus}
            paymentStatus={paymentStatus}
            hasCustomEvents={customEvents.length > 0}
            onSelectProcessingStatus={handleSelectProcessingStatus}
            onSelectPaymentStatus={setPaymentStatus}
            onReset={handleReset}
          />

          {/* Order Identity + Dual Statuses + Compact Horizontal Stepper */}
          <OrderStepper
            orderNumber={ORDER_DATA.number}
            invoice={ORDER_DATA.invoice}
            payer={ORDER_DATA.payer}
            scenario={scenario}
            paymentStatus={paymentStatus}
            metrics={metrics}
          />

          {/* Two-Column Precision Grid (stacks cleanly below xl; summary first on mobile!) */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_304px] 2xl:grid-cols-[minmax(0,1fr)_330px] gap-4 items-start">
            <div className="order-2 xl:order-1 space-y-3.5 min-w-0">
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

            <div className="order-1 xl:order-2 min-w-0">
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
                onFocusUnprocessed={handleFocusUnprocessed}
              />
            </div>
          </div>
        </main>

        <footer className="mt-8 border-t border-line bg-surface">
          <div className="max-w-[1360px] px-4 sm:px-5 2xl:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px] text-ink-muted">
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
      </div>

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
