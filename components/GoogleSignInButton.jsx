'use client';
import { useEffect, useRef, useCallback } from 'react';
import api from '@/lib/api-client';
import { useAuth } from '@/components/AuthContext';

/**
 * GoogleSignInButton
 * Uses Google Identity Services (GSI) library to render the official
 * "Sign in with Google" button. No npm packages needed.
 *
 * Flow:
 * 1. Loads Google GSI script
 * 2. Renders official Google button
 * 3. User clicks → Google popup → returns JWT ID token
 * 4. Sends token to our backend POST /api/auth/google
 * 5. Backend verifies with Google, creates/finds user, returns our JWT
 * 6. Frontend stores token and redirects to dashboard
 *
 * SETUP:
 * 1. Go to https://console.cloud.google.com
 * 2. Create OAuth 2.0 Client ID (Web application)
 * 3. Add http://localhost:3000 AND http://localhost to Authorized JavaScript Origins
 * 4. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in frontend .env
 * 5. Set GOOGLE_CLIENT_ID in backend .env
 */

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function GoogleSignInButton({ onSuccess, onError, text = 'signin_with' }) {
  const buttonRef = useRef(null);
  const { googleAuth } = useAuth();
  const initializedRef = useRef(false);

  const handleCredentialResponse = useCallback(async (response) => {
    try {
      // response.credential is the Google JWT ID token
      const result = await googleAuth(response.credential);
      onSuccess?.(result);
    } catch (err) {
      console.error('Google auth error:', err);
      onError?.(err);
    }
  }, [googleAuth, onSuccess, onError]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || initializedRef.current) return;

    // Load Google GSI script
    const loadGSI = () => {
      if (document.getElementById('google-gsi-script')) {
        initializeGoogle();
        return;
      }

      const script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.head.appendChild(script);
    };

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) {
        // Retry after a short delay if GSI not ready
        setTimeout(initializeGoogle, 200);
        return;
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      window.google.accounts.id.renderButton(
        buttonRef.current,
        {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: text,
          shape: 'rectangular',
          logo_alignment: 'left',
          width: buttonRef.current.offsetWidth || 350,
        }
      );

      initializedRef.current = true;
    };

    loadGSI();

    return () => {
      initializedRef.current = false;
    };
  }, [handleCredentialResponse, text]);

  // Fallback button when Google Client ID is not configured
  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        onClick={() => onError?.(new Error('Google Client ID not configured'))}
        className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-[10px] 
          bg-white/[0.03] border border-white/[0.06] text-slate-300 font-semibold text-sm
          hover:border-cyan-400/50 hover:text-cyan-400 transition-all duration-300"
      >
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        Continue with Google
      </button>
    );
  }

  return (
    <div>
      {/* Google renders the official button here */}
      <div ref={buttonRef} className="w-full flex justify-center" style={{ minHeight: 44 }} />
    </div>
  );
}
