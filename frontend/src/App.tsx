import { useCallback, useEffect, useState } from 'react';
import { LayoutGrid, Layers, LogOut, Plus, Printer, RefreshCw } from 'lucide-react';
import { api, getAuthToken } from './api/client';
import { DashboardData, Design, Stage } from './types';
import { DashboardPage } from './pages/DashboardPage';
import { DesignsPage } from './pages/DesignsPage';
import { PrintingPage } from './pages/PrintingPage';
import { NewDesignModal } from './components/NewDesignModal';
import { DesignDetailModal } from './components/DesignDetailModal';
import { LoginScreen } from './components/LoginScreen';

type Tab = 'dashboard' | 'designs' | 'printing';
type AuthState = 'checking' | 'locked' | 'unlocked';

export function App() {
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [authRequired, setAuthRequired] = useState(false);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [allDesigns, setAllDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');

  const [newDesignOpen, setNewDesignOpen] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [selectedStage, setSelectedStage] = useState<Stage | undefined>(undefined);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const hasActiveFilter = Boolean(search.trim()) || stageFilter !== 'ALL';
      const [dashRes, designsRes, allRes] = await Promise.all([
        api.getDashboard(),
        api.getDesigns({ search, stage: stageFilter }),
        hasActiveFilter ? api.getDesigns() : Promise.resolve(null),
      ]);
      setDashboard(dashRes);
      setDesigns(designsRes.designs);
      setAllDesigns(allRes ? allRes.designs : designsRes.designs);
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
    const verifySession = async () => {
      try {
        const status = await api.getAuthStatus();
        setAuthRequired(status.authRequired);
        if (!status.authRequired) {
          setAuthState('unlocked');
          return;
        }
        if (!getAuthToken()) {
          setAuthState('locked');
          return;
        }
        await api.checkAuth();
        setAuthState('unlocked');
      } catch {
        setAuthState('locked');
      }
    };

    void verifySession();

    const handleUnauthorized = () => {
      setAuthRequired(true);
      setAuthState('locked');
    };
    window.addEventListener('rivaa:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('rivaa:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (authState !== 'unlocked') return;
    const timer = setTimeout(() => {
      void loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [authState, loadData]);

  const handleLogout = () => {
    api.logout();
    setAuthState('locked');
  };

  if (authState === 'checking') {
    return (
      <div className="min-h-screen bg-[#F8F4F3] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-neutral-500">
        Connecting to Rivaa Studio...
      </div>
    );
  }

  if (authState === 'locked') {
    return (
      <LoginScreen
        onSuccess={() => {
          setAuthRequired(true);
          setAuthState('unlocked');
        }}
      />
    );
  }

  const handleDesignUpdated = (updated: Design) => {
    setDesigns((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setAllDesigns((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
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
    setAllDesigns((prev) => prev.filter((d) => d.id !== id));
    void loadData();
  };

  return (
    <div className="min-h-screen bg-[#F8F4F3] text-[#0C0F16] flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Desktop Charcoal Sidebar matching rivaa.in */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#141414] text-white border-r border-neutral-800">
        <div className="px-6 py-6 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 bg-[#D82A8B]" />
            <div>
              <div className="text-base font-bold tracking-[0.14em] uppercase">
                Rivaa<span className="text-[#D82A8B]">.</span>
              </div>
              <div className="text-[11px] italic text-neutral-400">
                The fabric of expression
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 flex-1 space-y-6">
          <button
            type="button"
            onClick={() => setNewDesignOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xs bg-[#D82A8B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#BE2179] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Design
          </button>

          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setTab('dashboard')}
              className={`w-full flex items-center gap-3 rounded-xs px-3 py-2.5 text-xs font-medium uppercase tracking-[0.1em] transition ${
                tab === 'dashboard'
                  ? 'bg-neutral-800 text-white border-l-2 border-[#D82A8B]'
                  : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <span className="text-[#D82A8B] font-bold">01.</span>
              Mill Overview
            </button>

            <button
              type="button"
              onClick={() => setTab('designs')}
              className={`w-full flex items-center gap-3 rounded-xs px-3 py-2.5 text-xs font-medium uppercase tracking-[0.1em] transition ${
                tab === 'designs'
                  ? 'bg-neutral-800 text-white border-l-2 border-[#D82A8B]'
                  : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <span className="text-[#D82A8B] font-bold">02.</span>
              Stage Register
            </button>

            <button
              type="button"
              onClick={() => setTab('printing')}
              className={`w-full flex items-center gap-3 rounded-xs px-3 py-2.5 text-xs font-medium uppercase tracking-[0.1em] transition ${
                tab === 'printing'
                  ? 'bg-neutral-800 text-white border-l-2 border-[#D82A8B]'
                  : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <span className="text-[#D82A8B] font-bold">03.</span>
              Printing
            </button>
          </nav>

          {dashboard && (
            <div className="rounded-xs bg-[#1C1C1C] border border-neutral-800 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-400">
                <span className="h-3 w-0.5 bg-[#D82A8B]" />
                Rivaa Exports Ltd.
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Active Designs</span>
                <span className="font-bold text-white tabular-nums">
                  {dashboard.kpis.inProgressDesigns}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Delivered</span>
                <span className="font-bold text-emerald-400 tabular-nums">
                  {dashboard.kpis.completedDesigns}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 border-t border-neutral-800 space-y-3">
          <button
            type="button"
            onClick={() => void loadData()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xs border border-neutral-700 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-neutral-300 hover:bg-neutral-900"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Data
          </button>
          {authRequired && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xs border border-neutral-800 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-neutral-400 hover:bg-neutral-900 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Studio
            </button>
          )}
          <div className="text-[10px] text-neutral-500 text-center">
            Surat · Ring Road
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#141414] text-white px-4 h-14 flex items-center justify-between border-b border-neutral-800">
        <div className="flex items-center gap-2.5">
          <div className="h-5 w-1 bg-[#D82A8B]" />
          <span className="text-sm font-bold tracking-[0.14em] uppercase">
            Rivaa<span className="text-[#D82A8B]">.</span> Exports
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="rounded-xs border border-neutral-700 p-1.5 text-neutral-300"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {authRequired && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xs border border-neutral-700 p-1.5 text-neutral-300"
              title="Lock Studio"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-6 sm:py-8">
          {error && (
            <div className="mb-5 rounded-xs bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void loadData()}
                className="shrink-0 rounded-xs border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-700"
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
              onFilterStage={(stage) => {
                setStageFilter(stage);
                setTab('designs');
              }}
            />
          ) : tab === 'designs' ? (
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
            />
          ) : (
            <PrintingPage
              designs={allDesigns}
              loading={loading}
              onSelectDesign={(d, stage) => {
                setSelectedDesign(d);
                setSelectedStage(stage);
              }}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Dock */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-neutral-200 bg-white md:hidden">
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              tab === 'dashboard' ? 'text-[#D82A8B]' : 'text-neutral-400'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Overview
          </button>
          <button
            type="button"
            onClick={() => setTab('designs')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              tab === 'designs' ? 'text-[#D82A8B]' : 'text-neutral-400'
            }`}
          >
            <Layers className="h-4 w-4" />
            Register
          </button>
          <button
            type="button"
            onClick={() => setTab('printing')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              tab === 'printing' ? 'text-[#D82A8B]' : 'text-neutral-400'
            }`}
          >
            <Printer className="h-4 w-4" />
            Printing
          </button>
          <button
            type="button"
            onClick={() => setNewDesignOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D82A8B]"
          >
            <span className="inline-flex h-6 w-8 items-center justify-center rounded-xs bg-[#D82A8B] text-white shadow-sm">
              <Plus className="h-4 w-4" />
            </span>
            New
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
    </div>
  );
}

export default App;
