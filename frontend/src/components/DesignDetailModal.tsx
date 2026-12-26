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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/40 p-0 sm:p-4">
      <div className="w-full sm:max-w-3xl rounded-t-xl sm:rounded-xl bg-white border border-zinc-200 shadow-lg max-h-[92vh] flex flex-col">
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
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
            className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          <div
            className={`grid rounded-md border border-zinc-200 bg-zinc-50 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 ${
              hasTop && hasDupatta ? 'sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {hasTop && (
              <div className="p-3.5">
                <div className="text-xs font-medium text-zinc-500">Initial Top</div>
                <div className="text-xl font-semibold text-zinc-900 mt-0.5 tabular-nums">
                  {design.initialTop}{' '}
                  <span className="text-xs font-normal text-zinc-500">mtr</span>
                </div>
              </div>
            )}
            {hasDupatta && (
              <div className="p-3.5">
                <div className="text-xs font-medium text-zinc-500">Initial Dupatta</div>
                <div className="text-xl font-semibold text-zinc-900 mt-0.5 tabular-nums">
                  {design.initialDupatta}{' '}
                  <span className="text-xs font-normal text-zinc-500">mtr</span>
                </div>
              </div>
            )}
          </div>

          {design.notes && (
            <div className="rounded-md bg-zinc-50 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-600">
              {design.notes}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Stage Progress
              </h3>
              <button
                type="button"
                onClick={() => onOpenLogStage(design)}
                className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Stage
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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
                    className="rounded-md border border-zinc-200 p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <StageBadge stage={st.stage} />
                      <button
                        type="button"
                        onClick={() => onOpenLogStage(design, st.stage)}
                        className="text-xs font-medium text-zinc-700 hover:text-zinc-900"
                      >
                        + Add
                      </button>
                    </div>

                    <div className="space-y-2 text-xs tabular-nums">
                      {hasTop && (
                        <div>
                          <div className="flex justify-between text-zinc-700 mb-1">
                            <span>Top</span>
                            <span className="font-semibold">{st.topMtr} mtr</span>
                          </div>
                          <div className="h-1.5 w-full rounded-sm bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full bg-zinc-800 transition-all"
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
                          <div className="flex justify-between text-zinc-700 mb-1">
                            <span>Dupatta</span>
                            <span className="font-semibold">{st.dupattaMtr} mtr</span>
                          </div>
                          <div className="h-1.5 w-full rounded-sm bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full bg-teal-700 transition-all"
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

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              Entry History ({design.stageLogs.length})
            </h3>
            {design.stageLogs.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-200 p-5 text-center text-xs text-zinc-500">
                No stage entries logged yet.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 rounded-md border border-zinc-200">
                {design.stageLogs.map((log) => {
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
