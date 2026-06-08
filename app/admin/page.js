'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Shield, Users, Building2, BarChart3, CreditCard, Settings, LogOut,
  TrendingUp, AlertTriangle, FileText, DollarSign, Package, UserPlus,
  Edit3, Check, X, Loader2, Search, Filter, ChevronDown, Sun, Moon,
  Activity, PieChart, RefreshCw, Save, Trash2, Plus, Eye, EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import PasswordInput from '@/components/PasswordInput';

const fmtKSh = (n) => `KSh ${(n || 0).toLocaleString('en-KE')}`;

export default function AdminPortal() {
  const { user, logout, loading: authLoading } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [orgs, setOrgs] = useState([]);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'super_admin') { router.push('/dashboard'); return; }
    loadAll();
  }, [user, authLoading]);

  const loadAll = async () => {
    try {
      const [d, o, u, p] = await Promise.all([
        api._fetch('/api/admin/dashboard'),
        api._fetch('/api/admin/organizations'),
        api._fetch('/api/admin/users'),
        api._fetch('/api/admin/plans'),
      ]);
      setDashboard(d);
      setOrgs(o.organizations || []);
      setUsers(u.users || []);
      setPlans(p.plans || []);
    } catch (err) { toast.error('Failed to load admin data'); }
    setLoading(false);
  };

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="w-10 h-10 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
    </div>
  );

  if (!user || user.role !== 'super_admin') return null;

  const stats = dashboard?.stats || {};
  const planDist = dashboard?.plan_distribution || {};

  const tabs = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { id: 'organizations', icon: Building2, label: 'Organizations' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'plans', icon: Package, label: 'Plans & Pricing' },
    { id: 'transactions', icon: CreditCard, label: 'Transactions' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 px-6 py-3.5 flex items-center justify-between backdrop-blur-xl" style={{ background: isDark ? 'rgba(6,10,19,0.9)' : 'rgba(255,255,255,0.9)', borderBottom: '1px solid var(--glass-border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--danger), #b91c3a)' }}>
            <Shield size={17} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <span className="heading font-extrabold text-lg" style={{ color: 'var(--text)' }}>ClaimShield <span style={{ color: 'var(--danger)' }}>Admin</span></span>
            <div className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>Super Administrator Portal</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 rounded-lg" style={{ color: 'var(--text-muted)', background: 'var(--glass)' }}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => router.push('/dashboard')} className="btn-ghost text-xs">User Dashboard</button>
          <button onClick={logout} className="btn-ghost text-xs" style={{ color: 'var(--danger)' }}><LogOut size={14} /> Logout</button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Tabs */}
        <nav className="w-[220px] min-h-[calc(100vh-57px)] p-3 space-y-1 flex-shrink-0" style={{ borderRight: '1px solid var(--glass-border)', background: 'var(--sidebar-bg)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all"
              style={{ background: tab === t.id ? 'var(--sidebar-active-bg)' : 'transparent', color: tab === t.id ? 'var(--accent)' : 'var(--sidebar-text)' }}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <main className="flex-1 p-6 md:p-8">
          {tab === 'overview' && <OverviewTab stats={stats} planDist={planDist} dashboard={dashboard} />}
          {tab === 'organizations' && <OrganizationsTab orgs={orgs} reload={loadAll} />}
          {tab === 'users' && <UsersTab users={users} orgs={orgs} reload={loadAll} />}
          {tab === 'plans' && <PlansTab plans={plans} reload={loadAll} />}
          {tab === 'transactions' && <TransactionsTab dashboard={dashboard} />}
        </main>
      </div>
    </div>
  );
}

