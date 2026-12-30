import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { Design, Stage, STAGES } from '../types';
import { StageBadge } from './StageBadge';

interface DesignDetailModalProps {
  design: Design | null;
  initialStage?: Stage;
  onClose: () => void;
  onUpdated: (design: Design) => void;
  onDeleted: (designId: string) => void;
}

export function DesignDetailModal({
  design,
  initialStage,
  onClose,
  onUpdated,
  onDeleted,
}: DesignDetailModalProps) {
  const [activeStage, setActiveStage] = useState<Stage>('GRAY');
  const [selectedLotId, setSelectedLotId] = useState<string>('ALL');
  const [logLotId, setLogLotId] = useState<string>('');
  const [addingLot, setAddingLot] = useState(false);
  const [newLotNumber, setNewLotNumber] = useState('');
  const [newLotTop, setNewLotTop] = useState('');
  const [newLotDupatta, setNewLotDupatta] = useState('');
  const [savingLot, setSavingLot] = useState(false);
  const [selectedColourwayId, setSelectedColourwayId] = useState<string>('ALL');
  const [logColourwayId, setLogColourwayId] = useState<string>('');
  const [topMtr, setTopMtr] = useState('');
  const [dupattaMtr, setDupattaMtr] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyScope, setHistoryScope] = useState<'STAGE' | 'ALL'>('STAGE');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!design) return;
    if (initialStage) {
      setActiveStage(initialStage);
    } else if (design.currentStage === 'RECEIVED') {
      setActiveStage('GRAY');
    } else {
      const idx = STAGES.findIndex((s) => s.key === design.currentStage);
      setActiveStage(STAGES[Math.min(idx + 1, STAGES.length - 1)].key);
    }
    setTopMtr('');
    setDupattaMtr('');
    setNote('');
    setError(null);
    setConfirmDelete(false);
    setSelectedLotId('ALL');
    setLogLotId(design.lots?.[0]?.id ?? '');
    setAddingLot(false);
    setNewLotNumber(`Lot ${(design.lots?.length ?? 0) + 1}`);
    setNewLotTop('');
    setNewLotDupatta('');
    setSelectedColourwayId('ALL');
    setLogColourwayId(design.colourways?.[0]?.id ?? '');
  }, [design?.id, initialStage]);

  if (!design) return null;

  const lots = design.lots ?? [];
  const activeLot =
    selectedLotId !== 'ALL' ? lots.find((l) => l.id === selectedLotId) ?? null : null;

  const colourways = design.colourways ?? [];
  const activeColourway =
    selectedColourwayId !== 'ALL'
      ? colourways.find((c) => c.id === selectedColourwayId) ?? null
      : null;

  const displayedInitialTop = activeLot
    ? activeLot.initialTop
    : activeColourway
      ? activeColourway.initialTop
      : design.initialTop;
  const displayedInitialDupatta = activeLot
    ? activeLot.initialDupatta
    : activeColourway
      ? activeColourway.initialDupatta
      : design.initialDupatta;
  const displayedStages = activeLot
    ? activeLot.stages
    : activeColourway
      ? activeColourway.stages
      : design.stages;

  const hasTop = displayedInitialTop > 0;
  const hasDupatta = displayedInitialDupatta > 0;
  const activeSummary = displayedStages.find((s) => s.stage === activeStage)!;
  const activeStageMeta = STAGES.find((s) => s.key === activeStage)!;

  const enteredTop = hasTop ? parseFloat(topMtr || '0') : 0;
  const enteredDupatta = hasDupatta ? parseFloat(dupattaMtr || '0') : 0;

  const exceedsPending =
    (hasTop && enteredTop > 0 && enteredTop > activeSummary.pendingTopMtr) ||
    (hasDupatta && enteredDupatta > 0 && enteredDupatta > activeSummary.pendingDupattaMtr);

  const applyFraction = (fraction: number) => {
    if (hasTop) {
      const val = Math.round(activeSummary.pendingTopMtr * fraction * 100) / 100;
      setTopMtr(val > 0 ? String(val) : '0');
    }
    if (hasDupatta) {
      const val = Math.round(activeSummary.pendingDupattaMtr * fraction * 100) / 100;
      setDupattaMtr(val > 0 ? String(val) : '0');
    }
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (enteredTop <= 0 && enteredDupatta <= 0) {
      setError('Enter meters greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const targetLotId =
        lots.length > 0 ? activeLot?.id ?? (logLotId || lots[0]?.id) : undefined;
      const targetColourwayId =
        colourways.length > 0
          ? activeColourway?.id ?? (logColourwayId || colourways[0]?.id)
          : undefined;

      const { design: updated } = await api.addStageLog(design.id, {
        stage: activeStage,
        lotId: targetLotId,
        colourwayId: targetColourwayId,
        topMtr: enteredTop,
        dupattaMtr: enteredDupatta,
        note: note.trim() || undefined,
      });
      setTopMtr('');
      setDupattaMtr('');
      setNote('');
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log stage');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    setBusyId(logId);
    try {
      const { design: updated } = await api.deleteStageLog(logId);
      onUpdated(updated);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDesign = async () => {
    setBusyId('design');
    try {
      await api.deleteDesign(design.id);
      onDeleted(design.id);
      onClose();
    } finally {
      setBusyId(null);
    }
  };

  const handleAddLot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const lTop = parseFloat(newLotTop || '0') || 0;
    const lDup = parseFloat(newLotDupatta || '0') || 0;
    if (!newLotNumber.trim()) {
      setError('Lot number is required.');
      return;
    }
    if (lTop <= 0 && lDup <= 0) {
      setError('Enter Top or Dupatta meters greater than 0 for the new lot.');
      return;
    }
    setSavingLot(true);
    try {
      const { design: updated } = await api.addLot(design.id, {
        lotNumber: newLotNumber.trim(),
        initialTop: lTop,
        initialDupatta: lDup,
      });
      setAddingLot(false);
      setNewLotNumber(`Lot ${(updated.lots?.length ?? 0) + 1}`);
      setNewLotTop('');
      setNewLotDupatta('');
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add lot');
    } finally {
      setSavingLot(false);
    }
  };

  const scopedLogs = activeLot
    ? design.stageLogs.filter((l) => l.lotId === activeLot.id)
    : activeColourway
      ? design.stageLogs.filter((l) => l.colourwayId === activeColourway.id)
      : design.stageLogs;

  const visibleLogs =
    historyScope === 'STAGE'
      ? scopedLogs.filter((l) => l.stage === activeStage)
      : scopedLogs;

  const hasAnyPending =
    (hasTop && activeSummary.pendingTopMtr > 0) ||
    (hasDupatta && activeSummary.pendingDupattaMtr > 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[1px]">
      <div className="w-full sm:max-w-3xl bg-white h-full flex flex-col border-l border-neutral-200 shadow-2xl">
        {/* Charcoal Header with Magenta Accent */}
        <div className="flex items-start justify-between border-b border-neutral-800 bg-[#141414] text-white px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 h-8 w-1 bg-[#D82A8B]" />
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-bold uppercase tracking-wider tabular-nums">
                  Design #{design.designNumber}
                </h2>
                <StageBadge stage={design.currentStage} />
                {design.isFullyDelivered && (
                  <span className="inline-flex items-center rounded-xs border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                    Completed
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400 tabular-nums">
                <span>
                  Initial:{' '}
                  <strong className="text-white">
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
                <span className="inline-flex items-center gap-1">
                  · <Calendar className="h-3 w-3" />
                  {new Date(design.receivedDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xs p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[#F8F4F3]/40">
          {design.notes && (
            <div className="rounded-xs bg-[#F8F4F3] border border-neutral-200 px-4 py-2.5 text-xs text-neutral-600">
              {design.notes}
            </div>
          )}

          <div className="rounded-xs border border-neutral-200 bg-white p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D82A8B]">
                Lots ({lots.length}) · {lots.length > 0 ? 'Filter & Log by Lot' : 'Single-Entry Design'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewLotNumber(`Lot ${lots.length === 0 && (design.initialTop > 0 || design.initialDupatta > 0) ? 2 : lots.length + 1}`);
                  setAddingLot((v) => !v);
                }}
                className="inline-flex items-center gap-1 rounded-xs border border-neutral-300 bg-[#F8F4F3] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0C0F16] hover:border-[#D82A8B] hover:text-[#D82A8B]"
              >
                <Plus className="h-3 w-3" />
                {addingLot ? 'Cancel' : 'Add Lot'}
              </button>
            </div>

            {lots.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLotId('ALL');
                    setTopMtr('');
                    setDupattaMtr('');
                  }}
                  className={`rounded-xs px-2.5 py-1.5 text-xs font-semibold transition ${
                    selectedLotId === 'ALL'
                      ? 'bg-[#141414] text-white'
                      : 'border border-neutral-200 bg-[#F8F4F3] text-neutral-700 hover:border-[#D82A8B]'
                  }`}
                >
                  All Lots ({lots.length})
                </button>
                {lots.map((lot) => {
                  const isSel = selectedLotId === lot.id;
                  return (
                    <button
                      key={lot.id}
                      type="button"
                      onClick={() => {
                        setSelectedLotId(lot.id);
                        setLogLotId(lot.id);
                        setTopMtr('');
                        setDupattaMtr('');
                      }}
                      className={`rounded-xs px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                        isSel
                          ? 'bg-[#D82A8B] text-white'
                          : 'border border-neutral-200 bg-white text-[#0C0F16] hover:border-[#D82A8B]'
                      }`}
                    >
                      {lot.lotNumber}
                      <span className={`ml-1.5 text-[10px] ${isSel ? 'text-pink-100' : 'text-neutral-400'}`}>
                        {[
                          lot.initialTop > 0 ? `${lot.initialTop}T` : null,
                          lot.initialDupatta > 0 ? `${lot.initialDupatta}D` : null,
                        ]
                          .filter(Boolean)
                          .join('/')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {addingLot && (
              <form
                onSubmit={handleAddLot}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-neutral-100 items-center"
              >
                <input
                  type="text"
                  placeholder="Lot #"
                  value={newLotNumber}
                  onChange={(e) => setNewLotNumber(e.target.value)}
                  className="sm:col-span-3 rounded-xs border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#D82A8B] focus:outline-none"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Top (mtr)"
                  value={newLotTop}
                  onChange={(e) => setNewLotTop(e.target.value)}
                  className="sm:col-span-3 rounded-xs border border-neutral-300 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Dupatta (mtr)"
                  value={newLotDupatta}
                  onChange={(e) => setNewLotDupatta(e.target.value)}
                  className="sm:col-span-3 rounded-xs border border-neutral-300 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingLot}
                  className="sm:col-span-3 rounded-xs bg-[#D82A8B] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179] disabled:opacity-50"
                >
                  {savingLot ? 'Adding...' : 'Save Lot'}
                </button>
              </form>
            )}
          </div>

          {colourways.length > 0 && (
            <div className="rounded-xs border border-neutral-200 bg-white p-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#D82A8B] mb-2">
                Colourways ({colourways.length}) · Filter & Log by COL. NO
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedColourwayId('ALL');
                    setTopMtr('');
                    setDupattaMtr('');
                  }}
                  className={`rounded-xs px-2.5 py-1.5 text-xs font-semibold transition ${
                    selectedColourwayId === 'ALL'
                      ? 'bg-[#141414] text-white'
                      : 'border border-neutral-200 bg-[#F8F4F3] text-neutral-700 hover:border-[#D82A8B]'
                  }`}
                >
                  All ({colourways.length})
                </button>
                {colourways.map((cw) => {
                  const isSel = selectedColourwayId === cw.id;
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => {
                        setSelectedColourwayId(cw.id);
                        setLogColourwayId(cw.id);
                        setTopMtr('');
                        setDupattaMtr('');
                      }}
                      className={`rounded-xs px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                        isSel
                          ? 'bg-[#D82A8B] text-white'
                          : 'border border-neutral-200 bg-white text-[#0C0F16] hover:border-[#D82A8B]'
                      }`}
                    >
                      COL {cw.colNo}
                      <span className={`ml-1.5 text-[10px] ${isSel ? 'text-pink-100' : 'text-neutral-400'}`}>
                        {[
                          cw.initialTop > 0 ? `${cw.initialTop}T` : null,
                          cw.initialDupatta > 0 ? `${cw.initialDupatta}D` : null,
                        ]
                          .filter(Boolean)
                          .join('/')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7-Node Responsive Stage Grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#D82A8B]">
                Stage Pipeline{' '}
                {activeLot
                  ? `· ${activeLot.lotNumber}`
                  : activeColourway
                    ? `· COL ${activeColourway.colNo}`
                    : '(Tap any stage)'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              <div className="rounded-xs border border-neutral-200 bg-[#F8F4F3] p-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-neutral-600">
                    Received
                  </span>
                  <Check className="h-3 w-3 text-emerald-700" />
                </div>
                <div className="mt-2 text-[11px] text-[#0C0F16] tabular-nums space-y-0.5">
                  {hasTop && <div>T: {displayedInitialTop}</div>}
                  {hasDupatta && <div>D: {displayedInitialDupatta}</div>}
                </div>
              </div>

              {displayedStages.map((st) => {
                const isSelected = activeStage === st.stage;
                const hasData =
                  (hasTop && st.topMtr > 0) || (hasDupatta && st.dupattaMtr > 0);
                const hasPending =
                  (hasTop && st.pendingTopMtr > 0) || (hasDupatta && st.pendingDupattaMtr > 0);
                const isDone = hasData && !hasPending;

                return (
                  <button
                    key={st.stage}
                    type="button"
                    onClick={() => {
                      setActiveStage(st.stage);
                      setTopMtr('');
                      setDupattaMtr('');
                      setError(null);
                    }}
                    className={`rounded-xs border p-2.5 text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#D82A8B] bg-[#141414] text-white ring-1 ring-[#D82A8B]'
                        : hasData
                          ? 'border-neutral-300 bg-white hover:border-[#D82A8B]'
                          : hasPending
                            ? 'border-[#D82A8B]/40 bg-[#FDF2F8] hover:border-[#D82A8B]'
                            : 'border-dashed border-neutral-300 bg-[#F8F4F3] text-neutral-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-bold uppercase truncate ${
                          isSelected ? 'text-white' : 'text-[#0C0F16]'
                        }`}
                      >
                        {st.label}
                      </span>
                      {isDone && (
                        <Check
                          className={`h-3 w-3 shrink-0 ${
                            isSelected ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                        />
                      )}
                    </div>

                    <div
                      className={`mt-2 text-[11px] tabular-nums space-y-0.5 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-700'
                      }`}
                    >
                      {hasTop && (
                        <div className="truncate">
                          T: <strong>{st.topMtr}</strong>
                        </div>
                      )}
                      {hasDupatta && (
                        <div className="truncate">
                          D: <strong>{st.dupattaMtr}</strong>
                        </div>
                      )}
                    </div>

                    {hasPending ? (
                      <div
                        className={`mt-1.5 text-[10px] font-semibold tabular-nums truncate ${
                          isSelected ? 'text-[#F472B6]' : 'text-[#B31D70]'
                        }`}
                      >
                        Pend:{' '}
                        {hasTop && hasDupatta
                          ? `${st.pendingTopMtr}/${st.pendingDupattaMtr}`
                          : hasTop
                            ? st.pendingTopMtr
                            : st.pendingDupattaMtr}
                      </div>
                    ) : (
                      <div className="mt-1.5 text-[10px] opacity-0 select-none">—</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Stage Workbench */}
          <div className="rounded-xs border border-neutral-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-200">
              <div className="flex items-center gap-2.5">
                <StageBadge stage={activeStage} />
                <span className="text-sm font-bold uppercase tracking-wider text-[#0C0F16]">
                  {activeStageMeta.label} Workbench
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                <span className="text-neutral-500">
                  Processed:{' '}
                  <strong className="text-[#0C0F16]">
                    {[
                      hasTop ? `${activeSummary.topMtr} mtr Top` : null,
                      hasDupatta ? `${activeSummary.dupattaMtr} mtr Dupatta` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </strong>
                </span>
                {hasAnyPending && (
                  <span className="rounded-xs bg-[#FDF2F8] border border-[#F5C2DF] px-2 py-0.5 text-[#B31D70] font-semibold">
                    Pending:{' '}
                    {[
                      hasTop ? `${activeSummary.pendingTopMtr} Top` : null,
                      hasDupatta ? `${activeSummary.pendingDupattaMtr} Dup` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
              </div>
            </div>

            <div className={`grid gap-3 ${hasTop && hasDupatta ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
              {hasTop && (
                <div>
                  <div className="flex justify-between text-xs mb-1 tabular-nums">
                    <span className="text-neutral-500">Top Progress</span>
                    <span className="font-semibold text-[#0C0F16]">
                      {activeSummary.topMtr} / {displayedInitialTop} mtr (
                      {displayedInitialTop > 0
                        ? Math.min(100, Math.round((activeSummary.topMtr / displayedInitialTop) * 100))
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-[#141414] transition-all duration-300"
                      style={{
                        width: `${
                          displayedInitialTop > 0
                            ? Math.min(
                                100,
                                Math.round((activeSummary.topMtr / displayedInitialTop) * 100)
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {hasDupatta && (
                <div>
                  <div className="flex justify-between text-xs mb-1 tabular-nums">
                    <span className="text-neutral-500">Dupatta Progress</span>
                    <span className="font-semibold text-[#0C0F16]">
                      {activeSummary.dupattaMtr} / {design.initialDupatta} mtr (
                      {design.initialDupatta > 0
                        ? Math.min(
                            100,
                            Math.round((activeSummary.dupattaMtr / design.initialDupatta) * 100)
                          )
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-[#D82A8B] transition-all duration-300"
                      style={{
                        width: `${
                          design.initialDupatta > 0
                            ? Math.min(
                                100,
                                Math.round((activeSummary.dupattaMtr / design.initialDupatta) * 100)
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-3 pt-1">
              {error && (
                <div className="rounded-xs bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              {hasAnyPending && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mr-1">
                    Quick fill:
                  </span>
                  <button
                    type="button"
                    onClick={() => applyFraction(1)}
                    className="rounded-xs border border-neutral-300 bg-[#F8F4F3] px-2.5 py-1 text-[11px] font-semibold text-[#0C0F16] hover:border-[#D82A8B]"
                  >
                    All Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFraction(0.5)}
                    className="rounded-xs border border-neutral-300 bg-[#F8F4F3] px-2.5 py-1 text-[11px] font-semibold text-[#0C0F16] hover:border-[#D82A8B]"
                  >
                    Half (50%)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFraction(0.25)}
                    className="rounded-xs border border-neutral-300 bg-[#F8F4F3] px-2.5 py-1 text-[11px] font-semibold text-[#0C0F16] hover:border-[#D82A8B]"
                  >
                    Quarter (25%)
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                {hasTop && (
                  <div className={hasDupatta ? 'sm:col-span-3' : 'sm:col-span-4'}>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                      Top (mtr)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={topMtr}
                      onChange={(e) => setTopMtr(e.target.value)}
                      className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#D82A8B] focus:outline-none"
                    />
                  </div>
                )}

                {hasDupatta && (
                  <div className={hasTop ? 'sm:col-span-3' : 'sm:col-span-4'}>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                      Dupatta (mtr)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={dupattaMtr}
                      onChange={(e) => setDupattaMtr(e.target.value)}
                      className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#D82A8B] focus:outline-none"
                    />
                  </div>
                )}

                <div className={hasTop && hasDupatta ? 'sm:col-span-3' : 'sm:col-span-5'}>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Machine / batch note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3 space-y-2.5">
              {lots.length > 0 && !activeLot && (
                <div className="flex flex-wrap items-center gap-2 rounded-xs bg-[#F8F4F3] border border-neutral-200 px-3 py-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                    Log to Lot:
                  </label>
                  <select
                    value={logLotId}
                    onChange={(e) => setLogLotId(e.target.value)}
                    className="rounded-xs border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0C0F16] focus:border-[#D82A8B] focus:outline-none"
                  >
                    {lots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.lotNumber} ({lot.initialTop > 0 ? `${lot.initialTop}T` : ''}
                        {lot.initialTop > 0 && lot.initialDupatta > 0 ? ' · ' : ''}
                        {lot.initialDupatta > 0 ? `${lot.initialDupatta}D` : ''})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {colourways.length > 0 && !activeColourway && (
                <div className="flex flex-wrap items-center gap-2 rounded-xs bg-[#F8F4F3] border border-neutral-200 px-3 py-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                    Log to COL. NO:
                  </label>
                  <select
                    value={logColourwayId}
                    onChange={(e) => setLogColourwayId(e.target.value)}
                    className="rounded-xs border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0C0F16] focus:border-[#D82A8B] focus:outline-none"
                  >
                    {colourways.map((cw) => (
                      <option key={cw.id} value={cw.id}>
                        COL {cw.colNo} ({cw.initialTop > 0 ? `${cw.initialTop}T` : ''}
                        {cw.initialTop > 0 && cw.initialDupatta > 0 ? ' · ' : ''}
                        {cw.initialDupatta > 0 ? `${cw.initialDupatta}D` : ''})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xs bg-[#D82A8B] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179] disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    {submitting
                      ? 'Saving...'
                      : `Log ${activeStageMeta.label}${
                          activeLot
                            ? ` (${activeLot.lotNumber})`
                            : activeColourway
                              ? ` (COL ${activeColourway.colNo})`
                              : ''
                        }`}
                  </button>
                </div>
              </div>

              {exceedsPending && (
                <div className="flex items-start gap-2 rounded-xs bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Entered meters exceed pending meters from the previous stage. You can still
                    save if intentional.
                  </span>
                </div>
              )}
            </form>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                Entry History ({visibleLogs.length})
              </h3>
              <div className="inline-flex rounded-xs border border-neutral-300 bg-white p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setHistoryScope('STAGE')}
                  className={`rounded-xs px-2.5 py-1 font-semibold transition ${
                    historyScope === 'STAGE'
                      ? 'bg-[#141414] text-white'
                      : 'text-neutral-500 hover:text-[#0C0F16]'
                  }`}
                >
                  {activeStageMeta.label} Only
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryScope('ALL')}
                  className={`rounded-xs px-2.5 py-1 font-semibold transition ${
                    historyScope === 'ALL'
                      ? 'bg-[#141414] text-white'
                      : 'text-neutral-500 hover:text-[#0C0F16]'
                  }`}
                >
                  All Stages ({design.stageLogs.length})
                </button>
              </div>
            </div>

            {visibleLogs.length === 0 ? (
              <div className="rounded-xs border border-dashed border-neutral-300 bg-white p-6 text-center text-xs text-neutral-500">
                No entries logged for{' '}
                {historyScope === 'STAGE' ? activeStageMeta.label : 'this design'} yet.
              </div>
            ) : (
              <div className="divide-y divide-neutral-100 rounded-xs border border-neutral-200 bg-white">
                {visibleLogs.map((log) => {
                  const stageLabel =
                    STAGES.find((s) => s.key === log.stage)?.label ?? log.stage;
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap tabular-nums">
                          <span className="font-bold text-[#0C0F16]">{stageLabel}</span>
                          {log.lot?.lotNumber && (
                            <span className="rounded-xs bg-[#D82A8B] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              {log.lot.lotNumber}
                            </span>
                          )}
                          {log.colourway?.colNo && (
                            <span className="rounded-xs bg-[#141414] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              COL {log.colourway.colNo}
                            </span>
                          )}
                          <span className="text-neutral-600">
                            {hasTop && (
                              <>
                                Top: <strong>{log.topMtr}</strong> mtr
                              </>
                            )}
                            {hasTop && hasDupatta && ' · '}
                            {hasDupatta && (
                              <>
                                Dupatta: <strong>{log.dupattaMtr}</strong> mtr
                              </>
                            )}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-0.5">
                          {new Date(log.loggedAt).toLocaleString()}
                          {log.note ? ` · ${log.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === log.id}
                        onClick={() => handleDeleteLog(log.id)}
                        className="rounded-xs p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200 px-5 py-3.5 bg-[#F8F4F3]">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Design
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-700 font-semibold">Confirm delete?</span>
              <button
                type="button"
                disabled={busyId === 'design'}
                onClick={handleDeleteDesign}
                className="rounded-xs bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xs border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xs border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:bg-neutral-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
