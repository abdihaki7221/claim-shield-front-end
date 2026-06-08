'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Mail, ArrowRight, Loader2, KeyRound, Check, Sun, Moon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api-client';
import { useTheme } from '@/components/ThemeContext';
import PasswordInput from '@/components/PasswordInput';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toggleTheme, isDark } = useTheme();
  const [step, setStep] = useState('email'); // email, code, newpass
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async (e) => {
    e.preventDefault();
    if (!email) return toast.error('Enter your email');
    setLoading(true);
    try {
      await api.forgotPassword(email);
      toast.success('If an account exists, a reset code has been sent.');
      setStep('code');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  const verifyAndReset = async (e) => {
    e.preventDefault();
    if (!code) return toast.error('Enter the 6-digit code');
    if (!password) return toast.error('Enter new password');
    if (password !== confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await api.resetPassword(email, code, password);
      toast.success('Password reset! You can now sign in.');
      router.push('/signin');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4" style={{ background: 'var(--bg)' }}>
      <div className="fixed inset-0 pointer-events-none" aria-hidden><div className="absolute top-[20%] right-[20%] w-[400px] h-[400px] rounded-full blur-[80px]" style={{ background: 'var(--accent-dim)' }} /></div>
      <button onClick={toggleTheme} className="fixed top-4 right-4 z-50 p-2.5 rounded-lg" style={{ color: 'var(--text-muted)', background: 'var(--glass)' }}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 0 40px var(--accent-glow)' }}><Shield size={28} color="#fff" strokeWidth={2.5} /></div></Link>
          <h1 className="heading text-2xl font-extrabold" style={{ color: 'var(--text)' }}>
            {step === 'email' ? 'Reset Your Password' : 'Enter Reset Code'}
          </h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            {step === 'email' ? 'We\'ll send a code to your email' : `Code sent to ${email}`}
          </p>
        </div>

        <div className="glass-static p-8">
          {step === 'email' ? (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <label className="block text-xs mb-1.5 font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>EMAIL ADDRESS</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className="glass-input pl-10" required autoFocus />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                {loading ? 'Sending...' : 'Send Reset Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyAndReset} className="space-y-4">
              <div>
                <label className="block text-xs mb-1.5 font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>VERIFICATION CODE</label>
                <input value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" className="glass-input text-center text-2xl tracking-[0.5em] mono" maxLength={6} autoFocus />
              </div>
              <PasswordInput value={password} onChange={e => setPassword(e.target.value)} label="NEW PASSWORD" placeholder="Min 8 chars, upper, lower, number, symbol" />
              <PasswordInput value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} label="CONFIRM PASSWORD" placeholder="Re-enter your new password" />
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
              <button type="button" onClick={sendCode} disabled={loading} className="btn-ghost text-xs w-full justify-center">Resend code</button>
            </form>
          )}

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
            Remember your password? <Link href="/signin" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
