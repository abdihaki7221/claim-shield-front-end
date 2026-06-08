'use client';
import { useState, useEffect, useMemo } from 'react';
import { Building2, MapPin } from 'lucide-react';
import api from '@/lib/api-client';

const riskColor = (s) => s >= 80 ? '#ff3b5c' : s >= 60 ? '#ffb020' : s >= 30 ? '#ffd060' : '#00e68a';
const riskBadge = (s) => s >= 80 ? 'badge-critical' : s >= 60 ? 'badge-high' : s >= 30 ? 'badge-medium' : 'badge-low';

export default function ProvidersPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listClaims({ limit: '500' }).then(d => { setClaims(d.claims || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const providers = useMemo(() => {
    const map = {};
    claims.forEach(c => {
      const k = c.facilityName;
      if (!map[k]) map[k] = { name: k, county: c.county, level: c.facilityLevel, claims: 0, flagged: 0, maxRisk: 0 };
      map[k].claims++;
      if (c.riskScore >= 60) map[k].flagged++;
      map[k].maxRisk = Math.max(map[k].maxRisk, c.riskScore || 0);
    });
    return Object.values(map).map(p => ({ ...p, riskScore: Math.round(p.maxRisk * 0.6 + (p.flagged / Math.max(p.claims, 1)) * 100 * 0.4) })).sort((a, b) => b.riskScore - a.riskScore);
  }, [claims]);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (providers.length === 0) return <div className="text-center py-20 t-muted"><Building2 size={40} className="mx-auto mb-4 text-slate-600" /><p>No provider data yet.</p></div>;

  return (
    <div className="glass-static overflow-hidden">
      <div className="grid grid-cols-[2fr_1fr_70px_80px_1fr_1.2fr] px-5 py-3 bg-white/[0.02] text-[10px] font-semibold text-slate-600 uppercase tracking-[1px] mono">
        <span>Facility</span><span>County</span><span>Level</span><span>Risk</span><span>Claims</span><span>Indicator</span>
      </div>
      {providers.map(p => (
        <div key={p.name} className="grid grid-cols-[2fr_1fr_70px_80px_1fr_1.2fr] px-5 py-3.5 items-center border-t border-white/[0.04] hover:bg-white/[0.02] transition-colors">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${p.riskScore >= 60 ? 'bg-red-500/10' : 'bg-white/[0.04]'}`}><Building2 size={15} className={p.riskScore >= 60 ? 'text-red-400' : 't-muted'} /></div>
            <span className="text-sm font-medium t-primary truncate">{p.name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm t-muted"><MapPin size={12} className="text-slate-600" /> {p.county}</div>
          <span className="text-sm t-muted">L{p.level}</span>
          <span className={`badge text-[10px] ${riskBadge(p.riskScore)}`}>{p.riskScore >= 80 && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />}{p.riskScore}</span>
          <div className="text-sm"><span className="t-primary">{p.claims}</span><span className="t-muted"> total · </span><span className="text-red-400">{p.flagged}</span><span className="t-muted"> flagged</span></div>
          <div className="flex items-center gap-3"><div className="flex-1 h-1.5 rounded-full bg-white/[0.04] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${p.riskScore}%`, background: `linear-gradient(90deg, ${riskColor(p.riskScore)}, ${riskColor(p.riskScore)}80)`, boxShadow: p.riskScore >= 80 ? `0 0 8px ${riskColor(p.riskScore)}` : 'none' }} /></div></div>
        </div>
      ))}
    </div>
  );
}
