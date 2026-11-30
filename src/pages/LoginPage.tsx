import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { storageService } from '../services/storageService';
import { AuthSession, Language } from '../types';

interface LoginPageProps {
  initialTab?: 'signin' | 'signup';
  onAuthenticated: (session: AuthSession) => void;
}

type AuthTab = 'signin' | 'signup';
type SignInMethod = 'password' | 'otp';

export const LoginPage: React.FC<LoginPageProps> = ({
  initialTab = 'signin',
  onAuthenticated,
}) => {
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState<AuthTab>(initialTab);
  const [signInMethod, setSignInMethod] = useState<SignInMethod>('password');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setAuthTab(initialTab);
    setErrorMsg(null);
    setInfoMsg(null);
  }, [initialTab]);

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneOrEmailOtp, setPhoneOrEmailOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Create Shop Account fields
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [city, setCity] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>('Hinglish');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const supabaseLive = storageService.isSupabaseReady();

  const handleTabSwitch = (tab: AuthTab) => {
    setAuthTab(tab);
    setErrorMsg(null);
    setInfoMsg(null);
    navigate(tab === 'signin' ? '/login' : '/signup', { replace: true });
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (signInMethod === 'password') {
      if (!email.trim() || !email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }

      setIsLoading(true);
      try {
        const session = await storageService.signInWithEmail(email.trim(), password);
        onAuthenticated(session);
        navigate('/dashboard');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!otpSent) {
      if (phoneOrEmailOtp.trim().length < 6) {
        setErrorMsg('Enter your 10-digit mobile number or email for OTP.');
        return;
      }
      setIsLoading(true);
      try {
        const isEmail = phoneOrEmailOtp.includes('@');
        const res = await storageService.sendOtp(
          phoneOrEmailOtp.trim(),
          isEmail ? 'email' : 'phone'
        );
        setOtpSent(true);
        setInfoMsg(
          res.mode === 'supabase'
            ? isEmail
              ? 'Magic link / OTP sent to your email.'
              : '6-digit SMS OTP sent to your phone.'
            : 'Demo OTP ready! Enter any 6 digits (e.g. 123456) to verify.'
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not send OTP.');
      } finally {
        setIsLoading(false);
      }
    } else {
      if (otpCode.trim().length < 4) {
        setErrorMsg('Please enter the verification OTP.');
        return;
      }
      setIsLoading(true);
      try {
        const session = await storageService.verifyPhoneOtp(phoneOrEmailOtp.trim(), otpCode.trim());
        onAuthenticated(session);
        navigate('/dashboard');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Invalid OTP.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!shopName.trim()) {
      setErrorMsg('Please enter your kirana shop name.');
      return;
    }
    if (!ownerName.trim()) {
      setErrorMsg('Please enter the shop owner name.');
      return;
    }
    if (!city.trim()) {
      setErrorMsg('Please enter your city or locality.');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg('Create a password of at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await storageService.createShopAccount({
        email: signupEmail.trim(),
        password: signupPassword,
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        city: city.trim(),
        preferredLanguage,
      });

      if (result.requiresEmailConfirmation) {
        setInfoMsg('Shop account created! Check your email to confirm and then sign in.');
        handleTabSwitch('signin');
        return;
      }

      if (result.session) {
        onAuthenticated(result.session);
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create shop account.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunchDemo = () => {
    setErrorMsg(null);
    setIsDemoLoading(true);
    window.setTimeout(() => {
      const session = storageService.launchDemoStore();
      onAuthenticated(session);
      navigate('/dashboard');
    }, 320);
  };

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-[#040914] via-[#09152B] to-[#0D2144] text-slate-100 flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 bg-navy-grid pointer-events-none" />
      <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="group inline-flex items-center gap-2 rounded-xl border border-blue-400/25 bg-[#0F1B33] hover:border-blue-400 hover:bg-blue-950/70 hover:-translate-y-0.5 hover:shadow-md px-3.5 py-2 text-xs font-bold text-slate-200 hover:text-white transition-all duration-150"
        >
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to BolKhata
        </button>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full border ${
            supabaseLive
              ? 'bg-blue-500/15 text-blue-300 border-blue-400/30'
              : 'bg-amber-500/15 text-amber-300 border-amber-400/30'
          }`}
        >
          <ShieldCheck size={12} />
          {supabaseLive ? 'Supabase Cloud' : 'Instant Demo Ready'}
        </span>
      </header>

      {/* Centered Focused Dark Blue Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md bg-[#0E1930]/95 backdrop-blur-md rounded-3xl border border-blue-500/25 shadow-2xl shadow-blue-950/80 p-6 sm:p-8"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <BrandMark variant="light" size="md" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-4">
              {authTab === 'signin'
                ? 'Welcome Back to Your Khata'
                : 'Apni Dukaan ka Digital Voice Khata'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {authTab === 'signin'
                ? 'Sign in to access your isolated store ledger & stock.'
                : 'Create your own kirana store profile in under 30 seconds.'}
            </p>
          </div>

          {/* Animated Auth Mode Tabs */}
          <div className="relative grid grid-cols-2 bg-[#070E1D] p-1 rounded-xl mb-6 border border-slate-800">
            {(['signin', 'signup'] as AuthTab[]).map((tab) => {
              const active = authTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleTabSwitch(tab)}
                  className={`relative z-10 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-blue-600 rounded-lg shadow-md shadow-blue-900/40 -z-10"
                    />
                  )}
                  {tab === 'signin' ? 'Sign In' : 'Create Shop Account'}
                </button>
              );
            })}
          </div>

          {/* Alerts */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2.5 text-xs font-medium text-rose-200"
              >
                {errorMsg}
              </motion.div>
            )}
            {infoMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 rounded-xl bg-blue-500/15 border border-blue-400/35 px-3.5 py-2.5 text-xs font-medium text-blue-200"
              >
                {infoMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Body */}
          <AnimatePresence mode="wait">
            {authTab === 'signin' ? (
              <motion.form
                key="signin-form"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSignInSubmit}
                className="space-y-4"
              >
                {/* Sign-In Method Toggle */}
                <div className="flex items-center justify-between bg-[#070E1D] rounded-lg p-1 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod('password');
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      signInMethod === 'password'
                        ? 'bg-[#162646] text-blue-300 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Email &amp; Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod('otp');
                      setOtpSent(false);
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      signInMethod === 'otp'
                        ? 'bg-[#162646] text-blue-300 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Phone OTP / Magic Link
                  </button>
                </div>

                {signInMethod === 'password' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="owner@balajikirana.in"
                          className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Mobile Number or Email
                      </label>
                      <div className="relative">
                        <Phone
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="text"
                          value={phoneOrEmailOtp}
                          onChange={(e) => setPhoneOrEmailOtp(e.target.value)}
                          placeholder="+91 98765 43210 or email"
                          disabled={otpSent}
                          className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 disabled:opacity-60 transition-all"
                        />
                      </div>
                    </div>

                    {otpSent && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-semibold text-slate-300">
                            Enter 6-Digit OTP
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              setOtpCode('');
                            }}
                            className="text-[11px] font-semibold text-blue-400 hover:underline"
                          >
                            Change contact
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] px-4 py-2.5 text-center text-base font-bold tracking-[0.35em] text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                        />
                      </motion.div>
                    )}
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/35 active:translate-y-0 text-white font-bold text-sm py-3 px-4 shadow-md transition-all duration-200 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Authenticating...
                    </>
                  ) : signInMethod === 'otp' ? (
                    <>
                      {otpSent ? 'Verify & Open Khata' : 'Send OTP / Magic Link'}
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  ) : (
                    <>
                      Sign In to Store
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="signup-form"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSignUpSubmit}
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Kirana Shop Name
                  </label>
                  <div className="relative">
                    <Store
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g. Laxmi Super Mart"
                      className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Owner Name
                    </label>
                    <div className="relative">
                      <User
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Owner name"
                        className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      City
                    </label>
                    <div className="relative">
                      <MapPin
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Hyderabad"
                        className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Preferred Voice Language
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Hinglish', 'Tenglish', 'English'] as Language[]).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setPreferredLanguage(lang)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 ${
                          preferredLanguage === lang
                            ? 'bg-blue-600/25 border-blue-400 text-blue-300 shadow-xs'
                            : 'bg-[#081020] border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="dukaan@example.com"
                      className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] pl-9 pr-9 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/35 active:translate-y-0 text-white font-bold text-sm py-3 px-4 shadow-md transition-all duration-200 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating Store...
                    </>
                  ) : (
                    <>
                      Create Digital Khata
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Divider + 1-Click Instant Demo Store CTA */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#0E1930] px-3 text-slate-400 font-medium">
                Want to explore immediately?
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunchDemo}
            disabled={isDemoLoading}
            className="group w-full flex items-center justify-center gap-2 rounded-xl border border-blue-400/35 bg-blue-500/10 hover:bg-blue-500/20 hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 text-blue-200 hover:text-white font-bold text-sm py-3 px-4 transition-all duration-200 disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isDemoLoading ? (
              <>
                <Loader2 size={16} className="animate-spin text-blue-400" />
                Opening Sri Balaji Kirana Store...
              </>
            ) : (
              <>
                <Sparkles
                  size={16}
                  className="text-cyan-400 group-hover:scale-110 transition-transform"
                />
                Explore Live Demo Store (1-Click)
              </>
            )}
          </button>
        </motion.div>
      </main>

      <footer className="relative z-10 py-4 text-center text-[11px] text-slate-500">
        BolKhata • Secure Digital Udhaar &amp; Kirana Inventory
      </footer>
    </div>
  );
};
