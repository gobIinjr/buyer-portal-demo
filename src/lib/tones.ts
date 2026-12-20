export type Tone = 'neutral' | 'accent' | 'warn' | 'action' | 'ok';

export const BADGE_TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-surface-subtle text-ink-secondary border-line',
  accent: 'bg-accent-soft text-accent border-accent-border',
  warn: 'bg-warn-soft text-warn border-warn-border',
  action: 'bg-action-soft text-action border-action-border',
  ok: 'bg-ok-soft text-ok border-ok-border',
};

export const DOT_TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-ink-muted',
  accent: 'bg-accent',
  warn: 'bg-amber-600',
  action: 'bg-orange-600',
  ok: 'bg-emerald-600',
};
