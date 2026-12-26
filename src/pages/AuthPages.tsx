import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EasyGetLogo } from '../components/BrandAndMedia';

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'verify-email' | 'admin-login';

export const AuthPages: React.FC<{ mode: AuthMode }> = ({ mode }) => {
  const {
    login,
    loginWithGoogle,
    loginWithFirebaseEmail,
    signup,
    signupWithFirebaseEmail,
    sendFirebasePasswordReset,
    navigate,
    pendingVerifyEmail,
    setPendingVerifyEmail,
    verifyEmail,
    notify,
  } = useApp();

  const [identifier, setIdentifier] = useState(mode === 'admin-login' ? 'admin@easyget.app' : 'maya.lin@studio.io');
  const [password, setPassword] = useState(mode === 'admin-login' ? 'admin123' : 'password123');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [resetEmail, setResetEmail] = useState('maya.lin@studio.io');
  const [resetSent, setResetSent] = useState(false);
  const [verifyCode, setVerifyCode] = useState('482910');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setBusy(true);
    const res = await loginWithGoogle();
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not sign in with Google.');
      return;
    }
    const isOwnerAdmin = Boolean(res.user?.verified && res.user?.role === 'Super Admin');
    if (mode === 'admin-login') {
      if (isOwnerAdmin) {
        notify('success', 'Admin access granted', `Welcome back, ${res.user?.fullName}.`);
        navigate('admin');
      } else {
        setErrorMsg('This Google account is not the authorized Firebase owner account.');
      }
      return;
    }
    if (isOwnerAdmin) {
      notify('success', 'Admin signed in', 'Admin Panel is now unlocked for your account.');
    } else {
      notify('success', 'Signed in with Google', `Welcome, ${res.user?.fullName || 'creator'}!`);
    }
    navigate('profile');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (mode === 'admin-login') {
      setErrorMsg('Use Continue with Google using the authorized Firebase owner Gmail.');
      return;
    }
    const localRes = login(identifier, password);
    if (localRes.ok) {
      notify('success', 'Welcome back', `Signed in as ${localRes.user?.fullName}.`);
      navigate('profile');
      return;
    }

    if (identifier.includes('@')) {
      setBusy(true);
      const fbRes = await loginWithFirebaseEmail(identifier, password);
      setBusy(false);
      if (fbRes.ok) {
        notify('success', 'Welcome back', `Signed in as ${fbRes.user?.fullName}.`);
        navigate('profile');
        return;
      }
    }

    setErrorMsg(localRes.error || 'Could not sign in.');
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !username.trim() || !email.trim() || !signupPass) {
      setErrorMsg('Please fill out every required field.');
      return;
    }
    if (signupPass.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (signupPass !== confirmPass) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setBusy(true);
    const fbRes = await signupWithFirebaseEmail({
      fullName,
      username,
      email,
      password: signupPass,
    });
    setBusy(false);
    if (fbRes.ok) {
      notify('success', 'Account created', 'Your account is synced to the cloud.');
      navigate('verify-email');
      return;
    }

    // Fallback to local preview signup if Email/Password provider isn't enabled yet
    const res = signup({
      fullName,
      username,
      email,
      password: signupPass,
    });
    if (!res.ok) {
      setErrorMsg(res.error || fbRes.error || 'Could not create account.');
      return;
    }
    notify('success', 'Account created', 'Please verify your email to finish setup.');
    navigate('verify-email');
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!resetEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    await sendFirebasePasswordReset(resetEmail);
    setBusy(false);
    setPendingVerifyEmail(resetEmail);
    setResetSent(true);
    notify('success', 'Recovery link sent', `Check ${resetEmail} for your reset instructions.`);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (verifyCode.trim().length < 4) {
      setErrorMsg('Enter the 6-digit verification code.');
      return;
    }
    verifyEmail();
    navigate('profile');
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-3">
          <EasyGetLogo size="lg" showText={false} onClick={() => navigate('home')} />
          <h1 className="font-display font-bold text-3xl text-[#172033] dark:text-white">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'signup' && 'Create Your Account'}
            {mode === 'forgot-password' && 'Reset Password'}
            {mode === 'verify-email' && 'Verify Your Email'}
            {mode === 'admin-login' && 'Admin Sign In'}
          </h1>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-sm">
            {mode === 'login' && 'Sign in with your username, email, or Google account to sync across devices.'}
            {mode === 'signup' && 'Register with email to save downloads, favorites, and creator settings.'}
            {mode === 'forgot-password' && 'Enter your registered email to receive a password recovery code.'}
            {mode === 'verify-email' && `Enter the 6-digit code sent to ${pendingVerifyEmail || 'your email address'}.`}
            {mode === 'admin-login' && 'Sign in with the Firebase owner Google account to unlock the Admin Panel.'}
          </p>
        </div>

        <div className="eg-surface rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
          {/* Quick Mode Switcher */}
          {mode !== 'admin-login' && (
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl eg-surface-elevated">
              {(
                [
                  ['login', 'Login'],
                  ['signup', 'Signup'],
                  ['forgot-password', 'Reset'],
                  ['verify-email', 'Verify'],
                ] as [AuthMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    navigate(m);
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    mode === m ? 'eg-btn-gradient' : 'text-[#55607A] dark:text-[#B4B8D4]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/12 border border-rose-500/35 flex items-start gap-2.5 text-xs text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ADMIN LOGIN (Firebase Owner Google Account Only) */}
          {mode === 'admin-login' && (
            <div className="flex flex-col gap-4">
              <div className="p-3.5 rounded-xl bg-[#7D8FF5]/12 border border-[#7D8FF5]/30 flex items-start gap-2.5 text-xs text-[#172033] dark:text-[#E5E8FF]">
                <ShieldCheck className="w-4 h-4 text-[#6BD8EF] shrink-0 mt-0.5" />
                <span>
                  Admin access is strictly locked to the verified Google account that owns this Firebase project.
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="eg-btn-gradient h-12 text-sm font-bold inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#ffffff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#ffffff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#ffffff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#ffffff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>{busy ? 'Verifying...' : 'Continue with Google'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="eg-btn-ghost h-10 text-xs font-semibold"
              >
                Back to Home
              </button>
            </div>
          )}

          {/* REGULAR LOGIN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                  Username or Email
                </span>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username or you@example.com"
                  className="eg-input h-12 px-3.5 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="eg-input w-full h-12 pl-3.5 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#55607A] dark:text-[#B4B8D4]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#7D8FF5]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate('forgot-password')}
                  className="font-semibold text-[#7D8FF5] dark:text-[#6BD8EF] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={busy} className="eg-btn-gradient h-12 text-sm font-bold mt-1 disabled:opacity-60">
                {busy ? 'Signing in...' : 'Login'}
              </button>

              <div className="flex items-center gap-3 my-0.5">
                <div className="h-px flex-1 bg-[#7D8FF5]/20" />
                <span className="text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4]">or sync with cloud</span>
                <div className="h-px flex-1 bg-[#7D8FF5]/20" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="eg-btn-ghost h-11 text-sm font-semibold inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="pt-2 border-t border-[#7D8FF5]/15 flex items-center justify-center text-xs text-[#55607A] dark:text-[#B4B8D4]">
                <span>Demo: <span className="font-mono">maya.lin@studio.io</span></span>
              </div>
            </form>
          )}

          {/* SIGNUP */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Full Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maya Lin"
                  className="eg-input h-11 px-3.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="mayalin_3d"
                  className="eg-input h-11 px-3.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="eg-input h-11 px-3.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Password</span>
                <input
                  type="password"
                  value={signupPass}
                  onChange={(e) => setSignupPass(e.target.value)}
                  placeholder="At least 6 characters"
                  className="eg-input h-11 px-3.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Confirm Password</span>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Repeat your password"
                  className="eg-input h-11 px-3.5 text-sm"
                />
              </label>
              <button type="submit" disabled={busy} className="eg-btn-gradient h-12 text-sm font-bold mt-1 disabled:opacity-60">
                {busy ? 'Creating Account...' : 'Create Account'}
              </button>

              <div className="flex items-center gap-3 my-0.5">
                <div className="h-px flex-1 bg-[#7D8FF5]/20" />
                <span className="text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4]">or</span>
                <div className="h-px flex-1 bg-[#7D8FF5]/20" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="eg-btn-ghost h-11 text-sm font-semibold inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'forgot-password' && (
            resetSent ? (
              <div className="flex flex-col items-center text-center gap-4 py-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/18 text-emerald-500 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <p className="font-display font-bold text-xl text-[#172033] dark:text-white">
                  Recovery Link Sent
                </p>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4]">
                  We sent reset instructions to <span className="font-mono font-semibold">{resetEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    navigate('login');
                  }}
                  className="eg-btn-gradient w-full h-11 text-sm font-bold"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleReset} className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#7D8FF5]/15 text-[#7D8FF5] dark:text-[#6BD8EF] flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                    Registered Email
                  </span>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="eg-input h-12 px-3.5 text-sm"
                  />
                </label>
                <button type="submit" className="eg-btn-gradient h-12 text-sm font-bold">
                  Send Reset Code
                </button>
              </form>
            )
          )}

          {/* EMAIL VERIFICATION */}
          {mode === 'verify-email' && (
            <form onSubmit={handleVerify} className="flex flex-col gap-4 items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6BD8EF] to-[#F3A6F5] text-[#080B1A] flex items-center justify-center shadow-lg">
                <MailCheck className="w-7 h-7" />
              </div>
              <label className="flex flex-col gap-1.5 w-full text-left">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                  6-Digit Verification Code
                </span>
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  className="eg-input h-12 px-3.5 text-center font-mono text-lg tracking-widest"
                />
              </label>
              <button type="submit" className="eg-btn-gradient w-full h-12 text-sm font-bold">
                Verify Email
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
