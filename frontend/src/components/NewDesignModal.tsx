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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[1px] p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-lg sm:rounded-xs bg-white border border-neutral-200 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#141414] text-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 bg-[#D82A8B]" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.1em]">New Design Entry</h2>
              <p className="text-xs text-neutral-400">Record incoming meters to Rivaa Exports</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xs p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-xs bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                Design Number <span className="text-[#D82A8B]">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 112"
                value={designNumber}
                onChange={(e) => setDesignNumber(e.target.value)}
                className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                Received Date
              </label>
              <input
                type="date"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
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
                  className={`rounded-xs border px-2.5 py-2 text-xs font-semibold transition ${
                    designType === opt.key
                      ? 'border-[#D82A8B] bg-[#D82A8B] text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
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
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Top (meters) <span className="text-[#D82A8B]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialTop}
                  onChange={(e) => setInitialTop(e.target.value)}
                  className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#D82A8B] focus:outline-none"
                />
              </div>
            )}

            {designType !== 'TOP' && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                  Dupatta (meters) <span className="text-[#D82A8B]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialDupatta}
                  onChange={(e) => setInitialDupatta(e.target.value)}
                  className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#D82A8B] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                Party / Client (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Mahalaxmi Textiles"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                Fabric Quality (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Cotton 60x60"
                value={fabricQuality}
                onChange={(e) => setFabricQuality(e.target.value)}
                className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#D82A8B] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xs border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xs bg-[#D82A8B] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE2179] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Create Design'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
