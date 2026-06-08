import './globals.css';
import { AuthProvider } from '@/components/AuthContext';
import { ThemeProvider } from '@/components/ThemeContext';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'ClaimShield AI — Health Insurance Fraud Detection',
  description: 'AI-powered claims fraud detection for health insurance. Catch ghost patients, duplicate billing, and upcoding before they drain billions.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster position="top-right" toastOptions={{ style: { background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid var(--glass-border)', borderRadius: '12px', fontSize: '14px' } }} />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
