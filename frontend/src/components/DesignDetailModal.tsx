import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/45 p-0 sm:p-4">
      <div className="w-full sm:max-w-4xl rounded-t-xl sm:rounded-xl bg-white border border-zinc-200 shadow-xl max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-200 px-5 py-3.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-zinc-900 tabular-nums">
                Design #{design.designNumber}
              </h2>
              <StageBadge stage={design.currentStage} />
              {design.isFullyDelivered && (
                <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Completed
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 tabular-nums">
              <span>
                Initial:{' '}
                <strong className="text-zinc-800">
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

          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {design.notes && (
            <div className="rounded-md bg-zinc-50 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-600">
              {design.notes}
            </div>
          )}

          {/* Interactive Connected Stage Stepper */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Select a Stage in Flow
              </span>
              <span className="text-[11px] text-zinc-400">
                Tap any stage to log or inspect
              </span>
            </div>

            <div className="flex items-stretch gap-1.5 overflow-x-auto pb-2">
              {/* Received Origin Node */}
              <div className="shrink-0 w-24 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-600">Received</span>
                  <Check className="h-3 w-3 text-emerald-600" />
                </div>
                <div className="mt-2 text-[11px] text-zinc-700 tabular-nums space-y-0.5">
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
                  <React.Fragment key={st.stage}>
                    <div className="flex items-center shrink-0 text-zinc-300">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStage(st.stage);
                        setTopMtr('');
                        setDupattaMtr('');
                        setError(null);
                      }}
                      className={`shrink-0 w-28 rounded-lg border p-2.5 text-left transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-zinc-900 bg-zinc-900 text-white ring-2 ring-zinc-900/15'
                          : hasData
                            ? 'border-zinc-300 bg-white hover:border-zinc-400'
                            : hasPending
                              ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                              : 'border-dashed border-zinc-200 bg-white text-zinc-400 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[11px] font-semibold ${
                            isSelected ? 'text-white' : 'text-zinc-800'
                          }`}
                        >
                          {st.label}
                        </span>
                        {isDone && (
                          <Check
                            className={`h-3 w-3 ${
                              isSelected ? 'text-emerald-300' : 'text-emerald-600'
                            }`}
                          />
                        )}
                      </div>

                      <div
                        className={`mt-2 text-[11px] tabular-nums space-y-0.5 ${
                          isSelected ? 'text-zinc-200' : 'text-zinc-700'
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
                          className={`mt-1.5 text-[10px] font-medium tabular-nums truncate ${
                            isSelected ? 'text-amber-300' : 'text-amber-700'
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
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Inline Stage Workbench */}
          <div className="rounded-lg border border-zinc-200 bg-[#F9F9F7] p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200">
              <div className="flex items-center gap-2.5">
                <StageBadge stage={activeStage} />
                <span className="text-sm font-semibold text-zinc-900">
                  {activeStageMeta.label} Workbench
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                <span className="text-zinc-600">
                  Processed:{' '}
                  <strong className="text-zinc-900">
                    {[
                      hasTop ? `${activeSummary.topMtr} mtr Top` : null,
                      hasDupatta ? `${activeSummary.dupattaMtr} mtr Dupatta` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </strong>
                </span>
                {hasAnyPending && (
                  <span className="rounded bg-amber-100/80 border border-amber-200 px-2 py-0.5 text-amber-800 font-medium">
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

            {/* Progress Bars for Selected Stage */}
            <div className={`grid gap-3 ${hasTop && hasDupatta ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
              {hasTop && (
                <div>
                  <div className="flex justify-between text-xs mb-1 tabular-nums">
                    <span className="text-zinc-600">Top Progress</span>
                    <span className="font-medium text-zinc-900">
                      {activeSummary.topMtr} / {design.initialTop} mtr (
                      {design.initialTop > 0
                        ? Math.min(100, Math.round((activeSummary.topMtr / design.initialTop) * 100))
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-sm bg-zinc-200 overflow-hidden">
                    <div
                      className="h-full bg-zinc-800 transition-all duration-300"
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
                    <span className="text-zinc-600">Dupatta Progress</span>
                    <span className="font-medium text-zinc-900">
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
                  <div className="h-2 w-full rounded-sm bg-zinc-200 overflow-hidden">
                    <div
                      className="h-full bg-teal-700 transition-all duration-300"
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

            {/* Inline Quick-Log Form */}
            <form onSubmit={handleLogSubmit} className="space-y-3 pt-1">
              {error && (
                <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              {hasAnyPending && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-medium text-zinc-500 mr-1">Quick fill:</span>
                  <button
                    type="button"
                    onClick={() => applyFraction(1)}
                    className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                  >
                    All Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFraction(0.5)}
                    className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                  >
                    Half (50%)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFraction(0.25)}
                    className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
                  >
                    Quarter (25%)
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                {hasTop && (
                  <div className={hasDupatta ? 'sm:col-span-3' : 'sm:col-span-4'}>
                    <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                      Top (mtr)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={topMtr}
                      onChange={(e) => setTopMtr(e.target.value)}
                      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                )}

                {hasDupatta && (
                  <div className={hasTop ? 'sm:col-span-3' : 'sm:col-span-4'}>
                    <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                      Dupatta (mtr)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={dupattaMtr}
                      onChange={(e) => setDupattaMtr(e.target.value)}
                      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                )}

                <div className={hasTop && hasDupatta ? 'sm:col-span-3' : 'sm:col-span-5'}>
                  <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Machine / batch note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    {submitting ? 'Saving...' : `Log ${activeStageMeta.label}`}
                  </button>
                </div>
              </div>

              {exceedsPending && (
                <div className="flex items-start gap-2 rounded bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Entered meters exceed pending meters from the previous stage. You can still
                    save if intentional.
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* Stage Entry History */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Entry History ({visibleLogs.length})
              </h3>
              <div className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setHistoryScope('STAGE')}
                  className={`rounded px-2.5 py-1 font-medium transition ${
                    historyScope === 'STAGE'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {activeStageMeta.label} Only
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryScope('ALL')}
                  className={`rounded px-2.5 py-1 font-medium transition ${
                    historyScope === 'ALL'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  All Stages ({design.stageLogs.length})
                </button>
              </div>
            </div>

            {visibleLogs.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-200 p-5 text-center text-xs text-zinc-500">
                No entries logged for {historyScope === 'STAGE' ? activeStageMeta.label : 'this design'} yet.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 rounded-md border border-zinc-200">
                {visibleLogs.map((log) => {
                  const stageLabel =
                    STAGES.find((s) => s.key === log.stage)?.label ?? log.stage;
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap tabular-nums">
                          <span className="font-semibold text-zinc-900">{stageLabel}</span>
                          <span className="text-zinc-600">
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
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          {new Date(log.loggedAt).toLocaleString()}
                          {log.note ? ` · ${log.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === log.id}
                        onClick={() => handleDeleteLog(log.id)}
                        className="rounded p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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

        <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3 bg-zinc-50 rounded-b-xl">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Design
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-700 font-medium">Confirm delete?</span>
              <button
                type="button"
                disabled={busyId === 'design'}
                onClick={handleDeleteDesign}
                className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-zinc-300 bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
