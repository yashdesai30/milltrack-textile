import { useState } from 'react';
import { Calendar, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { Design, Stage, STAGES } from '../types';
import { StageBadge } from './StageBadge';

interface DesignDetailModalProps {
  design: Design | null;
  onClose: () => void;
  onOpenLogStage: (design: Design, stage?: Stage) => void;
  onUpdated: (design: Design) => void;
  onDeleted: (designId: string) => void;
}

export function DesignDetailModal({
  design,
  onClose,
  onOpenLogStage,
  onUpdated,
  onDeleted,
}: DesignDetailModalProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!design) return null;

  const hasTop = design.initialTop > 0;
  const hasDupatta = design.initialDupatta > 0;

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

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-3xl rounded-t-2xl sm:rounded-2xl bg-white shadow-xl max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900">
                Design #{design.designNumber}
              </h2>
              <StageBadge stage={design.currentStage} />
              {design.isFullyDelivered && (
                <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  Completed
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              {design.partyName && <span>Party: {design.partyName}</span>}
              {design.fabricQuality && <span>Quality: {design.fabricQuality}</span>}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(design.receivedDate).toLocaleDateString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          {/* Initial Meters Banner */}
          <div className={`grid gap-3 ${hasTop && hasDupatta ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {hasTop && (
              <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5">
                <div className="text-xs font-medium text-indigo-700">Initial Top</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {design.initialTop} <span className="text-sm font-normal text-slate-500">mtr</span>
                </div>
              </div>
            )}
            {hasDupatta && (
              <div className="rounded-xl bg-violet-50/70 border border-violet-100 p-3.5">
                <div className="text-xs font-medium text-violet-700">Initial Dupatta</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {design.initialDupatta}{' '}
                  <span className="text-sm font-normal text-slate-500">mtr</span>
                </div>
              </div>
            )}
          </div>

          {design.notes && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-600">
              {design.notes}
            </div>
          )}

          {/* 6-Stage Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Stage-by-Stage Progress</h3>
              <button
                type="button"
                onClick={() => onOpenLogStage(design)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Stage
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {design.stages.map((st) => {
                const topPct =
                  design.initialTop > 0
                    ? Math.min(100, Math.round((st.topMtr / design.initialTop) * 100))
                    : 0;
                const dupPct =
                  design.initialDupatta > 0
                    ? Math.min(100, Math.round((st.dupattaMtr / design.initialDupatta) * 100))
                    : 0;

                return (
                  <div
                    key={st.stage}
                    className="rounded-xl border border-slate-200 p-3.5 flex flex-col justify-between gap-2.5 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <StageBadge stage={st.stage} />
                      <button
                        type="button"
                        onClick={() => onOpenLogStage(design, st.stage)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        + Add
                      </button>
                    </div>

                    <div className="space-y-2 text-xs">
                      {hasTop && (
                        <div>
                          <div className="flex justify-between text-slate-700 mb-1">
                            <span>Top</span>
                            <span className="font-semibold">{st.topMtr} mtr</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-indigo-500 transition-all"
                              style={{ width: `${topPct}%` }}
                            />
                          </div>
                          {st.pendingTopMtr > 0 && (
                            <div className="mt-1 text-[11px] font-medium text-amber-700">
                              Pending: {st.pendingTopMtr} mtr
                            </div>
                          )}
                        </div>
                      )}

                      {hasDupatta && (
                        <div>
                          <div className="flex justify-between text-slate-700 mb-1">
                            <span>Dupatta</span>
                            <span className="font-semibold">{st.dupattaMtr} mtr</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-violet-500 transition-all"
                              style={{ width: `${dupPct}%` }}
                            />
                          </div>
                          {st.pendingDupattaMtr > 0 && (
                            <div className="mt-1 text-[11px] font-medium text-amber-700">
                              Pending: {st.pendingDupattaMtr} mtr
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stage Log History */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Entry History ({design.stageLogs.length})
            </h3>
            {design.stageLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No stage entries logged yet. Tap &ldquo;Log Stage&rdquo; to record Gray meters.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {design.stageLogs.map((log) => {
                  const stageLabel =
                    STAGES.find((s) => s.key === log.stage)?.label ?? log.stage;
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-900">{stageLabel}</span>
                          <span className="text-slate-600">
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
                        <div className="text-xs text-slate-400 mt-0.5">
                          {new Date(log.loggedAt).toLocaleString()}
                          {log.note ? ` · ${log.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === log.id}
                        onClick={() => handleDeleteLog(log.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3.5 bg-slate-50 rounded-b-2xl">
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
                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
