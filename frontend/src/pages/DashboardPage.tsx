import { Layers, PackageCheck, Plus, Ruler } from 'lucide-react';
import { DashboardData, Design } from '../types';
import { StageBadge } from '../components/StageBadge';

interface DashboardPageProps {
  data: DashboardData | null;
  loading: boolean;
  onNewDesign: () => void;
  onSelectDesign: (design: Design) => void;
  onLogStage: (design: Design) => void;
}

export function DashboardPage({
  data,
  loading,
  onNewDesign,
  onSelectDesign,
  onLogStage,
}: DashboardPageProps) {
  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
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
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Designs</span>
            <Layers className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.totalDesigns}</div>
          <div className="mt-1 text-xs text-slate-500">
            {kpis.inProgressDesigns} in mill · {kpis.completedDesigns} delivered
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Initial Top</span>
            <Ruler className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {kpis.totalInitialTop.toLocaleString()}{' '}
            <span className="text-sm font-normal text-slate-500">mtr</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Delivered: {kpis.totalDeliveredTop.toLocaleString()} mtr
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Initial Dupatta</span>
            <Ruler className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {kpis.totalInitialDupatta.toLocaleString()}{' '}
            <span className="text-sm font-normal text-slate-500">mtr</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Delivered: {kpis.totalDeliveredDupatta.toLocaleString()} mtr
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Delivered Designs</span>
            <PackageCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.completedDesigns}</div>
          <div className="mt-1 text-xs text-slate-500">
            {kpis.totalDesigns > 0
              ? `${Math.round((kpis.completedDesigns / kpis.totalDesigns) * 100)}% completion`
              : 'No designs yet'}
          </div>
        </div>
      </div>

      {/* Stage Pipeline Summary */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Mill Stage Pipeline</h2>
            <p className="text-xs text-slate-500">
              Cumulative Top &amp; Dupatta meters processed at each stage
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {stageTotals.map((st) => {
            const topPct = Math.round((st.topMtr / maxStageMtr) * 100);
            const dupPct = Math.round((st.dupattaMtr / maxStageMtr) * 100);
            return (
              <div
                key={st.stage}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <StageBadge stage={st.stage} />
                  <span className="text-xs text-slate-500">
                    {st.activeDesignsCount} active
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-700 mb-1">
                      <span>Top</span>
                      <span className="font-semibold">{st.topMtr.toLocaleString()} mtr</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${topPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-700 mb-1">
                      <span>Dupatta</span>
                      <span className="font-semibold">{st.dupattaMtr.toLocaleString()} mtr</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${dupPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Designs */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Designs</h2>
          <button
            type="button"
            onClick={onNewDesign}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New Design
          </button>
        </div>

        {recentDesigns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No designs in the mill yet. Add your first design (e.g., Design #112) to start tracking.
            </p>
            <button
              type="button"
              onClick={onNewDesign}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add First Design
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentDesigns.map((design) => (
              <div
                key={design.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <button
                  type="button"
                  onClick={() => onSelectDesign(design)}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-900">
                      Design #{design.designNumber}
                    </span>
                    <StageBadge stage={design.currentStage} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    Initial:{' '}
                    {[
                      design.initialTop > 0 ? `${design.initialTop} mtr Top` : null,
                      design.initialDupatta > 0 ? `${design.initialDupatta} mtr Dupatta` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    {design.partyName ? ` · ${design.partyName}` : ''}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onLogStage(design)}
                  className="shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
