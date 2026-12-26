import { ArrowRight, Plus } from 'lucide-react';
import { DashboardData, Design, Stage } from '../types';
import { StageBadge } from '../components/StageBadge';

interface DashboardPageProps {
  data: DashboardData | null;
  loading: boolean;
  onNewDesign: () => void;
  onSelectDesign: (design: Design, stage?: Stage) => void;
  onLogStage: (design: Design) => void;
  onFilterStage: (stage: Stage) => void;
}

export function DashboardPage({
  data,
  loading,
  onNewDesign,
  onSelectDesign,
  onLogStage,
  onFilterStage,
}: DashboardPageProps) {
  if (loading && !data) {
    return (
      <div className="space-y-5">
        <div className="h-36 rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] animate-pulse" />
        <div className="h-64 rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] animate-pulse" />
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
      {/* Page Title */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C8476]">
            Production Floor
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#162032]">
            Mill Overview
          </h1>
        </div>
        <button
          type="button"
          onClick={onNewDesign}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35] transition"
        >
          <Plus className="h-4 w-4" />
          New Design
        </button>
      </div>

      {/* Indigo Hero Summary Banner */}
      <div className="rounded-2xl bg-[#162032] text-white p-5 sm:p-6 shadow-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Total Designs
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">{kpis.totalDesigns}</div>
            <div className="mt-1 text-xs text-[#CBD5E1]">
              {kpis.inProgressDesigns} active · {kpis.completedDesigns} delivered
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Top Meters
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">
              {kpis.totalInitialTop.toLocaleString()}
              <span className="text-sm font-normal text-[#94A3B8]"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-[#CBD5E1] tabular-nums">
              Delivered: {kpis.totalDeliveredTop.toLocaleString()} mtr
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Dupatta Meters
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums">
              {kpis.totalInitialDupatta.toLocaleString()}
              <span className="text-sm font-normal text-[#94A3B8]"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-[#CBD5E1] tabular-nums">
              Delivered: {kpis.totalDeliveredDupatta.toLocaleString()} mtr
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Delivery Rate
            </div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums text-[#E9A98E]">
              {completionRate}%
            </div>
            <div className="mt-1 text-xs text-[#CBD5E1]">
              {kpis.completedDesigns} of {kpis.totalDesigns} designs finished
            </div>
          </div>
        </div>
      </div>

      {/* 6-Stage Mill Flow Cards */}
      <div className="rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#162032]">Stage-by-Stage Mill Flow</h2>
            <p className="text-xs text-[#7A7367]">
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
                className="group text-left rounded-xl border border-[#E5E0D5] bg-[#FBF9F4] p-4 hover:border-[#162032] hover:bg-white transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#9B9385] tabular-nums">
                      0{idx + 1}
                    </span>
                    <StageBadge stage={st.stage} />
                  </div>
                  <span className="text-xs font-medium text-[#7A7367] group-hover:text-[#162032] inline-flex items-center gap-1 tabular-nums">
                    {st.activeDesignsCount} {st.activeDesignsCount === 1 ? 'design' : 'designs'}
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition" />
                  </span>
                </div>

                <div className="space-y-2 text-xs tabular-nums">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[#7A7367]">Top</span>
                      <span className="font-semibold text-[#162032]">
                        {st.topMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EAE5DA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#162032]"
                        style={{ width: `${topPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[#7A7367]">Dupatta</span>
                      <span className="font-semibold text-[#162032]">
                        {st.dupattaMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EAE5DA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C2593F]"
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

      {/* Recent Designs */}
      <div className="rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E0D5] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#162032]">Active Designs</h2>
            <p className="text-xs text-[#7A7367]">Tap any design to open its stage workbench</p>
          </div>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1 rounded-lg bg-[#162032] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#24324B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {recentDesigns.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#7A7367] mb-3">
              No designs in the mill yet. Create your first design (e.g. #112) to get started.
            </p>
            <button
              type="button"
              onClick={onNewDesign}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create First Design
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EDE8DD]">
            {recentDesigns.map((design) => {
              const hasTop = design.initialTop > 0;
              const hasDupatta = design.initialDupatta > 0;
              return (
                <div
                  key={design.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBF9F4] transition"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-bold text-[#162032] tabular-nums">
                        Design #{design.designNumber}
                      </span>
                      <StageBadge stage={design.currentStage} />
                      {design.partyName && (
                        <span className="text-xs text-[#7A7367]">· {design.partyName}</span>
                      )}
                    </div>

                    <div className="text-xs text-[#7A7367] mt-1 tabular-nums">
                      {[
                        hasTop ? `Top ${design.initialTop} mtr` : null,
                        hasDupatta ? `Dupatta ${design.initialDupatta} mtr` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDesign(design)}
                      className="rounded-lg border border-[#D8D0C1] bg-white px-3 py-1.5 text-xs font-semibold text-[#162032] hover:bg-[#F4F1EA]"
                    >
                      Open Flow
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
