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
  }, [design?.id, initialStage]);

  if (!design) return null;

  const hasTop = design.initialTop > 0;
  const hasDupatta = design.initialDupatta > 0;
  const activeSummary = design.stages.find((s) => s.stage === activeStage)!;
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
      const { design: updated } = await api.addStageLog(design.id, {
        stage: activeStage,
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

  const visibleLogs =
    historyScope === 'STAGE'
      ? design.stageLogs.filter((l) => l.stage === activeStage)
      : design.stageLogs;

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

          {/* 7-Node Responsive Stage Grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#D82A8B]">
                Stage Pipeline (Tap any stage)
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
                  {hasTop && <div>T: {design.initialTop}</div>}
                  {hasDupatta && <div>D: {design.initialDupatta}</div>}
                </div>
              </div>

              {design.stages.map((st) => {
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
                      {activeSummary.topMtr} / {design.initialTop} mtr (
                      {design.initialTop > 0
                        ? Math.min(100, Math.round((activeSummary.topMtr / design.initialTop) * 100))
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-[#141414] transition-all duration-300"
                      style={{
                        width: `${
                          design.initialTop > 0
                            ? Math.min(
                                100,
                                Math.round((activeSummary.topMtr / design.initialTop) * 100)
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

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xs bg-[#D82A8B] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179] disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    {submitting ? 'Saving...' : `Log ${activeStageMeta.label}`}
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
