import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { api } from '../api/client';

interface LoginScreenProps {
  onSuccess: () => void;
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!password) {
      setError('Enter the mill access password.');
      return;
    }

    setSubmitting(true);
    try {
      await api.login(password);
      setPassword('');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4F3] text-[#0C0F16] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xs bg-white border border-neutral-200 shadow-xl overflow-hidden">
        <div className="bg-[#141414] text-white px-6 py-6 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-1 bg-[#D82A8B]" />
            <div>
              <div className="text-lg font-bold tracking-[0.14em] uppercase">
                Rivaa<span className="text-[#D82A8B]">.</span> Exports
              </div>
              <div className="text-xs italic text-neutral-400">
                The fabric of expression · Mill & Stage Studio
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D82A8B]">
              <span className="h-3 w-0.5 bg-[#D82A8B]" />
              Protected Workspace
            </div>
            <h1 className="mt-1 text-xl font-bold uppercase tracking-[0.04em] text-[#0C0F16]">
              Sign In
            </h1>
            <p className="mt-1 text-xs text-neutral-500">
              Enter your Rivaa Exports access password to view and update stage records.
            </p>
          </div>

          {error && (
            <div className="rounded-xs bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Access Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoFocus
                className="w-full rounded-xs border border-neutral-300 bg-[#F8F4F3] pl-9 pr-10 py-2.5 text-sm focus:border-[#D82A8B] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xs p-1 text-neutral-400 hover:text-[#0C0F16]"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xs bg-[#D82A8B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#BE2179] disabled:opacity-50 transition"
          >
            {submitting ? 'Verifying...' : 'Unlock Studio'}
          </button>

          <div className="text-[10px] text-neutral-400 text-center uppercase tracking-wider">
            Surat · Ring Road
          </div>
        </form>
      </div>
    </div>
  );
}
