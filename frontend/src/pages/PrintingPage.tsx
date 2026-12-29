import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Printer, Search } from 'lucide-react';
import { Design, Stage, StageSummary } from '../types';
import { StageBadge } from '../components/StageBadge';

interface PrintingPageProps {
  designs: Design[];
  loading: boolean;
  onSelectDesign: (design: Design, stage?: Stage) => void;
}

const STAGE_1_TO_3: { key: Stage; step: string; label: string }[] = [
  { key: 'GRAY', step: '01', label: 'Gray' },
  { key: 'WHITE', step: '02', label: 'White' },
  { key: 'COATING', step: '03', label: 'Coating' },
];

const STAGE_4_TO_5: { key: Stage; step: string; label: string }[] = [
  { key: 'PRINTING', step: '04', label: 'Printing' },
  { key: 'FOLDING', step: '05', label: 'Folding' },
];

type GroupFilter = 'ALL' | 'STAGE_1_3' | 'STAGE_4_5';

interface PendingGroupItem {
  design: Design;
  stageRows: {
    key: Stage;
    step: string;
    label: string;
    summary: StageSummary;
    hasPending: boolean;
  }[];
  totalPendingTop: number;
  totalPendingDupatta: number;
}

function buildPendingGroup(
  designs: Design[],
  stageDefs: { key: Stage; step: string; label: string }[]
): PendingGroupItem[] {
  const items: PendingGroupItem[] = [];

  for (const design of designs) {
    const hasTop = design.initialTop > 0;
    const hasDupatta = design.initialDupatta > 0;

    let totalPendingTop = 0;
    let totalPendingDupatta = 0;

    const stageRows = stageDefs.map((def) => {
      const summary = design.stages.find((s) => s.stage === def.key) ?? {
        stage: def.key,
        label: def.label,
        topMtr: 0,
        dupattaMtr: 0,
        pendingTopMtr: 0,
        pendingDupattaMtr: 0,
        excessTopMtr: 0,
        excessDupattaMtr: 0,
        logCount: 0,
      };

      const topPend = hasTop ? summary.pendingTopMtr : 0;
      const dupPend = hasDupatta ? summary.pendingDupattaMtr : 0;
      totalPendingTop += topPend;
      totalPendingDupatta += dupPend;

      return {
        ...def,
        summary,
        hasPending: topPend > 0 || dupPend > 0,
      };
    });

    if (totalPendingTop > 0 || totalPendingDupatta > 0) {
      items.push({
        design,
        stageRows,
        totalPendingTop: Math.round(totalPendingTop * 100) / 100,
        totalPendingDupatta: Math.round(totalPendingDupatta * 100) / 100,
      });
    }
  }

  return items;
}

