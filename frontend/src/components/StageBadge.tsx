import { Stage, STAGES } from '../types';

interface StageBadgeProps {
  stage: Stage | 'RECEIVED';
}

const BADGE_STYLES: Record<Stage | 'RECEIVED', string> = {
  RECEIVED: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  GRAY: 'bg-stone-100 text-stone-800 border-stone-300',
  WHITE: 'bg-sky-50 text-sky-800 border-sky-200',
  COATING: 'bg-amber-50 text-amber-800 border-amber-200',
  PRINTING: 'bg-purple-50 text-purple-800 border-purple-200',
  FOLDING: 'bg-blue-50 text-blue-800 border-blue-200',
  DELIVERY: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function StageBadge({ stage }: StageBadgeProps) {
  const label =
    stage === 'RECEIVED'
      ? 'Received'
      : STAGES.find((s) => s.key === stage)?.label ?? stage;

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium tracking-tight ${BADGE_STYLES[stage]}`}
    >
      {label}
    </span>
  );
}
