'use client';
import { useState, useEffect } from 'react';
import { User, Mail, Building2, Briefcase, Check, Copy, Key, Globe, Shield, RefreshCw, Send, Loader2, AlertTriangle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { useAuth } from '@/components/AuthContext';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [org, setOrg] = useState(user?.organization?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  // ─── Integration State ───
  const [intConfig, setIntConfig] = useState(null);
  const [intLoading, setIntLoading] = useState(true);
  const [intEnabled, setIntEnabled] = useState(false);
  const [claimUpdateUrl, setClaimUpdateUrl] = useState('');
  const [claimUpdateMethod, setClaimUpdateMethod] = useState('POST');
  const [authType, setAuthType] = useState('basic');
  const [intSaving, setIntSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState([]);

  const [copied, setCopied] = useState('');

  const initials = (user?.name || user?.email || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  // Load integration config
  useEffect(() => {
    api.getIntegrationConfig()
      .then(c => {
        setIntConfig(c);
        setIntEnabled(c.is_enabled || false);
        setClaimUpdateUrl(c.claim_update_url || '');
        setClaimUpdateMethod(c.claim_update_method || 'POST');
        setAuthType(c.auth_type || 'basic');
        setIntLoading(false);
      })
      .catch(() => setIntLoading(false));

    api.getWebhookLogs()
      .then(d => setWebhookLogs(d.logs || []))
      .catch(() => {});
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ name, phone });
      toast.success('Profile saved');
      refreshUser();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const saveIntegration = async () => {
    setIntSaving(true);
    try {
      const result = await api.saveIntegrationConfig({
        is_enabled: intEnabled,
        claim_update_url: claimUpdateUrl,
        claim_update_method: claimUpdateMethod,
        auth_type: authType,
      });
      setIntConfig(result.config);
      toast.success(intEnabled ? 'API Integration enabled & saved' : 'API Integration disabled');
    } catch (err) { toast.error(err.message); }
    setIntSaving(false);
  };

  const regenerateCreds = async () => {
    if (!confirm('Regenerate credentials? Old ones will stop working immediately.')) return;
    try {
      const result = await api.regenerateCredentials();
      setIntConfig(prev => ({ ...prev, client_id: result.client_id, client_secret: result.client_secret }));
      toast.success('Credentials regenerated');
    } catch (err) { toast.error(err.message); }
  };

  const copyText = (text, label) => {
    navigator.clipboard?.writeText(text);
    setCopied(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="max-w-3xl space-y-6">

      {/* ═══ Profile ═══ */}
      <div className="glass-static p-8">
        <h3 className="heading text-lg font-bold t-primary mb-6">Profile Settings</h3>
        <div className="flex gap-5 mb-6">
          <div className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center text-2xl font-extrabold flex-shrink-0" style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-dark))", color: "#fff" }}>{initials}</div>
          <div className="flex-1 space-y-3">
            <div><label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">Full Name</label><div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 t-muted" /><input value={name} onChange={e => setName(e.target.value)} placeholder="John Mwangi" className="glass-input w-full pl-10" /></div></div>
            <div><label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">Email</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 t-muted" /><input value={user?.email || ''} disabled className="glass-input w-full pl-10 opacity-60 cursor-not-allowed" /></div></div>
          </div>
        </div>
        <div className="space-y-3 mb-6">
          <div><label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="0712 345 678" className="glass-input w-full" /></div>
        </div>
        <button onClick={saveProfile} disabled={saving} className="btn-primary text-sm py-2.5 px-5"><Check size={14} /> {saving ? 'Saving...' : 'Save Changes'}</button>
      </div>

      {/* ═══ API Integration Configuration ═══ */}
      <div className="glass-static p-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Globe size={20} className="t-accent" />
            <h3 className="heading text-lg font-bold t-primary">API Integration</h3>
          </div>
          {/* Toggle */}
          <button
            onClick={() => { setIntEnabled(!intEnabled); }}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 ${intEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--toggle-off)]'}`}
          >
            <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300 ${intEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
          </button>
        </div>
        <p className="text-sm t-muted mb-6">
          {intEnabled
            ? 'Integration is ON — claim status updates will be forwarded to your API.'
            : 'Enable to forward claim status updates to your company\'s API. Buttons will update locally when off.'}
        </p>

        {intEnabled && (
          <div className="space-y-5 animate-fade-in">

            {/* Credentials (auto-generated) */}
            <div className="glass-static p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold t-primary flex items-center gap-2"><Key size={15} className="t-accent" /> Your API Credentials</h4>
                <button onClick={regenerateCreds} className="btn-ghost text-xs flex items-center gap-1"><RefreshCw size={12} /> Regenerate</button>
              </div>
              <p className="text-xs t-muted mb-4">Pass these in request headers for authentication. They are auto-generated for your organization.</p>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] t-dim uppercase tracking-[1px]">Client ID</label>
                  <div className="flex items-center gap-2 mt-1 p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                    <span className="mono text-xs t-secondary flex-1 truncate">{intConfig?.client_id || 'Save config to generate'}</span>
                    {intConfig?.client_id && <button onClick={() => copyText(intConfig.client_id, 'Client ID')} className="btn-ghost text-xs py-1 px-2">{copied === 'Client ID' ? <Check size={12} className="t-success" /> : <Copy size={12} />}</button>}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] t-dim uppercase tracking-[1px]">Client Secret</label>
                  <div className="flex items-center gap-2 mt-1 p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                    <span className="mono text-xs t-secondary flex-1 truncate">
                      {showSecret ? (intConfig?.client_secret || '—') : '••••••••••••••••••••••••'}
                    </span>
                    <button onClick={() => setShowSecret(!showSecret)} className="btn-ghost text-xs py-1 px-2">{showSecret ? 'Hide' : 'Show'}</button>
                    {intConfig?.client_secret && <button onClick={() => copyText(intConfig.client_secret, 'Secret')} className="btn-ghost text-xs py-1 px-2">{copied === 'Secret' ? <Check size={12} className="t-success" /> : <Copy size={12} />}</button>}
                  </div>
                </div>
              </div>
            </div>

            {/* API Endpoint Config */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">Claim Status Update URL</label>
                <input value={claimUpdateUrl} onChange={e => setClaimUpdateUrl(e.target.value)}
                  placeholder="https://your-api.com/webhooks/claim-status" className="glass-input w-full" />
                <p className="text-xs t-dim mt-1">We'll POST/PUT/PATCH to this URL whenever a claim status changes (investigate, clear, confirm fraud).</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">HTTP Method</label>
                  <select value={claimUpdateMethod} onChange={e => setClaimUpdateMethod(e.target.value)}
                    className="glass-input w-full appearance-none cursor-pointer">
                    <option value="POST" className="bg-slate-900">POST</option>
                    <option value="PUT" className="bg-slate-900">PUT</option>
                    <option value="PATCH" className="bg-slate-900">PATCH</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs t-muted mb-1.5 font-medium uppercase tracking-wide">Auth Type</label>
                  <select value={authType} onChange={e => setAuthType(e.target.value)}
                    className="glass-input w-full appearance-none cursor-pointer">
                    <option value="basic" className="bg-slate-900">Basic Auth (client_id:secret)</option>
                    <option value="bearer" className="bg-slate-900">Bearer Token (secret)</option>
                    <option value="api_key" className="bg-slate-900">API Key Header (X-API-Key)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Webhook Payload Preview */}
            <div className="glass-static p-4">
              <h4 className="text-xs t-muted uppercase tracking-[1px] mb-3">Webhook Payload Preview</h4>
              <pre className="text-xs mono t-muted leading-relaxed overflow-x-auto">{JSON.stringify({
                event: "claim_status_updated",
                timestamp: "2025-04-27T12:00:00Z",
                data: {
                  claim_id: "uuid", claim_ref: "CLM-2025-00001",
                  status: "confirmed_fraud", previous_status: "flagged",
                  patient_id: "SHA-123456789", facility_name: "Example Hospital",
                  procedure_code: "SHA-05-003", amount: 450000,
                  risk_score: 98, risk_level: "critical",
                  anomaly_type: "Age-Procedure Impossibility",
                  updated_by: "user@company.com",
                }
              }, null, 2)}</pre>
            </div>

            <button onClick={saveIntegration} disabled={intSaving} className="btn-primary text-sm py-2.5 px-5">
              {intSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {intSaving ? 'Saving...' : 'Save Integration Config'}
            </button>
          </div>
        )}

        {/* Save disabled state */}
        {!intEnabled && intConfig?.is_enabled && (
          <button onClick={saveIntegration} disabled={intSaving} className="btn-secondary text-sm py-2.5 px-5 mt-2">
            {intSaving ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
            Disable Integration
          </button>
        )}
      </div>

      {/* ═══ Webhook Logs ═══ */}
      {webhookLogs.length > 0 && (
        <div className="glass-static p-6">
          <h3 className="heading text-base font-bold t-primary mb-4 flex items-center gap-2">
            <Send size={16} className="t-accent" /> Recent Webhook Calls
          </h3>
          <div className="space-y-2">
            {webhookLogs.slice(0, 10).map(log => (
              <div key={log.id} className="flex items-center justify-between py-2.5 border-t border-white/[0.04] first:border-t-0 text-xs">
                <div className="flex items-center gap-3">
                  {log.success
                    ? <Check size={14} className="t-success" />
                    : <AlertTriangle size={14} className="t-danger" />}
                  <div>
                    <span className="t-secondary mono">{log.method} {log.url?.slice(0, 50)}</span>
                    {log.error_message && <div className="t-danger mt-0.5">{log.error_message.slice(0, 80)}</div>}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`badge text-[9px] ${log.success ? 'badge-low' : 'badge-critical'}`}>
                    {log.response_status || 'ERR'}
                  </span>
                  <div className="t-dim mt-1">{log.created_at?.slice(0, 16)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
