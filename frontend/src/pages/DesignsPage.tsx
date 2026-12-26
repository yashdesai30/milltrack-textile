import { Plus, Search } from 'lucide-react';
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
  const filterOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'RECEIVED', label: 'Received' },
    ...STAGES.map((s) => ({ key: s.key, label: s.label })),
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-lg border border-zinc-200 bg-white p-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search design #, party, or quality..."
              className="w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onNewDesign}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {filterOptions.map((opt) => {
            const active = stageFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onStageFilterChange(opt.key)}
                className={`shrink-0 rounded px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && designs.length === 0 ? (
        <div className="h-48 rounded-lg bg-white border border-zinc-200 animate-pulse" />
      ) : designs.length === 0 ? (
        <div className="rounded-lg bg-white border border-dashed border-zinc-300 p-10 text-center">
          <p className="text-sm text-zinc-600 mb-3">No designs match your current filter.</p>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Design
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Job Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {designs.map((design) => {
              const hasTop = design.initialTop > 0;
              const hasDupatta = design.initialDupatta > 0;
              return (
                <div
                  key={design.id}
                  className="rounded-lg bg-white border border-zinc-200 p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-zinc-900 tabular-nums">
                          Design #{design.designNumber}
                        </span>
                        <StageBadge stage={design.currentStage} />
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {design.partyName || 'No party'} ·{' '}
                        {new Date(design.receivedDate).toLocaleDateString()}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onLogStage(design)}
                      className="shrink-0 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white"
                    >
                      + Log
                    </button>
                  </div>

                  <div className="rounded bg-zinc-50 border border-zinc-200/80 px-2.5 py-1.5 text-xs text-zinc-700 flex justify-between tabular-nums">
                    {hasTop && (
                      <span>
                        Initial Top: <strong>{design.initialTop}</strong> mtr
                      </span>
                    )}
                    {hasDupatta && (
                      <span>
                        Initial Dupatta: <strong>{design.initialDupatta}</strong> mtr
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {design.stages.map((st) => {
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
                          className={`rounded border p-2 text-left text-[11px] tabular-nums ${
                            hasData
                              ? 'border-zinc-300 bg-zinc-50'
                              : hasPending
                                ? 'border-amber-200 bg-amber-50/40 text-zinc-700'
                                : 'border-zinc-200 bg-white text-zinc-400'
                          }`}
                        >
                          <div className="font-semibold text-zinc-800">{st.label}</div>
                          <div className="mt-0.5 truncate">
                            {hasTop && hasDupatta
                              ? `T: ${st.topMtr} · D: ${st.dupattaMtr}`
                              : hasTop
                                ? `Top: ${st.topMtr}`
                                : `Dup: ${st.dupattaMtr}`}
                          </div>
                          {hasPending && (
                            <div className="mt-0.5 truncate text-[10px] font-medium text-amber-700">
                              Pend:{' '}
                              {hasTop && hasDupatta
                                ? `${st.pendingTopMtr} / ${st.pendingDupattaMtr}`
                                : hasTop
                                  ? `${st.pendingTopMtr}`
                                  : `${st.pendingDupattaMtr}`}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Production Ledger Table */}
          <div className="hidden md:block rounded-lg bg-white border border-zinc-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-2.5 px-4">Design</th>
                    <th className="py-2.5 px-3">Initial</th>
                    {STAGES.map((st) => (
                      <th key={st.key} className="py-2.5 px-3">
                        {st.label}
                      </th>
                    ))}
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-xs tabular-nums">
                  {designs.map((design) => {
                    const hasTop = design.initialTop > 0;
                    const hasDupatta = design.initialDupatta > 0;
                    return (
                      <tr
                        key={design.id}
                        className="hover:bg-zinc-50 transition cursor-pointer"
                        onClick={() => onSelectDesign(design)}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-zinc-900">
                              #{design.designNumber}
                            </span>
                            <StageBadge stage={design.currentStage} />
                          </div>
                          {design.partyName && (
                            <div className="text-zinc-500 mt-0.5">{design.partyName}</div>
                          )}
                        </td>

                        <td className="py-3 px-3 font-medium text-zinc-800 whitespace-nowrap">
                          {hasTop && <div>T: {design.initialTop} mtr</div>}
                          {hasDupatta && (
                            <div className="text-zinc-500">D: {design.initialDupatta} mtr</div>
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
                              className="py-3 px-3 whitespace-nowrap hover:bg-zinc-100/80 transition"
                              title={`Open ${st.label} workbench`}
                            >
                              {hasData || hasPending ? (
                                <div>
                                  {hasData ? (
                                    <>
                                      {hasTop && (
                                        <div className="font-semibold text-zinc-900">
                                          T: {st.topMtr}
                                        </div>
                                      )}
                                      {hasDupatta && (
                                        <div className="text-zinc-600">D: {st.dupattaMtr}</div>
                                      )}
                                    </>
                                  ) : (
                                    <span className="text-zinc-300">—</span>
                                  )}
                                  {hasPending && (
                                    <div className="mt-0.5 text-[11px] font-medium text-amber-700">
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
                                <span className="text-zinc-300">—</span>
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
                            className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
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
        </>
      )}
    </div>
  );
}
