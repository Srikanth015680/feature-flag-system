import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../api';

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  const colors = type === 'success'
    ? 'bg-emerald-900 border-emerald-700 text-emerald-300'
    : 'bg-red-950 border-red-800 text-red-300';
  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg border shadow-xl text-sm font-medium ${colors}`}>
      {type === 'success'
        ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        : <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
      }
      {message}
    </div>
  );
}

function Toggle({ enabled, onChange, disabled }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${enabled ? 'bg-violet-600' : 'bg-slate-700'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

function FlagCard({ flag, onToggle, onDelete, toggling, deleting }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="p-5 transition-all border bg-slate-900 border-slate-800 rounded-xl hover:border-slate-700 group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <code className="text-violet-400 font-mono text-sm font-medium bg-violet-950/50 px-2 py-0.5 rounded">
              {flag.key}
            </code>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${flag.enabled ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}>
              {flag.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          {flag.description && (
            <p className="text-sm text-slate-400 mt-1.5">{flag.description}</p>
          )}
          <p className="mt-2 font-mono text-xs text-slate-600">{flag._id}</p>
        </div>

        <div className="flex items-center flex-shrink-0 gap-3">
          <Toggle
            enabled={flag.enabled}
            onChange={() => onToggle(flag)}
            disabled={toggling === flag._id}
          />
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onDelete(flag._id)}
                disabled={deleting === flag._id}
                className="text-xs bg-red-700 hover:bg-red-600 text-white px-2.5 py-1 rounded-lg transition-colors"
              >
                {deleting === flag._id ? '...' : 'Confirm'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-950/50 transition-colors opacity-0 group-hover:opacity-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800">
        <span className="text-xs text-slate-600">
          Created {new Date(flag.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
        {flag.updatedAt !== flag.createdAt && (
          <span className="text-xs text-slate-600">
            Updated {new Date(flag.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </div>
  );
}

function CreateFlagForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ key: '', description: '', enabled: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminAPI.createFlag(form);
      onCreated(res.data.data.flag);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create flag');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 mb-6 border bg-slate-900 border-violet-800/50 rounded-xl">
      <h3 className="mb-4 text-base font-semibold text-white">New Feature Flag</h3>
      {error && <div className="mb-4 text-sm text-red-300 bg-red-950/50 border border-red-800 px-4 py-2.5 rounded-lg">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Feature Key *</label>
            <input
              type="text"
              required
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value })}
              placeholder="e.g. dark_mode"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors text-sm font-mono"
            />
            <p className="mt-1 text-xs text-slate-600">Lowercase letters, numbers, underscores</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What does this flag control?"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Toggle enabled={form.enabled} onChange={() => setForm({ ...form, enabled: !form.enabled })} />
          <span className="text-sm text-slate-400">Enable flag immediately</span>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white transition-colors rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" /> : null}
            {loading ? 'Creating...' : 'Create Flag'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium transition-colors rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); 

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchFlags = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getFlags();
      setFlags(res.data.data.flags);
    } catch {
      showToast('Failed to load flags', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFlags(); }, [fetchFlags]);

  const handleToggle = async (flag) => {
    setToggling(flag._id);
    try {
      const res = await adminAPI.updateFlag(flag._id, { enabled: !flag.enabled });
      setFlags(flags.map((f) => f._id === flag._id ? res.data.data.flag : f));
      showToast(`"${flag.key}" ${!flag.enabled ? 'enabled' : 'disabled'}`);
    } catch {
      showToast('Failed to update flag', 'error');
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await adminAPI.deleteFlag(id);
      setFlags(flags.filter((f) => f._id !== id));
      showToast('Flag deleted');
    } catch {
      showToast('Failed to delete flag', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const handleFlagCreated = (flag) => {
    setFlags([flag, ...flags]);
    setShowForm(false);
    showToast(`Flag "${flag.key}" created!`);
  };

  const filteredFlags = flags.filter((f) => {
    const matchSearch = f.key.includes(search.toLowerCase()) || f.description?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'enabled' && f.enabled) || (filter === 'disabled' && !f.enabled);
    return matchSearch && matchFilter;
  });

  const enabledCount = flags.filter((f) => f.enabled).length;

  return (
    <div className="flex min-h-screen bg-slate-950">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

    
      <aside className="flex flex-col w-64 min-h-screen border-r bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-600">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold text-white">FlagForge</div>
              <div className="text-xs text-violet-400">Admin Panel</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <p className="px-3 mb-3 text-xs font-semibold tracking-wider uppercase text-slate-600">Workspace</p>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-violet-600/20 text-violet-400 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
            </svg>
            Feature Flags
            <span className="ml-auto bg-violet-900 text-violet-300 text-xs px-1.5 py-0.5 rounded-full">{flags.length}</span>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800">
          {user?.organization && (
            <div className="px-3 py-2 mb-3 rounded-lg bg-slate-800">
              <p className="text-xs text-slate-500 mb-0.5">Organization</p>
              <p className="text-xs font-medium truncate text-slate-300">{user.organization}</p>
            </div>
          )}
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="flex items-center justify-center flex-shrink-0 text-xs font-bold text-white rounded-full w-7 h-7 bg-violet-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs truncate text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center w-full gap-2 px-3 py-2 text-sm transition-colors rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Flags', value: flags.length, icon: '⚑', color: 'violet' },
            { label: 'Enabled', value: enabledCount, icon: '●', color: 'emerald' },
            { label: 'Disabled', value: flags.length - enabledCount, icon: '○', color: 'slate' },
          ].map((stat) => (
            <div key={stat.label} className="p-5 border bg-slate-900 border-slate-800 rounded-xl">
              <div className="mb-1 text-2xl">{stat.icon}</div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-sm text-slate-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center flex-1 gap-3">
            <div className="relative flex-1 max-w-xs">
              <svg className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search flags..."
                className="w-full py-2 pl-10 pr-4 text-sm text-white transition-colors border rounded-lg bg-slate-900 border-slate-800 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="flex gap-1 p-1 border rounded-lg bg-slate-900 border-slate-800">
              {['all', 'enabled', 'disabled'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center flex-shrink-0 gap-2 px-4 py-2 text-sm font-medium text-white transition-colors rounded-lg bg-violet-600 hover:bg-violet-500"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Flag
          </button>
        </div>

        {showForm && (
          <CreateFlagForm
            onCreated={handleFlagCreated}
            onCancel={() => setShowForm(false)}
          />
        )}

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 border-2 rounded-full border-violet-500 border-t-transparent animate-spin" />
          </div>
        ) : filteredFlags.length === 0 ? (
          <div className="py-16 text-center border bg-slate-900 rounded-xl border-slate-800">
            <div className="mb-3 text-4xl">⚑</div>
            <p className="font-medium text-slate-400">
              {flags.length === 0 ? 'No feature flags yet' : 'No flags match your search'}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {flags.length === 0 ? 'Create your first flag to get started' : 'Try adjusting your filter'}
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredFlags.map((flag) => (
              <FlagCard
                key={flag._id}
                flag={flag}
                onToggle={handleToggle}
                onDelete={handleDelete}
                toggling={toggling}
                deleting={deleting}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