export function PrintingPage({
  designs,
  loading,
  onSelectDesign,
}: PrintingPageProps) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('ALL');

  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return designs;
    return designs.filter(
      (d) =>
        d.designNumber.toLowerCase().includes(q) ||
        (d.partyName && d.partyName.toLowerCase().includes(q)) ||
        (d.fabricQuality && d.fabricQuality.toLowerCase().includes(q))
    );
  }, [designs, search]);

  const stage13Items = useMemo(
    () => buildPendingGroup(filteredDesigns, STAGE_1_TO_3),
    [filteredDesigns]
  );

  const stage45Items = useMemo(
    () => buildPendingGroup(filteredDesigns, STAGE_4_TO_5),
    [filteredDesigns]
  );

  const stage13Totals = useMemo(
    () =>
      stage13Items.reduce(
        (acc, item) => ({
          top: acc.top + item.totalPendingTop,
          dupatta: acc.dupatta + item.totalPendingDupatta,
        }),
        { top: 0, dupatta: 0 }
      ),
    [stage13Items]
  );

  const stage45Totals = useMemo(
    () =>
      stage45Items.reduce(
        (acc, item) => ({
          top: acc.top + item.totalPendingTop,
          dupatta: acc.dupatta + item.totalPendingDupatta,
        }),
        { top: 0, dupatta: 0 }
      ),
    [stage45Items]
  );

  const show13 = groupFilter === 'ALL' || groupFilter === 'STAGE_1_3';
  const show45 = groupFilter === 'ALL' || groupFilter === 'STAGE_4_5';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D82A8B]">
            <span className="h-3.5 w-0.5 bg-[#D82A8B]" />
            Printing Department
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-[0.04em] uppercase text-[#0C0F16]">
            Printing Pending Queue
          </h1>
        </div>

        {/* Group Filter Switcher */}
        <div className="inline-flex flex-wrap rounded-xs border border-neutral-300 bg-white p-1 text-xs">
          <button
            type="button"
            onClick={() => setGroupFilter('ALL')}
            className={`rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
              groupFilter === 'ALL'
                ? 'bg-[#141414] text-white'
                : 'text-neutral-500 hover:text-[#0C0F16]'
            }`}
          >
            All Pending
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('STAGE_1_3')}
            className={`rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
              groupFilter === 'STAGE_1_3'
                ? 'bg-[#141414] text-white'
                : 'text-neutral-500 hover:text-[#0C0F16]'
            }`}
          >
            Stage 1–3 ({stage13Items.length})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('STAGE_4_5')}
            className={`rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
              groupFilter === 'STAGE_4_5'
                ? 'bg-[#D82A8B] text-white'
                : 'text-neutral-500 hover:text-[#0C0F16]'
            }`}
          >
            Stage 4–5 ({stage45Items.length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="rounded-xs bg-white border border-neutral-200 p-3.5">
        <div className="relative">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search design #, party, or quality..."
            className="w-full rounded-xs border border-neutral-200 bg-[#F8F4F3] pl-9 pr-3 py-2 text-sm focus:border-[#D82A8B] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Charcoal Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xs bg-[#141414] text-white p-4 border-l-4 border-amber-500 flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-400">
              Stage 1–3 Pending · Gray · White · Coating
            </div>
            <div className="mt-1 text-2xl font-bold tabular-nums">
              {stage13Items.length}{' '}
              <span className="text-xs font-normal uppercase tracking-wider text-neutral-400">
                designs
              </span>
            </div>
          </div>
          <div className="text-right text-xs space-y-1 tabular-nums">
            <div className="text-neutral-300">
              Top:{' '}
              <span className="font-bold text-white">
                {stage13Totals.top.toLocaleString()} mtr
              </span>
            </div>
            <div className="text-neutral-300">
              Dupatta:{' '}
              <span className="font-bold text-[#D82A8B]">
                {stage13Totals.dupatta.toLocaleString()} mtr
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xs bg-[#141414] text-white p-4 border-l-4 border-[#D82A8B] flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D82A8B]">
              Stage 4–5 Pending · Printing · Folding
            </div>
            <div className="mt-1 text-2xl font-bold tabular-nums">
              {stage45Items.length}{' '}
              <span className="text-xs font-normal uppercase tracking-wider text-neutral-400">
                designs
              </span>
            </div>
          </div>
          <div className="text-right text-xs space-y-1 tabular-nums">
            <div className="text-neutral-300">
              Top:{' '}
              <span className="font-bold text-white">
                {stage45Totals.top.toLocaleString()} mtr
              </span>
            </div>
            <div className="text-neutral-300">
              Dupatta:{' '}
              <span className="font-bold text-[#D82A8B]">
                {stage45Totals.dupatta.toLocaleString()} mtr
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading && designs.length === 0 ? (
        <div className="rounded-xs bg-white border border-neutral-200 p-10 text-center text-sm text-neutral-500">
          Loading printing queue...
        </div>
      ) : (
        <div className="space-y-6">
          {show13 && (
            <PendingSection
              eyebrow="Pre-Printing Pipeline"
              title="Stage 1–3 Pending Designs"
              subtitle="Designs with pending meters in Gray (1), White (2), or Coating (3)"
              accent="amber"
              items={stage13Items}
              emptyText="No designs have pending meters in Stages 1–3."
              onSelectDesign={onSelectDesign}
            />
          )}

          {show45 && (
            <PendingSection
              eyebrow="Printing & Post-Print"
              title="Stage 4–5 Pending Designs"
              subtitle="Designs with pending meters in Printing (4) or Folding (5)"
              accent="magenta"
              items={stage45Items}
              emptyText="No designs have pending meters in Stages 4–5."
              onSelectDesign={onSelectDesign}
            />
          )}
        </div>
      )}
    </div>
  );
}

