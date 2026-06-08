'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Mail, User, ArrowRight, Loader2, Sun, Moon, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import PasswordInput from '@/components/PasswordInput';

export default function SignUpPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // form, verify
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [registeredData, setRegisteredData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreedTerms) return toast.error('Please agree to the Terms and Conditions');
    if (!email || !password) return toast.error('Email and password required');
    if (password.length < 6) return toast.error('Min 6 characters');
    setLoading(true);
    try {
      const data = await register(email, password, name);
      setRegisteredData(data);
      setStep('verify');
      toast.success('Verification code sent to your email');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  const handleVerify = async () => {
    if (!verifyCode || verifyCode.length < 6) return toast.error('Enter the 6-digit code from your email');
    setVerifyLoading(true);
    try {
      const api = (await import('@/lib/api-client')).default;
      await api.verifyEmail(verifyCode);
      toast.success('Email verified! Welcome to ClaimShield.');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid code. Check your email and try again.');
    }
    setVerifyLoading(false);
  };

  const handleResend = async () => {
    try {
      const api = (await import('@/lib/api-client')).default;
      await api.resendVerification();
      toast.success('New code sent to your email');
    } catch (err) { toast.error(err.message); }
  };

  const handleGoogleSuccess = () => { toast.success('Signed in with Google!'); router.push('/dashboard'); };
  const handleGoogleError = (err) => { toast.error(err?.message || 'Google sign-in failed'); };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4" style={{ background: 'var(--bg)' }}>
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute top-[20%] right-[20%] w-[400px] h-[400px] rounded-full blur-[80px]" style={{ background: 'var(--accent-dim)' }} />
      </div>
      <button onClick={toggleTheme} className="fixed top-4 right-4 z-50 p-2.5 rounded-lg transition-all" style={{ color: 'var(--text-muted)', background: 'var(--glass)' }}>
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, var(--accent), #0060cc)', boxShadow: '0 0 40px var(--accent-glow)' }}><Shield size={28} color="#fff" strokeWidth={2.5} /></div></Link>
          <h1 className="heading text-2xl font-extrabold" style={{ color: 'var(--text)' }}>{step === 'form' ? 'Start Your Free Trial' : 'Verify Your Email'}</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>{step === 'form' ? '14 days free. No credit card required.' : `We sent a code to ${email}`}</p>
        </div>

        <div className="glass-static p-8">
          {step === 'form' ? (
            <>
              <GoogleSignInButton onSuccess={handleGoogleSuccess} onError={handleGoogleError} text="signup_with" />
              <div className="flex items-center gap-4 my-6"><div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} /><span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>or</span><div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} /></div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block text-xs mb-1.5 font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>NAME</label><div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} /><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Mwangi" className="glass-input pl-10" /></div></div>
                <div><label className="block text-xs mb-1.5 font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>EMAIL</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className="glass-input pl-10" required /></div></div>
                <PasswordInput value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 8 chars, upper, lower, number, symbol" />
                <label className="flex items-start gap-2.5 cursor-pointer mt-3">
                  <input type="checkbox" checked={agreedTerms} onChange={e => setAgreedTerms(e.target.checked)} className="mt-0.5 w-4 h-4 rounded accent-[var(--accent)]" />
                  <span className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>I agree to the <Link href="/terms" target="_blank" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Terms &amp; Conditions</Link> and confirm I have authority to process health claims data</span>
                </label>
                <button type="submit" disabled={loading || !agreedTerms} className="btn-primary w-full justify-center mt-3">{loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}{loading ? 'Creating...' : 'Create Account'}</button>
              </form>
              <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>Already have an account? <Link href="/signin" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Sign in</Link></p>
            </>
          ) : (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-2" style={{ background: 'var(--accent-dim)' }}><KeyRound size={28} style={{ color: 'var(--accent)' }} /></div>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Enter the 6-digit code from your email to verify your account.</p>
              <input value={verifyCode} onChange={e => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" className="glass-input text-center text-2xl tracking-[0.5em] mono" maxLength={6} autoFocus />
              <button onClick={handleVerify} disabled={verifyLoading} className="btn-primary w-full justify-center">{verifyLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}{verifyLoading ? 'Verifying...' : 'Verify Email'}</button>
              <button onClick={handleResend} className="btn-ghost text-xs mx-auto">Resend code</button>
            </div>
          )}
        </div>
        <p className="text-center text-xs mt-5" style={{ color: 'var(--text-dim)' }}>By creating an account, you agree to our <Link href="/terms" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Terms &amp; Conditions</Link> and Privacy Policy.</p>
      </motion.div>
    </div>
  );
}
