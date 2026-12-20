import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import rawOrder from '../src/data/order.json';
import {
  computeOrderMetrics,
  deriveEffectiveItems,
  filterAndSortItems,
  verifyOrderInvariants,
} from '../src/lib/orderMath';
import {
  formatEtaText,
  formatPositionsCount,
  formatPositionsGenitive,
  formatRub,
  splitEta,
} from '../src/lib/format';
import {
  ORDER_SCENARIOS,
  SCENARIO_ORDER,
  SYNTHETIC_DEMO_ITEM_10,
} from '../src/data/scenarios';
import type { OrderData } from '../src/types/order';

const order = rawOrder as OrderData;

describe('order.json integrity and assets', () => {
  it('passes all arithmetic invariants (9 matched = 131 786,00 ₽, 1 pending unpriced)', () => {
    const result = verifyOrderInvariants(order);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(order.number).toBe('853933');
    expect(order.processedCount).toBe(9);
    expect(order.totalCount).toBe(10);
    expect(order.totalKopecks).toBe(13178600);
    expect(order.paymentStatus).toBe('unpaid');
  });

  it('keeps the exact training invoice PDF at public/materials/invoice-demo.pdf', () => {
    const pdfPath = resolve(process.cwd(), 'public/materials/invoice-demo.pdf');
    expect(existsSync(pdfPath)).toBe(true);
    const bytes = readFileSync(pdfPath);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('%PDF');
    expect(bytes.length).toBeGreaterThan(10000);
  });
});

describe('format helpers', () => {
  it('formats integer kopecks in Russian currency style', () => {
    expect(formatRub(13178600)).toBe('131\u00a0786,00\u00a0₽');
    expect(formatRub(203800)).toBe('2\u00a0038,00\u00a0₽');
    expect(formatRub(13178600, { showKopecks: false })).toBe('131\u00a0786\u00a0₽');
  });

  it('handles Russian pluralization for positions count', () => {
    expect(formatPositionsCount(1)).toBe('1\u00a0позиция');
    expect(formatPositionsCount(2)).toBe('2\u00a0позиции');
    expect(formatPositionsCount(5)).toBe('5\u00a0позиций');
    expect(formatPositionsCount(11)).toBe('11\u00a0позиций');
    expect(formatPositionsCount(21)).toBe('21\u00a0позиция');
    expect(formatPositionsGenitive(1)).toBe('1\u00a0позиции');
    expect(formatPositionsGenitive(2)).toBe('2\u00a0позиций');
    expect(formatPositionsGenitive(5)).toBe('5\u00a0позиций');
  });

  it('formats and splits shipping ETA strings cleanly', () => {
    expect(formatEtaText('2-3 рабочих дня после оплаты')).toBe('2–3 рабочих дня после оплаты');
    expect(splitEta('5-7 рабочих дней после оплаты')).toEqual({
      window: '5–7 рабочих дней',
      condition: 'после оплаты',
    });
  });
});

describe('scenario projections and metrics', () => {
  it('keeps verbatim 9/10 items and 131 786,00 ₽ in default partial_ready state', () => {
    const items = deriveEffectiveItems(order, 'partial_ready');
    const metrics = computeOrderMetrics(items);

    expect(metrics.totalCount).toBe(10);
    expect(metrics.matchedCount).toBe(9);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.matchedTotalKopecks).toBe(13178600);
    expect(metrics.hasSyntheticItems).toBe(false);
    expect(metrics.shippingGroups).toEqual([
      {
        eta: '2–3 рабочих дня после оплаты',
        count: 7,
        totalQuantity: 90,
        subtotalKopecks: 6584400,
        itemIds: [1, 2, 3, 4, 5, 6, 7],
      },
      {
        eta: '5–7 рабочих дней после оплаты',
        count: 2,
        totalQuantity: 12,
        subtotalKopecks: 6594200,
        itemIds: [8, 9],
      },
    ]);
  });

  it('hides prices and shipping ETA in received state (0/10 matched)', () => {
    const items = deriveEffectiveItems(order, 'received');
    const metrics = computeOrderMetrics(items);

    expect(metrics.matchedCount).toBe(0);
    expect(metrics.queuedCount).toBe(10);
    expect(metrics.matchedTotalKopecks).toBe(0);
    expect(metrics.shippingGroups).toEqual([]);
  });

  it('keeps item #10 unpriced in clarification_needed state', () => {
    const items = deriveEffectiveItems(order, 'clarification_needed');
    const metrics = computeOrderMetrics(items);

    expect(metrics.matchedCount).toBe(9);
    expect(metrics.clarificationCount).toBe(1);
    expect(metrics.matchedTotalKopecks).toBe(13178600);
    expect(items[9].unitPriceKopecks).toBeNull();
    expect(items[9].lineTotalKopecks).toBeNull();
  });

  it('marks item #10 as synthetic in final demo states and adds exact delta', () => {
    const items = deriveEffectiveItems(order, 'awaiting_confirmation');
    const metrics = computeOrderMetrics(items);

    expect(metrics.matchedCount).toBe(10);
    expect(metrics.hasSyntheticItems).toBe(true);
    expect(metrics.syntheticDeltaKopecks).toBe(SYNTHETIC_DEMO_ITEM_10.lineTotalKopecks);
    expect(metrics.matchedTotalKopecks).toBe(
      13178600 + SYNTHETIC_DEMO_ITEM_10.lineTotalKopecks,
    );
  });

  it('defines valid allowedTransitions for every scenario', () => {
    for (const id of SCENARIO_ORDER) {
      const scenario = ORDER_SCENARIOS[id];
      for (const target of scenario.allowedTransitions) {
        expect(SCENARIO_ORDER).toContain(target);
      }
    }
  });
});

describe('filtering and sorting', () => {
  const defaultItems = deriveEffectiveItems(order, 'partial_ready');

  it('keeps pending item #10 at the bottom when sorting by total ascending', () => {
    const sorted = filterAndSortItems(defaultItems, {
      filter: 'all',
      query: '',
      sort: 'total_asc',
    });

    expect(sorted[0].id).toBe(7); // 1 520,00 ₽ (cheapest matched)
    expect(sorted[sorted.length - 1].id).toBe(10); // null stays last, never looks like 0 ₽
  });

  it('filters unprocessed items and searches by SKU or client name', () => {
    const onlyUnprocessed = filterAndSortItems(defaultItems, {
      filter: 'unprocessed',
      query: '',
      sort: 'number',
    });
    expect(onlyUnprocessed.map((i) => i.id)).toEqual([10]);

    const bySku = filterAndSortItems(defaultItems, {
      filter: 'all',
      query: 'demo-008',
      sort: 'number',
    });
    expect(bySku.map((i) => i.id)).toEqual([8]);

    const byClient = filterAndSortItems(defaultItems, {
      filter: 'all',
      query: 'ду110, 2 м',
      sort: 'number',
    });
    expect(byClient.map((i) => i.id)).toEqual([2]);
  });
});
