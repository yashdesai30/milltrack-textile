import { Plus, Search } from 'lucide-react';
import { Design, STAGES } from '../types';
import { StageBadge } from '../components/StageBadge';

interface DesignsPageProps {
  designs: Design[];
  loading: boolean;
  search: string;
  stageFilter: string;
  onSearchChange: (value: string) => void;
  onStageFilterChange: (value: string) => void;
  onNewDesign: () => void;
  onSelectDesign: (design: Design) => void;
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
      {/* Search + Stage Filter Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by Design #, Party, or Quality..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="button"
            onClick={onNewDesign}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {filterOptions.map((opt) => {
            const active = stageFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onStageFilterChange(opt.key)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Empty */}
      {loading && designs.length === 0 ? (
        <div className="h-48 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : designs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">No designs match your current filter.</p>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {designs.map((design) => {
              const hasTop = design.initialTop > 0;
              const hasDupatta = design.initialDupatta > 0;
              return (
              <div
                key={design.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className="text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        Design #{design.designNumber}
                      </span>
                      <StageBadge stage={design.currentStage} />
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {design.partyName || 'No party'} ·{' '}
                      {new Date(design.receivedDate).toLocaleDateString()}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogStage(design)}
                    className="shrink-0 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    + Log
                  </button>
                </div>

                <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 flex justify-between">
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
                    const hasData = (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                    const hasPending =
                      (hasTop && st.pendingTopMtr > 0) || (hasDupatta && st.pendingDupattaMtr > 0);
                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => onSelectDesign(design)}
                        className={`rounded-lg border p-2 text-left text-[11px] ${
                          hasData
                            ? 'border-indigo-200 bg-indigo-50/40'
                            : hasPending
                              ? 'border-amber-200 bg-amber-50/30 text-slate-600'
                              : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <div className="font-semibold text-slate-700">{st.label}</div>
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

          {/* Laptop / Desktop Stage Matrix Table */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Design</th>
                    <th className="py-3 px-3">Initial (T / D)</th>
                    {STAGES.map((st) => (
                      <th key={st.key} className="py-3 px-3">
                        {st.label}
                      </th>
                    ))}
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {designs.map((design) => {
                    const hasTop = design.initialTop > 0;
                    const hasDupatta = design.initialDupatta > 0;
                    return (
                    <tr
                      key={design.id}
                      className="hover:bg-slate-50/80 transition cursor-pointer"
                      onClick={() => onSelectDesign(design)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">
                            #{design.designNumber}
                          </span>
                          <StageBadge stage={design.currentStage} />
                        </div>
                        {design.partyName && (
                          <div className="text-slate-500 mt-0.5">{design.partyName}</div>
                        )}
                      </td>

                      <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">
                        {hasTop && <div>T: {design.initialTop} mtr</div>}
                        {hasDupatta && <div className="text-slate-500">D: {design.initialDupatta} mtr</div>}
                      </td>

                      {design.stages.map((st) => {
                        const hasData =
                          (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                        const hasPending =
                          (hasTop && st.pendingTopMtr > 0) || (hasDupatta && st.pendingDupattaMtr > 0);
                        return (
                          <td key={st.stage} className="py-3 px-3 whitespace-nowrap">
                            {hasData || hasPending ? (
                              <div>
                                {hasData ? (
                                  <>
                                    {hasTop && (
                                      <div className="font-semibold text-slate-900">
                                        T: {st.topMtr}
                                      </div>
                                    )}
                                    {hasDupatta && (
                                      <div className="text-slate-600">D: {st.dupattaMtr}</div>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-slate-300">—</span>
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
                              <span className="text-slate-300">—</span>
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
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          + Log Stage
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
