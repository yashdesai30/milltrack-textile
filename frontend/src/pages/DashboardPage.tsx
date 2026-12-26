import { Plus } from 'lucide-react';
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
      <div className="space-y-4">
        <div className="h-24 rounded-lg bg-white border border-zinc-200 animate-pulse" />
        <div className="h-64 rounded-lg bg-white border border-zinc-200 animate-pulse" />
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

  return (
    <div className="space-y-5">
      {/* Unified Summary Strip */}
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200">
          <div className="p-4">
            <div className="text-xs font-medium text-zinc-500">Total Designs</div>
            <div className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
              {kpis.totalDesigns}
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              {kpis.inProgressDesigns} active · {kpis.completedDesigns} delivered
            </div>
          </div>

          <div className="p-4">
            <div className="text-xs font-medium text-zinc-500">Top Meters (In / Deliv)</div>
            <div className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
              {kpis.totalInitialTop.toLocaleString()}
              <span className="text-sm font-normal text-zinc-400"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-zinc-500 tabular-nums">
              Delivered: {kpis.totalDeliveredTop.toLocaleString()} mtr
            </div>
          </div>

          <div className="p-4">
            <div className="text-xs font-medium text-zinc-500">Dupatta Meters (In / Deliv)</div>
            <div className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
              {kpis.totalInitialDupatta.toLocaleString()}
              <span className="text-sm font-normal text-zinc-400"> mtr</span>
            </div>
            <div className="mt-1 text-xs text-zinc-500 tabular-nums">
              Delivered: {kpis.totalDeliveredDupatta.toLocaleString()} mtr
            </div>
          </div>

          <div className="p-4">
            <div className="text-xs font-medium text-zinc-500">Completion Rate</div>
            <div className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
              {kpis.totalDesigns > 0
                ? `${Math.round((kpis.completedDesigns / kpis.totalDesigns) * 100)}%`
                : '0%'}
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              {kpis.completedDesigns} of {kpis.totalDesigns} designs finished
            </div>
          </div>
        </div>
      </div>

      {/* Stage-wise Production Table */}
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Stage-wise Mill Output</h2>
            <p className="text-xs text-zinc-500">Total meters processed at each stage</p>
          </div>
        </div>

        <div className="divide-y divide-zinc-100">
          {stageTotals.map((st) => {
            const topPct = Math.round((st.topMtr / maxStageMtr) * 100);
            const dupPct = Math.round((st.dupattaMtr / maxStageMtr) * 100);
            return (
              <button
                key={st.stage}
                type="button"
                onClick={() => onFilterStage(st.stage)}
                className="w-full text-left px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center hover:bg-zinc-50 transition"
              >
                <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2.5">
                  <StageBadge stage={st.stage} />
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {st.activeDesignsCount} {st.activeDesignsCount === 1 ? 'design' : 'designs'}
                  </span>
                </div>

                <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-500">Top</span>
                      <span className="font-medium text-zinc-900 tabular-nums">
                        {st.topMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-zinc-100 overflow-hidden">
                      <div
                        className="h-full bg-zinc-800"
                        style={{ width: `${topPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-500">Dupatta</span>
                      <span className="font-medium text-zinc-900 tabular-nums">
                        {st.dupattaMtr.toLocaleString()} mtr
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-zinc-100 overflow-hidden">
                      <div
                        className="h-full bg-teal-700"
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
      <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">Recent Designs</h2>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Design
          </button>
        </div>

        {recentDesigns.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-zinc-600 mb-3">
              No designs recorded yet. Add your first design (e.g. #112) to begin.
            </p>
            <button
              type="button"
              onClick={onNewDesign}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Design
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {recentDesigns.map((design) => (
              <div
                key={design.id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition"
              >
                <button
                  type="button"
                  onClick={() => onSelectDesign(design)}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                      #{design.designNumber}
                    </span>
                    <StageBadge stage={design.currentStage} />
                    {design.partyName && (
                      <span className="text-xs text-zinc-500">· {design.partyName}</span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5 tabular-nums truncate">
                    {[
                      design.initialTop > 0 ? `Top ${design.initialTop} mtr` : null,
                      design.initialDupatta > 0 ? `Dupatta ${design.initialDupatta} mtr` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onLogStage(design)}
                  className="shrink-0 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  + Log Stage
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
