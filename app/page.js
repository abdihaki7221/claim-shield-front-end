'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Zap, Brain, FileText, Activity, Lock, ArrowRight, BarChart3, TrendingUp, AlertTriangle, Sun, Moon, CheckCircle } from 'lucide-react';
import { useTheme } from '@/components/ThemeContext';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } }) };

export default function LandingPage() {
  const { theme, toggleTheme, isDark } = useTheme();
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => { const h = () => setScrollY(window.scrollY); window.addEventListener('scroll', h, { passive: true }); return () => window.removeEventListener('scroll', h); }, []);

  const stats = [
    { value: 'KSh 49B', label: 'Fraud exposed in SHA (2024/25 audit)' },
    { value: '94.2%', label: 'Fraud detection accuracy' },
    { value: '30%+', label: 'Claims lost to fraud industry-wide' },
    { value: '< 200ms', label: 'Real-time claim scoring' },
  ];

  const features = [
    { icon: Brain, title: 'AI Anomaly Engine', desc: 'Dual-layer detection: Isolation Forest catches statistical outliers while XGBoost classifies known fraud patterns. Together they achieve 94%+ accuracy on Kenyan claims data.' },
    { icon: AlertTriangle, title: '30+ Fraud Patterns', desc: 'Ghost patients, upcoding, duplicate billing, age-procedure impossibilities, facility level mismatches, inflated amounts, and more — all based on real SHA scandal findings.' },
    { icon: Shield, title: 'Clinical Validation', desc: 'Validates claims against medical rules: a 3-year-old can\'t have cardiac bypass, a male can\'t have a C-section, and outpatient lab tests don\'t need 7-day admissions.' },
    { icon: Activity, title: 'Real-Time Risk Scoring', desc: 'Every claim scored in milliseconds with a 0-100 risk rating. Critical claims are flagged before payment is disbursed — not months later in an audit.' },
    { icon: BarChart3, title: 'Provider Intelligence', desc: 'Dynamic risk profiles for every facility. Track fraud concentration by county, procedure type, and time — identify phantom facilities before they drain millions.' },
    { icon: FileText, title: 'Investigation Reports', desc: 'AI-generated investigation briefs explain exactly WHY each claim was flagged — in plain language your claims team can act on immediately.' },
  ];

  const savings = [
    { label: 'Private insurer processing KSh 500M/year in claims', fraud: 'KSh 150M', saved: 'KSh 105M', rate: '70%' },
    { label: 'County hospital group with 10,000 monthly claims', fraud: 'KSh 42M', saved: 'KSh 29M', rate: '69%' },
    { label: 'SHA regional office processing 50,000 claims/month', fraud: 'KSh 890M', saved: 'KSh 623M', rate: '70%' },
  ];

  return (
    <div className="min-h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* BG effects */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute top-[10%] left-[15%] w-[500px] h-[500px] rounded-full blur-[80px] animate-float" style={{ background: isDark ? 'rgba(0,212,255,0.06)' : 'rgba(0,119,230,0.06)' }} />
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full blur-[100px] animate-float" style={{ background: isDark ? 'rgba(0,144,255,0.04)' : 'rgba(0,144,255,0.04)', animationDelay: '3s' }} />
      </div>

      {/* Nav */}
      <nav className={`fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between transition-all duration-300 ${scrollY > 50 ? 'backdrop-blur-xl border-b' : ''}`} style={{ background: scrollY > 50 ? (isDark ? 'rgba(6,10,19,0.85)' : 'rgba(244,246,250,0.85)') : 'transparent', borderColor: 'var(--glass-border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, var(--accent), #0060cc)', boxShadow: '0 0 20px var(--accent-glow)' }}>
            <Shield size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span className="heading font-extrabold text-xl" style={{ color: 'var(--text)' }}>Claim<span style={{ color: 'var(--accent)' }}>Shield</span> <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>by Novokraft</span></span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 rounded-lg transition-all hover:bg-[var(--accent-dim)]" style={{ color: 'var(--text-muted)' }}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/signin" className="btn-ghost hidden md:inline-flex">Sign In</Link>
          <Link href="/signup" className="btn-primary text-sm py-2.5 px-5"><Zap size={14} /> Start Free Trial</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pt-28 pb-20 text-center">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0} className="badge badge-cyan mb-6">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ background: 'var(--accent)' }} /> TRUSTED BY HEALTH INSURERS ACROSS KENYA
        </motion.div>
        <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="heading text-4xl md:text-6xl lg:text-7xl font-extrabold max-w-5xl leading-[1.08] mb-6" style={{ background: 'var(--hero-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Kenya Lost KSh 49 Billion to Health Insurance Fraud. We Stop It.
        </motion.h1>
        <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lg max-w-2xl mb-10 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          ClaimShield AI catches ghost patients, duplicate billing, and upcoding in real time — before claims are paid. Built for SHA, SHIF, and private insurers. Every shilling saved goes back to actual patient care.
        </motion.p>
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="flex flex-wrap gap-4 justify-center mb-16">
          <Link href="/signup" className="btn-primary text-base py-3.5 px-8">Start 14-Day Free Trial <ArrowRight size={18} /></Link>
          <Link href="/signup" className="btn-secondary text-base py-3.5 px-8"><TrendingUp size={18} /> Calculate Your Savings</Link>
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="flex rounded-2xl overflow-hidden max-w-4xl w-full" style={{ border: '1px solid var(--glass-border)' }}>
          {stats.map((s, i) => (
            <div key={i} className="flex-1 py-6 px-5 text-center" style={{ background: 'var(--glass)', borderRight: i < stats.length - 1 ? '1px solid var(--glass-border)' : 'none' }}>
              <div className="heading text-2xl md:text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>{s.value}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* How much can you save */}
      <section className="relative z-10 px-6 md:px-12 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="heading text-3xl md:text-4xl font-extrabold mb-3" style={{ color: 'var(--text)' }}>How Much Can <span style={{ color: 'var(--accent)' }}>ClaimShield</span> Save You?</h2>
          <p style={{ color: 'var(--text-muted)' }}>Industry data shows 30% of health insurance payouts are fraud-linked. Here's what detection means for your organization.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {savings.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="glass-static p-7">
              <div className="text-sm font-medium mb-6" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span style={{ color: 'var(--text-muted)' }}>Annual fraud exposure</span><span className="mono font-semibold" style={{ color: 'var(--danger)' }}>{s.fraud}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: 'var(--text-muted)' }}>Estimated recovery</span><span className="mono font-semibold" style={{ color: 'var(--success)' }}>{s.saved}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: 'var(--text-muted)' }}>Detection rate</span><span className="mono font-bold" style={{ color: 'var(--accent)' }}>{s.rate}</span></div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 md:px-12 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="heading text-3xl md:text-4xl font-extrabold mb-3" style={{ color: 'var(--text)' }}>How It <span style={{ color: 'var(--accent)' }}>Works</span></h2>
          <p style={{ color: 'var(--text-muted)' }} className="max-w-lg mx-auto">Two detection layers working in parallel — deterministic clinical rules catch the obvious, machine learning catches the subtle.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass p-8 cursor-default group">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-shadow" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                <f.icon size={22} />
              </div>
              <h3 className="heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Who benefits */}
      <section className="relative z-10 px-6 md:px-12 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="heading text-3xl md:text-4xl font-extrabold mb-3" style={{ color: 'var(--text)' }}>Built for Kenya's <span style={{ color: 'var(--accent)' }}>Health Ecosystem</span></h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { title: 'Private Insurers', desc: 'Jubilee, AAR, Britam, CIC — reduce your claims fraud losses by up to 70%. Plug into your existing claims pipeline via API.', items: ['Pre-payment fraud screening', 'Provider risk scoring', 'Automated investigation reports'] },
            { title: 'SHA / Government', desc: 'The Social Health Authority lost KSh 49B to fraud. ClaimShield provides an independent AI verification layer over SHIF claims.', items: ['Ghost patient detection', 'Phantom facility identification', 'County-level fraud heatmaps'] },
            { title: 'Hospital Groups', desc: 'Proactively audit your own claims before SHA flags you. Protect your accreditation and reputation.', items: ['Self-audit compliance tool', 'Billing accuracy checks', 'Pre-submission validation'] },
          ].map((b, i) => (
            <div key={i} className="glass-static p-8">
              <h3 className="heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>{b.title}</h3>
              <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{b.desc}</p>
              {b.items.map((item, j) => (
                <div key={j} className="flex items-center gap-2.5 mb-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <CheckCircle size={14} style={{ color: 'var(--success)' }} /> {item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-6 md:mx-12 my-16 p-12 md:p-16 rounded-2xl text-center" style={{ background: 'linear-gradient(135deg, var(--accent-dim), rgba(0,96,204,0.03))', border: '1px solid var(--accent-dim)' }}>
        <h2 className="heading text-3xl md:text-4xl font-extrabold mb-4" style={{ color: 'var(--text)' }}>Ready to stop fraud before it starts?</h2>
        <p className="max-w-md mx-auto mb-8" style={{ color: 'var(--text-muted)' }}>Start with a free 14-day trial. Upload your claims CSV and see fraud scores in minutes. No integration required.</p>
        <Link href="/signup" className="btn-primary text-base py-3.5 px-8">Start Free Trial — No Card Required <ArrowRight size={18} /></Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 md:px-12 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm" style={{ borderTop: '1px solid var(--glass-border)', color: 'var(--text-dim)' }}>
        <div className="flex items-center gap-2">
          <Shield size={16} style={{ color: 'var(--accent)' }} />
          <span>© 2025 ClaimShield AI. Powered by <b style={{ color: 'var(--text-muted)' }}>Novokraft</b></span>
        </div>
        <div className="flex gap-6">
          {['Privacy', 'Terms', 'Contact'].map(t => <span key={t} className="cursor-pointer transition-colors hover:text-[var(--text-muted)]">{t}</span>)}
        </div>
      </footer>
    </div>
  );
}
