import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../api';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationId: '' });
  const [organizations, setOrganizations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [orgsLoading, setOrgsLoading] = useState(true);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const res = await adminAPI.getOrganizations();
        setOrganizations(res.data.data.organizations);
      } catch {
      } finally {
        setOrgsLoading(false);
      }
    };
    fetchOrgs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminAPI.signup(form);
      const { token, user } = res.data.data;
      login(token, user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-8 bg-slate-950">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute rounded-full top-1/3 right-1/4 w-80 h-80 bg-violet-900/15 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-white">Create Admin Account</h1>
          <p className="text-sm text-slate-400">Join your organization to manage feature flags</p>
        </div>

        <div className="p-8 border shadow-2xl bg-slate-900/80 backdrop-blur border-slate-800 rounded-2xl">
          {error && (
            <div className="px-4 py-3 mb-5 text-sm text-red-300 border border-red-800 rounded-lg bg-red-950/50">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block mb-2 text-sm font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 text-sm text-white transition-colors border bg-slate-800 border-slate-700 rounded-xl placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-slate-300">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 text-sm text-white transition-colors border bg-slate-800 border-slate-700 rounded-xl placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                placeholder="admin@company.com"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-slate-300">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 text-sm text-white transition-colors border bg-slate-800 border-slate-700 rounded-xl placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                placeholder="Min. 6 characters"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-slate-300">Organization</label>
              {orgsLoading ? (
                <div className="flex items-center h-12 px-4 border bg-slate-800 border-slate-700 rounded-xl">
                  <div className="w-4 h-4 border-2 rounded-full border-violet-500 border-t-transparent animate-spin" />
                </div>
              ) : organizations.length > 0 ? (
                <select
                  required
                  value={form.organizationId}
                  onChange={(e) => setForm({ ...form, organizationId: e.target.value })}
                  className="w-full px-4 py-3 text-sm text-white transition-colors border bg-slate-800 border-slate-700 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                >
                  <option value="">Select your organization</option>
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
                  className="w-full px-4 py-3 font-mono text-sm text-white transition-colors border bg-slate-800 border-slate-700 rounded-xl placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                  placeholder="Paste Organization ID"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center w-full gap-2 py-3 font-semibold text-white transition-colors bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900 disabled:cursor-not-allowed rounded-xl"
            >
              {loading ? <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" /> : null}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-center text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium transition-colors text-violet-400 hover:text-violet-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
