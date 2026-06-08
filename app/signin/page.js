'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Mail, Check, Loader2, Sun, Moon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import PasswordInput from '@/components/PasswordInput';

export default function SignInPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await login(email, password); router.push('/dashboard'); } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4" style={{ background: 'var(--bg)' }}>
      <div className="fixed inset-0 pointer-events-none" aria-hidden><div className="absolute top-[20%] right-[20%] w-[400px] h-[400px] rounded-full blur-[80px]" style={{ background: 'var(--accent-dim)' }} /></div>
      <button onClick={toggleTheme} className="fixed top-4 right-4 z-50 p-2.5 rounded-lg transition-all" style={{ color: 'var(--text-muted)', background: 'var(--glass)' }}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'linear-gradient(135deg, var(--accent), #0060cc)', boxShadow: '0 0 40px var(--accent-glow)' }}><Shield size={28} color="#fff" strokeWidth={2.5} /></div></Link>
          <h1 className="heading text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Welcome Back</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>Sign in to your ClaimShield account</p>
        </div>
        <div className="glass-static p-8">
          <GoogleSignInButton onSuccess={() => { toast.success('Signed in!'); router.push('/dashboard'); }} onError={err => toast.error(err?.message || 'Google sign-in failed')} text="signin_with" />
          <div className="flex items-center gap-4 my-6"><div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} /><span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>or</span><div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} /></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="block text-xs mb-1.5 font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>EMAIL</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className="glass-input pl-10" required /></div></div>
            <PasswordInput value={password} onChange={e => setPassword(e.target.value)} />
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-2">{loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
          <p className="text-center text-sm mt-4" style={{ color: 'var(--text-muted)' }}>
            <Link href="/forgot-password" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Forgot your password?</Link>
          </p>
          <p className="text-center text-sm mt-3" style={{ color: 'var(--text-muted)' }}>No account? <Link href="/signup" style={{ color: 'var(--accent)' }} className="font-semibold hover:underline">Start free trial</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
