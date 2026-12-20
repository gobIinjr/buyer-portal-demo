import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Clock,
  Send,
  Truck,
  X,
} from 'lucide-react';
import type { EffectiveOrderItem } from '../types/order';
import { formatEtaText, formatRub } from '../lib/format';

interface PositionDetailModalProps {
  item: EffectiveOrderItem | null;
  onClose: () => void;
  onSendQuestion: (itemId: number, question: string) => void;
}

export function PositionDetailModal({
  item,
  onClose,
  onSendQuestion,
}: PositionDetailModalProps) {
  const [question, setQuestion] = useState('');

  useEffect(() => {
    setQuestion('');
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isMatched = item.status === 'matched';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="position-detail-title"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-line bg-surface shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] font-semibold bg-surface-subtle border border-line rounded-md px-2 py-0.5 text-ink-secondary">
              Позиция №{item.id}
            </span>
            {item.supplierSku && (
              <span className="font-mono text-[12px] text-ink-muted">{item.supplierSku}</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть детали позиции"
            className="rounded-lg p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <h3 id="position-detail-title" className="text-[16px] font-semibold text-ink leading-snug">
            Сопоставление позиции
          </h3>

          <div className="space-y-2">
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                В вашей заявке
              </div>
              <p className="mt-1 text-[14px] font-medium text-ink leading-snug">
                {item.clientName}
              </p>
              <p className="mt-1 text-[12px] text-ink-muted tabular-nums">
                Количество: {item.quantity} {item.unit}
              </p>
            </div>

            <div className="flex justify-center" aria-hidden="true">
              <ArrowDown className="h-4 w-4 text-line-strong" />
            </div>

            {isMatched && item.supplierName ? (
              <div className="rounded-xl border border-ok-border bg-ok-soft/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-ok">
                    Предложение поставщика
                  </span>
                  {item.isSyntheticDemo && (
                    <span className="rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                      Демо-подбор
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[14px] font-medium text-ink leading-snug">
                  {item.supplierName}
                </p>
                {item.supplierSku && (
                  <p className="mt-1 font-mono text-[12px] text-ink-secondary">
                    Артикул поставщика: {item.supplierSku}
                  </p>
                )}
              </div>
            ) : (
              <div
                className={`rounded-xl border p-3.5 flex items-start gap-2.5 ${
                  item.status === 'clarification'
                    ? 'border-action-border bg-action-soft text-action'
                    : item.status === 'pending'
                      ? 'border-warn-border bg-warn-soft text-warn'
                      : 'border-line bg-surface-subtle text-ink-secondary'
                }`}
              >
                {item.status === 'clarification' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="text-[13px] leading-snug">
                  <p className="font-semibold">
                    {item.status === 'clarification'
                      ? 'Требуется уточнение'
                      : item.status === 'queued'
                        ? 'В очереди на подбор'
                        : 'Ожидает подбора поставщика'}
                  </p>
                  <p className="mt-1 opacity-90">
                    {item.statusNote ??
                      'Это не бесплатный товар и не ошибка: предложение, цена и срок ещё согласовываются с поставщиком. Строка не включена в итог и счёт.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Calculation & Shipping */}
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2 text-[13px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">Количество</span>
              <span className="font-medium text-ink tabular-nums">
                {item.quantity} {item.unit}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">Цена за единицу</span>
              <span className="font-medium text-ink tabular-nums">
                {item.unitPriceKopecks !== null
                  ? formatRub(item.unitPriceKopecks)
                  : 'Уточняется'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-line">
              <span className="font-medium text-ink-secondary">Сумма по позиции</span>
              <span className="font-semibold text-ink tabular-nums">
                {item.lineTotalKopecks !== null ? (
                  <>
                    {formatRub(item.lineTotalKopecks)}
                  </>
                ) : (
                  <span className="font-normal text-ink-muted">Не рассчитано</span>
                )}
              </span>
            </div>
            {item.unitPriceKopecks !== null && item.lineTotalKopecks !== null && (
              <p className="text-right font-mono text-[11px] text-ink-muted tabular-nums">
                {item.quantity} × {formatRub(item.unitPriceKopecks)} ={' '}
                {formatRub(item.lineTotalKopecks)}
              </p>
            )}
            <div className="flex items-start justify-between gap-3 pt-2 border-t border-line">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Срок отгрузки
              </span>
              <span className="text-right font-medium text-ink-secondary">
                {item.shippingEta ? formatEtaText(item.shippingEta) : 'После подбора'}
              </span>
            </div>
          </div>

          {/* Lightweight demo question box */}
          <div className="pt-1">
            <label
              htmlFor="position-question"
              className="block text-[12px] font-medium text-ink-secondary mb-1.5"
            >
              Задать вопрос менеджеру по позиции №{item.id} (демо)
            </label>
            <div className="flex gap-2">
              <input
                id="position-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={
                  isMatched
                    ? 'Например: возможен ли самовывоз раньше?'
                    : 'Например: когда ожидать цену?'
                }
                className="flex-1 min-w-0 rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted/75 focus:bg-white focus:border-accent"
              />
              <button
                type="button"
                disabled={!question.trim()}
                onClick={() => {
                  onSendQuestion(item.id, question.trim());
                  setQuestion('');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[12px] font-medium text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Отправить</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
