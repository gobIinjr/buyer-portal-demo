import { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquare, Send } from 'lucide-react';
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
    hint: 'Укажите пожелания к бренду или сроку поставки ниже',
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
        className="no-print rounded-2xl border border-action-border bg-action-soft p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-action-border text-action">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-action">
              Уточнение по позиции №10: «Тройник DN160/110 45°» (4 шт.)
            </h3>
            <p className="mt-1 text-[13px] text-orange-950/80 leading-relaxed">
              Выберите подходящий вариант, чтобы менеджер завершил подбор и пересчитал итоговый
              счёт (демо-действие — обновит историю и переведёт заявку в «Согласование»).
            </p>

            <div className="mt-4 space-y-2">
              {CLARIFICATION_OPTIONS.map((opt) => {
                const checked = selectedOption === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-white border-orange-500 shadow-xs'
                        : 'bg-white/70 border-action-border/80 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="clarification-option"
                      value={opt.id}
                      checked={checked}
                      onChange={() => setSelectedOption(opt.id)}
                      className="mt-1 h-4 w-4 accent-orange-600"
                    />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-ink">
                        {opt.label}
                      </span>
                      <span className="block text-[12px] text-ink-muted mt-0.5">
                        {opt.hint}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-3">
              <label
                htmlFor="clarification-comment"
                className="block text-[12px] font-medium text-ink-secondary mb-1"
              >
                Комментарий менеджеру (необязательно)
              </label>
              <textarea
                id="clarification-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Например: важна поставка вместе с трубой DN160"
                className="w-full rounded-xl border border-action-border bg-white px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted/70 focus:border-accent"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onSubmitClarification(activeOpt.label, comment.trim());
                  setComment('');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-700 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-orange-800 transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Отправить ответ и перейти к согласованию</span>
              </button>
              <span className="text-[12px] text-orange-900/75">
                Демо-форма, данные остаются в браузере
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'awaiting_confirmation') {
    return (
      <section
        aria-label="Подтверждение предложения"
        className="no-print rounded-2xl border border-accent-border bg-accent-soft p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-accent-border text-accent">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-accent">
              Проверьте предложение по всем 10 позициям
            </h3>
            <p className="mt-1 text-[13px] text-slate-700 leading-relaxed">
              Если состав, цены и сроки отгрузки подходят, подтвердите заявку — она перейдёт в
              комплектацию (демо-переход). Либо оставьте запрос на замену конкретной позиции.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onApproveOffer}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Согласовать предложение</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChangeForm((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-accent-border bg-white px-4 py-2.5 text-[13px] font-medium text-ink-secondary hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Запросить изменение</span>
              </button>
            </div>

            {showChangeForm && (
              <div className="mt-4 rounded-xl border border-accent-border bg-white p-3.5 space-y-2.5">
                <label
                  htmlFor="change-request-comment"
                  className="block text-[12px] font-medium text-ink-secondary"
                >
                  Что нужно уточнить или заменить?
                </label>
                <textarea
                  id="change-request-comment"
                  rows={2}
                  value={changeComment}
                  onChange={(e) => setChangeComment(e.target.value)}
                  placeholder="Укажите номер позиции и желаемый вариант"
                  className="w-full rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted/70"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!changeComment.trim()}
                    onClick={() => {
                      onRequestChange(changeComment.trim());
                      setChangeComment('');
                      setShowChangeForm(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[12px] font-medium text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="h-3 w-3" aria-hidden="true" />
                    <span>Отправить менеджеру</span>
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
          </div>
        </div>
      </section>
    );
  }

  return null;
}
