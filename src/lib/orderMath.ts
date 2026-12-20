import type {
  EffectiveOrderItem,
  OrderData,
  OrderProcessingStatus,
  PositionFilter,
  PositionSort,
} from '../types/order';
import { SYNTHETIC_DEMO_ITEM_10 } from '../data/scenarios';
import { formatEtaText } from './format';

export interface ShippingGroup {
  eta: string;
  count: number;
  totalQuantity: number;
  subtotalKopecks: number;
  itemIds: number[];
}

export interface OrderMetrics {
  totalCount: number;
  totalQuantity: number;
  matchedCount: number;
  pendingCount: number;
  queuedCount: number;
  clarificationCount: number;
  unprocessedCount: number;
  unprocessedQuantity: number;
  matchedTotalKopecks: number;
  hasSyntheticItems: boolean;
  syntheticDeltaKopecks: number;
  shippingGroups: ShippingGroup[];
}

/**
 * Projects base `order.json` items into the selected demo processing state.
 * Note: `partial_ready` (default) and `clarification_needed` keep 100% verbatim
 * pricing and items from `order.json` (9 matched, 131 786,00 ₽, #10 unpriced).
 */
export function deriveEffectiveItems(
  order: OrderData,
  state: OrderProcessingStatus,
): EffectiveOrderItem[] {
  return order.items.map((item) => {
    if (state === 'received') {
      return {
        ...item,
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: 'queued',
        statusNote: 'В очереди на обработку менеджером',
      };
    }

    if (state === 'clarification_needed' && item.id === 10) {
      return {
        ...item,
        status: 'clarification',
        statusNote: 'Нужно подтвердить исполнение (раструб / уплотнитель)',
      };
    }

    if (
      (state === 'awaiting_confirmation' ||
        state === 'fulfillment' ||
        state === 'completed') &&
      item.id === 10
    ) {
      return {
        ...item,
        supplierName: SYNTHETIC_DEMO_ITEM_10.supplierName,
        supplierSku: SYNTHETIC_DEMO_ITEM_10.supplierSku,
        unitPriceKopecks: SYNTHETIC_DEMO_ITEM_10.unitPriceKopecks,
        lineTotalKopecks: SYNTHETIC_DEMO_ITEM_10.lineTotalKopecks,
        shippingEta: SYNTHETIC_DEMO_ITEM_10.shippingEta,
        status: 'matched',
        isSyntheticDemo: true,
        statusNote: 'Условный демо-подбор для показа финальной стадии',
      };
    }

    return {
      ...item,
      status: item.status === 'matched' ? 'matched' : 'pending',
    };
  });
}

export function computeOrderMetrics(items: EffectiveOrderItem[]): OrderMetrics {
  let matchedCount = 0;
  let pendingCount = 0;
  let queuedCount = 0;
  let clarificationCount = 0;
  let totalQuantity = 0;
  let unprocessedQuantity = 0;
  let matchedTotalKopecks = 0;
  let syntheticDeltaKopecks = 0;
  let hasSyntheticItems = false;

  const etaMap = new Map<
    string,
    { itemIds: number[]; totalQuantity: number; subtotalKopecks: number }
  >();

  for (const item of items) {
    totalQuantity += item.quantity;

    if (item.status === 'matched') {
      matchedCount += 1;
      matchedTotalKopecks += item.lineTotalKopecks ?? 0;
      if (item.isSyntheticDemo) {
        hasSyntheticItems = true;
        syntheticDeltaKopecks += item.lineTotalKopecks ?? 0;
      }
      if (item.shippingEta) {
        const key = formatEtaText(item.shippingEta);
        const existing = etaMap.get(key) ?? {
          itemIds: [],
          totalQuantity: 0,
          subtotalKopecks: 0,
        };
        existing.itemIds.push(item.id);
        existing.totalQuantity += item.quantity;
        existing.subtotalKopecks += item.lineTotalKopecks ?? 0;
        etaMap.set(key, existing);
      }
    } else {
      unprocessedQuantity += item.quantity;
      if (item.status === 'pending') {
        pendingCount += 1;
      } else if (item.status === 'queued') {
        queuedCount += 1;
      } else if (item.status === 'clarification') {
        clarificationCount += 1;
      }
    }
  }

  const shippingGroups: ShippingGroup[] = Array.from(etaMap.entries())
    .sort(([a], [b]) => extractMinDays(a) - extractMinDays(b))
    .map(([eta, group]) => ({
      eta,
      count: group.itemIds.length,
      totalQuantity: group.totalQuantity,
      subtotalKopecks: group.subtotalKopecks,
      itemIds: group.itemIds,
    }));

  return {
    totalCount: items.length,
    totalQuantity,
    matchedCount,
    pendingCount,
    queuedCount,
    clarificationCount,
    unprocessedCount: items.length - matchedCount,
    unprocessedQuantity,
    matchedTotalKopecks,
    hasSyntheticItems,
    syntheticDeltaKopecks,
    shippingGroups,
  };
}

