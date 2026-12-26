import { useCallback, useEffect, useState } from 'react';
import { Factory, LayoutDashboard, Layers, Plus, RefreshCw } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-8">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">MillTrack</h1>
              <p className="text-xs text-slate-500">Textile Design &amp; Stage Manager</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('dashboard')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                tab === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setTab('designs')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                tab === 'designs'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-4 w-4" />
              Designs
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setNewDesignOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Design
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-6">
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData()}
              className="shrink-0 rounded-lg bg-white border border-red-200 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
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
            onSelectDesign={(d) => setSelectedDesign(d)}
            onLogStage={(d) => setLogTarget({ design: d })}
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
            onSelectDesign={(d) => setSelectedDesign(d)}
            onLogStage={(d) => setLogTarget({ design: d })}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white md:hidden">
        <div className="grid grid-cols-3 h-16">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium ${
              tab === 'dashboard' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => setNewDesignOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-xs font-medium text-indigo-600"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm">
              <Plus className="h-5 w-5" />
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTab('designs')}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium ${
              tab === 'designs' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Layers className="h-5 w-5" />
            Designs
          </button>
        </div>
      </nav>

      {/* Modals */}
      <NewDesignModal
        open={newDesignOpen}
        onClose={() => setNewDesignOpen(false)}
        onCreated={handleDesignCreated}
      />

      <DesignDetailModal
        design={selectedDesign}
        onClose={() => setSelectedDesign(null)}
        onOpenLogStage={(design, stage) => setLogTarget({ design, stage })}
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
