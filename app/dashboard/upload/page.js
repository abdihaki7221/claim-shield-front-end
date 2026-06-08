'use client';
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUp, FileText, Brain, CheckCircle, AlertTriangle, Database, Activity, TrendingUp, Upload, Eye, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import api from '@/lib/api-client';

const fmtKSh = (n) => `KSh ${(n || 0).toLocaleString('en-KE')}`;

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('');
  const [results, setResults] = useState(null);

  const onDrop = useCallback((accepted) => { if (accepted.length > 0) setFile(accepted[0]); }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'text/csv': ['.csv'] }, maxFiles: 1, maxSize: 10 * 1024 * 1024 });

  const runScan = async () => {
    setScanning(true); setProgress(0); setPhase('Initializing scan engine...');
    const phases = [
      { at:5,  text:'📂 Parsing claims data...' },
      { at:12, text:'🔍 Extracting facility FR codes...' },
      { at:18, text:'🏥 Connecting to Government Hospital Registry...' },
      { at:25, text:'🏥 Verifying facility licenses & bed counts...' },
      { at:35, text:'🏥 Checking ICU & dialysis capacity from registry...' },
      { at:42, text:'🧬 Validating ICD-11 diagnosis codes...' },
      { at:50, text:'⚙️ Running 35+ clinical fraud rules...' },
      { at:58, text:'📊 Cross-checking SHA tariff rates (Legal Notice 56)...' },
      { at:65, text:'🤖 Computing statistical features for ML model...' },
      { at:72, text:'🧠 Scoring claims with AI anomaly detection...' },
      { at:80, text:'🔬 Analyzing age-gender-procedure combinations...' },
      { at:87, text:'📈 Calculating provider risk concentrations...' },
      { at:93, text:'📋 Compiling fraud investigation report...' },
      { at:97, text:'✅ Finalizing results...' },
    ];
    const interval = setInterval(() => {
      setProgress(prev => { if (prev >= 97) { clearInterval(interval); return 97; } const next = prev + Math.random() * 1.5 + 0.3; const p = phases.filter(p => p.at <= next).pop(); if (p) setPhase(p.text); return Math.min(next, 97); });
    }, 400);
    try {
      const data = await api.uploadAndScan(file);
      clearInterval(interval); setProgress(100); setPhase('Scan complete!');
      setTimeout(() => { setResults(data); setScanning(false); }, 600);
      toast.success(`Scan complete! ${data.summary?.flagged_claims || 0} claims flagged.`);
    } catch (err) { clearInterval(interval); setScanning(false); toast.error(err.message); }
  };

  const reset = () => { setFile(null); setResults(null); setProgress(0); };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="heading text-2xl md:text-3xl font-extrabold mb-2" style={{ color: 'var(--text)' }}>
          Upload Claims for <span style={{ color: 'var(--accent)' }}>AI Analysis</span>
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Drop your claims CSV and get instant fraud risk scores.</p>
      </div>

      <AnimatePresence mode="wait">
        {!results ? (
          <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div {...getRootProps()} className={`glass-static p-12 text-center cursor-pointer relative overflow-hidden transition-all duration-300 ${isDragActive ? 'shadow-lg' : ''} ${scanning ? 'pointer-events-none' : ''}`} style={{ borderStyle: !file && !scanning ? 'dashed' : 'solid', borderColor: isDragActive ? 'var(--accent)' : 'var(--glass-border)' }}>
              <input {...getInputProps()} />
              {scanning && <div className="absolute left-0 right-0 h-[2px] animate-scan" style={{ background: 'linear-gradient(to right, transparent, var(--accent), transparent)', boxShadow: '0 0 20px var(--accent-glow)' }} />}

              {!file && !scanning ? (
                <>
                  <div className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: 'var(--accent-dim)' }}><FileUp size={32} style={{ color: 'var(--accent)' }} /></div>
                  <p className="text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>Drop your claims file here</p>
                  <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>CSV format · Max 10MB</p>
                  <span className="btn-secondary text-sm py-2.5 px-5 pointer-events-none"><Upload size={14} /> Browse Files</span>
                </>
              ) : scanning ? (
                <div className="py-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-dim)' }}><Brain size={24} style={{ color: 'var(--accent)' }} className="animate-pulse" /></div>
                  <p className="text-base font-semibold mb-6" style={{ color: 'var(--text)' }}>Analyzing Claims...</p>
                  <div className="w-full max-w-md mx-auto h-2 rounded-full overflow-hidden mb-3" style={{ background: 'var(--glass-border)' }}>
                    <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(to right, var(--accent), var(--accent-dark))', boxShadow: '0 0 10px var(--accent-glow)' }} animate={{ width: `${Math.min(progress, 100)}%` }} transition={{ duration: 0.3 }} />
                  </div>
                  <p className="text-xs mono" style={{ color: 'var(--accent)' }}>{phase} {Math.floor(Math.min(progress, 100))}%</p>
                </div>
              ) : (
                <div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--success-dim)' }}><FileText size={24} style={{ color: 'var(--success)' }} /></div>
                  <p className="text-base font-semibold mb-1" style={{ color: 'var(--text)' }}>{file.name}</p>
                  <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB · Ready to scan</p>
                  <div className="flex gap-3 justify-center">
                    <button onClick={(e) => { e.stopPropagation(); runScan(); }} className="btn-primary text-sm py-2.5 px-5"><Brain size={15} /> Run AI Fraud Scan</button>
                    <button onClick={(e) => { e.stopPropagation(); reset(); }} className="btn-secondary text-sm py-2.5 px-5"><X size={15} /> Remove</button>
                  </div>
                </div>
              )}
            </div>



            {!scanning && (
              <div className="glass-static p-5 mt-5">
                <h4 className="heading text-sm font-bold mb-3" style={{ color: 'var(--text)' }}>CSV Columns</h4>
                <div className="mb-2">
                  <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Required:</div>
                  <div className="flex flex-wrap gap-2">
                    {['claim_id', 'patient_id', 'facility_name', 'facility_level', 'procedure_code', 'amount', 'claim_date', 'submission_hour', 'icd11_code'].map(col => (
                      <span key={col} className="px-3 py-1.5 rounded-lg text-xs mono" style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid var(--glass-border)' }}>{col}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Optional (enhanced verification):</div>
                  <div className="flex flex-wrap gap-2">
                    {['fr_code', 'practitioner_id', 'patient_age', 'patient_gender', 'county', 'procedure_name', 'length_of_stay'].map(col => (
                      <span key={col} className="px-3 py-1.5 rounded-lg text-xs mono" style={{ background: 'var(--success-dim)', color: 'var(--success)', border: '1px solid var(--glass-border)' }}>{col}</span>
                    ))}
                  </div>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-dim)' }}>
                    Include <b style={{ color: 'var(--accent)' }}>fr_code</b> (facility FR code e.g. FID-47-118374-5) to verify against the government hospital registry.
                    Include <b style={{ color: 'var(--accent)' }}>practitioner_id</b> (doctor's national ID) to verify license status.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="glass-static p-8 text-center mb-6" style={{ background: 'var(--accent-dim)' }}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-glow" style={{ background: 'var(--accent-dim)' }}><CheckCircle size={28} style={{ color: 'var(--accent)' }} /></div>
              <h3 className="heading text-xl font-extrabold mb-1" style={{ color: 'var(--text)' }}>Scan Complete</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{results.summary?.total_claims?.toLocaleString()} claims analyzed · {results.summary?.model_accuracy}% model confidence{results.summary?.facilities_verified > 0 ? ` · ${results.summary.facilities_verified} facilities verified via gov registry` : ''}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[{ icon: Database, label: 'Scanned', value: results.summary?.total_claims?.toLocaleString(), color: 'var(--accent)' },
                { icon: AlertTriangle, label: 'Flagged', value: results.summary?.flagged_claims, color: 'var(--danger)' },
                { icon: Activity, label: 'At Risk', value: fmtKSh(results.summary?.amount_at_risk), color: 'var(--warning)' },
                { icon: TrendingUp, label: 'Savings', value: fmtKSh(results.summary?.estimated_savings), color: 'var(--success)' },
              ].map(s => (
                <div key={s.label} className="glass-static p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2" style={{ background: `${s.color}15` }}><s.icon size={18} style={{ color: s.color }} /></div>
                  <div className="text-[10px] uppercase tracking-[1px] mb-0.5" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
                  <div className="heading text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Link href="/dashboard/claims" className="btn-primary text-sm py-2.5 px-5"><Eye size={15} /> View All Claims</Link>
              <button onClick={reset} className="btn-secondary text-sm py-2.5 px-5"><Upload size={15} /> Upload Another</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
