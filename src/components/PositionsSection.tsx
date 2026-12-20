import {
  AlertCircle,
  ArrowUpDown,
  ChevronRight,
  Clock,
  CornerDownRight,
  Hourglass,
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
import { namesDifferSignificantly } from '../lib/orderMath';
import {
  formatPositionsGenitive,
  formatRub,
  pluralize,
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

  const renderStatusPill = (item: EffectiveOrderItem) => {
    if (item.status === 'matched') {
      if (item.isSyntheticDemo) {
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-accent-border bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
            Демо-подбор
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-ok-border bg-ok-soft px-2 py-0.5 text-[11px] font-medium text-ok">
          Подобрано
        </span>
      );
    }

    if (item.status === 'clarification') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-action-border bg-action-soft px-2 py-0.5 text-[11px] font-medium text-action">
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
          Нужно уточнение
        </span>
      );
    }

    if (item.status === 'queued') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
          <Hourglass className="h-3 w-3 shrink-0" aria-hidden="true" />
          В очереди
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-warn-border bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        Ожидает подбора
      </span>
    );
  };

  return (
    <section
      aria-label="Товарные позиции заявки"
      className="print-card rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="p-5 sm:px-6 sm:pt-5 sm:pb-4 border-b border-line space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold text-ink tracking-tight">
              Состав заявки
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-muted leading-snug">
              Для каждой строки показано соответствие между вашим запросом и предложением
              поставщика. Нажмите на позицию, чтобы увидеть детали.
            </p>
          </div>
          <span className="self-start text-[12px] font-medium text-ink-secondary bg-surface-subtle border border-line rounded-lg px-2.5 py-1 tabular-nums whitespace-nowrap shrink-0">
            {metrics.matchedCount} из {metrics.totalCount} подобрано
          </span>
        </div>

        <div className="no-print flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          {/* Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5 shrink-0"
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
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-ink text-white border-ink'
                      : 'bg-surface text-ink-secondary border-line hover:bg-surface-subtle hover:text-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.2 text-[11px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : tab.alert && tab.count > 0
                          ? 'bg-warn-soft text-warn'
                          : 'bg-surface-subtle text-ink-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row gap-2 min-w-0">
            <div className="relative flex-1 sm:w-48">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Поиск или SKU"
                aria-label="Поиск по позициям"
                className="w-full rounded-lg border border-line bg-surface-subtle pl-8 pr-7 py-1.5 text-[13px] text-ink placeholder:text-ink-muted/80 focus:bg-white focus:border-accent"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Очистить поиск"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative shrink-0">
              <ArrowUpDown
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
                aria-hidden="true"
              />
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value as PositionSort)}
                aria-label="Сортировка позиций"
                className="w-full sm:w-auto appearance-none rounded-lg border border-line bg-surface-subtle pl-8 pr-7 py-1.5 text-[13px] text-ink-secondary hover:border-line-strong focus:bg-white focus:border-accent cursor-pointer"
              >
                <option value="number">По № заявки</option>
                <option value="total_desc">Сначала дороже</option>
                <option value="total_asc">Сначала дешевле</option>
                <option value="eta">По сроку отгрузки</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Empty search state */}
      {items.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-[14px] font-medium text-ink">Ничего не найдено</p>
          <p className="mt-1 text-[13px] text-ink-muted">
            Попробуйте изменить запрос или сбросить фильтр позиций.
          </p>
          <button
            type="button"
            onClick={() => {
              onFilterChange('all');
              onQueryChange('');
            }}
            className="mt-3 inline-flex items-center rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-surface-subtle cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-surface-subtle text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  <th className="py-3 pl-6 pr-2 w-10">№</th>
                  <th className="py-3 px-3">Позиция поставщика / Ваша заявка</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap w-[84px]">Кол-во</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap w-[112px]">Цена</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap w-[124px]">Сумма</th>
                  <th className="py-3 pl-3 pr-6 whitespace-nowrap w-[156px]">Отгрузка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => {
                  const isMatched = item.status === 'matched';
                  const isPending = item.status === 'pending';
                  const isClarification = item.status === 'clarification';
                  const differs = namesDifferSignificantly(item.clientName, item.supplierName);
                  const etaParts = item.shippingEta ? splitEta(item.shippingEta) : null;

                  const rowBg = isClarification
                    ? 'bg-action-soft/55 hover:bg-action-soft/85'
                    : isPending
                      ? 'bg-warn-soft/55 hover:bg-warn-soft/85'
                      : 'bg-surface hover:bg-surface-subtle/80';

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className={`${rowBg} transition-colors cursor-pointer group align-top`}
                    >
                      <td className="py-4 pl-6 pr-2 font-mono text-[12px] text-ink-muted tabular-nums">
                        {item.id}
                      </td>

                      <td className="py-4 px-3 min-w-[260px] max-w-[440px]">
                        {isMatched && item.supplierName ? (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <span className="text-[14px] font-medium text-ink leading-snug group-hover:text-accent transition-colors">
                                {item.supplierName}
                              </span>
                              {item.supplierSku && (
                                <span className="font-mono text-[11px] text-ink-muted bg-surface-subtle border border-line rounded px-1.5 py-0.5 shrink-0">
                                  {item.supplierSku}
                                </span>
                              )}
                              {item.isSyntheticDemo && (
                                <span className="rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent shrink-0">
                                  Демо-подбор
                                </span>
                              )}
                            </div>

                            <div className="flex items-start gap-1.5 text-[12px] text-ink-muted leading-snug">
                              <CornerDownRight
                                className="h-3.5 w-3.5 mt-0.5 shrink-0 text-line-strong"
                                aria-hidden="true"
                              />
                              <span>
                                <span className="text-ink-muted">В вашей заявке:</span>{' '}
                                <span className={differs ? 'text-ink-secondary' : 'text-ink-muted'}>
                                  {item.clientName}
                                </span>
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[14px] font-medium text-ink leading-snug group-hover:text-accent transition-colors">
                                {item.clientName}
                              </span>
                              {renderStatusPill(item)}
                            </div>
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
                                'Предложение поставщика ещё не получено — позиция не включена в счёт и итог.'}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-[13px] text-ink-secondary tabular-nums">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-[13px] tabular-nums">
                        {item.unitPriceKopecks !== null ? (
                          <span className="text-ink-secondary">
                            {formatRub(item.unitPriceKopecks)}
                          </span>
                        ) : (
                          <span
                            className={`text-[12px] font-medium ${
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

                      <td className="py-4 px-3 text-right whitespace-nowrap text-[14px] tabular-nums">
                        {item.lineTotalKopecks !== null ? (
                          <span className="font-semibold text-ink">
                            {formatRub(item.lineTotalKopecks)}
                          </span>
                        ) : (
                          <span className="text-[12px] text-ink-muted">Не рассчитано</span>
                        )}
                      </td>

                      <td className="py-4 pl-3 pr-6 whitespace-nowrap">
                        <div className="flex items-start justify-between gap-2">
                          {etaParts ? (
                            <div className="text-[12px] leading-snug">
                              <div className="font-medium text-ink-secondary tabular-nums">
                                {etaParts.window}
                              </div>
                              {etaParts.condition && (
                                <div className="text-[11px] text-ink-muted">
                                  {etaParts.condition}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[12px] text-ink-muted">После подбора</span>
                          )}
                          <ChevronRight
                            className="no-print h-4 w-4 text-line-strong group-hover:text-accent shrink-0 mt-0.5 transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Table footer total aligned under money columns */}
              {metrics.matchedCount > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-line bg-surface-subtle">
                    <td
                      colSpan={4}
                      className="py-3.5 pl-6 pr-3 text-right text-[13px] font-medium text-ink-secondary"
                    >
                      {metrics.unprocessedCount > 0
                        ? `Итого по подобранным (${metrics.matchedCount} из ${metrics.totalCount}\u00a0${pluralize(metrics.totalCount, 'позиции', 'позиций', 'позиций')})`
                        : `Итого по заявке (${metrics.totalCount}\u00a0${pluralize(metrics.totalCount, 'позиция', 'позиции', 'позиций')})`}
                      {filter !== 'all' || query.trim() ? (
                        <span className="block text-[11px] font-normal text-ink-muted">
                          По всему заказу (вне зависимости от активного фильтра)
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap text-[15px] font-semibold text-ink tabular-nums">
                      {formatRub(metrics.matchedTotalKopecks)}
                    </td>
                    <td className="py-3.5 pl-3 pr-6 text-[11px] text-ink-muted">
                      {metrics.unprocessedCount > 0
                        ? `Без учёта ${formatPositionsGenitive(metrics.unprocessedCount)}`
                        : 'Все позиции оценены'}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Mobile Cards (zero horizontal overflow) */}
          <ul className="md:hidden divide-y divide-line">
            {items.map((item) => {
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
                    className="w-full text-left p-4 space-y-3 hover:bg-surface-subtle/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[12px] font-medium text-ink-muted tabular-nums">
                          #{item.id}
                        </span>
                        {renderStatusPill(item)}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.supplierSku && (
                          <span className="font-mono text-[11px] text-ink-muted bg-surface-subtle border border-line rounded px-1.5 py-0.5">
                            {item.supplierSku}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-line-strong" aria-hidden="true" />
                      </div>
                    </div>

                    {isMatched && item.supplierName ? (
                      <div className="space-y-1">
                        <p className="text-[14px] font-medium text-ink leading-snug">
                          {item.supplierName}
                        </p>
                        <div className="flex items-start gap-1.5 text-[12px] text-ink-muted leading-snug">
                          <CornerDownRight
                            className="h-3.5 w-3.5 mt-0.5 shrink-0 text-line-strong"
                            aria-hidden="true"
                          />
                          <span>В заявке: {item.clientName}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-[14px] font-medium text-ink leading-snug">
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

                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-subtle/90 border border-line/80 p-2.5 text-[12px]">
                      <div>
                        <div className="text-[10px] text-ink-muted uppercase tracking-wide">
                          Кол-во
                        </div>
                        <div className="mt-0.5 font-medium text-ink-secondary tabular-nums">
                          {item.quantity} {item.unit}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-ink-muted uppercase tracking-wide">
                          Цена
                        </div>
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
                        <div className="text-[10px] text-ink-muted uppercase tracking-wide">
                          Сумма
                        </div>
                        <div className="mt-0.5 font-semibold text-ink tabular-nums">
                          {item.lineTotalKopecks !== null ? (
                            formatRub(item.lineTotalKopecks)
                          ) : (
                            <span className="font-normal text-ink-muted">Не расч.</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                      <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {item.shippingEta
                          ? splitEta(item.shippingEta).window +
                            (splitEta(item.shippingEta).condition
                              ? ` ${splitEta(item.shippingEta).condition}`
                              : '')
                          : 'Срок отгрузки уточнится после подбора'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Mobile subtotal footer */}
          {metrics.matchedCount > 0 && (
            <div className="md:hidden border-t-2 border-line bg-surface-subtle px-4 py-3.5 flex items-center justify-between gap-3">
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
              <span className="text-[16px] font-semibold text-ink tabular-nums">
                {formatRub(metrics.matchedTotalKopecks)}
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}
