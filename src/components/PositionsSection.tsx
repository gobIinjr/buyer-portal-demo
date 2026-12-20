import { Search, X } from 'lucide-react';
import type {
  EffectiveOrderItem,
  PositionFilter,
  PositionSort,
} from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';
import {
  formatPositionsGenitive,
  formatRub,
  splitEta,
} from '../lib/format';

interface PositionsSectionProps {
  items: EffectiveOrderItem[];
  metrics: OrderMetrics;
  filter: PositionFilter;
  query: string;
  sort: PositionSort;
  onFilterChange: (filter: PositionFilter) => void;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: PositionSort) => void;
  onSelectItem: (item: EffectiveOrderItem) => void;
}

/**
 * Stripe Invoice / Odoo Portal style line-item list:
 * zero nested boxes, zero vertical grid lines, generous row breathing room,
 * subtle horizontal hairlines only. Long product names breathe across full width.
 */
export function PositionsSection({
  items,
  metrics,
  filter,
  query,
  sort,
  onFilterChange,
  onQueryChange,
  onSortChange,
  onSelectItem,
}: PositionsSectionProps) {
  const unprocessedLabel =
    metrics.clarificationCount > 0
      ? 'Уточнить'
      : metrics.queuedCount > 0
        ? 'В очереди'
        : 'Ожидают';

  const tabs: Array<{ id: PositionFilter; label: string; count: number }> = [
    { id: 'all', label: 'Все', count: metrics.totalCount },
    { id: 'matched', label: 'Подобраны', count: metrics.matchedCount },
    { id: 'unprocessed', label: unprocessedLabel, count: metrics.unprocessedCount },
  ];

  return (
    <section id="spec-section" aria-label="Товарные позиции заявки" className="space-y-4">
      {/* Quiet Underline Header + Minimal Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-5 border-b border-line md:border-b-0">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`relative pb-2 md:pb-1 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-ink after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-ink after:rounded-full'
                    : 'font-medium text-ink-muted hover:text-ink-secondary'
                }`}
              >
                {tab.label}{' '}
                <span className="font-mono text-[11.5px] text-ink-faint tabular-nums ml-0.5">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="no-print flex items-center gap-2">
          <div className="relative flex-1 sm:w-[190px] sm:flex-none">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-faint"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Поиск или SKU"
              aria-label="Поиск по позициям"
              className="w-full rounded-md border border-line bg-surface-hover pl-8 pr-7 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint focus:bg-surface focus:border-accent"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Очистить поиск"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as PositionSort)}
            aria-label="Сортировка позиций"
            className="rounded-md border border-line bg-surface-hover px-2.5 py-1.5 text-[12.5px] text-ink-secondary hover:border-line-strong focus:bg-surface focus:border-accent cursor-pointer shrink-0"
          >
            <option value="number">По №</option>
            <option value="total_desc">Сначала дороже</option>
            <option value="total_asc">Сначала дешевле</option>
            <option value="eta">По сроку</option>
          </select>
        </div>
      </div>

      {/* Empty Search State */}
      {items.length === 0 ? (
        <div className="py-12 text-center border-t border-line">
          <p className="text-[14px] font-medium text-ink">Ничего не найдено</p>
          <p className="mt-1 text-[13px] text-ink-muted">
            Попробуйте изменить запрос или сбросить фильтр.
          </p>
          <button
            type="button"
            onClick={() => {
              onFilterChange('all');
              onQueryChange('');
            }}
            className="mt-3 text-[12.5px] font-medium text-accent hover:underline cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Clean Borderless Invoice Table (md+) */}
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-line text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                  <th className="py-2.5 pr-3 w-8">№</th>
                  <th className="py-2.5 pr-4">Позиция</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap w-[76px]">Кол-во</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap w-[108px]">Цена</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap w-[120px]">Сумма</th>
                  <th className="py-2.5 pl-3 text-right whitespace-nowrap w-[136px]">Отгрузка</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {items.map((item) => {
                  const isMatched = item.status === 'matched';
                  const isPending = item.status === 'pending';
                  const isClarification = item.status === 'clarification';
                  const etaParts = item.shippingEta ? splitEta(item.shippingEta) : null;

                  const rowClass = isClarification
                    ? 'bg-action-soft/60 hover:bg-action-soft'
                    : isPending
                      ? 'bg-warn-soft/65 hover:bg-warn-soft'
                      : 'hover:bg-surface-hover';

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className={`${rowClass} transition-colors cursor-pointer align-top`}
                    >
                      <td className="py-3.5 pr-3 font-mono text-[12px] text-ink-faint tabular-nums">
                        {item.id}
                      </td>

                      <td className="py-3.5 pr-4">
                        {isMatched && item.supplierName ? (
                          <div>
                            <div className="text-[13.5px] font-medium text-ink leading-snug">
                              {item.supplierName}
                              {item.supplierSku && (
                                <span className="ml-2 font-mono text-[11px] font-normal text-ink-faint whitespace-nowrap">
                                  {item.supplierSku}
                                </span>
                              )}
                              {item.isSyntheticDemo && (
                                <span className="ml-2 text-[11px] font-medium text-accent">
                                  демо
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
                              Заявка: {item.clientName}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-[13.5px] font-medium text-ink leading-snug">
                              {item.clientName}
                            </div>
                            <div
                              className={`mt-0.5 text-[12px] font-medium ${
                                isClarification
                                  ? 'text-action'
                                  : isPending
                                    ? 'text-warn'
                                    : 'text-ink-muted'
                              }`}
                            >
                              {item.status === 'clarification'
                                ? 'Требуется уточнение — не включена в счёт'
                                : item.status === 'queued'
                                  ? 'В очереди на подбор'
                                  : 'Ожидает подбора — не включена в счёт и итог'}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap text-[13px] text-ink-secondary tabular-nums">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap text-[13px] tabular-nums">
                        {item.unitPriceKopecks !== null ? (
                          <span className="text-ink-secondary">
                            {formatRub(item.unitPriceKopecks)}
                          </span>
                        ) : (
                          <span
                            className={`text-[12px] ${
                              isClarification
                                ? 'text-action'
                                : isPending
                                  ? 'text-warn'
                                  : 'text-ink-muted'
                            }`}
                          >
                            {item.status === 'queued' ? 'Ожидается' : 'Уточняется'}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap text-[13.5px] tabular-nums">
                        {item.lineTotalKopecks !== null ? (
                          <span className="font-semibold text-ink">
                            {formatRub(item.lineTotalKopecks)}
                          </span>
                        ) : (
                          <span className="text-[12px] text-ink-muted">Не расч.</span>
                        )}
                      </td>

                      <td className="py-3.5 pl-3 text-right whitespace-nowrap text-[12.5px] text-ink-muted tabular-nums">
                        {etaParts ? (
                          <span>{etaParts.window}</span>
                        ) : (
                          <span className="text-[12px]">После подбора</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Clean List (zero boxes inside boxes) */}
          <ul className="md:hidden divide-y divide-line border-t border-line">
            {items.map((item) => {
              const isMatched = item.status === 'matched';
              const isPending = item.status === 'pending';
              const isClarification = item.status === 'clarification';

              return (
                <li
                  key={item.id}
                  className={
                    isClarification
                      ? 'bg-action-soft/60 -mx-4 px-4'
                      : isPending
                        ? 'bg-warn-soft/65 -mx-4 px-4'
                        : ''
                  }
                >
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="w-full text-left py-3.5 space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono text-[11px] text-ink-faint mr-1.5">
                          #{item.id}
                        </span>
                        <span className="text-[13.5px] font-medium text-ink leading-snug">
                          {isMatched && item.supplierName ? item.supplierName : item.clientName}
                        </span>
                      </div>
                      <span className="text-[13.5px] font-semibold text-ink tabular-nums shrink-0 whitespace-nowrap">
                        {item.lineTotalKopecks !== null ? (
                          formatRub(item.lineTotalKopecks)
                        ) : (
                          <span className="text-[12px] font-medium text-warn">
                            {item.status === 'queued' ? 'Ожидается' : 'Уточняется'}
                          </span>
                        )}
                      </span>
                    </div>

                    {isMatched ? (
                      <p className="text-[12px] text-ink-muted leading-snug">
                        Заявка: {item.clientName}
                      </p>
                    ) : (
                      <p
                        className={`text-[12px] font-medium ${
                          isClarification
                            ? 'text-action'
                            : isPending
                              ? 'text-warn'
                              : 'text-ink-muted'
                        }`}
                      >
                        {item.status === 'clarification'
                          ? 'Требуется уточнение — не включена в счёт'
                          : item.status === 'queued'
                            ? 'В очереди на подбор'
                            : 'Ожидает подбора — не включена в счёт и итог'}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 text-[12px] text-ink-muted tabular-nums">
                      <span>
                        {item.quantity} {item.unit}
                        {item.unitPriceKopecks !== null
                          ? ` × ${formatRub(item.unitPriceKopecks)}`
                          : ''}
                      </span>
                      <span>
                        {item.shippingEta
                          ? splitEta(item.shippingEta).window
                          : 'После подбора'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right-aligned Invoice Subtotal (exact Stripe / Odoo pattern!) */}
          {metrics.matchedCount > 0 && (
            <div className="border-t border-line pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <p className="text-[12px] text-ink-muted leading-relaxed max-w-md">
                {metrics.unprocessedCount > 0
                  ? `Сумма рассчитана без учёта ${formatPositionsGenitive(metrics.unprocessedCount)} — итог обновится после подбора. `
                  : ''}
                {metrics.hasSyntheticItems
                  ? `Для демо-этапа добавлена условная расценка позиции №10 (+${formatRub(metrics.syntheticDeltaKopecks)}); сумма 9 исходных позиций — 131 786,00 ₽. `
                  : ''}
                Учебная сумма; отдельное начисление НДС не предусмотрено.
              </p>

              <div className="text-right shrink-0">
                <div className="text-[12px] text-ink-muted">
                  {metrics.unprocessedCount > 0
                    ? `Итого по ${metrics.matchedCount} подобранным`
                    : `Итого по ${metrics.totalCount} позициям`}
                </div>
                <div className="mt-0.5 text-[22px] font-semibold tracking-tight text-ink tabular-nums">
                  {formatRub(metrics.matchedTotalKopecks)}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
