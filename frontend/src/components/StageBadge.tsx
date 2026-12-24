import { Stage, STAGES } from '../types';

interface StageBadgeProps {
  stage: Stage | 'RECEIVED';
}

export function StageBadge({ stage }: StageBadgeProps) {
  if (stage === 'RECEIVED') {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
        Received
      </span>
    );
  }

  const meta = STAGES.find((s) => s.key === stage);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta?.bg ?? 'bg-slate-100'} ${meta?.color ?? 'text-slate-700'}`}
    >
      {meta?.label ?? stage}
    </span>
  );
}
