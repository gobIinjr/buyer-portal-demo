import { useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import type { OrderProcessingStatus } from '../types/order';

interface ClarificationPanelProps {
  status: OrderProcessingStatus;
  onSubmitClarification: (optionLabel: string, comment: string) => void;
  onApproveOffer: () => void;
  onRequestChange: (comment: string) => void;
}

const CLARIFICATION_OPTIONS = [
  {
    id: 'socket',
    label: 'Тройник ПВХ DN160/110 45° с раструбом и уплотнителем (SN4)',
    hint: 'Стандартный вариант для наружной канализации, 4 шт.',
  },
  {
    id: 'analog',
    label: 'Рассмотреть аналог другого производителя с тем же DN160/110',
    hint: 'Укажите пожелания к бренду или сроку поставки',
  },
];

export function ClarificationPanel({
  status,
  onSubmitClarification,
  onApproveOffer,
  onRequestChange,
}: ClarificationPanelProps) {
  const [selectedOption, setSelectedOption] = useState(CLARIFICATION_OPTIONS[0].id);
  const [comment, setComment] = useState('');
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [changeComment, setChangeComment] = useState('');

  if (status === 'clarification_needed') {
    const activeOpt =
      CLARIFICATION_OPTIONS.find((opt) => opt.id === selectedOption) ?? CLARIFICATION_OPTIONS[0];

    return (
      <section
        aria-label="Уточнение по позиции №10"
        className="no-print rounded-lg bg-action-soft/65 px-4 sm:px-5 py-4 space-y-3"
      >
        <div>
          <h3 className="text-[13.5px] font-semibold text-action">
            Уточните исполнение позиции №10: «Тройник DN160/110 45°» (4 шт.)
          </h3>
          <p className="mt-0.5 text-[12.5px] text-ink-secondary">
            Выберите вариант, чтобы менеджер завершил подбор (демо-переход в «Согласование»).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {CLARIFICATION_OPTIONS.map((opt) => {
            const checked = selectedOption === opt.id;
            return (
              <label
                key={opt.id}
                className={`flex items-start gap-2.5 rounded-md p-2.5 cursor-pointer transition-colors ${
                  checked
                    ? 'bg-surface ring-1 ring-orange-400'
                    : 'bg-surface/65 ring-1 ring-black/5 hover:bg-surface'
                }`}
              >
                <input
                  type="radio"
                  name="clarification-option"
                  value={opt.id}
                  checked={checked}
                  onChange={() => setSelectedOption(opt.id)}
                  className="mt-0.5 h-3.5 w-3.5 accent-orange-600"
                />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-ink leading-snug">
                    {opt.label}
                  </span>
                  <span className="block text-[11px] text-ink-muted mt-0.5">{opt.hint}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="clarification-comment"
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Комментарий менеджеру (необязательно)"
            aria-label="Комментарий менеджеру"
            className="flex-1 min-w-0 rounded-md border border-action-border/80 bg-surface px-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-accent"
          />
          <button
            type="button"
            onClick={() => {
              onSubmitClarification(activeOpt.label, comment.trim());
              setComment('');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-orange-700 px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-orange-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Отправить ответ</span>
          </button>
        </div>
      </section>
    );
  }

  if (status === 'awaiting_confirmation') {
    return (
      <section
        aria-label="Подтверждение предложения"
        className="no-print rounded-lg bg-accent-soft/70 px-4 sm:px-5 py-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-ink">
            Проверьте 10 позиций и подтвердите заказ для передачи в отгрузку.
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onApproveOffer}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Согласовать</span>
            </button>
            <button
              type="button"
              onClick={() => setShowChangeForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md bg-surface px-3 py-1.5 text-[12.5px] font-medium text-ink-secondary ring-1 ring-black/8 hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Запросить замену</span>
            </button>
          </div>
        </div>

        {showChangeForm && (
          <div className="mt-3 pt-3 border-t border-accent-border/70 flex flex-col sm:flex-row gap-2">
            <input
              id="change-request-comment"
              type="text"
              value={changeComment}
              onChange={(e) => setChangeComment(e.target.value)}
              placeholder="Укажите номер позиции и желаемую замену"
              aria-label="Что нужно уточнить или заменить?"
              className="flex-1 min-w-0 rounded-md border border-accent-border bg-surface px-3 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-accent"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!changeComment.trim()}
                onClick={() => {
                  onRequestChange(changeComment.trim());
                  setChangeComment('');
                  setShowChangeForm(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Send className="h-3 w-3" aria-hidden="true" />
                <span>Отправить</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChangeForm(false)}
                className="text-[12px] text-ink-muted hover:text-ink px-2 py-1 cursor-pointer"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  return null;
}
