'use client';
import { useState, useEffect } from 'react';
import { Search, AlertTriangle, Check, Eye, Download, X, Send, Loader2, ExternalLink, ChevronLeft, ChevronRight, Calendar, CheckSquare, Square, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { API_BASE } from '@/lib/api-client';

const fmtKSh = (n) => `KSh ${(n||0).toLocaleString('en-KE')}`;
const riskBadge = (s) => s>=80?'badge-critical':s>=60?'badge-high':s>=30?'badge-medium':'badge-low';
const statusColors = {flagged:'badge-critical',investigating:'badge-high',cleared:'badge-low',pending:'badge-medium',confirmed_fraud:'badge-critical'};
const PER_PAGE = 20;
const ACTION_CONFIG = {
  investigating:{label:'Investigate',icon:Eye,desc:'Mark this claim for investigation by your claims team.'},
  cleared:{label:'False Positive',icon:Check,desc:'Mark as false positive — it will be cleared.'},
  confirmed_fraud:{label:'Confirm Fraud',icon:AlertTriangle,desc:'Confirm as fraudulent. May trigger recovery.'},
};

export default function ClaimsPage(){
  const [claims,setClaims]=useState([]);const [total,setTotal]=useState(0);const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState('all');const [search,setSearch]=useState('');const [selected,setSelected]=useState(null);
  const [page,setPage]=useState(1);const [integrationEnabled,setIntegrationEnabled]=useState(false);
  const [dateMode,setDateMode]=useState('all');const [selectedMonth,setSelectedMonth]=useState('');
  const [dateFrom,setDateFrom]=useState('');const [dateTo,setDateTo]=useState('');
  const [modal,setModal]=useState(null);const [sending,setSending]=useState(false);

  // Bulk selection state
  const [bulkMode,setBulkMode]=useState(false);
  const [selectedIds,setSelectedIds]=useState(new Set());
  const [bulkSending,setBulkSending]=useState(false);

  useEffect(()=>{api.getIntegrationConfig().then(c=>setIntegrationEnabled(c.is_enabled)).catch(()=>{});},[]);

  const loadClaims=()=>{
    setLoading(true);
    const p={limit:String(PER_PAGE),page:String(page)};
    if(filter==='flagged')p.status='flagged';if(filter==='investigating')p.status='investigating';if(filter==='critical')p.risk_level='critical';
    if(search)p.search=search;
    if(dateMode==='month'&&selectedMonth)p.month=selectedMonth;
    if(dateMode==='custom'){if(dateFrom)p.date_from=dateFrom;if(dateTo)p.date_to=dateTo;}
    api.listClaims(p).then(d=>{setClaims(d.claims||[]);setTotal(d.total||0);setLoading(false);}).catch(()=>setLoading(false));
  };

  useEffect(()=>{setPage(1);},[filter,search,dateMode,selectedMonth,dateFrom,dateTo]);
  useEffect(loadClaims,[filter,search,dateMode,selectedMonth,dateFrom,dateTo,page]);

  const totalPages=Math.ceil(total/PER_PAGE);

  const confirmAction=async()=>{
    if(!modal)return;setSending(true);
    try{
      const r=await api.dispatchClaimUpdate({claim_id:modal.claim.id,status:modal.action,previous_status:modal.claim.status});
      setClaims(prev=>prev.map(c=>c.id===modal.claim.id?{...c,status:modal.action}:c));
      if(r.webhook?.sent&&r.webhook.success)toast.success(`Updated & sent to API (${r.webhook.response_status})`);
      else if(r.webhook?.sent)toast.error('Updated locally but API call failed');
      else toast.success(`Status → ${modal.action.replace('_',' ')}`);
      setModal(null);setSelected(null);
    }catch(e){toast.error(e.message);}
    setSending(false);
  };

  const downloadExcel=()=>{
    const t=typeof window!=='undefined'?localStorage.getItem('cs_token'):'';
    fetch(api.getExportUrl(),{headers:{Authorization:`Bearer ${t}`}})
      .then(r=>r.blob()).then(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`claims_${new Date().toISOString().slice(0,10)}.xlsx`;a.click();toast.success('Downloaded');}).catch(()=>toast.error('Failed'));
  };

  if(loading&&claims.length===0)return<div className="flex justify-center py-20"><div className="w-8 h-8 border-2 rounded-full animate-spin" style={{borderColor:'var(--accent)',borderTopColor:'transparent'}}/></div>;
  if(claims.length===0&&!search&&filter==='all')return<div className="text-center py-20"><p className="mb-4" style={{color:'var(--text-muted)'}}>No claims yet.</p><a href="/dashboard/upload" className="btn-primary text-sm py-2.5 px-5">Upload Claims</a></div>;

  const toggleSelect=(id)=>{const s=new Set(selectedIds);if(s.has(id))s.delete(id);else s.add(id);setSelectedIds(s);};
  const selectAll=()=>{if(selectedIds.size===claims.length)setSelectedIds(new Set());else setSelectedIds(new Set(claims.map(c=>c.id)));};
  const bulkAction=async(status)=>{
    if(selectedIds.size===0)return toast.error('Select claims first');
    setBulkSending(true);
    try{
      const r=await api.bulkDispatch({claim_ids:Array.from(selectedIds),status});
      toast.success(`${r.updated} claims → ${status.replace('_',' ')}${r.integration_sent?' (sent to API)':''}`);
      setClaims(prev=>prev.map(c=>selectedIds.has(c.id)?{...c,status}:c));
      setSelectedIds(new Set());setBulkMode(false);
    }catch(e){toast.error(e.message);}
    setBulkSending(false);
  };
  const bulkFilterAction=async(filterType,status)=>{
    if(!confirm(`Update ALL ${filterType} claims to "${status.replace('_',' ')}"?`))return;
    setBulkSending(true);
    try{
      const r=await api.bulkDispatch({filter:filterType,status});
      toast.success(`${r.updated} claims updated${r.integration_sent?' & sent to API':''}`);
      loadClaims();setSelectedIds(new Set());
    }catch(e){toast.error(e.message);}
    setBulkSending(false);
  };

  return(<div>
    {/* Toolbar */}
    <div className="flex flex-wrap gap-3 mb-4 items-center">
      <div className="flex items-center gap-2 flex-1 min-w-[260px] glass-input px-3 py-0">
        <Search size={16} style={{color:'var(--text-muted)'}}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="bg-transparent border-none outline-none text-sm py-3 w-full" style={{color:'var(--text)'}}/>
      </div>
      {['all','flagged','investigating','critical'].map(f=><button key={f} onClick={()=>setFilter(f)} className={`text-xs font-semibold px-4 py-2.5 rounded-[10px] capitalize ${filter===f?'btn-primary text-xs py-2.5':'btn-secondary text-xs py-2.5'}`}>{f==='all'?'All':f}</button>)}
      <button onClick={downloadExcel} className="btn-secondary text-xs py-2.5 px-4 ml-auto"><Download size={14}/> Excel</button>
      <button onClick={()=>{setBulkMode(!bulkMode);setSelectedIds(new Set());}} className={`text-xs font-semibold px-3 py-2.5 rounded-[10px] transition-all ${bulkMode?'btn-primary text-xs py-2.5':'btn-secondary text-xs py-2.5'}`}>
        <CheckSquare size={14}/> {bulkMode?'Exit Bulk':'Bulk Actions'}
      </button>
    </div>

    {/* Bulk Action Bar */}
    {bulkMode&&(
      <div className="glass-static p-3 mb-4 flex flex-wrap items-center gap-3">
        <button onClick={selectAll} className="btn-secondary text-xs py-2 px-3">{selectedIds.size===claims.length?<Square size={13}/>:<CheckSquare size={13}/>} {selectedIds.size===claims.length?'Deselect All':'Select All'}</button>
        <span className="text-xs mono" style={{color:'var(--accent)'}}>{selectedIds.size} selected</span>
        <div className="flex gap-2 ml-auto">
          <button onClick={()=>bulkAction('investigating')} disabled={bulkSending||selectedIds.size===0} className="btn-primary text-xs py-2 px-3"><Eye size={13}/> Investigate</button>
          <button onClick={()=>bulkAction('cleared')} disabled={bulkSending||selectedIds.size===0} className="btn-secondary text-xs py-2 px-3"><Check size={13}/> Clear</button>
          <button onClick={()=>bulkAction('confirmed_fraud')} disabled={bulkSending||selectedIds.size===0} className="text-xs py-2 px-3 rounded-[10px] font-semibold flex items-center gap-1.5" style={{background:'var(--danger-dim)',color:'var(--danger)',border:'1px solid var(--anomaly-border)'}}><AlertTriangle size={13}/> Confirm Fraud</button>
        </div>
        {bulkSending&&<Loader2 size={16} className="animate-spin" style={{color:'var(--accent)'}}/>}
        <div className="w-full flex gap-2 mt-2 pt-2" style={{borderTop:'1px solid var(--glass-border)'}}>
          <span className="text-xs" style={{color:'var(--text-muted)'}}>Bulk by filter:</span>
          <button onClick={()=>bulkFilterAction('flagged','investigating')} className="btn-ghost text-xs py-1">All Flagged → Investigate</button>
          <button onClick={()=>bulkFilterAction('critical','confirmed_fraud')} className="btn-ghost text-xs py-1">All Critical → Confirm Fraud</button>
          <button onClick={()=>bulkFilterAction('investigating','cleared')} className="btn-ghost text-xs py-1">All Investigating → Clear</button>
        </div>
      </div>
    )}

    {/* Date */}
    <div className="flex flex-wrap gap-2 mb-5 items-center">
      <Calendar size={14} style={{color:'var(--text-muted)'}}/>
      {[{id:'all',l:'All Time'},{id:'month',l:'Month'},{id:'custom',l:'Range'}].map(d=><button key={d.id} onClick={()=>setDateMode(d.id)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${dateMode===d.id?'btn-primary text-xs py-1.5':'btn-secondary text-xs py-1.5'}`}>{d.l}</button>)}
      {dateMode==='month'&&<input type="month" value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)} className="glass-input text-xs py-1.5 px-3 w-40"/>}
      {dateMode==='custom'&&<><input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="glass-input text-xs py-1.5 px-3 w-36"/><span style={{color:'var(--text-dim)'}}>→</span><input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="glass-input text-xs py-1.5 px-3 w-36"/></>}
      <span className="text-xs mono ml-auto" style={{color:'var(--text-muted)'}}>{total} records · Page {page}/{totalPages||1}</span>
    </div>

    {integrationEnabled&&<div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg text-xs" style={{background:'var(--accent-dim)',color:'var(--accent)',border:'1px solid var(--glass-border)'}}><ExternalLink size={13}/> API Integration active</div>}

    {/* Table */}
    <div className="glass-static overflow-hidden">
      <div className="grid grid-cols-[30px_90px_1.8fr_1fr_1fr_70px_80px_80px] px-5 py-3 text-[10px] font-semibold uppercase tracking-[1px] mono" style={{background:'var(--table-header-bg)',color:'var(--text-muted)'}}>
        {bulkMode?<span onClick={selectAll} className="cursor-pointer">{selectedIds.size===claims.length?<CheckSquare size={14} style={{color:'var(--accent)'}}/>:<Square size={14}/>}</span>:<span/>}
        <span>ID</span><span>Facility</span><span>Procedure</span><span>Amount</span><span>Risk</span><span>Status</span><span>Date</span>
      </div>
      <div className="max-h-[540px] overflow-y-auto">
        {claims.map((c,i)=>(<div key={c.id||i}>
          <div onClick={()=>bulkMode?toggleSelect(c.id):setSelected(selected?.id===c.id?null:c)} className="grid grid-cols-[30px_90px_1.8fr_1fr_1fr_70px_80px_80px] px-5 py-3 items-center text-sm cursor-pointer transition-colors" style={{borderTop:'1px solid var(--glass-border)',background:selectedIds.has(c.id)?'var(--accent-dim)':selected?.id===c.id?'var(--accent-dim)':'transparent'}} onMouseEnter={e=>{if(!selectedIds.has(c.id)&&selected?.id!==c.id)e.currentTarget.style.background='var(--table-row-hover)'}} onMouseLeave={e=>{if(!selectedIds.has(c.id)&&selected?.id!==c.id)e.currentTarget.style.background='transparent'}}>
            {bulkMode?<span onClick={e=>{e.stopPropagation();toggleSelect(c.id);}}>{selectedIds.has(c.id)?<CheckSquare size={16} style={{color:'var(--accent)'}}/>:<Square size={16} style={{color:'var(--text-dim)'}}/>}</span>:<span/>}
            <span className="mono text-xs font-semibold" style={{color:'var(--accent)'}}>{c.claimRef?.slice(0,12)}</span>
            <div><div className="font-medium truncate" style={{color:'var(--text)'}}>{c.facilityName}</div><div className="text-xs" style={{color:'var(--text-muted)'}}>{c.county} · L{c.facilityLevel}</div></div>
            <div><div className="truncate font-medium" style={{color:'var(--text-secondary)'}}>{c.procedureName}</div><div className="text-xs mono" style={{color:'var(--accent)'}}>{c.procedureCode}</div></div>
            <span className="font-semibold mono" style={{color:c.riskScore>=60?'var(--warning)':'var(--text-secondary)'}}>{fmtKSh(c.amount)}</span>
            <span className={`badge text-[10px] ${riskBadge(c.riskScore)}`}>{c.riskScore>=80&&<span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot"/>}{c.riskScore}</span>
            <span className={`badge text-[10px] ${statusColors[c.status]||'badge-medium'}`}>{c.status}</span>
            <span className="text-xs" style={{color:'var(--text-muted)'}}>{c.claimDate?.slice(0,10)}</span>
          </div>

          <AnimatePresence>{selected?.id===c.id&&(
            <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden" style={{borderTop:'1px solid var(--glass-border)',background:'var(--accent-dim)'}}>
              <div className="p-5">
                <div className="grid grid-cols-4 gap-4 mb-5">
                  {[['Patient ID',c.patientId],['Age / Gender',`${c.patientAge||'?'} / ${c.patientGender||'?'}`],['ICD-11',c.icd11Code],['LOS',`${c.lengthOfStay||0} days`]].map(([l,v])=><div key={l}><div className="text-[10px] uppercase tracking-[1px] mb-1" style={{color:'var(--text-muted)'}}>{l}</div><div className="text-sm font-medium mono" style={{color:'var(--text)'}}>{v}</div></div>)}
                </div>
                {c.anomalyDetail&&(
                  <div className="p-4 rounded-[10px] flex gap-3 mb-4" style={{background:'var(--anomaly-bg)',border:'2px solid var(--anomaly-border)'}}>
                    <AlertTriangle size={18} style={{color:'var(--danger)'}} className="flex-shrink-0 mt-0.5"/>
                    <div>
                      <div className="text-sm font-bold mb-1" style={{color:'var(--danger)'}}>AI Detection: {c.anomalyType}</div>
                      <div className="text-sm leading-relaxed" style={{color:'var(--anomaly-text)'}}>{c.anomalyDetail}</div>
                      <div className="text-xs mt-2 mono" style={{color:'var(--text-muted)'}}>Model: IsolationForest + XGBoost</div>
                    </div>
                  </div>
                )}
                {c.ruleViolations?.length>0&&<div className="mb-4 space-y-2">{c.ruleViolations.slice(0,3).map((v,vi)=><div key={vi} className="flex items-start gap-2 text-xs"><span className={`badge text-[9px] mt-0.5 ${v.severity==='critical'?'badge-critical':v.severity==='high'?'badge-high':'badge-medium'}`}>{v.severity}</span><div><span className="font-semibold" style={{color:'var(--text-secondary)'}}>{v.rule_name}</span> <span style={{color:'var(--text-muted)'}}>— {v.description?.slice(0,120)}</span></div></div>)}</div>}
                <div className="flex gap-2.5">
                  <button onClick={()=>setModal({claim:c,action:'investigating'})} className="btn-primary text-xs py-2 px-4"><Eye size={13}/> Investigate</button>
                  <button onClick={()=>setModal({claim:c,action:'cleared'})} className="btn-secondary text-xs py-2 px-4"><Check size={13}/> False Positive</button>
                  <button onClick={()=>setModal({claim:c,action:'confirmed_fraud'})} className="text-xs py-2 px-4 rounded-[10px] font-semibold flex items-center gap-1.5" style={{background:'var(--danger-dim)',color:'var(--danger)',border:'1px solid var(--anomaly-border)'}}><AlertTriangle size={13}/> Confirm Fraud</button>
                </div>
              </div>
            </motion.div>
          )}</AnimatePresence>
        </div>))}
      </div>
    </div>

    {/* Pagination */}
    {totalPages>1&&(
      <div className="flex items-center justify-center gap-2 mt-5">
        <button onClick={()=>setPage(Math.max(1,page-1))} disabled={page<=1} className="btn-secondary text-xs py-2 px-3"><ChevronLeft size={14}/></button>
        {Array.from({length:Math.min(totalPages,7)},(_,i)=>{let p;if(totalPages<=7)p=i+1;else if(page<=4)p=i+1;else if(page>=totalPages-3)p=totalPages-6+i;else p=page-3+i;return<button key={p} onClick={()=>setPage(p)} className={`text-xs font-semibold w-9 h-9 rounded-lg flex items-center justify-center ${page===p?'btn-primary':'btn-secondary'}`} style={{padding:0}}>{p}</button>;})}
        <button onClick={()=>setPage(Math.min(totalPages,page+1))} disabled={page>=totalPages} className="btn-secondary text-xs py-2 px-3"><ChevronRight size={14}/></button>
      </div>
    )}

    {/* Modal */}
    <AnimatePresence>{modal&&(
      <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{background:'var(--modal-overlay)',backdropFilter:'blur(4px)'}} onClick={()=>!sending&&setModal(null)}>
        <motion.div initial={{scale:0.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.95,opacity:0}} className="glass-static p-6 w-full max-w-lg" onClick={e=>e.stopPropagation()}>
          <div className="flex items-center justify-between mb-5"><h3 className="heading text-lg font-bold" style={{color:'var(--text)'}}>{ACTION_CONFIG[modal.action]?.label} Claim</h3><button onClick={()=>setModal(null)} style={{color:'var(--text-muted)'}}><X size={20}/></button></div>
          <p className="text-sm mb-5" style={{color:'var(--text-muted)'}}>{ACTION_CONFIG[modal.action]?.desc}</p>
          <div className="glass-static p-4 mb-5 space-y-2">
            {[['Claim ID',modal.claim.claimRef],['Facility',modal.claim.facilityName],['Procedure',modal.claim.procedureName],['Amount',fmtKSh(modal.claim.amount)],['New Status',modal.action.replace('_',' ')]].map(([l,v])=><div key={l} className="flex justify-between text-sm"><span style={{color:'var(--text-muted)'}}>{l}</span><span className={l==='Claim ID'?'mono':''} style={{color:l==='Amount'?'var(--warning)':'var(--text)'}}>{v}</span></div>)}
          </div>
          {integrationEnabled&&<div className="flex items-center gap-2 mb-5 px-3 py-2.5 rounded-lg text-xs" style={{background:'var(--accent-dim)',color:'var(--accent)'}}><Send size={13}/> Will be sent to your API</div>}
          <div className="flex gap-3 justify-end">
            <button onClick={()=>setModal(null)} disabled={sending} className="btn-secondary text-sm py-2.5 px-5">Cancel</button>
            <button onClick={confirmAction} disabled={sending} className="text-sm py-2.5 px-5 rounded-[10px] font-semibold flex items-center gap-2" style={{background:modal.action==='confirmed_fraud'?'var(--danger)':'var(--accent)',color:'#fff'}}>{sending?<Loader2 size={14} className="animate-spin"/>:<Send size={14}/>} {sending?'Sending...':'Confirm'}</button>
          </div>
        </motion.div>
      </motion.div>
    )}</AnimatePresence>
  </div>);
}
