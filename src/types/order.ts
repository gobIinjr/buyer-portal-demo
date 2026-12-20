export type RawItemStatus = 'matched' | 'pending';

export type EffectiveItemStatus = 'matched' | 'pending' | 'queued' | 'clarification';

export type OrderProcessingStatus =
  | 'received'
  | 'partial_ready'
  | 'clarification_needed'
  | 'awaiting_confirmation'
  | 'fulfillment'
  | 'completed';

export type PaymentStatus = 'not_issued' | 'unpaid' | 'verifying' | 'paid';

export type PositionFilter = 'all' | 'matched' | 'unprocessed';

export type PositionSort = 'number' | 'total_desc' | 'total_asc' | 'eta';

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: RawItemStatus;
}

export interface OrderData {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: 'RUB';
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface EffectiveOrderItem extends Omit<OrderItem, 'status'> {
  status: EffectiveItemStatus;
  isSyntheticDemo?: boolean;
  statusNote?: string;
}

export interface StepDefinition {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
}

export interface OrderHistoryEvent {
  id: string;
  timeLabel: string;
  title: string;
  detail: string;
  tone: 'neutral' | 'ok' | 'warn' | 'action' | 'accent';
  isUserAction?: boolean;
}

export interface OrderScenario {
  id: OrderProcessingStatus;
  label: string;
  shortLabel: string;
  /** Zero-based index of the active step in ORDER_STEPS (or 5 when all completed). */
  stepIndex: number;
  stepState: 'active' | 'paused' | 'done';
  tone: 'neutral' | 'accent' | 'warn' | 'action' | 'ok';
  defaultPaymentStatus: PaymentStatus;
  headline: string;
  currentExplanation: string;
  nextStepExplanation: string;
  buyerActionRequired: 'none' | 'optional' | 'required';
  buyerActionLabel: string;
  buyerActionDescription: string;
  invoiceAvailable: boolean;
  invoiceCaption: string;
  hasSyntheticItem10: boolean;
  summaryNote: string;
  history: OrderHistoryEvent[];
  allowedTransitions: OrderProcessingStatus[];
}

export interface PaymentStatusMeta {
  id: PaymentStatus;
  label: string;
  shortLabel: string;
  description: string;
  tone: 'neutral' | 'warn' | 'accent' | 'ok';
}
