import { Stage, STAGES } from '../types';

interface StageBadgeProps {
  stage: Stage | 'RECEIVED';
}

const BADGE_STYLES: Record<Stage | 'RECEIVED', string> = {
  RECEIVED: 'bg-[#EDE8DD] text-[#4A443B] border-[#D8D0C1]',
  GRAY: 'bg-[#E8E6E1] text-[#3F3D38] border-[#CCC8BE]',
  WHITE: 'bg-[#E6F1F8] text-[#1B4965] border-[#BBD8EA]',
  COATING: 'bg-[#FDF0E2] text-[#9A4A17] border-[#F0CFA8]',
  PRINTING: 'bg-[#F3EAF8] text-[#5B2A86] border-[#DBC4EB]',
  FOLDING: 'bg-[#E8EEF9] text-[#24417A] border-[#C1D0EE]',
  DELIVERY: 'bg-[#E4F3EC] text-[#1B5E3F] border-[#B4DFCA]',
};

export function StageBadge({ stage }: StageBadgeProps) {
  const label =
    stage === 'RECEIVED'
      ? 'Received'
      : STAGES.find((s) => s.key === stage)?.label ?? stage;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${BADGE_STYLES[stage]}`}
    >
      {label}
    </span>
  );
}
