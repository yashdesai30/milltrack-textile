import { useState } from 'react';
import { ArrowRight, Columns3, Plus, Search, Table } from 'lucide-react';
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
  onLogStage: (design: Design) => void;
}

export function DesignsPage({
  designs,
  loading,
  search,
  stageFilter,
  onSearchChange,
  onStageFilterChange,
  onNewDesign,
  onSelectDesign,
  onLogStage,
}: DesignsPageProps) {
  const [viewMode, setViewMode] = useState<'FLOW' | 'TABLE'>('FLOW');

  const filterOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'RECEIVED', label: 'Received' },
    ...STAGES.map((s) => ({ key: s.key, label: s.label })),
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C8476]">
            All Mill Lots
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#162032]">
            Stage Register
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:inline-flex rounded-lg border border-[#D8D0C1] bg-[#FFFDF9] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('FLOW')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition ${
                viewMode === 'FLOW'
                  ? 'bg-[#162032] text-white'
                  : 'text-[#7A7367] hover:text-[#162032]'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Stage Flow
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition ${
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
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#C2593F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35]"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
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
        /* Creative Stage Flow Cards (Mobile + Desktop) */
        <div className="space-y-4">
          {designs.map((design) => {
            const hasTop = design.initialTop > 0;
            const hasDupatta = design.initialDupatta > 0;
            return (
              <div
                key={design.id}
                className="rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] p-4 sm:p-5 space-y-4 hover:border-[#C7BFA9] transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className="text-left"
                  >
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-base font-bold text-[#162032] tabular-nums">
                        Design #{design.designNumber}
                      </span>
                      <StageBadge stage={design.currentStage} />
                      {design.isFullyDelivered && (
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Completed
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#7A7367] mt-1 tabular-nums">
                      Initial:{' '}
                      <strong className="text-[#162032]">
                        {[
                          hasTop ? `${design.initialTop} mtr Top` : null,
                          hasDupatta ? `${design.initialDupatta} mtr Dupatta` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </strong>
                      {design.partyName ? ` · ${design.partyName}` : ''}
                      {` · ${new Date(design.receivedDate).toLocaleDateString()}`}
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="rounded-lg border border-[#D8D0C1] bg-white px-3 py-1.5 text-xs font-semibold text-[#162032] hover:bg-[#F4F1EA]"
                    >
                      Workbench
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogStage(design)}
                      className="rounded-lg bg-[#C2593F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AE4D35]"
                    >
                      + Log
                    </button>
                  </div>
                </div>

                {/* Live 6-Stage Flow Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {design.stages.map((st, idx) => {
                    const hasData =
                      (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                    const hasPending =
                      (hasTop && st.pendingTopMtr > 0) ||
                      (hasDupatta && st.pendingDupattaMtr > 0);

                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => onSelectDesign(design, st.stage)}
                        className={`group rounded-xl border p-3 text-left transition flex flex-col justify-between ${
                          hasData
                            ? 'border-[#162032]/25 bg-white hover:border-[#162032]'
                            : hasPending
                              ? 'border-[#E6B88A] bg-[#FDF6EE] hover:border-[#C2593F]'
                              : 'border-[#EAE5DA] bg-[#F8F6F0] text-[#9B9385] hover:border-[#D8D0C1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-[#162032]">
                            {idx + 1}. {st.label}
                          </span>
                          <ArrowRight className="h-3 w-3 text-[#9B9385] opacity-0 group-hover:opacity-100 transition" />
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

                        {hasPending ? (
                          <div className="mt-2 rounded bg-[#FCEAD6] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A4A17] tabular-nums truncate">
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
                          onClick={() => onLogStage(design)}
                          className="rounded-lg bg-[#C2593F] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#AE4D35]"
                        >
                          + Log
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
