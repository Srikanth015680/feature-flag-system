import { useState, useEffect } from 'react';
import { featureAPI } from '../api';

const STATUS = { IDLE: 'idle', LOADING: 'loading', ENABLED: 'enabled', DISABLED: 'disabled', ERROR: 'error' };

function StatusCard({ status, featureKey }) {
  if (status === STATUS.IDLE) return null;
  if (status === STATUS.LOADING) {
    return (
      <div className="flex items-center justify-center gap-3 py-8">
        <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-zinc-400 text-sm">Checking feature...</span>
      </div>
    );
  }
  if (status === STATUS.ERROR) {
    return (
      <div className="mt-6 bg-red-950/40 border border-red-800 rounded-2xl p-6 text-center">
        <div className="w-12 h-12 bg-red-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-red-300 font-medium">Check failed</p>
        <p className="text-red-500 text-sm mt-1">Please verify your Organization ID and try again</p>
      </div>
    );
  }

  const isEnabled = status === STATUS.ENABLED;
  return (
    <div className={`mt-6 rounded-2xl p-8 text-center border transition-all ${isEnabled ? 'bg-emerald-950/40 border-emerald-800' : 'bg-zinc-900 border-zinc-800'}`}>
      {/* Animated icon */}
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isEnabled ? 'bg-emerald-900/60' : 'bg-zinc-800'}`}>
        {isEnabled ? (
          <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-8 h-8 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        )}
      </div>

      <code className={`text-lg font-mono font-semibold ${isEnabled ? 'text-emerald-300' : 'text-zinc-400'}`}>
        {featureKey}
      </code>

      <div className={`mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${isEnabled ? 'bg-emerald-900 text-emerald-300 border border-emerald-700' : 'bg-zinc-800 text-zinc-400 border border-zinc-700'}`}>
        <div className={`w-2 h-2 rounded-full ${isEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'}`} />
        {isEnabled ? 'Feature is ENABLED' : 'Feature is DISABLED'}
      </div>

      <p className="mt-3 text-sm text-zinc-500">
        {isEnabled
          ? 'This feature is active for your organization.'
          : 'This feature is currently inactive for your organization.'}
      </p>
    </div>
  );
}

export default function HomePage() {
  const [organizations, setOrganizations] = useState([]);
  const [form, setForm] = useState({ organizationId: '', featureKey: '' });
  const [status, setStatus] = useState(STATUS.IDLE);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    featureAPI.getOrganizations()
      .then((res) => setOrganizations(res.data.data.organizations))
      .catch(() => {}); // silently fail
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.organizationId || !form.featureKey.trim()) return;
    setStatus(STATUS.LOADING);
    try {
      const res = await featureAPI.checkFeature({
        organizationId: form.organizationId,
        featureKey: form.featureKey.trim(),
      });
      const { enabled, featureKey } = res.data.data;
      setStatus(enabled ? STATUS.ENABLED : STATUS.DISABLED);

      // Add to history
      const org = organizations.find((o) => o._id === form.organizationId);
      setHistory((prev) => [
        {
          id: Date.now(),
          featureKey,
          enabled,
          orgName: org?.name || form.organizationId,
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 4),
      ]);
    } catch {
      setStatus(STATUS.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(6,182,212,0.08),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="relative min-h-screen flex flex-col">
        {/* Header */}
        <header className="border-b border-zinc-900 px-6 py-4">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-cyan-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </div>
              <span className="font-bold text-white">FlagForge</span>
            </div>
            <span className="text-xs text-zinc-600 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">Feature Check</span>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 flex items-start justify-center px-4 pt-12 pb-16">
          <div className="w-full max-w-lg">
            {/* Hero text */}
            <div className="text-center mb-10">
              <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
                Check a Feature Flag
              </h1>
              <p className="text-zinc-400">
                Enter your organization and a feature key to see if it's active.
              </p>
            </div>

            {/* Form Card */}
            <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 rounded-2xl p-8 shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Organization */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Organization
                  </label>
                  {organizations.length > 0 ? (
                    <select
                      required
                      value={form.organizationId}
                      onChange={(e) => setForm({ ...form, organizationId: e.target.value })}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors text-sm"
                    >
                      <option value="">Select organization</option>
                      {organizations.map((org) => (
                        <option key={org._id} value={org._id}>{org.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={form.organizationId}
                      onChange={(e) => setForm({ ...form, organizationId: e.target.value })}
                      placeholder="Paste Organization ID"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors text-sm font-mono"
                    />
                  )}
                </div>

                {/* Feature Key */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">
                    Feature Key
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 text-sm font-mono">#</span>
                    <input
                      type="text"
                      required
                      value={form.featureKey}
                      onChange={(e) => setForm({ ...form, featureKey: e.target.value })}
                      placeholder="e.g. dark_mode"
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-8 pr-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors text-sm font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={status === STATUS.LOADING}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-900 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {status === STATUS.LOADING ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                  {status === STATUS.LOADING ? 'Checking...' : 'Check Feature'}
                </button>
              </form>

              <StatusCard status={status} featureKey={form.featureKey} />
            </div>

            {/* Check History */}
            {history.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Recent Checks</h2>
                <div className="space-y-2">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 cursor-pointer hover:border-zinc-700 transition-colors"
                      onClick={() => {
                        const org = organizations.find((o) => o.name === item.orgName);
                        if (org) setForm({ organizationId: org._id, featureKey: item.featureKey });
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.enabled ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
                        <div>
                          <code className="text-xs font-mono text-zinc-300">{item.featureKey}</code>
                          <p className="text-xs text-zinc-600">{item.orgName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-medium ${item.enabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                          {item.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                        <p className="text-xs text-zinc-700">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
