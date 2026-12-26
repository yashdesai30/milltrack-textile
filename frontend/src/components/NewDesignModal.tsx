import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';
import { Design } from '../types';

interface NewDesignModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (design: Design) => void;
}

type DesignType = 'BOTH' | 'TOP' | 'DUPATTA';

export function NewDesignModal({ open, onClose, onCreated }: NewDesignModalProps) {
  const [designNumber, setDesignNumber] = useState('');
  const [designType, setDesignType] = useState<DesignType>('BOTH');
  const [initialTop, setInitialTop] = useState('');
  const [initialDupatta, setInitialDupatta] = useState('');
  const [partyName, setPartyName] = useState('');
  const [fabricQuality, setFabricQuality] = useState('');
  const [receivedDate, setReceivedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const top = designType === 'DUPATTA' ? 0 : parseFloat(initialTop || '0');
    const dupatta = designType === 'TOP' ? 0 : parseFloat(initialDupatta || '0');
    if (!designNumber.trim()) {
      setError('Design number is required.');
      return;
    }
    if (designType === 'BOTH' && (top <= 0 || dupatta <= 0)) {
      setError('Enter both Top and Dupatta meters greater than 0, or change Design Type.');
      return;
    }
    if (designType === 'TOP' && top <= 0) {
      setError('Enter Top meters greater than 0.');
      return;
    }
    if (designType === 'DUPATTA' && dupatta <= 0) {
      setError('Enter Dupatta meters greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const { design } = await api.createDesign({
        designNumber: designNumber.trim(),
        initialTop: top,
        initialDupatta: dupatta,
        partyName: partyName.trim() || undefined,
        fabricQuality: fabricQuality.trim() || undefined,
        receivedDate,
        notes: notes.trim() || undefined,
      });
      setDesignNumber('');
      setDesignType('BOTH');
      setInitialTop('');
      setInitialDupatta('');
      setPartyName('');
      setFabricQuality('');
      setNotes('');
      onCreated(design);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create design');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#162032]/50 backdrop-blur-[1px] p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-[#FFFDF9] border border-[#E2DDD2] shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E5E0D5] bg-[#162032] text-white px-5 py-4 rounded-t-2xl">
          <div>
            <h2 className="text-base font-bold">New Design Entry</h2>
            <p className="text-xs text-[#CBD5E1]">Record incoming meters to the mill</p>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                Design Number <span className="text-[#C2593F]">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 112"
                value={designNumber}
                onChange={(e) => setDesignNumber(e.target.value)}
                className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm focus:border-[#162032] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                Received Date
              </label>
              <input
                type="date"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm focus:border-[#162032] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C5549] mb-1.5">
              Design Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'BOTH', label: 'Both (Top & Dup)' },
                  { key: 'TOP', label: 'Top Only' },
                  { key: 'DUPATTA', label: 'Dupatta Only' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDesignType(opt.key)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                    designType === opt.key
                      ? 'border-[#162032] bg-[#162032] text-white'
                      : 'border-[#D8D0C1] bg-white text-[#5C5549] hover:bg-[#F4F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`grid gap-3.5 ${designType === 'BOTH' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {designType !== 'DUPATTA' && (
              <div>
                <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                  Top (meters) <span className="text-[#C2593F]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialTop}
                  onChange={(e) => setInitialTop(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#162032] focus:outline-none"
                />
              </div>
            )}

            {designType !== 'TOP' && (
              <div>
                <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                  Dupatta (meters) <span className="text-[#C2593F]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialDupatta}
                  onChange={(e) => setInitialDupatta(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#162032] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                Party / Client (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Mahalaxmi Textiles"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm focus:border-[#162032] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C5549] mb-1">
                Fabric Quality (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Cotton 60x60"
                value={fabricQuality}
                onChange={(e) => setFabricQuality(e.target.value)}
                className="w-full rounded-lg border border-[#D8D0C1] bg-white px-3 py-2 text-sm focus:border-[#162032] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C5549] mb-1">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              {submitting ? 'Saving...' : 'Create Design'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
