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
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#162032]/50 backdrop-blur-[1px] p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-[#162032] text-white px-5 py-4 rounded-t-2xl">
          <div>
            <h2 className="text-base font-bold">
              Log Stage — Design #{design.designNumber}
            </h2>
            <p className="text-xs text-[#CBD5E1] tabular-nums">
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
            className="rounded-lg p-1.5 text-[#CBD5E1] hover:bg-[#24324B] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#5C5549] mb-1.5">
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
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#162032] bg-[#162032] text-white'
                        : 'border-[#D8D0C1] bg-white text-[#5C5549] hover:bg-[#F4F1EA]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {stageSummary && (
            <div className="rounded-xl bg-[#F4F1EA] border border-[#E2DDD2] p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-[#5C5549] space-y-1 tabular-nums">
                <div>
                  <span className="font-semibold text-[#162032]">
                    Already in {stageSummary.label}:
                  </span>{' '}
                  {[
                    hasTop ? `${stageSummary.topMtr} mtr Top` : null,
                    hasDupatta ? `${stageSummary.dupattaMtr} mtr Dupatta` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div>
                  <span className="font-semibold text-[#162032]">Pending from prev:</span>{' '}
                  {hasTop && (
                    <span className="text-[#9A4A17] font-bold">
                      {stageSummary.pendingTopMtr} mtr Top
                    </span>
                  )}
                  {hasTop && hasDupatta && ' · '}
                  {hasDupatta && (
                    <span className="text-[#9A4A17] font-bold">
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
                  className="shrink-0 rounded-md border border-[#D8D0C1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#162032] hover:bg-[#EAE4D7]"
                >
                  Fill Pending
                </button>
              )}
            </div>
          )}

          <div className={`grid gap-3.5 ${hasTop && hasDupatta ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {hasTop && (
              <div>
                <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                  Top (meters)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 1800"
                  value={topMtr}
                  onChange={(e) => setTopMtr(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#162032] focus:outline-none"
                />
              </div>
            )}

            {hasDupatta && (
              <div>
                <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                  Dupatta (meters)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 1800"
                  value={dupattaMtr}
                  onChange={(e) => setDupattaMtr(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#162032] focus:outline-none"
                />
              </div>
            )}
          </div>

          {exceedsPending && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Entered meters exceed pending meters from the previous stage. You can still save
                if intentional.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#5C5549] mb-1">
              Note / Batch Info (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Lot 1 received on machine 2"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm focus:border-[#162032] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D8D0C1] bg-white px-4 py-2 text-xs font-semibold text-[#162032] hover:bg-[#F4F1EA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#C2593F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AE4D35] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
