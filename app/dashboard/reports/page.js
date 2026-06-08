'use client';
import { useState } from 'react';
import { FileBarChart, Download, Calendar, Filter, Lock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { API_BASE } from '@/lib/api-client';
import { useAuth } from '@/components/AuthContext';

const REPORT_TYPES = [
  { id: 'all', label: 'All Claims Report', desc: 'Complete claims data with risk scores and status', minPlan: 'starter' },
  { id: 'fraud', label: 'Fraud Report', desc: 'Only flagged and confirmed fraud claims', minPlan: 'starter' },
  { id: 'cleared', label: 'Cleared Claims Report', desc: 'Claims cleared as legitimate or false positives', minPlan: 'starter' },
  { id: 'providers', label: 'Provider Risk Report', desc: 'Facility risk rankings and fraud concentration', minPlan: 'professional' },
  { id: 'summary', label: 'Executive Summary', desc: 'High-level overview with savings estimates', minPlan: 'professional' },
];

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'quarter', label: 'This Quarter' },
  { id: 'custom', label: 'Custom Range' },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const plan = user?.subscription?.plan || 'free_trial';
  const [reportType, setReportType] = useState('all');
  const [period, setPeriod] = useState('month');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [downloading, setDownloading] = useState(false);

  const planRank = { free_trial: 0, starter: 1, professional: 2, enterprise: 3 };
  const hasAccess = (minPlan) => (planRank[plan] || 0) >= (planRank[minPlan] || 0);

  const downloadReport = async () => {
    const selected = REPORT_TYPES.find(r => r.id === reportType);
    if (!hasAccess(selected.minPlan)) {
      toast.error(`Upgrade to ${selected.minPlan} plan to access this report`);
      return;
    }
    setDownloading(true);
    try {
      const token = localStorage.getItem('cs_token');
      const params = new URLSearchParams({ report_type: reportType, period });
      if (period === 'custom') { if (dateFrom) params.set('date_from', dateFrom); if (dateTo) params.set('date_to', dateTo); }
      const res = await fetch(`${API_BASE}/api/integration/export/claims?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `claimshield_${reportType}_${period}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      toast.success('Report downloaded');
    } catch (err) { toast.error(err.message); }
    setDownloading(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="heading text-2xl md:text-3xl font-extrabold mb-2" style={{ color: 'var(--text)' }}>Reports & <span style={{ color: 'var(--accent)' }}>Downloads</span></h2>
        <p style={{ color: 'var(--text-muted)' }} className="text-sm">Generate and download reports based on your claims data.</p>
      </div>

      {/* Report Type */}
      <div className="glass-static p-6 mb-5">
        <h3 className="heading text-base font-bold mb-4" style={{ color: 'var(--text)' }}>Select Report Type</h3>
        <div className="space-y-2">
          {REPORT_TYPES.map(r => {
            const locked = !hasAccess(r.minPlan);
            return (
              <div key={r.id} onClick={() => !locked && setReportType(r.id)}
                className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${locked ? 'opacity-50 cursor-not-allowed' : ''}`}
                style={{ background: reportType === r.id ? 'var(--accent-dim)' : 'var(--glass)', border: `1px solid ${reportType === r.id ? 'var(--accent)' : 'var(--glass-border)'}` }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: locked ? 'var(--glass)' : 'var(--accent-dim)' }}>
                  {locked ? <Lock size={18} style={{ color: 'var(--text-muted)' }} /> : <FileBarChart size={18} style={{ color: 'var(--accent)' }} />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text)' }}>
                    {r.label}
                    {locked && <span className="badge text-[9px]" style={{ background: 'var(--warning-dim)', color: 'var(--warning)' }}>{r.minPlan} plan</span>}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{r.desc}</div>
                </div>
                {reportType === r.id && !locked && <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg></div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Period Selection */}
      <div className="glass-static p-6 mb-5">
        <h3 className="heading text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}><Calendar size={18} style={{ color: 'var(--accent)' }} /> Time Period</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {PERIODS.map(p => (
            <button key={p.id} onClick={() => setPeriod(p.id)}
              className={`text-xs font-semibold px-4 py-2.5 rounded-[10px] transition-all ${period === p.id ? 'btn-primary text-xs py-2.5' : 'btn-secondary text-xs py-2.5'}`}>
              {p.label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div><label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-muted)' }}>From</label><input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="glass-input" /></div>
            <div><label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-muted)' }}>To</label><input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="glass-input" /></div>
          </div>
        )}
      </div>

      {/* Download Button */}
      <button onClick={downloadReport} disabled={downloading} className="btn-primary w-full justify-center text-base py-4">
        {downloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
        {downloading ? 'Generating Report...' : 'Download Report (Excel)'}
      </button>

      <p className="text-center text-xs mt-4" style={{ color: 'var(--text-dim)' }}>
        Reports are generated in real-time from your scanned claims data. Available in .xlsx format.
      </p>
    </div>
  );
}
