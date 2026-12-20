import { Fragment, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  ChevronRight,
  Hourglass,
  ListTree,
  Search,
  Truck,
  X,
} from 'lucide-react';
import type {
  EffectiveOrderItem,
  PositionFilter,
  PositionSort,
} from '../types/order';
import type { OrderMetrics } from '../lib/orderMath';
import {
  formatEtaText,
  formatPositionsCount,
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

interface ItemGroup {
  key: string;
  label: string;
  isUnprocessed: boolean;
  items: EffectiveOrderItem[];
  subtotalKopecks: number;
}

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
  const [groupByEta, setGroupByEta] = useState(true);

  const unprocessedTabLabel =
    metrics.clarificationCount > 0
      ? 'Уточнить'
      : metrics.queuedCount > 0
        ? 'В очереди'
        : 'Ожидают';

  const tabs: Array<{ id: PositionFilter; label: string; count: number; alert?: boolean }> = [
    { id: 'all', label: 'Все', count: metrics.totalCount },
    { id: 'matched', label: 'Подобраны', count: metrics.matchedCount },
    {
      id: 'unprocessed',
      label: unprocessedTabLabel,
      count: metrics.unprocessedCount,
      alert: metrics.pendingCount > 0 || metrics.clarificationCount > 0,
    },
  ];

  // Show shipment group headers only when grouping is enabled AND sort is natural/eta
  const shouldGroup =
    groupByEta &&
    (sort === 'number' || sort === 'eta') &&
    metrics.shippingGroups.length > 0;

  const groupedSections: ItemGroup[] = [];
  if (shouldGroup) {
    const map = new Map<string, ItemGroup>();
    for (const item of items) {
      const isUnprocessed = item.status !== 'matched';
      const label = item.shippingEta
        ? formatEtaText(item.shippingEta)
        : isUnprocessed
          ? item.status === 'clarification'
            ? 'Требуется уточнение'
            : 'Уточняется после подбора'
          : 'Без срока';
      const key = isUnprocessed ? '__unprocessed__' : label;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        existing.subtotalKopecks += item.lineTotalKopecks ?? 0;
      } else {
        map.set(key, {
          key,
          label,
          isUnprocessed,
          items: [item],
          subtotalKopecks: item.lineTotalKopecks ?? 0,
        });
      }
    }
    const ordered = Array.from(map.values()).sort((a, b) => {
      if (a.isUnprocessed !== b.isUnprocessed) return a.isUnprocessed ? 1 : -1;
      const am = a.label.match(/\d+/);
      const bm = b.label.match(/\d+/);
      return (am ? Number(am[0]) : 999) - (bm ? Number(bm[0]) : 999);
    });
    groupedSections.push(...ordered);
  }

  const renderStatusPill = (item: EffectiveOrderItem) => {
    if (item.status === 'matched') {
      if (item.isSyntheticDemo) {
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Демо-подбор
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-ok-border bg-ok-soft px-2 py-0.5 text-[11px] font-medium text-ok whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-ok-dot" aria-hidden="true" />
          Подобрана
        </span>
      );
    }

    if (item.status === 'clarification') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-action-border bg-action-soft px-2 py-0.5 text-[11px] font-medium text-action whitespace-nowrap">
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
          Нужно уточнение
        </span>
      );
    }

    if (item.status === 'queued') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary whitespace-nowrap">
          <Hourglass className="h-3 w-3 shrink-0" aria-hidden="true" />
          В очереди
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-warn-border bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-warn-dot" aria-hidden="true" />
        Ожидает подбора
      </span>
    );
  };

  const renderDesktopRow = (item: EffectiveOrderItem) => {
    const isMatched = item.status === 'matched';
    const isPending = item.status === 'pending';
    const isClarification = item.status === 'clarification';
    const etaParts = item.shippingEta ? splitEta(item.shippingEta) : null;

    const rowBg = isClarification
      ? 'bg-action-soft/55 hover:bg-action-soft/85'
      : isPending
        ? 'bg-warn-soft/55 hover:bg-warn-soft/85'
        : 'bg-surface hover:bg-surface-hover';

    return (
      <tr
        key={item.id}
        id={`position-row-${item.id}`}
        onClick={() => onSelectItem(item)}
        className={`${rowBg} transition-colors cursor-pointer group align-top`}
      >
        <td className="py-3 pl-4 pr-2 font-mono text-[11.5px] text-ink-faint tabular-nums w-9">
          {item.id}
        </td>

        <td className="py-3 px-2.5 min-w-[240px]">
          {isMatched && item.supplierName ? (
            <div className="space-y-1">
              {item.supplierSku && (
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10.5px] text-ink-muted bg-surface-subtle border border-line rounded px-1.5 py-0.5 leading-none">
                    {item.supplierSku}
                  </span>
                  {item.isSyntheticDemo && (
                    <span className="rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent leading-none">
                      Демо
                    </span>
                  )}
                </div>
              )}
              <div className="text-[13px] font-semibold text-ink leading-snug group-hover:text-accent transition-colors">
                {item.supplierName}
              </div>
              <div className="text-[11.5px] text-ink-muted leading-snug">
                Ваша заявка:{' '}
                <span className="text-ink-secondary">{item.clientName}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-[13px] font-semibold text-ink leading-snug group-hover:text-accent transition-colors">
                {item.clientName}
              </div>
              <p
                className={`text-[11.5px] leading-snug ${
                  isClarification
                    ? 'text-action'
                    : isPending
                      ? 'text-warn'
                      : 'text-ink-muted'
                }`}
              >
                {item.statusNote ??
                  'Позиция поставщика уточняется — строка не включена в счёт и итог.'}
              </p>
            </div>
          )}
        </td>

        <td className="py-3 px-2 text-right whitespace-nowrap text-[12.5px] font-medium text-ink tabular-nums w-[68px]">
          {item.quantity} {item.unit}
        </td>

        <td className="py-3 px-2 text-right whitespace-nowrap text-[12.5px] tabular-nums w-[96px]">
          {item.unitPriceKopecks !== null ? (
            <span className="text-ink-secondary">{formatRub(item.unitPriceKopecks)}</span>
          ) : (
            <span
              className={`text-[11.5px] font-medium ${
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

        <td className="py-3 px-2 text-right whitespace-nowrap text-[13px] tabular-nums w-[108px]">
          {item.lineTotalKopecks !== null ? (
            <span className="font-semibold text-ink">{formatRub(item.lineTotalKopecks)}</span>
          ) : (
            <span className="text-[11.5px] text-ink-muted">Не рассчитано</span>
          )}
        </td>

        <td className="py-3 pl-2.5 pr-4 w-[150px]">
          <div className="flex items-start justify-between gap-1.5">
            <div className="space-y-1 min-w-0">
              {renderStatusPill(item)}
              <div className="text-[11px] text-ink-muted leading-snug">
                {etaParts ? (
                  <>
                    {etaParts.window}
                    {etaParts.condition ? ` ${etaParts.condition}` : ''}
                  </>
                ) : (
                  'Срок уточняется'
                )}
              </div>
            </div>
            <ChevronRight
              className="no-print h-3.5 w-3.5 text-ink-faint/60 group-hover:text-accent shrink-0 mt-1 transition-colors"
              aria-hidden="true"
            />
          </div>
        </td>
      </tr>
    );
  };

  const renderMobileCard = (item: EffectiveOrderItem) => {
    const isMatched = item.status === 'matched';
    const isPending = item.status === 'pending';
    const isClarification = item.status === 'clarification';

    const cardBg = isClarification
      ? 'bg-action-soft/55'
      : isPending
        ? 'bg-warn-soft/55'
        : 'bg-surface';

    return (
      <li key={item.id} className={cardBg}>
        <button
          type="button"
          onClick={() => onSelectItem(item)}
          className="w-full text-left p-4 space-y-2.5 hover:bg-surface-hover transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[11.5px] font-medium text-ink-faint tabular-nums">
                #{item.id}
              </span>
              {renderStatusPill(item)}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {item.supplierSku && (
                <span className="font-mono text-[10.5px] text-ink-muted bg-surface-subtle border border-line rounded px-1.5 py-0.5">
                  {item.supplierSku}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-ink-faint" aria-hidden="true" />
            </div>
          </div>

          {isMatched && item.supplierName ? (
            <div className="space-y-1">
              <p className="text-[13.5px] font-semibold text-ink leading-snug">
                {item.supplierName}
              </p>
              <p className="text-[12px] text-ink-muted leading-snug">
                Ваша заявка: <span className="text-ink-secondary">{item.clientName}</span>
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-[13.5px] font-semibold text-ink leading-snug">
                {item.clientName}
              </p>
              <p
                className={`text-[12px] leading-snug ${
                  isClarification
                    ? 'text-action'
                    : isPending
                      ? 'text-warn'
                      : 'text-ink-muted'
                }`}
              >
                {item.statusNote ??
                  'Позиция не включена в счёт и итог — ожидаем цену от поставщика.'}
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 rounded-md bg-surface-hover border border-line p-2.5 text-[12px]">
            <div>
              <div className="text-[10px] text-ink-faint uppercase tracking-wide">Кол-во</div>
              <div className="mt-0.5 font-medium text-ink tabular-nums">
                {item.quantity} {item.unit}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-ink-faint uppercase tracking-wide">Цена</div>
              <div
                className={`mt-0.5 font-medium tabular-nums ${
                  item.unitPriceKopecks !== null
                    ? 'text-ink-secondary'
                    : isPending
                      ? 'text-warn'
                      : isClarification
                        ? 'text-action'
                        : 'text-ink-muted'
                }`}
              >
                {item.unitPriceKopecks !== null
                  ? formatRub(item.unitPriceKopecks)
                  : 'Уточняется'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-ink-faint uppercase tracking-wide">Сумма</div>
              <div className="mt-0.5 font-semibold text-ink tabular-nums">
                {item.lineTotalKopecks !== null ? (
                  formatRub(item.lineTotalKopecks)
                ) : (
                  <span className="font-normal text-ink-muted">Не расч.</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {item.shippingEta
                ? formatEtaText(item.shippingEta)
                : 'Срок отгрузки уточнится после подбора'}
            </span>
          </div>
        </button>
      </li>
    );
  };

  return (
    <section
      id="spec-section"
      aria-label="Спецификация и товарные позиции заявки"
      className="print-card scroll-mt-16 rounded-lg border border-line bg-surface overflow-hidden"
    >
      {/* Clean Responsive Toolbar (zero clipping at 1280px!) */}
      <div className="no-print px-4 py-3 border-b border-line flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex flex-wrap items-center gap-1 shrink-0"
          role="tablist"
          aria-label="Фильтр позиций"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface border-line-strong text-ink shadow-[0_1px_2px_rgba(15,23,42,0.05)]'
                    : 'bg-transparent border-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink-secondary'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active && tab.alert && tab.count > 0
                      ? 'text-warn font-semibold'
                      : active
                        ? 'text-accent font-semibold'
                        : 'text-ink-faint'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 max-w-full">
          <div className="relative flex-1 sm:w-[172px] 2xl:w-[196px] sm:flex-none min-w-[140px]">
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
              className="w-full rounded-md border border-line bg-surface pl-8 pr-7 py-1 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-accent"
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

          <button
            type="button"
            aria-pressed={shouldGroup}
            disabled={sort !== 'number' && sort !== 'eta'}
            title="Группировать позиции по срокам отгрузки"
            onClick={() => setGroupByEta((v) => !v)}
            className={`hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              shouldGroup
                ? 'bg-accent-soft border-accent-border text-accent'
                : 'bg-surface border-line text-ink-secondary hover:bg-surface-subtle'
            }`}
          >
            <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
            <span>По срокам</span>
          </button>

          <div className="relative shrink-0">
            <ArrowUpDown
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-faint"
              aria-hidden="true"
            />
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as PositionSort)}
              aria-label="Сортировка позиций"
              className="appearance-none rounded-md border border-line bg-surface pl-8 pr-6 py-1 text-[12px] text-ink-secondary hover:border-line-strong focus:border-accent cursor-pointer"
            >
              <option value="number">По № заявки</option>
              <option value="total_desc">Сначала дороже</option>
              <option value="total_asc">Сначала дешевле</option>
              <option value="eta">По сроку</option>
            </select>
          </div>
        </div>
      </div>

      {/* Empty Search State */}
      {items.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-[14px] font-medium text-ink">Ничего не найдено</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            Попробуйте изменить запрос или сбросить фильтр позиций.
          </p>
          <button
            type="button"
            onClick={() => {
              onFilterChange('all');
              onQueryChange('');
            }}
            className="mt-3 inline-flex items-center rounded-md border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table (lg+ only so 768px tablet renders crisp cards with ZERO inner scroll!) */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-[#FAFAFB] text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="py-2.5 pl-4 pr-2 w-9">№</th>
                  <th className="py-2.5 px-2.5">Поставщик / Ваша заявка</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap w-[68px]">Кол-во</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap w-[96px]">Цена</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap w-[108px]">Сумма</th>
                  <th className="py-2.5 pl-2.5 pr-4 whitespace-nowrap w-[150px]">
                    Статус и срок
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {shouldGroup
                  ? groupedSections.map((group) => (
                      <Fragment key={group.key}>
                        <tr
                          className={
                            group.isUnprocessed
                              ? 'bg-warn-soft/90 border-t border-warn-border'
                              : 'bg-[#F3F4F6]/85 border-t border-line'
                          }
                        >
                          <td colSpan={6} className="px-4 py-1.5">
                            <div className="flex items-center justify-between gap-3 text-[11.5px]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`font-semibold ${
                                    group.isUnprocessed ? 'text-warn' : 'text-ink'
                                  }`}
                                >
                                  {group.label}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.2 text-[10.5px] font-medium tabular-nums ${
                                    group.isUnprocessed
                                      ? 'bg-white/80 text-warn border border-warn-border'
                                      : 'bg-surface text-ink-secondary border border-line'
                                  }`}
                                >
                                  {formatPositionsCount(group.items.length)}
                                </span>
                              </div>
                              <span
                                className={`font-semibold tabular-nums shrink-0 ${
                                  group.isUnprocessed ? 'text-warn' : 'text-ink'
                                }`}
                              >
                                {group.isUnprocessed
                                  ? 'Сумма после подбора'
                                  : formatRub(group.subtotalKopecks)}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {group.items.map(renderDesktopRow)}
                      </Fragment>
                    ))
                  : items.map(renderDesktopRow)}
              </tbody>

              {metrics.matchedCount > 0 && (
                <tfoot>
                  <tr className="border-t border-line bg-[#FAFAFB]">
                    <td
                      colSpan={4}
                      className="py-3 pl-4 pr-2 text-[12px] text-ink-muted"
                    >
                      Показано позиций: <span className="font-medium text-ink tabular-nums">{items.length}</span> из{' '}
                      <span className="tabular-nums">{metrics.totalCount}</span> · Учебная сумма; отдельное
                      начисление НДС не предусмотрено.
                      {metrics.unprocessedCount > 0 && (
                        <span className="text-ink-secondary">
                          {' '}
                          Без учёта {formatPositionsGenitive(metrics.unprocessedCount)}.
                        </span>
                      )}
                    </td>
                    <td
                      colSpan={2}
                      className="py-3 pl-2 pr-4 text-right whitespace-nowrap text-[12.5px] tabular-nums"
                    >
                      <span className="text-ink-secondary font-medium mr-1.5">
                        {metrics.unprocessedCount > 0
                          ? `По ${metrics.matchedCount} подобранным:`
                          : `Итого (${metrics.totalCount} поз.):`}
                      </span>
                      <span className="font-bold text-ink text-[13.5px]">
                        {formatRub(metrics.matchedTotalKopecks)}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Tablet & Mobile Cards (< lg, zero horizontal scroll at 768px & 390px!) */}
          <ul className="lg:hidden divide-y divide-line">
            {items.map(renderMobileCard)}
          </ul>

          {metrics.matchedCount > 0 && (
            <div className="lg:hidden border-t border-line bg-[#FAFAFB] px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[12px] font-medium text-ink-secondary">
                  {metrics.unprocessedCount > 0
                    ? `По подобранным (${metrics.matchedCount} из ${metrics.totalCount})`
                    : `Итого (${metrics.totalCount} поз.)`}
                </div>
                {metrics.unprocessedCount > 0 && (
                  <div className="text-[11px] text-ink-muted">
                    Без учёта {formatPositionsGenitive(metrics.unprocessedCount)}
                  </div>
                )}
              </div>
              <span className="text-[15px] font-bold text-ink tabular-nums">
                {formatRub(metrics.matchedTotalKopecks)}
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}
