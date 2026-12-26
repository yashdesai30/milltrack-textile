import { useCallback, useEffect, useState } from 'react';
import { LayoutGrid, Layers, Plus, RefreshCw } from 'lucide-react';
import { api } from './api/client';
import { DashboardData, Design, Stage } from './types';
import { DashboardPage } from './pages/DashboardPage';
import { DesignsPage } from './pages/DesignsPage';
import { NewDesignModal } from './components/NewDesignModal';
import { LogStageModal } from './components/LogStageModal';
import { DesignDetailModal } from './components/DesignDetailModal';

type Tab = 'dashboard' | 'designs';

export function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');

  const [newDesignOpen, setNewDesignOpen] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [selectedStage, setSelectedStage] = useState<Stage | undefined>(undefined);
  const [logTarget, setLogTarget] = useState<{ design: Design; stage?: Stage } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, designsRes] = await Promise.all([
        api.getDashboard(),
        api.getDesigns({ search, stage: stageFilter }),
      ]);
      setDashboard(dashRes);
      setDesigns(designsRes.designs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach backend API. Check VITE_API_URL or server status.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, stageFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleDesignUpdated = (updated: Design) => {
    setDesigns((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    if (selectedDesign?.id === updated.id) {
      setSelectedDesign(updated);
    }
    void loadData();
  };

  const handleDesignCreated = () => {
    void loadData();
  };

  const handleDesignDeleted = (id: string) => {
    setDesigns((prev) => prev.filter((d) => d.id !== id));
    void loadData();
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#162032] flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Desktop Indigo-Dye Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-[#162032] text-[#F4F1EA] border-r border-[#24324B]">
        <div className="px-5 py-6 border-b border-[#24324B]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#C2593F] flex items-center justify-center text-white font-bold text-sm">
              V
            </div>
            <div>
              <div className="text-sm font-bold tracking-wide uppercase">VastraMill</div>
              <div className="text-[11px] text-[#94A3B8]">Dyeing &amp; Print Studio</div>
            </div>
          </div>
        </div>

        <div className="p-4 flex-1 space-y-6">
          <button
            type="button"
            onClick={() => setNewDesignOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C2593F] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#AE4D35] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setTab('dashboard')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                tab === 'dashboard'
                  ? 'bg-[#24324B] text-white'
                  : 'text-[#94A3B8] hover:bg-[#1E2B41] hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              Mill Overview
            </button>

            <button
              type="button"
              onClick={() => setTab('designs')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                tab === 'designs'
                  ? 'bg-[#24324B] text-white'
                  : 'text-[#94A3B8] hover:bg-[#1E2B41] hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              Stage Register
            </button>
          </nav>

          {dashboard && (
            <div className="rounded-xl bg-[#1E2B41] border border-[#2C3C59] p-3.5 space-y-2.5 text-xs">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                Live Mill Floor
              </div>
              <div className="flex justify-between">
                <span className="text-[#CBD5E1]">Active Designs</span>
                <span className="font-bold text-white tabular-nums">
                  {dashboard.kpis.inProgressDesigns}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#CBD5E1]">Delivered</span>
                <span className="font-bold text-emerald-400 tabular-nums">
                  {dashboard.kpis.completedDesigns}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#24324B]">
          <button
            type="button"
            onClick={() => void loadData()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#2C3C59] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#1E2B41]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Mill Data
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#162032] text-white px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-6 rounded bg-[#C2593F] flex items-center justify-center text-xs font-bold">
            V
          </div>
          <span className="text-sm font-bold tracking-wide uppercase">VastraMill</span>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="rounded-md border border-[#2C3C59] p-1.5 text-[#CBD5E1]"
          title="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 md:pl-60">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-6">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void loadData()}
                className="shrink-0 rounded-md border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {tab === 'dashboard' ? (
            <DashboardPage
              data={dashboard}
              loading={loading}
              onNewDesign={() => setNewDesignOpen(true)}
              onSelectDesign={(d, stage) => {
                setSelectedDesign(d);
                setSelectedStage(stage);
              }}
              onLogStage={(d) => setLogTarget({ design: d })}
              onFilterStage={(stage) => {
                setStageFilter(stage);
                setTab('designs');
              }}
            />
          ) : (
            <DesignsPage
              designs={designs}
              loading={loading}
              search={search}
              stageFilter={stageFilter}
              onSearchChange={setSearch}
              onStageFilterChange={setStageFilter}
              onNewDesign={() => setNewDesignOpen(true)}
              onSelectDesign={(d, stage) => {
                setSelectedDesign(d);
                setSelectedStage(stage);
              }}
              onLogStage={(d) => setLogTarget({ design: d })}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Dock */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-[#DFD8CA] bg-[#FFFDF9] md:hidden">
        <div className="grid grid-cols-3 h-14">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              tab === 'dashboard' ? 'text-[#162032]' : 'text-[#8C8476]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Overview
          </button>
          <button
            type="button"
            onClick={() => setNewDesignOpen(true)}
            className="flex items-center justify-center"
          >
            <span className="inline-flex h-9 w-11 items-center justify-center rounded-lg bg-[#C2593F] text-white shadow-sm">
              <Plus className="h-5 w-5" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('designs')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              tab === 'designs' ? 'text-[#162032]' : 'text-[#8C8476]'
            }`}
          >
            <Layers className="h-4 w-4" />
            Register
          </button>
        </div>
      </nav>

      <NewDesignModal
        open={newDesignOpen}
        onClose={() => setNewDesignOpen(false)}
        onCreated={handleDesignCreated}
      />

      <DesignDetailModal
        design={selectedDesign}
        initialStage={selectedStage}
        onClose={() => {
          setSelectedDesign(null);
          setSelectedStage(undefined);
        }}
        onUpdated={handleDesignUpdated}
        onDeleted={handleDesignDeleted}
      />

      <LogStageModal
        design={logTarget?.design ?? null}
        initialStage={logTarget?.stage}
        onClose={() => setLogTarget(null)}
        onUpdated={handleDesignUpdated}
      />
    </div>
  );
}

export default App;
