import { supabase } from '../lib/supabase';
import { useEffect, useState } from 'react';
import { ArrowLeft, Building2, Home, Info, Lock, Phone, ShieldAlert } from 'lucide-react';
import { UserRole, UserSession } from '../types/anloc';
import { BrandLogo } from './BrandLogo';
import { createId } from '../data/store';

interface AuthScreenProps {
  mode: 'login' | 'register' | 'role-select' | 'admin-login';
  pendingMobile?: string;
  onBackToSite: () => void;
  onSwitchMode: (mode: 'login' | 'register' | 'role-select' | 'admin-login') => void;
  onCompleteAuth: (session: UserSession) => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

export function AuthScreen({
  mode,
  onBackToSite,
  onSwitchMode,
  onCompleteAuth,
  onNotify,
}: AuthScreenProps) {
  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [serverMsg, setServerMsg] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifiedMobileForRole, setVerifiedMobileForRole] = useState('9800000000');

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const validateMobile = (val: string) => /^[6-9]\d{9}$/.test(val.trim());
  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setServerMsg(null);

    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim();
    const usingMobile = cleanMobile.length > 0;

    if (usingMobile && !validateMobile(cleanMobile)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }
    if (!usingMobile && !validateEmail(cleanEmail)) {
      setError('Enter a valid 10-digit mobile number or a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const { error: otpError } = usingMobile
        ? await supabase.auth.signInWithOtp({
            phone: `+91${cleanMobile}`,
            options: {
              data: {
                full_name: fullName.trim() || undefined,
                email: cleanEmail || undefined,
              },
            },
          })
        : await supabase.auth.signInWithOtp({
            email: cleanEmail,
            options: {
              data: {
                full_name: fullName.trim() || undefined,
              },
            },
          });

      if (otpError) {
        setError(otpError.message);
        setOtpSent(false);
        return;
      }

      setOtpSent(true);
      setCountdown(45);
      setServerMsg(
        usingMobile
          ? `OTP requested for +91 ${cleanMobile}.`
          : `OTP / verification link sent to ${cleanEmail}.`
      );
    } catch {
      setError('Unexpected error while requesting OTP from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Enter the 6-digit OTP.');
      return;
    }

    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim();
    const usingMobile = cleanMobile.length > 0;

    setLoading(true);
    try {
      const { data, error: verifyError } = usingMobile
        ? await supabase.auth.verifyOtp({
            phone: `+91${cleanMobile}`,
            token: cleanOtp,
            type: 'sms',
          })
        : await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanOtp,
            type: 'email',
          });

      if (verifyError) {
        setError(verifyError.message);
        return;
      }

