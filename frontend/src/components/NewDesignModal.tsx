import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { Design } from '../types';

interface NewDesignModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (design: Design) => void;
}

type DesignType = 'BOTH' | 'TOP' | 'DUPATTA';
type EntryMode = 'SINGLE' | 'LOTS' | 'COLOURWAYS';

interface LotDraft {
  lotNumber: string;
  top: string;
  dupatta: string;
}

interface ColourwayDraft {
  colNo: string;
  top: string;
  dupatta: string;
}

export function NewDesignModal({ open, onClose, onCreated }: NewDesignModalProps) {
  const [designNumber, setDesignNumber] = useState('');
  const [designType, setDesignType] = useState<DesignType>('BOTH');
  const [entryMode, setEntryMode] = useState<EntryMode>('LOTS');
  const [lots, setLots] = useState<LotDraft[]>([
    { lotNumber: 'Lot 1', top: '', dupatta: '' },
  ]);
  const [colourways, setColourways] = useState<ColourwayDraft[]>([
    { colNo: 'A', top: '', dupatta: '' },
  ]);
  const [initialTop, setInitialTop] = useState('');
  const [initialDupatta, setInitialDupatta] = useState('');
  const [partyName, setPartyName] = useState('');
  const [fabricQuality, setFabricQuality] = useState('');
  const [receivedDate, setReceivedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const computedLotTop = lots.reduce(
    (sum, l) => sum + (designType === 'DUPATTA' ? 0 : parseFloat(l.top || '0') || 0),
    0
  );
  const computedLotDupatta = lots.reduce(
    (sum, l) => sum + (designType === 'TOP' ? 0 : parseFloat(l.dupatta || '0') || 0),
    0
  );

  const computedCwTop = colourways.reduce(
    (sum, c) => sum + (designType === 'DUPATTA' ? 0 : parseFloat(c.top || '0') || 0),
    0
  );
  const computedCwDupatta = colourways.reduce(
    (sum, c) => sum + (designType === 'TOP' ? 0 : parseFloat(c.dupatta || '0') || 0),
    0
  );

  const addLotRow = () => {
    setLots((prev) => [
      ...prev,
      { lotNumber: `Lot ${prev.length + 1}`, top: '', dupatta: '' },
    ]);
  };

  const updateLotRow = (idx: number, field: keyof LotDraft, value: string) => {
    setLots((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const removeLotRow = (idx: number) => {
    setLots((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const addColourwayRow = () => {
    setColourways((prev) => [...prev, { colNo: '', top: '', dupatta: '' }]);
  };

  const updateColourwayRow = (idx: number, field: keyof ColourwayDraft, value: string) => {
    setColourways((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeColourwayRow = (idx: number) => {
    setColourways((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!designNumber.trim()) {
      setError('Design number is required.');
      return;
    }

    let top = 0;
    let dupatta = 0;
    let cleanedLots: { lotNumber: string; initialTop: number; initialDupatta: number }[] | undefined;
    let cleanedColourways: { colNo: string; initialTop: number; initialDupatta: number }[] | undefined;

    if (entryMode === 'LOTS') {
      cleanedLots = lots
        .map((l) => ({
          lotNumber: l.lotNumber.trim(),
          initialTop: designType === 'DUPATTA' ? 0 : parseFloat(l.top || '0') || 0,
          initialDupatta: designType === 'TOP' ? 0 : parseFloat(l.dupatta || '0') || 0,
        }))
        .filter((l) => l.lotNumber || l.initialTop > 0 || l.initialDupatta > 0);

      if (cleanedLots.length === 0) {
        setError('Add at least one lot.');
        return;
      }
      if (cleanedLots.some((l) => !l.lotNumber)) {
        setError('Every lot needs a Lot Number (e.g. Lot 1, Lot 2).');
        return;
      }
      if (cleanedLots.some((l) => l.initialTop <= 0 && l.initialDupatta <= 0)) {
        setError('Each lot must have Top or Dupatta meters greater than 0.');
        return;
      }

      top = cleanedLots.reduce((sum, l) => sum + l.initialTop, 0);
      dupatta = cleanedLots.reduce((sum, l) => sum + l.initialDupatta, 0);
    } else if (entryMode === 'COLOURWAYS') {
      cleanedColourways = colourways
        .map((c) => ({
          colNo: c.colNo.trim(),
          initialTop: designType === 'DUPATTA' ? 0 : parseFloat(c.top || '0') || 0,
          initialDupatta: designType === 'TOP' ? 0 : parseFloat(c.dupatta || '0') || 0,
        }))
        .filter((c) => c.colNo || c.initialTop > 0 || c.initialDupatta > 0);

      if (cleanedColourways.length === 0) {
        setError('Add at least one colourway row.');
        return;
      }
      if (cleanedColourways.some((c) => !c.colNo)) {
        setError('Every colourway row needs a COL. NO (e.g. J, K, I).');
        return;
      }
      if (cleanedColourways.some((c) => c.initialTop <= 0 && c.initialDupatta <= 0)) {
        setError('Each colourway must have Top or Dupatta meters greater than 0.');
        return;
      }

      top = cleanedColourways.reduce((sum, c) => sum + c.initialTop, 0);
      dupatta = cleanedColourways.reduce((sum, c) => sum + c.initialDupatta, 0);
    } else {
      top = designType === 'DUPATTA' ? 0 : parseFloat(initialTop || '0');
      dupatta = designType === 'TOP' ? 0 : parseFloat(initialDupatta || '0');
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
        lots: cleanedLots,
        colourways: cleanedColourways,
      });
      setDesignNumber('');
      setDesignType('BOTH');
      setEntryMode('LOTS');
      setLots([{ lotNumber: 'Lot 1', top: '', dupatta: '' }]);
      setColourways([{ colNo: 'A', top: '', dupatta: '' }]);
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

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Entry Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'LOTS', label: 'Lots (Lot 1, 2...)' },
                  { key: 'SINGLE', label: 'Single Total' },
                  { key: 'COLOURWAYS', label: 'Colourways' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setEntryMode(opt.key)}
                  className={`rounded-xs border px-2.5 py-2 text-xs font-semibold transition ${
                    entryMode === opt.key
                      ? 'border-[#141414] bg-[#141414] text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {entryMode === 'LOTS' ? (
            <div className="space-y-2 rounded-xs border border-neutral-200 p-3 bg-neutral-50/60">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                <span>Lots ({lots.length})</span>
                <span className="tabular-nums text-[#0C0F16]">
                  Total: {designType !== 'DUPATTA' ? `${computedLotTop.toLocaleString()} Top` : ''}
                  {designType === 'BOTH' ? ' · ' : ''}
                  {designType !== 'TOP' ? `${computedLotDupatta.toLocaleString()} Dup` : ''}
                </span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {lots.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder={`Lot ${idx + 1}`}
                      value={row.lotNumber}
                      onChange={(e) => updateLotRow(idx, 'lotNumber', e.target.value)}
                      className="col-span-3 rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs font-semibold focus:border-[#D82A8B] focus:outline-none"
                    />
                    {designType !== 'DUPATTA' && (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Top (mtr)"
                        value={row.top}
                        onChange={(e) => updateLotRow(idx, 'top', e.target.value)}
                        className={`${
                          designType === 'BOTH' ? 'col-span-4' : 'col-span-8'
                        } rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none`}
                      />
                    )}
                    {designType !== 'TOP' && (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Dup (mtr)"
                        value={row.dupatta}
                        onChange={(e) => updateLotRow(idx, 'dupatta', e.target.value)}
                        className={`${
                          designType === 'BOTH' ? 'col-span-4' : 'col-span-8'
                        } rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeLotRow(idx)}
                      disabled={lots.length <= 1}
                      className="col-span-1 flex items-center justify-center rounded-xs p-1.5 text-neutral-400 hover:text-red-600 disabled:opacity-30"
                      title="Remove lot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addLotRow}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xs border border-dashed border-neutral-300 bg-white py-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:border-[#D82A8B] hover:text-[#D82A8B]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Lot
              </button>
            </div>
          ) : entryMode === 'COLOURWAYS' ? (
            <div className="space-y-2 rounded-xs border border-neutral-200 p-3 bg-neutral-50/60">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                <span>Colourways ({colourways.length})</span>
                <span className="tabular-nums text-[#0C0F16]">
                  Total: {designType !== 'DUPATTA' ? `${computedCwTop.toLocaleString()} Top` : ''}
                  {designType === 'BOTH' ? ' · ' : ''}
                  {designType !== 'TOP' ? `${computedCwDupatta.toLocaleString()} Dup` : ''}
                </span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {colourways.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="COL (e.g. J)"
                      value={row.colNo}
                      onChange={(e) => updateColourwayRow(idx, 'colNo', e.target.value)}
                      className="col-span-3 rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs font-semibold uppercase focus:border-[#D82A8B] focus:outline-none"
                    />
                    {designType !== 'DUPATTA' && (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Top"
                        value={row.top}
                        onChange={(e) => updateColourwayRow(idx, 'top', e.target.value)}
                        className={`${
                          designType === 'BOTH' ? 'col-span-4' : 'col-span-8'
                        } rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none`}
                      />
                    )}
                    {designType !== 'TOP' && (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Dupatta"
                        value={row.dupatta}
                        onChange={(e) => updateColourwayRow(idx, 'dupatta', e.target.value)}
                        className={`${
                          designType === 'BOTH' ? 'col-span-4' : 'col-span-8'
                        } rounded-xs border border-neutral-300 bg-white px-2 py-1.5 text-xs tabular-nums focus:border-[#D82A8B] focus:outline-none`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeColourwayRow(idx)}
                      disabled={colourways.length <= 1}
                      className="col-span-1 flex items-center justify-center rounded-xs p-1.5 text-neutral-400 hover:text-red-600 disabled:opacity-30"
                      title="Remove colourway"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addColourwayRow}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xs border border-dashed border-neutral-300 bg-white py-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:border-[#D82A8B] hover:text-[#D82A8B]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Colourway
              </button>
            </div>
          ) : (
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
          )}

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
