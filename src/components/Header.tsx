import { Info, ShieldCheck } from 'lucide-react';
import { SUPPLIER_INFO } from '../data/scenarios';

interface HeaderProps {
  payerName: string;
  orderNumber: string;
}

export function Header({ payerName, orderNumber }: HeaderProps) {
  return (
    <header className="bg-surface border-b border-line">
      <div className="bg-warn-soft border-b border-warn-border no-print">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-1.5 flex items-center gap-2 text-[12px] text-warn">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <p className="leading-snug">
            <span className="font-medium">Учебный прототип.</span> Вымышленные
            реквизиты — счёт DEMO-{orderNumber} не предназначен для реальных платежей.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="h-9 w-9 rounded-lg bg-accent text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="7.5" />
              <circle cx="12" cy="12" r="2.75" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[15px] tracking-tight text-ink truncate">
                {SUPPLIER_INFO.brand}
              </span>
              <span className="hidden sm:inline-block text-line-strong">/</span>
              <span className="hidden sm:inline-block text-[13px] text-ink-muted truncate">
                Кабинет покупателя
              </span>
            </div>
            <p className="text-[12px] text-ink-muted truncate leading-tight">
              {SUPPLIER_INFO.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-line bg-surface-subtle px-3 py-1.5 text-[12px] text-ink-secondary">
            <ShieldCheck className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[220px]">{payerName}</span>
          </div>
          <span className="inline-flex items-center rounded-md border border-line bg-surface-subtle px-2.5 py-1 font-mono text-[12px] font-medium text-ink-secondary tabular-nums">
            №{orderNumber}
          </span>
        </div>
      </div>
    </header>
  );
}