function PendingSection({
  eyebrow,
  title,
  subtitle,
  accent,
  items,
  emptyText,
  onSelectDesign,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: 'amber' | 'magenta';
  items: PendingGroupItem[];
  emptyText: string;
  onSelectDesign: (design: Design, stage?: Stage) => void;
}) {
  const barColor = accent === 'magenta' ? 'bg-[#D82A8B]' : 'bg-amber-600';
  const eyebrowColor = accent === 'magenta' ? 'text-[#D82A8B]' : 'text-amber-700';

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div
            className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] ${eyebrowColor}`}
          >
            <span className={`h-3 w-0.5 ${barColor}`} />
            {eyebrow}
          </div>
          <h2 className="mt-0.5 text-lg font-bold uppercase tracking-[0.04em] text-[#0C0F16]">
            {title}{' '}
            <span className="ml-1 text-sm font-semibold text-neutral-400 tabular-nums">
              ({items.length})
            </span>
          </h2>
          <p className="text-xs text-neutral-500">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xs bg-white border border-neutral-200 p-8 text-center">
          <Printer className="h-6 w-6 text-neutral-300 mx-auto" />
          <p className="mt-2 text-sm text-neutral-500">{emptyText}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(({ design, stageRows, totalPendingTop, totalPendingDupatta }) => {
            const hasTop = design.initialTop > 0;
            const hasDup = design.initialDupatta > 0;
            const firstPendingStage = stageRows.find((r) => r.hasPending)?.key;

            return (
              <div
                key={design.id}
                className="rounded-xs bg-white border border-neutral-200 p-4 sm:p-5 hover:border-neutral-400 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-neutral-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-bold text-[#0C0F16]">
                      Design #{design.designNumber}
                    </span>
                    <StageBadge stage={design.currentStage} />
                    {(design.partyName || design.fabricQuality) && (
                      <span className="text-xs text-neutral-500">
                        {[design.partyName, design.fabricQuality].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                      {hasTop && totalPendingTop > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xs px-2 py-1">
                          <Clock className="h-3 w-3" />
                          Top Pend: {totalPendingTop.toLocaleString()} mtr
                        </span>
                      )}
                      {hasDup && totalPendingDupatta > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#9E1B63] bg-pink-50 border border-pink-200 rounded-xs px-2 py-1">
                          <Clock className="h-3 w-3" />
                          Dup Pend: {totalPendingDupatta.toLocaleString()} mtr
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectDesign(design, firstPendingStage)}
                      className="inline-flex items-center gap-1.5 rounded-xs bg-[#141414] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#D82A8B] transition"
                    >
                      Open Flow
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Stage Breakdown Tiles */}
                <div
                  className={`mt-3.5 grid gap-2.5 ${
                    stageRows.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {stageRows.map(({ key, step, label, summary, hasPending }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSelectDesign(design, key)}
                      className={`text-left rounded-xs border p-3 transition ${
                        hasPending
                          ? 'border-amber-200 bg-amber-50/40 hover:border-[#D82A8B]'
                          : 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0C0F16]">
                          <span className="text-[#D82A8B] mr-1">{step}.</span>
                          {label}
                        </span>
                        {hasPending ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                            Pending
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Clear
                          </span>
                        )}
                      </div>

                      <div className="mt-2 space-y-1 text-xs tabular-nums">
                        {hasTop && (
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-500">Top</span>
                            <span className="font-semibold text-[#0C0F16]">
                              {summary.topMtr.toLocaleString()} mtr
                              {summary.pendingTopMtr > 0 && (
                                <span className="ml-1.5 text-amber-700">
                                  (Pend: {summary.pendingTopMtr.toLocaleString()})
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                        {hasDup && (
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-500">Dupatta</span>
                            <span className="font-semibold text-[#0C0F16]">
                              {summary.dupattaMtr.toLocaleString()} mtr
                              {summary.pendingDupattaMtr > 0 && (
                                <span className="ml-1.5 text-[#D82A8B]">
                                  (Pend: {summary.pendingDupattaMtr.toLocaleString()})
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
