import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { api } from '../api/client';
import { Design, Stage, STAGES } from '../types';

interface LogStageModalProps {
  design: Design | null;
  initialStage?: Stage;
  onClose: () => void;
  onUpdated: (design: Design) => void;
}

export function LogStageModal({
  design,
  initialStage,
  onClose,
  onUpdated,
}: LogStageModalProps) {
  const [stage, setStage] = useState<Stage>(initialStage ?? 'GRAY');
  const [topMtr, setTopMtr] = useState('');
  const [dupattaMtr, setDupattaMtr] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (design) {
      if (initialStage) {
        setStage(initialStage);
      } else if (design.currentStage === 'RECEIVED') {
        setStage('GRAY');
      } else {
        const idx = STAGES.findIndex((s) => s.key === design.currentStage);
        setStage(STAGES[Math.min(idx + 1, STAGES.length - 1)].key);
      }
      setTopMtr('');
      setDupattaMtr('');
      setNote('');
      setError(null);
    }
  }, [design, initialStage]);

  if (!design) return null;

  const hasTop = design.initialTop > 0;
  const hasDupatta = design.initialDupatta > 0;
  const stageSummary = design.stages.find((s) => s.stage === stage);
  const enteredTop = hasTop ? parseFloat(topMtr || '0') : 0;
  const enteredDupatta = hasDupatta ? parseFloat(dupattaMtr || '0') : 0;

  const exceedsPending =
    stageSummary &&
    ((hasTop && enteredTop > 0 && enteredTop > stageSummary.pendingTopMtr) ||
      (hasDupatta && enteredDupatta > 0 && enteredDupatta > stageSummary.pendingDupattaMtr));

  const handleFillRemaining = () => {
    if (!stageSummary) return;
    if (hasTop) {
      setTopMtr(stageSummary.pendingTopMtr > 0 ? String(stageSummary.pendingTopMtr) : '0');
    }
    if (hasDupatta) {
      setDupattaMtr(
        stageSummary.pendingDupattaMtr > 0 ? String(stageSummary.pendingDupattaMtr) : '0'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (enteredTop <= 0 && enteredDupatta <= 0) {
      setError('Enter Top or Dupatta meters greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const { design: updated } = await api.addStageLog(design.id, {
        stage,
        topMtr: enteredTop,
        dupattaMtr: enteredDupatta,
        note: note.trim() || undefined,
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log stage');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-zinc-950/40 p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-xl sm:rounded-xl bg-white border border-zinc-200 shadow-lg max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Log Stage — Design #{design.designNumber}
            </h2>
            <p className="text-xs text-zinc-500 tabular-nums">
              Initial:{' '}
              {[
                hasTop ? `${design.initialTop} mtr Top` : null,
                hasDupatta ? `${design.initialDupatta} mtr Dupatta` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Select Stage
            </label>
            <div className="grid grid-cols-3 gap-2">
              {STAGES.map((s) => {
                const active = stage === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStage(s.key)}
                    className={`rounded-md border px-3 py-2 text-xs font-medium transition ${
                      active
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {stageSummary && (
            <div className="rounded-md bg-zinc-50 border border-zinc-200 p-3 flex items-center justify-between gap-3">
              <div className="text-xs text-zinc-600 space-y-1 tabular-nums">
                <div>
                  <span className="font-medium text-zinc-800">Already in {stageSummary.label}:</span>{' '}
                  {[
                    hasTop ? `${stageSummary.topMtr} mtr Top` : null,
                    hasDupatta ? `${stageSummary.dupattaMtr} mtr Dupatta` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div>
                  <span className="font-medium text-zinc-800">Pending from prev:</span>{' '}
                  {hasTop && (
                    <span className="text-amber-700 font-semibold">
                      {stageSummary.pendingTopMtr} mtr Top
                    </span>
                  )}
                  {hasTop && hasDupatta && ' · '}
                  {hasDupatta && (
                    <span className="text-amber-700 font-semibold">
                      {stageSummary.pendingDupattaMtr} mtr Dupatta
                    </span>
                  )}
                </div>
              </div>
              {((hasTop && stageSummary.pendingTopMtr > 0) ||
                (hasDupatta && stageSummary.pendingDupattaMtr > 0)) && (
                <button
                  type="button"
                  onClick={handleFillRemaining}
                  className="shrink-0 rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  Fill Pending
                </button>
              )}
            </div>
          )}

          <div className={`grid gap-3.5 ${hasTop && hasDupatta ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {hasTop && (
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Top (meters)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 1800"
                  value={topMtr}
                  onChange={(e) => setTopMtr(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                />
              </div>
            )}

            {hasDupatta && (
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Dupatta (meters)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 1800"
                  value={dupattaMtr}
                  onChange={(e) => setDupattaMtr(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                />
              </div>
            )}
          </div>

          {exceedsPending && (
            <div className="flex items-start gap-2 rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Entered meters exceed pending meters from the previous stage. You can still save
                if this is intentional.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Note / Batch Info (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Lot 1 received on machine 2"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