      if (data.user) {
        onNotify('success', 'Verified! Signed in successfully.');
        onCompleteAuth({
          id: data.user.id,
          fullName: fullName.trim() || data.user.user_metadata?.full_name || 'ANLOC User',
          mobile: cleanMobile || data.user.phone?.replace('+91', '') || '',
          email: cleanEmail || data.user.email || '',
          role: 'landlord',
          city: 'Bengaluru',
          state: 'Karnataka',
          authMode: 'sandbox_preview',
          authenticatedAt: new Date().toISOString(),
        });
      }
    } catch {
      setError('Unexpected error verifying OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewEnter = (role: UserRole) => {
    const cleanMobile = validateMobile(mobile) ? mobile.trim() : verifiedMobileForRole;
    const defaultName =
      role === 'landlord'
        ? fullName.trim() || 'Preview Landlord'
        : role === 'tenant'
        ? fullName.trim() || 'Preview Tenant'
        : 'ANLOC Administrator (Preview)';

    const session: UserSession = {
      id: role === 'landlord' ? 'usr_landlord_local' : role === 'tenant' ? 'usr_tenant_local' : 'usr_admin_local',
      fullName: defaultName,
      mobile: cleanMobile,
      email: email.trim() || `${role}@example.com`,
      role,
      city: 'Bengaluru',
      state: 'Karnataka',
      businessName: role === 'landlord' ? 'Personal Rental Portfolio' : undefined,
      authMode: 'sandbox_preview',
      authenticatedAt: new Date().toISOString(),
    };

    onCompleteAuth(session);
    onNotify(
      'info',
      `Entered ${role === 'landlord' ? 'Landlord' : role === 'tenant' ? 'Tenant' : 'Admin'} workspace in local preview mode. Live OTP & Supabase auth activate after server configuration.`
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo tone="light" size="md" onClick={onBackToSite} />
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#101D3A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-fade-in">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo tone="light" size="lg" showText={false} />
            <h1 className="text-2xl font-bold tracking-tight text-[#101D3A]">
              {mode === 'role-select'
                ? 'Choose your ANLOC role'
                : mode === 'admin-login'
                ? 'Authorised Admin Portal'
                : mode === 'register'
                ? 'Create your ANLOC account'
                : 'Welcome back to ANLOC'}
            </h1>
            <p className="text-sm text-slate-600 max-w-sm">
              {mode === 'role-select'
                ? 'Select how you plan to use ANLOC. Each role receives a dedicated dashboard and access boundary.'
                : mode === 'admin-login'
                ? 'Restricted administrative console for platform oversight, payment issues, ads, and support tickets.'
                : 'Sign in with your Indian +91 mobile number and OTP.'}
            </p>
          </div>

          {mode === 'role-select' ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handlePreviewEnter('landlord')}
                className="w-full text-left p-5 rounded-xl border border-slate-200 hover:border-[#087E8B] hover:bg-[#F5F8FC] transition-colors flex items-start gap-4"
              >
                <span className="h-11 w-11 rounded-lg bg-[#101D3A] text-white flex items-center justify-center shrink-0">
                  <Building2 className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#101D3A]">1. Landlord / PG Owner</h2>
                  <p className="text-sm text-slate-600">
                    Manage properties, rooms, PG beds, tenants, monthly rent schedules, expenses, and reports.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handlePreviewEnter('tenant')}
                className="w-full text-left p-5 rounded-xl border border-slate-200 hover:border-[#087E8B] hover:bg-[#F5F8FC] transition-colors flex items-start gap-4"
              >
                <span className="h-11 w-11 rounded-lg bg-[#087E8B] text-white flex items-center justify-center shrink-0">
                  <Home className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[#101D3A]">2. Tenant</h2>
                  <p className="text-sm text-slate-600">
                    View accommodation details, monthly rent due dates, payment history, receipts, and repairs.
                  </p>
                </div>
              </button>
            </div>
          ) : mode === 'admin-login' ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#F5F8FC] border border-slate-200 p-4 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                <ShieldAlert className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                <p>
                  Production admin access requires server-verified role claims in Supabase RLS and
                  authorised admin credentials configured via <span className="font-mono">ANLOC_ADMIN_PHONE</span>.
                  Never make this panel publicly accessible in production.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePreviewEnter('admin')}
                className="w-full py-3 text-sm font-semibold text-white bg-[#101D3A] hover:bg-[#172B4D] rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Lock className="h-4 w-4" />
                Enter Admin Panel (Local Preview)
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('login')}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-[#101D3A]"
              >
                Return to Landlord / Tenant Login
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="auth-mobile" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Mobile Number (India +91)
                  </label>
                  <div className="flex rounded-lg border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-[#087E8B]/30 focus-within:border-[#087E8B]">
                    <span className="inline-flex items-center gap-1.5 px-3 bg-[#F5F8FC] text-sm font-mono font-medium text-[#101D3A] border-r border-slate-300">
                      <Phone className="h-3.5 w-3.5 text-[#087E8B]" />
                      +91
                    </span>
                    <input
                      id="auth-mobile"
                      type="tel"
                      maxLength={10}
                      inputMode="numeric"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value.replace(/\D/g, ''));
                        setError('');
                      }}
                      placeholder="10-digit mobile number"
                      className="flex-1 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2">
                    <label htmlFor="auth-otp" className="block text-xs font-medium text-slate-700">
                      Enter 6-digit OTP
                    </label>
                    <input
                      id="auth-otp"
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••••"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tracking-[0.4em] text-center border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                    />
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Did not receive OTP?</span>
                      <button
                        type="button"
                        disabled={countdown > 0}
                        onClick={handleRequestOtp}
                        className="font-medium text-[#087E8B] disabled:text-slate-400"
                      >
                        {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                )}

                {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] disabled:opacity-60 rounded-lg transition-colors"
                >
                  {loading
                    ? 'Contacting SMS server...'
                    : otpSent
                    ? 'Verify OTP'
                    : 'Request OTP'}
                </button>
              </form>

              {serverMsg && (
                <div className="rounded-xl bg-[#F5F8FC] border border-slate-200 p-4 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                  <Info className="h-4 w-4 text-[#087E8B] shrink-0 mt-0.5" />
                  <p>{serverMsg}</p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs text-slate-500 text-center">
                  Preview the full platform locally (no fake SMS OTP verification used):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setVerifiedMobileForRole(validateMobile(mobile) ? mobile.trim() : createId('m').slice(0, 10));
                      onSwitchMode('role-select');
                    }}
                    className="sm:col-span-2 py-2.5 px-4 text-sm font-medium text-[#101D3A] border border-slate-300 hover:bg-[#F5F8FC] rounded-lg transition-colors"
                  >
                    Continue to Role Selection (Local Preview)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setError('');
                    setServerMsg(null);
                    onSwitchMode(mode === 'login' ? 'register' : 'login');
                  }}
                  className="font-medium text-[#087E8B] hover:underline"
                >
                  {mode === 'login' ? 'New to ANLOC? Register' : 'Already registered? Login'}
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchMode('admin-login')}
                  className="text-slate-500 hover:text-[#101D3A]"
                >
                  Admin Access
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
