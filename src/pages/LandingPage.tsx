import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogIn,
  MessageSquare,
  Mic,
  Sparkles,
  TrendingUp,
  UserPlus,
  Volume2,
} from 'lucide-react';
import { AudioWaveform, BrandMark } from '../components/BrandMark';
import { storageService } from '../services/storageService';
import { AuthSession } from '../types';

interface LandingPageProps {
  onAuthenticated: (session: AuthSession) => void;
}

interface DemoScenario {
  id: string;
  pill: string;
  langBadge: string;
  customer: string;
  deltaText: string;
  newBalance: number;
  tone: 'credit' | 'payment';
  spokenReply: string;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'credit',
    pill: '"Ramesh ke khate mein ₹250 dal do"',
    langBadge: 'Hinglish',
    customer: 'Ramesh Kumar',
    deltaText: '+ ₹250 Udhaar',
    newBalance: 1700,
    tone: 'credit',
    spokenReply: '"Ramesh Kumar ke khate mein 250 rupaye jod diye. Kul baki ₹1,700."',
  },
  {
    id: 'payment',
    pill: '"Suresh Reddy 500 ichadu"',
    langBadge: 'Tenglish',
    customer: 'Suresh Reddy',
    deltaText: '- ₹500 Jama',
    newBalance: 320,
    tone: 'payment',
    spokenReply: '"Suresh Reddy nunchi 500 rupees receive ayindi. Balance ₹320."',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onAuthenticated }) => {
  const navigate = useNavigate();

  const [activeScenarioId, setActiveScenarioId] = useState<string>('credit');
  const [isSimulatingVoice, setIsSimulatingVoice] = useState<boolean>(false);
  const [simulatedBalances, setSimulatedBalances] = useState<Record<string, number>>({
    'Ramesh Kumar': 1450,
    'Suresh Reddy': 820,
  });
  const [lastPreviewReply, setLastPreviewReply] = useState<string>(
    'Tap a voice command above to preview instant Hinglish & Tenglish khata updates.'
  );
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const activeScenario =
    DEMO_SCENARIOS.find((s) => s.id === activeScenarioId) || DEMO_SCENARIOS[0];

  const triggerPreviewScenario = (scenario: DemoScenario) => {
    setActiveScenarioId(scenario.id);
    setIsSimulatingVoice(true);
    setLastPreviewReply('Listening & parsing voice intent...');

    window.setTimeout(() => {
      setIsSimulatingVoice(false);
      setSimulatedBalances((prev) => ({
        ...prev,
        [scenario.customer]: scenario.newBalance,
      }));
      setLastPreviewReply(scenario.spokenReply);
    }, 800);
  };

  const handleLaunchDemo = () => {
    setIsDemoLoading(true);
    window.setTimeout(() => {
      const session = storageService.launchDemoStore();
      onAuthenticated(session);
      navigate('/dashboard');
    }, 320);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#040914] via-[#09152B] to-[#0E2347] text-white flex flex-col justify-between">
      {/* Subtle Dark Blue Blueprint Grid & Ambient Glows */}
      <div className="absolute inset-0 bg-navy-grid pointer-events-none" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[440px] w-[660px] rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <BrandMark variant="light" size="md" />

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-blue-100 hover:text-white hover:bg-blue-500/20 border border-blue-400/25 hover:border-blue-400/60 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150"
          >
            <LogIn size={15} />
            Login
          </button>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/35 active:translate-y-0 px-4 py-2 text-xs sm:text-sm font-extrabold shadow-md transition-all duration-150"
          >
            <UserPlus size={15} />
            Sign Up
          </button>
        </div>
      </header>

      {/* Centerpiece Opening Showcase */}
      <main className="relative z-10 max-w-4xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col items-center text-center">
        {/* Animated Blue Mic Emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative mb-6 flex items-center justify-center"
        >
          <motion.span
            animate={{ scale: [1, 1.38, 1], opacity: [0.38, 0.06, 0.38] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-28 w-28 rounded-full bg-blue-400/40"
          />
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.55, 0.15, 0.55] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="absolute h-24 w-24 rounded-full border border-cyan-300/40"
          />
          <div className="relative h-20 w-20 rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-2xl shadow-blue-900/60 ring-4 ring-blue-400/25">
            <Mic size={36} strokeWidth={2.4} />
          </div>
        </motion.div>

        {/* Project Title & Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="space-y-3 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-400/30 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-blue-300 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            Voice-First Kirana Operating System
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none">
            Bol<span className="text-blue-400">Khata</span>
          </h1>

          <p className="text-lg sm:text-2xl font-bold text-blue-100">
            Boliye, aur Dukaan ka Khata Apne Aap Likha Jaaye.
          </p>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Record customer udhaar, cash/UPI payments, and ration inventory in Hinglish, Tenglish,
            or English — completely hands-free at your kirana counter.
          </p>
        </motion.div>

        {/* Primary Action Buttons: Navigate to /login or /signup */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="group w-full sm:w-48 flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-blue-600/40 active:translate-y-0 font-extrabold text-sm sm:text-base px-6 py-3.5 shadow-xl transition-all duration-200"
          >
            <LogIn size={18} />
            <span>Login</span>
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="group w-full sm:w-52 flex items-center justify-center gap-2 rounded-2xl bg-[#0F1B33]/80 hover:bg-[#162749] text-white border-2 border-blue-400/35 hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 font-extrabold text-sm sm:text-base px-6 py-3.5 backdrop-blur-sm transition-all duration-200"
          >
            <UserPlus size={18} />
            <span>Sign Up</span>
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        {/* Instant 1-Click Demo Store Shortcut */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.24 }}
          className="mt-3.5"
        >
          <button
            type="button"
            onClick={handleLaunchDemo}
            disabled={isDemoLoading}
            className="group inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-blue-200 hover:text-white hover:bg-blue-500/15 transition-all"
          >
            {isDemoLoading ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                Opening Sri Balaji Kirana Store...
              </>
            ) : (
              <>
                <Sparkles
                  size={13}
                  className="text-cyan-400 group-hover:scale-110 transition-transform"
                />
                Or Explore Live Demo Store (1-Click) →
              </>
            )}
          </button>
        </motion.div>

        {/* Interactive Voice Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.26 }}
          className="mt-8 w-full max-w-2xl text-left rounded-2xl bg-[#0E1A32]/85 backdrop-blur-md border border-blue-400/20 p-4 sm:p-5 shadow-2xl shadow-blue-950/70"
        >
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
                <Sparkles size={15} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Interactive Voice Preview
                </p>
                <p className="text-[11px] text-slate-400">
                  Tap a voice pill below to see BolKhata update a ledger live
                </p>
              </div>
            </div>
            <AudioWaveform active={isSimulatingVoice} bars={12} colorClass="bg-cyan-400" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3.5">
            {DEMO_SCENARIOS.map((scenario) => {
              const isSelected = activeScenarioId === scenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => triggerPreviewScenario(scenario)}
                  className={`group text-left rounded-xl px-3.5 py-2.5 border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 ${isSelected
                      ? 'bg-blue-600/25 text-white border-blue-400 shadow-md hover:shadow-lg'
                      : 'bg-[#081020]/80 text-slate-200 border-slate-700/80 hover:bg-blue-950/60 hover:border-blue-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${isSelected
                          ? 'bg-blue-500 text-white'
                          : 'bg-slate-800 text-blue-300'
                        }`}
                    >
                      <Mic size={10} className="group-hover:scale-110 transition-transform" />
                      {scenario.langBadge}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${scenario.tone === 'credit' ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                    >
                      {scenario.deltaText}
                    </span>
                  </div>
                  <p className="text-xs font-semibold leading-snug">{scenario.pill}</p>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeScenario.id}-${simulatedBalances[activeScenario.customer]}-${isSimulatingVoice}`}
              initial={{ opacity: 0.65, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.65 }}
              transition={{ duration: 0.22 }}
              className="rounded-xl bg-[#070E1D] text-white p-3.5 shadow-lg border border-blue-500/20 hover:border-blue-400/40 transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm ${activeScenario.tone === 'credit'
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                  >
                    {activeScenario.customer
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-white">{activeScenario.customer}</p>
                      {!isSimulatingVoice && <CheckCircle2 size={14} className="text-blue-400" />}
                    </div>
                    <p className="text-xs text-slate-400">
                      {isSimulatingVoice ? 'Parsing voice intent...' : activeScenario.deltaText}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Updated Due
                  </p>
                  <p className="text-lg font-extrabold text-white tabular-nums">
                    ₹{simulatedBalances[activeScenario.customer].toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-300">
                <Volume2 size={14} className="text-blue-400 shrink-0" />
                <span className="truncate">{lastPreviewReply}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Bottom Trust Bar */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-5 border-t border-blue-500/15 flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs font-medium text-slate-300">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <Mic size={14} className="text-blue-400" />
            Zero Typing
          </span>
          <span className="text-slate-700 hidden sm:inline">•</span>
          <span className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <TrendingUp size={14} className="text-blue-400" />
            Hinglish &amp; Tenglish Ready
          </span>
          <span className="text-slate-700 hidden sm:inline">•</span>
          <span className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <MessageSquare size={14} className="text-blue-400" />
            Instant WhatsApp Khata Reminders
          </span>
        </div>
        <span className="text-blue-300/75 text-[11px]">Built for Indian Kirana Stores</span>
      </footer>
    </div>
  );
};
