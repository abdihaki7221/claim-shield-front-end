'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Smartphone, Check, Lock, Loader2, Zap, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { useAuth } from '@/components/AuthContext';

const fmtKSh = (n) => `KSh ${(n || 0).toLocaleString('en-KE')}`;

export default function BillingPage() {
  const { refreshUser } = useAuth();
  const [billing, setBilling] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [payMethod, setPayMethod] = useState('mpesa');
  const [phone, setPhone] = useState('');




  const [paying, setPaying] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => { api.getBilling().then(setBilling).catch(console.error); }, []);

  const plans = (billing?.plans || []).filter(p => p.code !== 'free_trial' && p.code !== 'enterprise');

  const handlePay = async () => {
    if (payMethod === 'mpesa' && !phone) return toast.error('Enter M-Pesa phone number');
    setPaying(true);
    try {
      const payData = { plan: selectedPlan, method: payMethod };
      if (payMethod === 'mpesa') payData.phone = phone;
      const data = await api._fetch('/api/billing/pay', { method: 'POST', body: JSON.stringify(payData) });
      // PesaPal redirect flow — open PesaPal checkout page
      if (data.redirect_url) {
        window.location.href = data.redirect_url;
        return;
      }
      setResult(data);
      toast.success('Payment successful!');
      refreshUser();
      api.getBilling().then(setBilling);
    } catch (err) { toast.error(err.message); }
    setPaying(false);
  };



  return (
    <div className="max-w-3xl mx-auto">
      {billing?.subscription && (
        <div className="glass-static p-5 mb-8 flex items-center justify-between">
          <div><div className="text-xs uppercase tracking-[1px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Current Plan</div><div className="heading text-lg font-bold capitalize flex items-center gap-2" style={{ color: 'var(--text)' }}>{billing.subscription.plan === 'free_trial' ? 'Free Trial' : billing.subscription.plan}{billing.subscription.days_left != null && <span className="badge badge-cyan text-[10px]">{billing.subscription.days_left}d left</span>}</div></div>
          <div className="text-right"><div className="text-xs" style={{ color: 'var(--text-muted)' }}>Claims used</div><div className="mono text-sm" style={{ color: 'var(--text)' }}>{billing.subscription.claims_used?.toLocaleString()} / {billing.subscription.claims_limit?.toLocaleString()}</div></div>
        </div>
      )}

      <div className="text-center mb-8"><h2 className="heading text-2xl font-extrabold mb-2" style={{ color: 'var(--text)' }}>Upgrade Your Plan</h2><p style={{ color: 'var(--text-muted)' }} className="text-sm">Choose a plan and pay via M-Pesa or Visa card.</p></div>

      <div className="grid md:grid-cols-2 gap-5 mb-10">
        {plans.map(plan => (
          <div key={plan.id || plan.code} onClick={() => setSelectedPlan(plan.code)}
            className="glass-static p-7 relative cursor-pointer transition-all duration-300"
            style={{ borderColor: selectedPlan === plan.code ? 'var(--accent)' : 'var(--glass-border)', boxShadow: selectedPlan === plan.code ? '0 0 30px var(--accent-glow)' : 'none' }}>
            {plan.code === 'professional' && <div className="absolute -top-px right-5 px-3 py-1 rounded-b-lg text-[10px] font-bold uppercase tracking-[1px] text-white" style={{ background: 'linear-gradient(135deg, var(--accent), #0060cc)' }}>Popular</div>}
            <div className="flex items-center gap-2 mb-1">{plan.code === 'starter' ? <Star size={16} style={{ color: 'var(--text-muted)' }} /> : <Zap size={16} style={{ color: 'var(--accent)' }} />}<h3 className="heading text-lg font-bold" style={{ color: 'var(--text)' }}>{plan.name}</h3></div>
            <div className="mb-5 mt-3"><span className="heading text-3xl font-extrabold" style={{ color: 'var(--text)' }}>KSh {(plan.price || 0).toLocaleString()}</span><span style={{ color: 'var(--text-muted)' }} className="text-sm">/mo</span></div>
            <div className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>Up to {(plan.claims_limit || 0).toLocaleString()} claims/month</div>
            <div className="space-y-2.5">{(plan.features || []).map((f, i) => <div key={i} className="flex items-center gap-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}><Check size={14} style={{ color: 'var(--success)' }} /> {f}</div>)}</div>
            <button className={`w-full mt-6 text-sm py-2.5 rounded-[10px] font-semibold transition-all ${selectedPlan === plan.code ? 'btn-primary justify-center' : 'btn-secondary justify-center'}`}>{selectedPlan === plan.code ? 'Selected' : 'Select'}</button>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div key="success" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-static p-10 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--success-dim)' }}><Check size={32} style={{ color: 'var(--success)' }} /></div>
            <h3 className="heading text-xl font-bold mb-2" style={{ color: 'var(--text)' }}>Payment Successful!</h3>
            <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>Plan: <b style={{ color: 'var(--text)' }}>{result.plan}</b></p>
            {result.receipt && <p className="text-xs mono" style={{ color: 'var(--text-muted)' }}>M-Pesa: {result.receipt}</p>}
            {result.charge_id && <p className="text-xs mono" style={{ color: 'var(--text-muted)' }}>Ref: {result.charge_id}</p>}
            <p className="text-sm font-semibold mt-4" style={{ color: 'var(--success)' }}>{fmtKSh(result.amount)}</p>
            <button onClick={() => setResult(null)} className="btn-secondary text-sm mt-6">Done</button>
          </motion.div>
        ) : (
          <motion.div key="pay" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-static p-8">
            <h3 className="heading text-xl font-bold mb-6" style={{ color: 'var(--text)' }}>Payment Method</h3>
            <div className="grid grid-cols-2 gap-3 mb-8">
              {[{ id: 'mpesa', label: 'Lipa na M-Pesa', icon: Smartphone }, { id: 'card', label: 'Visa / Card (PesaPal)', icon: CreditCard }].map(m => (
                <button key={m.id} onClick={() => setPayMethod(m.id)} className="glass-static p-4 text-center transition-all" style={{ borderColor: payMethod === m.id ? 'var(--accent)' : 'var(--glass-border)', background: payMethod === m.id ? 'var(--accent-dim)' : 'var(--glass)' }}>
                  <m.icon size={20} className="mx-auto mb-2" style={{ color: payMethod === m.id ? 'var(--accent)' : 'var(--text-muted)' }} />
                  <div className="text-xs font-semibold" style={{ color: payMethod === m.id ? 'var(--accent)' : 'var(--text-muted)' }}>{m.label}</div>
                </button>
              ))}
            </div>

            {payMethod === 'mpesa' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="p-4 rounded-xl flex items-center gap-3" style={{ background: 'rgba(0,200,83,0.05)', border: '1px solid rgba(0,200,83,0.1)' }}>
                  <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0">M</div>
                  <div><div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Lipa na M-Pesa</div><div className="text-xs" style={{ color: 'var(--text-muted)' }}>STK push sent to your phone</div></div>
                </div>
                <div><label className="block text-xs mb-1.5 font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Phone Number</label><div className="relative"><Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} /><input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="0712 345 678" className="glass-input pl-10" /></div></div>
                <button onClick={handlePay} disabled={paying} className="btn-primary w-full justify-center">{paying ? <Loader2 size={16} className="animate-spin" /> : <Smartphone size={16} />}{paying ? 'Sending STK Push...' : `Pay ${fmtKSh(plans.find(p => p.code === selectedPlan)?.price)}/mo`}</button>
              </motion.div>
            )}

            {payMethod === 'card' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="p-4 rounded-xl flex items-center gap-3" style={{ background: 'var(--accent-dim)', border: '1px solid var(--glass-border)' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--accent)', color: '#fff' }}>
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>PesaPal Secure Checkout</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Visa, Mastercard, M-Pesa & more — powered by PesaPal</div>
                  </div>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>You'll be redirected to PesaPal's secure payment page to complete your transaction. After payment, you'll be returned to ClaimShield and your plan will be upgraded automatically.</p>
                <button onClick={handlePay} disabled={paying} className="btn-primary w-full justify-center">
                  {paying ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                  {paying ? 'Redirecting to PesaPal...' : `Pay ${fmtKSh(plans.find(p => p.code === selectedPlan)?.price)} via PesaPal`}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {billing?.payments?.length > 0 && (
        <div className="glass-static p-6 mt-8">
          <h3 className="heading text-base font-bold mb-4" style={{ color: 'var(--text)' }}>Payment History</h3>
          {billing.payments.map(p => (
            <div key={p.id} className="flex items-center justify-between py-3 text-sm" style={{ borderTop: '1px solid var(--glass-border)' }}>
              <div className="flex items-center gap-3">{p.method === 'mpesa' ? <Smartphone size={16} style={{ color: 'var(--success)' }} /> : <CreditCard size={16} style={{ color: 'var(--accent)' }} />}<div><div className="font-medium capitalize" style={{ color: 'var(--text)' }}>{p.plan_code} Plan</div><div className="text-xs" style={{ color: 'var(--text-muted)' }}>{new Date(p.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}</div></div></div>
              <div className="text-right"><div className="mono font-semibold" style={{ color: 'var(--text)' }}>{fmtKSh(p.amount)}</div><div className={`text-xs ${p.status === 'completed' ? '' : ''}`} style={{ color: p.status === 'completed' ? 'var(--success)' : 'var(--text-muted)' }}>{p.status}</div></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
