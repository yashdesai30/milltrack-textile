import { ArrowRight, Plus } from 'lucide-react';
import { DashboardData, Design, Stage } from '../types';
import { StageBadge } from '../components/StageBadge';

interface DashboardPageProps {
  data: DashboardData | null;
  loading: boolean;
  onNewDesign: () => void;
  onSelectDesign: (design: Design, stage?: Stage) => void;
  onFilterStage: (stage: Stage) => void;
}

export function DashboardPage({
  data,
  loading,
  onNewDesign,
  onSelectDesign,
  onFilterStage,
}: DashboardPageProps) {
  if (loading && !data) {
    return (
      <div className="space-y-5">
        <div className="h-36 rounded-xs bg-white border border-neutral-200 animate-pulse" />
        <div className="h-64 rounded-xs bg-white border border-neutral-200 animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  const { kpis, stageTotals, recentDesigns } = data;
  const maxStageMtr = Math.max(
    1,
    ...stageTotals.map((s) => Math.max(s.topMtr, s.dupattaMtr)),
    kpis.totalInitialTop,
    kpis.totalInitialDupatta
  );

  const completionRate =
    kpis.totalDesigns > 0
      ? Math.round((kpis.completedDesigns / kpis.totalDesigns) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Editorial Eyebrow + Heading */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D82A8B]">
            <span className="h-3.5 w-0.5 bg-[#D82A8B]" />
            Production Floor
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-[0.04em] uppercase text-[#0C0F16]">
            Mill Overview
          </h1>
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

      {/* Charcoal Hero Banner */}
      <div className="rounded-xs bg-[#141414] text-white p-5 sm:p-6 border border-neutral-800">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400">
              Total Designs
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">{kpis.totalDesigns}</div>
            <div className="mt-1 text-xs text-neutral-400">
              {kpis.inProgressDesigns} active · {kpis.completedDesigns} delivered
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400">
              Top Meters
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">
              {kpis.totalInitialTop.toLocaleString()}
              <span className="text-sm font-normal text-neutral-400"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-neutral-400 tabular-nums">
              Delivered: {kpis.totalDeliveredTop.toLocaleString()} mtr
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400">
              Dupatta Meters
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">
              {kpis.totalInitialDupatta.toLocaleString()}
              <span className="text-sm font-normal text-neutral-400"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-neutral-400 tabular-nums">
              Delivered: {kpis.totalDeliveredDupatta.toLocaleString()} mtr
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-[0.15em] text-neutral-400">
              Delivery Rate
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums text-[#D82A8B]">
              {completionRate}%
            </div>
            <div className="mt-1 text-xs text-neutral-400">
              {kpis.completedDesigns} of {kpis.totalDesigns} designs finished
            </div>
          </div>
        </div>
      </div>

      {/* Stage-by-Stage Mill Flow */}
      <div className="rounded-xs border border-neutral-200 bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-0.5 bg-[#D82A8B]" />
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-[#0C0F16]">
                Stage-by-Stage Mill Flow
              </h2>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Click any stage to filter designs currently in that stage
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stageTotals.map((st, idx) => {
            const topPct = Math.round((st.topMtr / maxStageMtr) * 100);
            const dupPct = Math.round((st.dupattaMtr / maxStageMtr) * 100);
            return (
              <button
                key={st.stage}
                type="button"
                onClick={() => onFilterStage(st.stage)}
                className="group text-left rounded-xs border border-neutral-200 bg-[#F8F4F3] p-4 hover:border-[#D82A8B] hover:bg-white transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#D82A8B] tabular-nums">
                      0{idx + 1}
                    </span>
                    <StageBadge stage={st.stage} />
                  </div>
                  <span className="text-xs font-medium text-neutral-500 group-hover:text-[#D82A8B] inline-flex items-center gap-1 tabular-nums">
                    {st.activeDesignsCount} {st.activeDesignsCount === 1 ? 'design' : 'designs'}
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition" />
                  </span>
                </div>

                <div className="space-y-2 text-xs tabular-nums">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-neutral-500">Top</span>
                      <span className="font-semibold text-[#0C0F16]">
                        {st.topMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-neutral-200 overflow-hidden">
                      <div
                        className="h-full bg-[#141414]"
                        style={{ width: `${topPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-neutral-500">Dupatta</span>
                      <span className="font-semibold text-[#0C0F16]">
                        {st.dupattaMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-neutral-200 overflow-hidden">
                      <div
                        className="h-full bg-[#D82A8B]"
                        style={{ width: `${dupPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Designs */}
      <div className="rounded-xs border border-neutral-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-0.5 bg-[#D82A8B]" />
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-[#0C0F16]">
                Active Designs
              </h2>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Tap any design to open its stage flow workbench
            </p>
          </div>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1 rounded-xs border border-[#D82A8B] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#D82A8B] hover:bg-[#D82A8B] hover:text-white transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {recentDesigns.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-neutral-500 mb-3">
              No designs in the mill yet. Create your first design (e.g. #112) to get started.
            </p>
            <button
              type="button"
              onClick={onNewDesign}
              className="inline-flex items-center gap-1.5 rounded-xs bg-[#D82A8B] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create First Design
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {recentDesigns.map((design) => {
              const hasTop = design.initialTop > 0;
              const hasDupatta = design.initialDupatta > 0;
              return (
                <div
                  key={design.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F4F3]/70 transition"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-bold text-[#0C0F16] tabular-nums">
                        Design #{design.designNumber}
                      </span>
                      <StageBadge stage={design.currentStage} />
                      {design.partyName && (
                        <span className="text-xs text-neutral-500">· {design.partyName}</span>
                      )}
                    </div>

                    <div className="text-xs text-neutral-500 mt-1 tabular-nums">
                      {[
                        hasTop ? `Top ${design.initialTop} mtr` : null,
                        hasDupatta ? `Dupatta ${design.initialDupatta} mtr` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className="shrink-0 rounded-xs bg-[#141414] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#D82A8B] transition"
                  >
                    Open Flow
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
