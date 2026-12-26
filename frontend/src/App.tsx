import { useCallback, useEffect, useState } from 'react';
import { LayoutGrid, List, Plus, RefreshCw } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F6F6F4] pb-20 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-1.5 rounded-full bg-zinc-900" />
              <span className="text-sm font-bold tracking-tight text-zinc-900 uppercase">
                Mill Ledger
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTab('dashboard')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition ${
                  tab === 'dashboard'
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setTab('designs')}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition ${
                  tab === 'designs'
                    ? 'bg-zinc-100 text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Design Register
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setNewDesignOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              New Design
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-6">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData()}
              className="shrink-0 rounded border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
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
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200 bg-white md:hidden">
        <div className="grid grid-cols-3 h-14">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              tab === 'dashboard' ? 'text-zinc-900' : 'text-zinc-400'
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
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-zinc-900 text-white">
              <Plus className="h-5 w-5" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('designs')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              tab === 'designs' ? 'text-zinc-900' : 'text-zinc-400'
            }`}
          >
            <List className="h-4 w-4" />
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
