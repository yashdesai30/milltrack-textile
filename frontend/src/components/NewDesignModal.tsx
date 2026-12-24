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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">New Design Entry</h2>
            <p className="text-xs text-slate-500">Record incoming Top &amp; Dupatta meters</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Design Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 112"
                value={designNumber}
                onChange={(e) => setDesignNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Received Date
              </label>
              <input
                type="date"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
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
                  className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                    designType === opt.key
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`grid gap-4 ${designType === 'BOTH' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {designType !== 'DUPATTA' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Top (meters) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialTop}
                  onChange={(e) => setInitialTop(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}

            {designType !== 'TOP' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Dupatta (meters) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 2000"
                  value={initialDupatta}
                  onChange={(e) => setInitialDupatta(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Party / Client (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Mahalaxmi Textiles"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Fabric Quality (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Cotton 60x60"
                value={fabricQuality}
                onChange={(e) => setFabricQuality(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Create Design'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
