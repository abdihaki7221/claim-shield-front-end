'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, AlertTriangle, Activity, CheckCircle, TrendingUp, Brain, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Link from 'next/link';
import api from '@/lib/api-client';

const fmtKSh = (n) => `KSh ${(n || 0).toLocaleString('en-KE')}`;

export default function DashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    api.getDashboard().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(loadData, []);

  const stats = data?.stats || { totalClaims: 0, totalFlagged: 0, totalAmountAtRisk: 0, totalSavings: 0 };
  const trend = data?.trendData?.length ? data.trendData : [];
  const riskDist = data?.riskDistribution || { critical: 0, high: 0, medium: 0, low: 0 };
  const recentClaims = data?.recentClaims || [];
  const hasData = stats.totalClaims > 0;

  const riskPie = [
    { name: 'Critical', value: riskDist.critical, color: '#ff3b5c' },
    { name: 'High', value: riskDist.high, color: '#ffb020' },
    { name: 'Medium', value: riskDist.medium, color: '#ffd060' },
    { name: 'Low', value: riskDist.low, color: '#00e68a' },
  ];

  const [demoLoading, setDemoLoading] = useState(false);
  const runDemo = async () => {
    setDemoLoading(true);
    try {
      await api.trainModel(500);
      await api.runDemoScan();
      loadData();
    } catch (err) { console.error(err); }
    setDemoLoading(false);
  };

  if (!hasData && !loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-3xl bg-cyan-400/10 flex items-center justify-center mb-6"><Brain size={36} className="text-cyan-400" /></div>
      <h2 className="heading text-2xl font-bold t-primary mb-2">Welcome to ClaimShield AI</h2>
      <p className="text-slate-400 max-w-md mb-8">Upload claims or run a demo scan to activate your dashboard.</p>
      <div className="flex gap-3">
        <Link href="/dashboard/upload" className="btn-primary"><ArrowRight size={16} /> Upload Claims</Link>
        <button onClick={runDemo} disabled={demoLoading} className="btn-secondary">
          {demoLoading ? <span className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /> : <Brain size={16} />}
          {demoLoading ? 'Training + Scanning...' : 'Run Demo Scan'}
        </button>
      </div>
    </div>
  );

  const cards = [
    { icon: Database, label: 'Total Claims', value: stats.totalClaims?.toLocaleString() },
    { icon: AlertTriangle, label: 'Flagged', value: stats.totalFlagged, accent: 'text-red-400' },
    { icon: Activity, label: 'Amount at Risk', value: fmtKSh(stats.totalAmountAtRisk), accent: 'text-orange-400' },
    { icon: CheckCircle, label: 'Est. Savings', value: fmtKSh(stats.totalSavings), accent: 'text-emerald-400' },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {cards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-static p-5">
            <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center mb-3 ${s.accent ? 'bg-current/10' : 'bg-cyan-400/10'}`}><s.icon size={20} className={s.accent || 'text-cyan-400'} /></div>
            <div className="text-[11px] t-muted uppercase tracking-[1px] font-medium mb-1">{s.label}</div>
            <div className={`heading text-2xl font-bold ${s.accent || 't-primary'}`}>{s.value}</div>
          </motion.div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-5 mb-7">
        <div className="lg:col-span-2 glass-static p-6">
          <h3 className="heading text-base font-bold t-primary mb-5">Claims vs Fraud Trend</h3>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trend}>
                <defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00d4ff" stopOpacity={0.25}/><stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/></linearGradient><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ff3b5c" stopOpacity={0.25}/><stop offset="95%" stopColor="#ff3b5c" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" /><XAxis dataKey="month" tick={{ fill: '#6b7a99', fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: '#6b7a99', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, fontSize: 12 }} />
                <Area type="monotone" dataKey="claims" stroke="#00d4ff" fill="url(#gc)" strokeWidth={2} name="Total" /><Area type="monotone" dataKey="flagged" stroke="#ff3b5c" fill="url(#gf)" strokeWidth={2} name="Flagged" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-[260px] flex items-center justify-center t-muted text-sm">Charts populate after scanning claims</div>}
        </div>
        <div className="glass-static p-6">
          <h3 className="heading text-base font-bold t-primary mb-5">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={180}><PieChart><Pie data={riskPie} cx="50%" cy="50%" innerRadius={48} outerRadius={75} paddingAngle={3} dataKey="value">{riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, fontSize: 12 }} /></PieChart></ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-3">{riskPie.map(r => <div key={r.name} className="flex items-center gap-1.5 text-xs"><span className="w-2 h-2 rounded-full" style={{ background: r.color }} /><span className="t-muted">{r.name}: <b className="text-slate-300">{r.value}</b></span></div>)}</div>
        </div>
      </div>
      <div className="glass-static p-6">
        <div className="flex justify-between items-center mb-5"><h3 className="heading text-base font-bold t-primary">Recent Critical Alerts</h3><Link href="/dashboard/claims" className="text-xs text-cyan-400 font-semibold hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link></div>
        {recentClaims.filter(c => c.riskScore >= 60).slice(0, 6).map((c, i) => (
          <div key={c.id || i} className="flex items-center gap-4 py-3.5 border-t border-white/[0.04] first:border-t-0">
            <div className="w-10 h-10 rounded-[10px] bg-red-500/10 flex items-center justify-center flex-shrink-0"><AlertTriangle size={18} className="text-red-400" /></div>
            <div className="flex-1 min-w-0"><div className="text-sm font-medium t-primary truncate">{c.facilityName}</div><div className="text-xs t-muted truncate">{c.anomalyType || 'Statistical outlier'}</div></div>
            <div className="text-right flex-shrink-0"><div className="text-sm font-bold mono text-orange-400">{fmtKSh(c.amount)}</div><span className={`badge text-[10px] ${c.riskScore >= 80 ? 'badge-critical' : 'badge-high'}`}>{c.riskScore}</span></div>
          </div>
        ))}
        {recentClaims.filter(c => c.riskScore >= 60).length === 0 && <div className="text-center py-8 t-muted text-sm">No alerts yet. Run a scan to detect fraud.</div>}
      </div>
    </div>
  );
}
