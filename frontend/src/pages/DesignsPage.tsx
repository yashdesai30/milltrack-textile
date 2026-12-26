import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Columns3,
  Kanban,
  Plus,
  Search,
  Table,
} from 'lucide-react';
import { Design, Stage, STAGES } from '../types';
import { StageBadge } from '../components/StageBadge';

interface DesignsPageProps {
  designs: Design[];
  loading: boolean;
  search: string;
  stageFilter: string;
  onSearchChange: (value: string) => void;
  onStageFilterChange: (value: string) => void;
  onNewDesign: () => void;
  onSelectDesign: (design: Design, stage?: Stage) => void;
}

const STAGE_ACCENT: Record<Stage | 'RECEIVED', string> = {
  RECEIVED: 'bg-[#8C8476]',
  GRAY: 'bg-[#6B665E]',
  WHITE: 'bg-[#2B6CB0]',
  COATING: 'bg-[#C2593F]',
  PRINTING: 'bg-[#6B3FA0]',
  FOLDING: 'bg-[#2B4C8C]',
  DELIVERY: 'bg-[#1B6B47]',
};

export function DesignsPage({
  designs,
  loading,
  search,
  stageFilter,
  onSearchChange,
  onStageFilterChange,
  onNewDesign,
  onSelectDesign,
}: DesignsPageProps) {
  const [viewMode, setViewMode] = useState<'FLOW' | 'BOARD' | 'TABLE'>('FLOW');

  const filterOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'RECEIVED', label: 'Received' },
    ...STAGES.map((s) => ({ key: s.key, label: s.label })),
  ];

  const totalTop = designs.reduce((sum, d) => sum + d.initialTop, 0);
  const totalDupatta = designs.reduce((sum, d) => sum + d.initialDupatta, 0);
  const deliveredTop = designs.reduce(
    (sum, d) => sum + (d.stages.find((s) => s.stage === 'DELIVERY')?.topMtr ?? 0),
    0
  );
  const deliveredDupatta = designs.reduce(
    (sum, d) => sum + (d.stages.find((s) => s.stage === 'DELIVERY')?.dupattaMtr ?? 0),
    0
  );

  const boardColumns: { key: Stage | 'RECEIVED'; label: string }[] = [
    { key: 'RECEIVED', label: 'Received' },
    ...STAGES.map((s) => ({ key: s.key, label: s.label })),
  ];

  return (
    <div className="space-y-5">
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C8476]">
            Production Pipeline
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#162032]">
            Stage Register
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:inline-flex rounded-xl border border-[#D8D0C1] bg-[#FFFDF9] p-1 text-xs shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('FLOW')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                viewMode === 'FLOW'
                  ? 'bg-[#162032] text-white'
                  : 'text-[#7A7367] hover:text-[#162032]'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Flow
            </button>
            <button
              type="button"
              onClick={() => setViewMode('BOARD')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                viewMode === 'BOARD'
                  ? 'bg-[#162032] text-white'
                  : 'text-[#7A7367] hover:text-[#162032]'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                viewMode === 'TABLE'
                  ? 'bg-[#162032] text-white'
                  : 'text-[#7A7367] hover:text-[#162032]'
              }`}
            >
              <Table className="h-3.5 w-3.5" />
              Table
            </button>
          </div>

          <button
            type="button"
            onClick={onNewDesign}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35] transition"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
        </div>
      </div>

      {/* Live Filter Totals Strip */}
      <div className="rounded-2xl bg-[#162032] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums">
        <div className="flex items-center gap-5 flex-wrap">
          <div>
            <span className="text-[#94A3B8]">Showing:</span>{' '}
            <strong className="text-white">{designs.length} designs</strong>
          </div>
          {totalTop > 0 && (
            <div>
              <span className="text-[#94A3B8]">Top:</span>{' '}
              <strong className="text-white">{totalTop.toLocaleString()} mtr</strong>
              <span className="text-[#94A3B8]">
                {' '}
                ({deliveredTop.toLocaleString()} deliv)
              </span>
            </div>
          )}
          {totalDupatta > 0 && (
            <div>
              <span className="text-[#94A3B8]">Dupatta:</span>{' '}
              <strong className="text-white">{totalDupatta.toLocaleString()} mtr</strong>
              <span className="text-[#94A3B8]">
                {' '}
                ({deliveredDupatta.toLocaleString()} deliv)
              </span>
            </div>
          )}
        </div>
        <div className="text-[11px] text-[#E9A98E] font-medium">
          Click any stage tile to open its workbench
        </div>
      </div>

      {/* Search & Stage Filter */}
      <div className="rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] p-3.5 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-[#8C8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by design #, party, or quality..."
            className="w-full rounded-xl border border-[#D8D0C1] bg-white pl-10 pr-4 py-2 text-sm focus:border-[#162032] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {filterOptions.map((opt) => {
            const active = stageFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onStageFilterChange(opt.key)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#162032] text-white'
                    : 'bg-[#F4F1EA] text-[#5C5549] hover:bg-[#EAE4D7]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && designs.length === 0 ? (
        <div className="h-52 rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] animate-pulse" />
      ) : designs.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFDF9] border border-dashed border-[#D8D0C1] p-10 text-center">
          <p className="text-sm text-[#7A7367] mb-3">No designs match your current filter.</p>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Design
          </button>
        </div>
      ) : viewMode === 'FLOW' ? (
        /* Creative Visual Stage Flow Cards */
        <div className="space-y-4">
          {designs.map((design) => {
            const hasTop = design.initialTop > 0;
            const hasDupatta = design.initialDupatta > 0;
            const deliveryStage = design.stages.find((s) => s.stage === 'DELIVERY');
            const totalInit = design.initialTop + design.initialDupatta;
            const totalDeliv =
              (deliveryStage?.topMtr ?? 0) + (deliveryStage?.dupattaMtr ?? 0);
            const overallPct =
              totalInit > 0 ? Math.min(100, Math.round((totalDeliv / totalInit) * 100)) : 0;

            return (
              <div
                key={design.id}
                className="relative overflow-hidden rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] shadow-xs hover:border-[#B9B09E] transition"
              >
                {/* Left Color Spine */}
                <div
                  className={`absolute inset-y-0 left-0 w-1.5 ${STAGE_ACCENT[design.currentStage]}`}
                />

                <div className="pl-5 pr-4 sm:pr-5 py-4 sm:py-5 space-y-4">
                  {/* Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="text-left group"
                    >
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-lg font-extrabold text-[#162032] tabular-nums group-hover:text-[#C2593F] transition">
                          #{design.designNumber}
                        </span>
                        <StageBadge stage={design.currentStage} />
                        {overallPct > 0 && (
                          <span className="rounded-full bg-[#E4F3EC] px-2 py-0.5 text-[11px] font-semibold text-[#1B5E3F] tabular-nums">
                            {overallPct}% delivered
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#7A7367] mt-1 tabular-nums flex flex-wrap items-center gap-x-2">
                        <span>
                          Initial:{' '}
                          <strong className="text-[#162032]">
                            {[
                              hasTop ? `${design.initialTop} mtr Top` : null,
                              hasDupatta ? `${design.initialDupatta} mtr Dupatta` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </strong>
                        </span>
                        {design.partyName && <span>· {design.partyName}</span>}
                        {design.fabricQuality && <span>· {design.fabricQuality}</span>}
                        <span>· {new Date(design.receivedDate).toLocaleDateString()}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#162032] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#24324B] transition"
                    >
                      Open Flow
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Connected Stage Track */}
                  <div className="relative">
                    <div className="hidden lg:block absolute top-5 left-8 right-8 h-0.5 bg-[#E5E0D5] z-0" />
                    <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {design.stages.map((st, idx) => {
                        const hasData =
                          (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                        const hasPending =
                          (hasTop && st.pendingTopMtr > 0) ||
                          (hasDupatta && st.pendingDupattaMtr > 0);
                        const isDone = hasData && !hasPending;
                        const pct =
                          totalInit > 0
                            ? Math.min(
                                100,
                                Math.round(((st.topMtr + st.dupattaMtr) / totalInit) * 100)
                              )
                            : 0;

                        return (
                          <button
                            key={st.stage}
                            type="button"
                            onClick={() => onSelectDesign(design, st.stage)}
                            className={`group rounded-xl border p-3 text-left transition flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-sm ${
                              isDone
                                ? 'border-[#B4DFCA] bg-[#F5FBF8] hover:border-[#1B5E3F]'
                                : hasData
                                  ? 'border-[#162032]/25 bg-white hover:border-[#162032]'
                                  : hasPending
                                    ? 'border-[#E6B88A] bg-[#FDF6EE] hover:border-[#C2593F]'
                                    : 'border-[#EAE5DA] bg-[#F8F6F0] text-[#9B9385] hover:border-[#C7BFA9]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-[#162032]">
                                {idx + 1}. {st.label}
                              </span>
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#1B5E3F] shrink-0" />
                              ) : hasPending ? (
                                <Clock className="h-3.5 w-3.5 text-[#C2593F] shrink-0" />
                              ) : null}
                            </div>

                            <div className="mt-2 text-xs tabular-nums space-y-0.5 text-[#3F3A32]">
                              {hasTop && (
                                <div>
                                  Top: <strong>{st.topMtr}</strong>
                                </div>
                              )}
                              {hasDupatta && (
                                <div>
                                  Dup: <strong>{st.dupattaMtr}</strong>
                                </div>
                              )}
                            </div>

                            {/* Mini Stage Progress Bar */}
                            <div className="mt-2 h-1 w-full rounded-full bg-[#E5E0D5] overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isDone ? 'bg-[#1B5E3F]' : 'bg-[#162032]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            {hasPending ? (
                              <div className="mt-2 rounded-md bg-[#FCEAD6] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A4A17] tabular-nums truncate">
                                Pend:{' '}
                                {hasTop && hasDupatta
                                  ? `${st.pendingTopMtr} / ${st.pendingDupattaMtr}`
                                  : hasTop
                                    ? `${st.pendingTopMtr} mtr`
                                    : `${st.pendingDupattaMtr} mtr`}
                              </div>
                            ) : (
                              <div className="mt-2 text-[10px] opacity-0 select-none">—</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === 'BOARD' ? (
        /* 7-Column Stage Board View */
        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {boardColumns.map((col) => {
            const colDesigns = designs.filter((d) => d.currentStage === col.key);
            return (
              <div
                key={col.key}
                className="shrink-0 w-64 rounded-2xl border border-[#E2DDD2] bg-[#FAF8F2] flex flex-col max-h-[72vh]"
              >
                <div className="px-3.5 py-3 border-b border-[#E5E0D5] flex items-center justify-between">
                  <StageBadge stage={col.key} />
                  <span className="text-xs font-bold text-[#7A7367] tabular-nums">
                    {colDesigns.length}
                  </span>
                </div>

                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                  {colDesigns.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DFD8CA] p-4 text-center text-[11px] text-[#9B9385]">
                      Empty
                    </div>
                  ) : (
                    colDesigns.map((design) => {
                      const hasTop = design.initialTop > 0;
                      const hasDupatta = design.initialDupatta > 0;
                      return (
                        <button
                          key={design.id}
                          type="button"
                          onClick={() => onSelectDesign(design)}
                          className="w-full text-left rounded-xl border border-[#E2DDD2] bg-white p-3 space-y-2 hover:border-[#162032] transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#162032] tabular-nums">
                              #{design.designNumber}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#9B9385]" />
                          </div>
                          {design.partyName && (
                            <div className="text-[11px] text-[#7A7367] truncate">
                              {design.partyName}
                            </div>
                          )}
                          <div className="text-[11px] text-[#5C5549] tabular-nums space-y-0.5">
                            {hasTop && <div>Top: {design.initialTop} mtr</div>}
                            {hasDupatta && <div>Dup: {design.initialDupatta} mtr</div>}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Compact Ledger Table */
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E0D5] bg-[#F7F4EC] text-[11px] font-bold uppercase tracking-wider text-[#7A7367]">
                  <th className="py-3 px-4">Design</th>
                  <th className="py-3 px-3">Initial</th>
                  {STAGES.map((st) => (
                    <th key={st.key} className="py-3 px-3">
                      {st.label}
                    </th>
                  ))}
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE8DD] text-xs tabular-nums">
                {designs.map((design) => {
                  const hasTop = design.initialTop > 0;
                  const hasDupatta = design.initialDupatta > 0;
                  return (
                    <tr
                      key={design.id}
                      className="hover:bg-[#FBF9F4] transition cursor-pointer"
                      onClick={() => onSelectDesign(design)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#162032]">
                            #{design.designNumber}
                          </span>
                          <StageBadge stage={design.currentStage} />
                        </div>
                        {design.partyName && (
                          <div className="text-[#7A7367] mt-0.5">{design.partyName}</div>
                        )}
                      </td>

                      <td className="py-3 px-3 font-medium text-[#162032] whitespace-nowrap">
                        {hasTop && <div>T: {design.initialTop} mtr</div>}
                        {hasDupatta && (
                          <div className="text-[#7A7367]">D: {design.initialDupatta} mtr</div>
                        )}
                      </td>

                      {design.stages.map((st) => {
                        const hasData =
                          (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                        const hasPending =
                          (hasTop && st.pendingTopMtr > 0) ||
                          (hasDupatta && st.pendingDupattaMtr > 0);
                        return (
                          <td
                            key={st.stage}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectDesign(design, st.stage);
                            }}
                            className="py-3 px-3 whitespace-nowrap hover:bg-[#F4F1EA] transition"
                          >
                            {hasData || hasPending ? (
                              <div>
                                {hasData ? (
                                  <>
                                    {hasTop && (
                                      <div className="font-semibold text-[#162032]">
                                        T: {st.topMtr}
                                      </div>
                                    )}
                                    {hasDupatta && (
                                      <div className="text-[#5C5549]">D: {st.dupattaMtr}</div>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-[#C7BFA9]">—</span>
                                )}
                                {hasPending && (
                                  <div className="mt-0.5 text-[11px] font-semibold text-[#9A4A17]">
                                    Pend:{' '}
                                    {hasTop && hasDupatta
                                      ? `${st.pendingTopMtr} / ${st.pendingDupattaMtr}`
                                      : hasTop
                                        ? `${st.pendingTopMtr}`
                                        : `${st.pendingDupattaMtr}`}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[#C7BFA9]">—</span>
                            )}
                          </td>
                        );
                      })}

                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectDesign(design)}
                          className="rounded-lg bg-[#162032] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#24324B]"
                        >
                          Open Flow
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
