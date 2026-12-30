import React, { useState } from 'react';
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
  RECEIVED: 'bg-neutral-400',
  GRAY: 'bg-neutral-600',
  WHITE: 'bg-sky-600',
  COATING: 'bg-[#D82A8B]',
  PRINTING: 'bg-purple-700',
  FOLDING: 'bg-blue-700',
  DELIVERY: 'bg-emerald-700',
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
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D82A8B]">
            <span className="h-3.5 w-0.5 bg-[#D82A8B]" />
            Production Pipeline
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-[0.04em] uppercase text-[#0C0F16]">
            Stage Register
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:inline-flex rounded-xs border border-neutral-300 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('FLOW')}
              className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
                viewMode === 'FLOW'
                  ? 'bg-[#141414] text-white'
                  : 'text-neutral-500 hover:text-[#0C0F16]'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Flow
            </button>
            <button
              type="button"
              onClick={() => setViewMode('BOARD')}
              className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
                viewMode === 'BOARD'
                  ? 'bg-[#141414] text-white'
                  : 'text-neutral-500 hover:text-[#0C0F16]'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 font-semibold uppercase tracking-wider transition ${
                viewMode === 'TABLE'
                  ? 'bg-[#141414] text-white'
                  : 'text-neutral-500 hover:text-[#0C0F16]'
              }`}
            >
              <Table className="h-3.5 w-3.5" />
              Table
            </button>
          </div>

          <button
            type="button"
            onClick={onNewDesign}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xs bg-[#D82A8B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#BE2179] transition"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>
        </div>
      </div>

      {/* Live Filter Totals Strip */}
      <div className="rounded-xs bg-[#141414] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums border border-neutral-800">
        <div className="flex items-center gap-5 flex-wrap">
          <div>
            <span className="text-neutral-400">Showing:</span>{' '}
            <strong className="text-white">{designs.length} designs</strong>
          </div>
          {totalTop > 0 && (
            <div>
              <span className="text-neutral-400">Top:</span>{' '}
              <strong className="text-white">{totalTop.toLocaleString()} mtr</strong>
              <span className="text-neutral-400">
                {' '}
                ({deliveredTop.toLocaleString()} deliv)
              </span>
            </div>
          )}
          {totalDupatta > 0 && (
            <div>
              <span className="text-neutral-400">Dupatta:</span>{' '}
              <strong className="text-white">{totalDupatta.toLocaleString()} mtr</strong>
              <span className="text-neutral-400">
                {' '}
                ({deliveredDupatta.toLocaleString()} deliv)
              </span>
            </div>
          )}
        </div>
        <div className="text-[11px] text-[#D82A8B] font-semibold uppercase tracking-wider">
          Click any stage tile to open workbench
        </div>
      </div>

      {/* Search & Stage Filter */}
      <div className="rounded-xs border border-neutral-200 bg-white p-3.5 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by design #, party, or quality..."
            className="w-full rounded-xs border border-neutral-300 bg-white pl-10 pr-4 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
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
                className={`shrink-0 rounded-xs px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#D82A8B] text-white'
                    : 'bg-[#F8F4F3] text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && designs.length === 0 ? (
        <div className="h-52 rounded-xs bg-white border border-neutral-200 animate-pulse" />
      ) : designs.length === 0 ? (
        <div className="rounded-xs bg-white border border-dashed border-neutral-300 p-10 text-center">
          <p className="text-sm text-neutral-500 mb-3">No designs match your current filter.</p>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1.5 rounded-xs bg-[#D82A8B] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179]"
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
                className="relative overflow-hidden rounded-xs border border-neutral-200 bg-white hover:border-neutral-400 transition"
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1 ${STAGE_ACCENT[design.currentStage]}`}
                />

                <div className="pl-5 pr-4 sm:pr-5 py-4 sm:py-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="text-left group"
                    >
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-lg font-bold text-[#0C0F16] tabular-nums group-hover:text-[#D82A8B] transition">
                          #{design.designNumber}
                        </span>
                        <StageBadge stage={design.currentStage} />
                        {overallPct > 0 && (
                          <span className="rounded-xs bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 tabular-nums">
                            {overallPct}% delivered
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-500 mt-1 tabular-nums flex flex-wrap items-center gap-x-2">
                        <span>
                          Initial:{' '}
                          <strong className="text-[#0C0F16]">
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
                      className="inline-flex items-center gap-1.5 rounded-xs bg-[#141414] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#D82A8B] transition"
                    >
                      Open Flow
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {(design.lots?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-neutral-500 mr-1">
                        Lots ({design.lots.length}):
                      </span>
                      {design.lots.map((lot) => (
                        <span
                          key={lot.id}
                          className="rounded-xs border border-pink-200 bg-[#FDF2F8] px-2 py-0.5 font-semibold text-[#9E1B63] tabular-nums"
                        >
                          {lot.lotNumber}
                          <span className="ml-1 text-neutral-600 font-normal">
                            {[
                              lot.initialTop > 0 ? `${lot.initialTop}T` : null,
                              lot.initialDupatta > 0 ? `${lot.initialDupatta}D` : null,
                            ]
                              .filter(Boolean)
                              .join('/')}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {(design.colourways?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-neutral-500 mr-1">
                        COL. NO ({design.colourways.length}):
                      </span>
                      {design.colourways.map((cw) => (
                        <span
                          key={cw.id}
                          className="rounded-xs border border-neutral-200 bg-[#F8F4F3] px-2 py-0.5 font-semibold text-[#0C0F16] tabular-nums"
                        >
                          {cw.colNo}
                          <span className="ml-1 text-neutral-500 font-normal">
                            {[
                              cw.initialTop > 0 ? `${cw.initialTop}T` : null,
                              cw.initialDupatta > 0 ? `${cw.initialDupatta}D` : null,
                            ]
                              .filter(Boolean)
                              .join('/')}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Connected Stage Track */}
                  <div className="relative">
                    <div className="hidden lg:block absolute top-5 left-8 right-8 h-0.5 bg-neutral-200 z-0" />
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
                            className={`group rounded-xs border p-3 text-left transition flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-sm ${
                              isDone
                                ? 'border-emerald-300 bg-emerald-50/40 hover:border-emerald-600'
                                : hasData
                                  ? 'border-neutral-300 bg-white hover:border-[#D82A8B]'
                                  : hasPending
                                    ? 'border-[#D82A8B]/40 bg-[#FDF2F8] hover:border-[#D82A8B]'
                                    : 'border-neutral-200 bg-[#F8F4F3] text-neutral-400 hover:border-neutral-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0C0F16]">
                                {idx + 1}. {st.label}
                              </span>
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                              ) : hasPending ? (
                                <Clock className="h-3.5 w-3.5 text-[#D82A8B] shrink-0" />
                              ) : null}
                            </div>

                            <div className="mt-2 text-xs tabular-nums space-y-0.5 text-neutral-700">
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

                            <div className="mt-2 h-1 w-full bg-neutral-200 overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  isDone ? 'bg-emerald-700' : 'bg-[#D82A8B]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            {hasPending ? (
                              <div className="mt-2 rounded-xs bg-[#D82A8B]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#B31D70] tabular-nums truncate">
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
                className="shrink-0 w-64 rounded-xs border border-neutral-200 bg-white flex flex-col max-h-[72vh]"
              >
                <div className="px-3.5 py-3 border-b border-neutral-200 bg-[#F8F4F3] flex items-center justify-between">
                  <StageBadge stage={col.key} />
                  <span className="text-xs font-bold text-neutral-600 tabular-nums">
                    {colDesigns.length}
                  </span>
                </div>

                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                  {colDesigns.length === 0 ? (
                    <div className="rounded-xs border border-dashed border-neutral-200 p-4 text-center text-[11px] text-neutral-400">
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
                          className="w-full text-left rounded-xs border border-neutral-200 bg-white p-3 space-y-2 hover:border-[#D82A8B] transition"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#0C0F16] tabular-nums">
                              #{design.designNumber}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#D82A8B]" />
                          </div>
                          {design.partyName && (
                            <div className="text-[11px] text-neutral-500 truncate">
                              {design.partyName}
                            </div>
                          )}
                          <div className="text-[11px] text-neutral-600 tabular-nums space-y-0.5">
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
        <div className="rounded-xs bg-white border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#F8F4F3] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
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
              <tbody className="divide-y divide-neutral-100 text-xs tabular-nums">
                {designs.map((design) => {
                  const hasTop = design.initialTop > 0;
                  const hasDupatta = design.initialDupatta > 0;
                  return (
                    <React.Fragment key={design.id}>
                      <tr
                        className="hover:bg-[#F8F4F3]/60 transition cursor-pointer"
                        onClick={() => onSelectDesign(design)}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#0C0F16]">
                              #{design.designNumber}
                            </span>
                            <StageBadge stage={design.currentStage} />
                            {(design.lots?.length ?? 0) > 0 && (
                              <span className="rounded-xs bg-pink-50 border border-pink-200 px-1.5 py-0.5 text-[10px] font-bold text-[#9E1B63]">
                                {design.lots.length} LOTS
                              </span>
                            )}
                            {(design.colourways?.length ?? 0) > 0 && (
                              <span className="rounded-xs bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700">
                                {design.colourways.length} COL
                              </span>
                            )}
                          </div>
                          {design.partyName && (
                            <div className="text-neutral-500 mt-0.5">{design.partyName}</div>
                          )}
                        </td>

                        <td className="py-3 px-3 font-medium text-[#0C0F16] whitespace-nowrap">
                          {hasTop && <div>T: {design.initialTop} mtr</div>}
                          {hasDupatta && (
                            <div className="text-neutral-500">D: {design.initialDupatta} mtr</div>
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
                              className="py-3 px-3 whitespace-nowrap hover:bg-[#F8F4F3] transition"
                            >
                              {hasData || hasPending ? (
                                <div>
                                  {hasData ? (
                                    <>
                                      {hasTop && (
                                        <div className="font-semibold text-[#0C0F16]">
                                          T: {st.topMtr}
                                        </div>
                                      )}
                                      {hasDupatta && (
                                        <div className="text-neutral-600">D: {st.dupattaMtr}</div>
                                      )}
                                    </>
                                  ) : (
                                    <span className="text-neutral-300">—</span>
                                  )}
                                  {hasPending && (
                                    <div className="mt-0.5 text-[11px] font-semibold text-[#D82A8B]">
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
                                <span className="text-neutral-300">—</span>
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
                            className="rounded-xs bg-[#141414] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#D82A8B] transition"
                          >
                            Open Flow
                          </button>
                        </td>
                      </tr>

                      {design.lots?.map((lot) => {
                        const lotTop = lot.initialTop > 0;
                        const lotDup = lot.initialDupatta > 0;
                        return (
                          <tr
                            key={lot.id}
                            onClick={() => onSelectDesign(design)}
                            className="bg-[#FDF2F8]/50 hover:bg-[#FDF2F8] text-[11px] cursor-pointer"
                          >
                            <td className="py-2 pl-8 pr-4">
                              <span className="inline-flex items-center gap-1.5 font-bold text-[#9E1B63]">
                                <span className="h-1.5 w-1.5 bg-[#D82A8B]" />
                                {lot.lotNumber}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-neutral-700 whitespace-nowrap">
                              {lotTop && <div>T: {lot.initialTop}</div>}
                              {lotDup && <div>D: {lot.initialDupatta}</div>}
                            </td>
                            {lot.stages.map((st) => {
                              const hasData =
                                (lotTop && st.topMtr > 0) || (lotDup && st.dupattaMtr > 0);
                              const hasPend =
                                (lotTop && st.pendingTopMtr > 0) ||
                                (lotDup && st.pendingDupattaMtr > 0);
                              return (
                                <td key={st.stage} className="py-2 px-3 whitespace-nowrap">
                                  {hasData || hasPend ? (
                                    <div>
                                      {hasData && (
                                        <span className="font-semibold text-[#0C0F16]">
                                          {[
                                            lotTop ? `T:${st.topMtr}` : null,
                                            lotDup ? `D:${st.dupattaMtr}` : null,
                                          ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        </span>
                                      )}
                                      {hasPend && (
                                        <div className="text-[10px] font-semibold text-[#D82A8B]">
                                          Pend:{' '}
                                          {[
                                            lotTop ? st.pendingTopMtr : null,
                                            lotDup ? st.pendingDupattaMtr : null,
                                          ]
                                            .filter((v) => v !== null)
                                            .join('/')}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-neutral-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                            <td />
                          </tr>
                        );
                      })}

                      {design.colourways?.map((cw) => {
                        const cwTop = cw.initialTop > 0;
                        const cwDup = cw.initialDupatta > 0;
                        return (
                          <tr
                            key={cw.id}
                            onClick={() => onSelectDesign(design)}
                            className="bg-[#F8F4F3]/50 hover:bg-[#F8F4F3] text-[11px] cursor-pointer"
                          >
                            <td className="py-2 pl-8 pr-4">
                              <span className="inline-flex items-center gap-1.5 font-bold text-[#0C0F16]">
                                <span className="h-1.5 w-1.5 bg-[#D82A8B]" />
                                COL {cw.colNo}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-neutral-700 whitespace-nowrap">
                              {cwTop && <div>T: {cw.initialTop}</div>}
                              {cwDup && <div>D: {cw.initialDupatta}</div>}
                            </td>
                            {cw.stages.map((st) => {
                              const hasData =
                                (cwTop && st.topMtr > 0) || (cwDup && st.dupattaMtr > 0);
                              const hasPend =
                                (cwTop && st.pendingTopMtr > 0) ||
                                (cwDup && st.pendingDupattaMtr > 0);
                              return (
                                <td key={st.stage} className="py-2 px-3 whitespace-nowrap">
                                  {hasData || hasPend ? (
                                    <div>
                                      {hasData && (
                                        <span className="font-semibold text-[#0C0F16]">
                                          {[
                                            cwTop ? `T:${st.topMtr}` : null,
                                            cwDup ? `D:${st.dupattaMtr}` : null,
                                          ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        </span>
                                      )}
                                      {hasPend && (
                                        <div className="text-[10px] font-semibold text-[#D82A8B]">
                                          Pend:{' '}
                                          {[
                                            cwTop ? st.pendingTopMtr : null,
                                            cwDup ? st.pendingDupattaMtr : null,
                                          ]
                                            .filter((v) => v !== null)
                                            .join('/')}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-neutral-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                            <td />
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-[#141414] bg-amber-100/80 text-xs font-bold text-[#0C0F16]">
                <tr>
                  <td className="py-2.5 px-4 uppercase tracking-wider">TOTAL ({designs.length})</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div>T: {totalTop.toLocaleString()} mtr</div>
                    <div>D: {totalDupatta.toLocaleString()} mtr</div>
                  </td>
                  <td colSpan={7} className="py-2.5 px-4 text-right text-neutral-600 font-medium">
                    Delivered: {deliveredTop.toLocaleString()} Top ·{' '}
                    {deliveredDupatta.toLocaleString()} Dupatta
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