// ─── OVERVIEW TAB ───
function OverviewTab({ stats, planDist, dashboard }) {
  const cards = [
    { icon: Building2, label: 'Organizations', value: stats.total_organizations || 0, color: 'var(--accent)' },
    { icon: Users, label: 'Total Users', value: stats.total_users || 0, color: 'var(--accent)' },
    { icon: FileText, label: 'Claims Processed', value: (stats.total_claims || 0).toLocaleString(), color: 'var(--warning)' },
    { icon: AlertTriangle, label: 'Frauds Detected', value: (stats.total_scans || 0).toLocaleString(), color: 'var(--danger)' },
    { icon: DollarSign, label: 'Revenue Collected', value: fmtKSh(stats.total_revenue || 0), color: 'var(--success)' },
  ];

  return (
    <div>
      <h2 className="heading text-2xl font-bold mb-6" style={{ color: 'var(--text)' }}>System Overview</h2>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-static p-5">
            <div className="w-10 h-10 rounded-[10px] flex items-center justify-center mb-3" style={{ background: `${c.color}15`, color: c.color }}><c.icon size={20} /></div>
            <div className="text-xs uppercase tracking-[1px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{c.label}</div>
            <div className="heading text-xl font-bold" style={{ color: 'var(--text)' }}>{c.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Plan Distribution */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass-static p-6">
          <h3 className="heading text-base font-bold mb-5" style={{ color: 'var(--text)' }}>Users by Plan</h3>
          <div className="space-y-4">
            {Object.entries(planDist).map(([plan, count]) => {
              const total = Object.values(planDist).reduce((s, v) => s + v, 0) || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={plan}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium capitalize" style={{ color: 'var(--text-secondary)' }}>{plan.replace('_', ' ')}</span>
                    <span className="mono font-semibold" style={{ color: 'var(--text)' }}>{count} <span style={{ color: 'var(--text-muted)' }}>({pct}%)</span></span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--glass-border)' }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: plan === 'professional' ? 'var(--accent)' : plan === 'starter' ? 'var(--success)' : 'var(--text-muted)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-static p-6">
          <h3 className="heading text-base font-bold mb-5" style={{ color: 'var(--text)' }}>Recent Activity</h3>
          {(dashboard?.recent_organizations || []).slice(0, 5).map((o, i) => (
            <div key={o.id} className="flex items-center gap-3 py-3" style={{ borderTop: i > 0 ? '1px solid var(--glass-border)' : 'none' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-dim)' }}>
                <Building2 size={14} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{o.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</div>
              </div>
              <span className={`badge text-[9px] ${o.is_active ? 'badge-low' : 'badge-critical'}`}>{o.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ORGANIZATIONS TAB ───
function OrganizationsTab({ orgs, reload }) {
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const filtered = orgs.filter(o => {
    if (search && !o.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (planFilter !== 'all' && o.plan !== planFilter) return false;
    return true;
  });

  const toggleActive = async (org) => {
    try {
      await api._fetch(`/api/admin/organizations/${org.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !org.is_active }) });
      toast.success(`${org.name} ${org.is_active ? 'deactivated' : 'activated'}`);
      reload();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="heading text-2xl font-bold" style={{ color: 'var(--text)' }}>Organizations ({orgs.length})</h2>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[240px] glass-input px-3 py-0">
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search organizations..."
            className="bg-transparent border-none outline-none text-sm py-3 w-full" style={{ color: 'var(--text)' }} />
        </div>
        {['all', 'free_trial', 'starter', 'professional'].map(f => (
          <button key={f} onClick={() => setPlanFilter(f)}
            className={`text-xs font-semibold px-3 py-2 rounded-lg capitalize transition-all ${planFilter === f ? 'btn-primary text-xs py-2' : 'btn-secondary text-xs py-2'}`}>
            {f === 'all' ? 'All Plans' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="glass-static overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_80px_80px_80px] px-5 py-3 text-[10px] font-semibold uppercase tracking-[1px] mono" style={{ background: 'var(--table-header-bg)', color: 'var(--text-muted)' }}>
          <span>Organization</span><span>Plan</span><span>Claims Used</span><span>Users</span><span>Status</span><span>Action</span>
        </div>
        {filtered.map(o => (
          <div key={o.id} className="grid grid-cols-[2fr_1fr_1fr_80px_80px_80px] px-5 py-3.5 items-center text-sm" style={{ borderTop: '1px solid var(--glass-border)' }}>
            <div>
              <div className="font-medium" style={{ color: 'var(--text)' }}>{o.name}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.slug}</div>
            </div>
            <span className={`badge text-[10px] ${o.plan === 'professional' ? 'badge-cyan' : o.plan === 'starter' ? 'badge-low' : 'badge-medium'}`}>{o.plan}</span>
            <span className="mono" style={{ color: 'var(--text-secondary)' }}>{(o.claims_used || 0).toLocaleString()}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{o.user_count}</span>
            <span className={`badge text-[9px] ${o.is_active ? 'badge-low' : 'badge-critical'}`}>{o.is_active ? 'Active' : 'Off'}</span>
            <button onClick={() => toggleActive(o)} className="btn-ghost text-xs py-1 px-2">
              {o.is_active ? 'Disable' : 'Enable'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── USERS TAB ───
function UsersTab({ users, orgs, reload }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newRole, setNewRole] = useState('analyst');
  const [creating, setCreating] = useState(false);

  const filtered = users.filter(u => {
    if (search && !u.name?.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    return true;
  });

  const createUser = async () => {
    if (!newEmail || !newPass) return toast.error('Email and password required');
    setCreating(true);
    try {
      await api._fetch('/api/admin/users', { method: 'POST', body: JSON.stringify({ email: newEmail, name: newName, password: newPass, role: newRole }) });
      toast.success('User created');
      setShowCreate(false); setNewEmail(''); setNewName(''); setNewPass('');
      reload();
    } catch (err) { toast.error(err.message); }
    setCreating(false);
  };

  const changeRole = async (userId, role) => {
    try {
      await api._fetch(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
      toast.success('Role updated');
      reload();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="heading text-2xl font-bold" style={{ color: 'var(--text)' }}>Users ({users.length})</h2>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary text-xs py-2.5 px-4"><UserPlus size={14} /> Add User</button>
      </div>

      {showCreate && (
        <div className="glass-static p-5 mb-5 space-y-3">
          <h3 className="heading text-sm font-bold" style={{ color: 'var(--text)' }}>Create New User</h3>
          <div className="grid grid-cols-2 gap-3">
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Name" className="glass-input text-sm" />
            <input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="Email" className="glass-input text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Password" className="glass-input text-sm" />
            <select value={newRole} onChange={e => setNewRole(e.target.value)} className="glass-input text-sm">
              <option value="super_admin">Super Admin</option>
              <option value="org_admin">Org Admin</option>
              <option value="analyst">Analyst</option>
              <option value="user">User</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={createUser} disabled={creating} className="btn-primary text-xs py-2 px-4">{creating ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Create</button>
            <button onClick={() => setShowCreate(false)} className="btn-secondary text-xs py-2 px-4"><X size={13} /> Cancel</button>
          </div>
        </div>
      )}

      <div className="flex gap-3 mb-5 flex-wrap items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[240px] glass-input px-3 py-0">
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
            className="bg-transparent border-none outline-none text-sm py-3 w-full" style={{ color: 'var(--text)' }} />
        </div>
        {['all', 'super_admin', 'org_admin', 'analyst', 'user'].map(r => (
          <button key={r} onClick={() => setRoleFilter(r)}
            className={`text-xs font-semibold px-3 py-2 rounded-lg capitalize transition-all ${roleFilter === r ? 'btn-primary text-xs py-2' : 'btn-secondary text-xs py-2'}`}>
            {r === 'all' ? 'All Roles' : r.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="glass-static overflow-hidden">
        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_80px] px-5 py-3 text-[10px] font-semibold uppercase tracking-[1px] mono" style={{ background: 'var(--table-header-bg)', color: 'var(--text-muted)' }}>
          <span>Name</span><span>Email</span><span>Organization</span><span>Role</span><span>Status</span>
        </div>
        {filtered.map(u => (
          <div key={u.id} className="grid grid-cols-[2fr_1.5fr_1fr_1fr_80px] px-5 py-3.5 items-center text-sm" style={{ borderTop: '1px solid var(--glass-border)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', color: 'var(--btn-primary-text)' }}>
                {(u.name || u.email || '?')[0].toUpperCase()}
              </div>
              <span className="font-medium truncate" style={{ color: 'var(--text)' }}>{u.name || '—'}</span>
            </div>
            <span className="mono text-xs truncate" style={{ color: 'var(--text-muted)' }}>{u.email}</span>
            <span className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{u.organization?.name || '—'}</span>
            <select value={u.role} onChange={e => changeRole(u.id, e.target.value)} className="glass-input text-xs py-1.5 px-2">
              <option value="super_admin">Super Admin</option>
              <option value="org_admin">Org Admin</option>
              <option value="analyst">Analyst</option>
              <option value="user">User</option>
            </select>
            <span className={`badge text-[9px] ${u.is_active ? 'badge-low' : 'badge-critical'}`}>{u.is_active ? 'Active' : 'Off'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PLANS & PRICING TAB ───
function PlansTab({ plans, reload }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  // Edit state
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editLimit, setEditLimit] = useState('');
  const [editFeatures, setEditFeatures] = useState('');
  const [editTrialDays, setEditTrialDays] = useState('');
  const [editActive, setEditActive] = useState(true);

  // Create state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newLimit, setNewLimit] = useState('10000');
  const [newFeatures, setNewFeatures] = useState('');
  const [newTrialDays, setNewTrialDays] = useState('0');

  const startEdit = (plan) => {
    setEditing(plan.id);
    setEditName(plan.name);
    setEditPrice(String(plan.price));
    setEditLimit(String(plan.claims_limit));
    setEditFeatures((plan.features || []).join('\n'));
    setEditTrialDays(String(plan.trial_days || 0));
    setEditActive(plan.is_active);
  };

  const savePlan = async (planId) => {
    setSaving(true);
    try {
      await api._fetch(`/api/admin/plans/${planId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName,
          price: parseFloat(editPrice) || 0,
          claims_limit: parseInt(editLimit) || 1000,
          features: editFeatures.split('\n').filter(f => f.trim()),
          trial_days: parseInt(editTrialDays) || 0,
          is_active: editActive,
        }),
      });
      toast.success('Plan updated');
      setEditing(null);
      reload();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const createPlan = async () => {
    if (!newCode || !newName) return toast.error('Code and name required');
    setSaving(true);
    try {
      await api._fetch('/api/admin/plans', {
        method: 'POST',
        body: JSON.stringify({
          code: newCode.toLowerCase().replace(/\s/g, '_'),
          name: newName,
          price: parseFloat(newPrice) || 0,
          claims_limit: parseInt(newLimit) || 10000,
          features: newFeatures.split('\n').filter(f => f.trim()),
          trial_days: parseInt(newTrialDays) || 0,
          is_active: true, sort_order: plans.length,
        }),
      });
      toast.success('Plan created');
      setShowCreate(false);
      setNewCode(''); setNewName(''); setNewPrice(''); setNewFeatures('');
      reload();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="heading text-2xl font-bold" style={{ color: 'var(--text)' }}>Plans & Pricing Configuration</h2>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary text-xs py-2.5 px-4"><Plus size={14} /> Add Plan</button>
      </div>

      {/* Create Plan Form */}
      {showCreate && (
        <div className="glass-static p-6 mb-6 space-y-4">
          <h3 className="heading text-base font-bold" style={{ color: 'var(--text)' }}>Create New Plan</h3>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Plan Code (unique)</label><input value={newCode} onChange={e => setNewCode(e.target.value)} placeholder="e.g. premium" className="glass-input text-sm" /></div>
            <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Display Name</label><input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Premium" className="glass-input text-sm" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Price (KSh/month)</label><input type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="150000" className="glass-input text-sm" /></div>
            <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Claims Limit</label><input type="number" value={newLimit} onChange={e => setNewLimit(e.target.value)} placeholder="100000" className="glass-input text-sm" /></div>
            <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Trial Days</label><input type="number" value={newTrialDays} onChange={e => setNewTrialDays(e.target.value)} placeholder="0" className="glass-input text-sm" /></div>
          </div>
          <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Features (one per line)</label><textarea value={newFeatures} onChange={e => setNewFeatures(e.target.value)} placeholder={"Full ML detection\nAI reports\nPriority support"} className="glass-input text-sm" rows={4} /></div>
          <div className="flex gap-2">
            <button onClick={createPlan} disabled={saving} className="btn-primary text-xs py-2.5 px-5">{saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Create Plan</button>
            <button onClick={() => setShowCreate(false)} className="btn-secondary text-xs py-2.5 px-5"><X size={13} /> Cancel</button>
          </div>
        </div>
      )}

      {/* Plans List */}
      <div className="space-y-4">
        {plans.map(plan => (
          <div key={plan.id} className="glass-static p-6">
            {editing === plan.id ? (
              /* Edit Mode */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="heading text-base font-bold" style={{ color: 'var(--text)' }}>Editing: {plan.code}</h3>
                  <div className="flex items-center gap-2">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Active</label>
                    <button onClick={() => setEditActive(!editActive)}
                      className="relative w-10 h-5 rounded-full transition-all" style={{ background: editActive ? 'var(--success)' : 'var(--text-dim)' }}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${editActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Name</label><input value={editName} onChange={e => setEditName(e.target.value)} className="glass-input text-sm" /></div>
                  <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Price (KSh/month)</label><input type="number" value={editPrice} onChange={e => setEditPrice(e.target.value)} className="glass-input text-sm" /></div>
                  <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Claims Limit</label><input type="number" value={editLimit} onChange={e => setEditLimit(e.target.value)} className="glass-input text-sm" /></div>
                </div>
                <div><label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Features (one per line)</label><textarea value={editFeatures} onChange={e => setEditFeatures(e.target.value)} className="glass-input text-sm" rows={4} /></div>
                <div className="flex gap-2">
                  <button onClick={() => savePlan(plan.id)} disabled={saving} className="btn-primary text-xs py-2 px-4">{saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save</button>
                  <button onClick={() => setEditing(null)} className="btn-secondary text-xs py-2 px-4"><X size={13} /> Cancel</button>
                </div>
              </div>
            ) : (
              /* View Mode */
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="heading text-lg font-bold" style={{ color: 'var(--text)' }}>{plan.name}</h3>
                    <span className="badge text-[10px] badge-cyan">{plan.code}</span>
                    {!plan.is_active && <span className="badge text-[10px] badge-critical">Disabled</span>}
                  </div>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="heading text-2xl font-bold" style={{ color: 'var(--accent)' }}>KSh {(plan.price || 0).toLocaleString()}</span>
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>/month</span>
                    <span className="mx-3 text-xs" style={{ color: 'var(--text-dim)' }}>·</span>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{(plan.claims_limit || 0).toLocaleString()} claims</span>
                    {plan.trial_days > 0 && <><span className="mx-3 text-xs" style={{ color: 'var(--text-dim)' }}>·</span><span className="text-sm" style={{ color: 'var(--warning)' }}>{plan.trial_days}-day trial</span></>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(plan.features || []).map((f, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>{f}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => startEdit(plan)} className="btn-secondary text-xs py-2 px-4"><Edit3 size={13} /> Edit</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TRANSACTIONS TAB ───
function TransactionsTab({ dashboard }) {
  const payments = dashboard?.recent_payments || [];

  return (
    <div>
      <h2 className="heading text-2xl font-bold mb-6" style={{ color: 'var(--text)' }}>Payment Transactions</h2>

      {payments.length === 0 ? (
        <div className="glass-static p-10 text-center">
          <CreditCard size={40} style={{ color: 'var(--text-dim)' }} className="mx-auto mb-3" />
          <p style={{ color: 'var(--text-muted)' }}>No transactions yet</p>
        </div>
      ) : (
        <div className="glass-static overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] px-5 py-3 text-[10px] font-semibold uppercase tracking-[1px] mono" style={{ background: 'var(--table-header-bg)', color: 'var(--text-muted)' }}>
            <span>Date</span><span>Plan</span><span>Method</span><span>Amount</span><span>Status</span>
          </div>
          {payments.map(p => (
            <div key={p.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] px-5 py-3.5 items-center text-sm" style={{ borderTop: '1px solid var(--glass-border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{new Date(p.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span className="capitalize font-medium" style={{ color: 'var(--text)' }}>{p.plan_code?.replace('_', ' ')}</span>
              <span className="capitalize" style={{ color: 'var(--text-secondary)' }}>{p.method}</span>
              <span className="mono font-semibold" style={{ color: 'var(--success)' }}>{fmtKSh(p.amount)}</span>
              <span className={`badge text-[9px] ${p.status === 'completed' ? 'badge-low' : p.status === 'pending' ? 'badge-medium' : 'badge-critical'}`}>{p.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