function extractMinDays(eta: string): number {
  const match = eta.match(/\d+/);
  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
}

export function filterAndSortItems(
  items: EffectiveOrderItem[],
  options: {
    filter: PositionFilter;
    query: string;
    sort: PositionSort;
  },
): EffectiveOrderItem[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.filter === 'matched' && item.status !== 'matched') return false;
    if (options.filter === 'unprocessed' && item.status === 'matched') return false;

    if (!normalizedQuery) return true;

    const haystack = [
      String(item.id),
      item.clientName,
      item.supplierName ?? '',
      item.supplierSku ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (options.sort) {
      case 'total_desc': {
        const av = a.lineTotalKopecks ?? -1;
        const bv = b.lineTotalKopecks ?? -1;
        return bv !== av ? bv - av : a.id - b.id;
      }
      case 'total_asc': {
        // Keep unprocessed items at the bottom so they never look like "0 ₽ cheapest"
        if (a.lineTotalKopecks === null && b.lineTotalKopecks === null) return a.id - b.id;
        if (a.lineTotalKopecks === null) return 1;
        if (b.lineTotalKopecks === null) return -1;
        return a.lineTotalKopecks !== b.lineTotalKopecks
          ? a.lineTotalKopecks - b.lineTotalKopecks
          : a.id - b.id;
      }
      case 'eta': {
        const ad = a.shippingEta ? extractMinDays(a.shippingEta) : Number.MAX_SAFE_INTEGER;
        const bd = b.shippingEta ? extractMinDays(b.shippingEta) : Number.MAX_SAFE_INTEGER;
        return ad !== bd ? ad - bd : a.id - b.id;
      }
      case 'number':
      default:
        return a.id - b.id;
    }
  });

  return sorted;
}

/**
 * Checks whether client request name and supplier offer name differ noticeably.
 */
export function namesDifferSignificantly(clientName: string, supplierName: string | null): boolean {
  if (!supplierName) return false;
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,°×/()-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  return normalize(clientName) !== normalize(supplierName);
}

/**
 * Validates arithmetic invariants on the raw `order.json` data.
 */
export function verifyOrderInvariants(order: OrderData): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (order.items.length !== order.totalCount) {
    errors.push(`Expected ${order.totalCount} items, got ${order.items.length}`);
  }

  let matchedCount = 0;
  let computedTotal = 0;

  for (const item of order.items) {
    if (item.status === 'matched') {
      matchedCount += 1;
      if (item.unitPriceKopecks === null || item.lineTotalKopecks === null) {
        errors.push(`Matched item #${item.id} is missing price or line total`);
        continue;
      }
      const expected = item.quantity * item.unitPriceKopecks;
      if (expected !== item.lineTotalKopecks) {
        errors.push(
          `Item #${item.id} math mismatch: ${item.quantity} * ${item.unitPriceKopecks} !== ${item.lineTotalKopecks}`,
        );
      }
      computedTotal += item.lineTotalKopecks;
    } else if (item.unitPriceKopecks !== null || item.lineTotalKopecks !== null) {
      errors.push(`Pending item #${item.id} should not carry a price or line total`);
    }
  }

  if (matchedCount !== order.processedCount) {
    errors.push(`Expected processedCount=${order.processedCount}, got ${matchedCount}`);
  }

  if (computedTotal !== order.totalKopecks) {
    errors.push(`Expected totalKopecks=${order.totalKopecks}, got ${computedTotal}`);
  }

  return { valid: errors.length === 0, errors };
}
