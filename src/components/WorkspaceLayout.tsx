import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Database,
  HelpCircle,
  Keyboard,
  LogOut,
  MapPin,
  Mic,
  MicOff,
  Package,
  RefreshCw,
  RotateCcw,
  Send,
  Store,
  Users,
  X,
} from 'lucide-react';
import { AudioWaveform, BrandMark } from './BrandMark';
import { CustomerLedgerDrawer } from './CustomerLedgerDrawer';
import { DisambiguationModal } from './DisambiguationModal';
import { useWorkspace } from '../context/WorkspaceContext';
import { Language } from '../types';

export const WorkspaceLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    session,
    shop,
    customers,
    transactions,
    lowStockItems,
    totalUdhaar,
    language,
    selectedCustomerId,
    undoState,
    undoSecondsLeft,
    retryToast,
    disambiguation,
    isSpeechSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    setSelectedCustomerId,
    setRetryToast,
    setDisambiguation,
    startListening,
    stopListening,
    processTranscript,
    resolveDisambiguation,
    handleUndo,
    handleLanguageChange,
    handleQuickDrawerEntry,
    handleResetDemo,
    handleLogout,
  } = useWorkspace();

  const [dockInputOpen, setDockInputOpen] = useState(false);
  const [dockCommand, setDockCommand] = useState('');

  const drawerCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const isDemoShop = shop.id === 'demo-shop-balaji-001';

  const pageMeta = useMemo(() => {
    if (location.pathname === '/khata') {
      return {
        title: 'Khata Ledger',
        subtitle: 'Manage customer udhaar balances & WhatsApp payment reminders',
      };
    }
    if (location.pathname === '/stock') {
      return {
        title: 'Stock Inventory',
        subtitle: 'Track ration quantities, multilingual voice aliases & low-stock alerts',
      };
    }
    return {
      title: 'Live Voice Activity',
      subtitle: 'Voice command center, instant receipts & real-time transaction feed',
    };
  }, [location.pathname]);

  const navItems = [
    {
      to: '/dashboard',
      label: 'Live Activity',
      icon: Activity,
      badge: null as string | number | null,
      alert: false,
    },
    {
      to: '/khata',
      label: 'Khata Ledger',
      icon: Users,
      badge: customers.length,
      alert: false,
    },
    {
      to: '/stock',
      label: 'Stock Inventory',
      icon: Package,
      badge: lowStockItems.length > 0 ? `${lowStockItems.length} Low` : null,
      alert: lowStockItems.length > 0,
    },
  ];

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex">
      {/* DESKTOP DARK BLUE SIDEBAR */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#081225] border-r border-blue-500/15 z-30">
        <div className="p-6 border-b border-blue-500/15">
          <BrandMark variant="light" size="md" />
        </div>

        {/* Active Store Card */}
        <div className="px-4 pt-5 pb-3">
          <div className="rounded-2xl bg-[#0E1B34] border border-blue-500/20 p-4 space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-600/20 border border-blue-400/30 text-blue-400 flex items-center justify-center shrink-0">
                <Store size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-white truncate">{shop.shop_name}</p>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                  <MapPin size={10} className="text-blue-400 shrink-0" />
                  {shop.city || 'India'} • {session.ownerName}
                </p>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                  session.mode === 'supabase'
                    ? 'bg-blue-500/15 text-blue-300 border-blue-400/30'
                    : isDemoShop
                      ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                }`}
              >
                <Database size={10} />
                {session.mode === 'supabase'
                  ? 'Supabase Cloud'
                  : isDemoShop
                    ? 'Demo Kirana Store'
                    : 'Isolated Store'}
              </span>
            </div>
          </div>
        </div>

        {/* Dedicated Page Navigation */}
        <nav className="flex-1 px-4 py-3 space-y-1.5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Workspace Pages
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                      : 'text-slate-400 hover:text-white hover:bg-[#0F1E3A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        size={18}
                        className={
                          isActive
                            ? 'text-white'
                            : 'text-slate-400 group-hover:text-blue-400 transition-colors'
                        }
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== null && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.alert
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                            : isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer with Always-Visible Logout */}
        <div className="p-4 border-t border-blue-500/15 space-y-2">
          {isDemoShop && session.mode === 'demo' && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0D182E] hover:bg-[#132240] hover:border-blue-500/40 px-3.5 py-2.5 text-xs font-bold text-slate-300 hover:text-white transition-all"
            >
              <RefreshCw size={14} />
              Reset Demo Store
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-600 hover:border-rose-500 hover:text-white px-3.5 py-2.5 text-xs font-extrabold text-rose-300 transition-all duration-150"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN SHELL */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* TOP HEADER BAR */}
        <header className="sticky top-0 z-20 bg-[#081225]/90 backdrop-blur-md border-b border-blue-500/15">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            {/* Mobile Brand + Page Title */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden">
                <BrandMark variant="light" size="sm" />
              </div>
              <div className="hidden lg:block min-w-0">
                <h1 className="text-lg font-extrabold text-white tracking-tight truncate">
                  {pageMeta.title}
                </h1>
                <p className="text-xs text-slate-400 truncate">{pageMeta.subtitle}</p>
              </div>
              <span className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 border border-blue-400/25 px-2.5 py-1 text-[11px] font-bold text-blue-200 truncate max-w-[160px]">
                <Store size={12} className="text-blue-400 shrink-0" />
                <span className="truncate">{shop.shop_name}</span>
              </span>
            </div>

            {/* KPI Pills + Language + Visible Logout */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => navigate('/khata')}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:-translate-y-0.5 transition-all"
              >
                <span>Udhaar:</span>
                <span className="tabular-nums font-extrabold">
                  ₹{totalUdhaar.toLocaleString('en-IN')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/stock')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold hover:-translate-y-0.5 transition-all ${
                  lowStockItems.length > 0
                    ? 'bg-amber-500/15 border-amber-400/35 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25'
                }`}
              >
                <AlertTriangle size={12} />
                <span>Low Stock:</span>
                <span className="tabular-nums font-extrabold">{lowStockItems.length}</span>
              </button>

              {/* Language Switcher */}
              <div className="hidden md:flex items-center bg-[#060D1A] rounded-xl p-0.5 border border-slate-800">
                {(['Hinglish', 'Tenglish', 'English'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => handleLanguageChange(lang)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      language === lang
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <select
                aria-label="Voice Language"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="md:hidden rounded-xl border border-slate-700 bg-[#0B162C] px-2 py-1.5 text-xs font-bold text-slate-200"
              >
                <option value="Hinglish">Hinglish</option>
                <option value="Tenglish">Tenglish</option>
                <option value="English">English</option>
              </select>

              {/* Always-Visible Top-Bar Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-600 hover:border-rose-500 text-rose-300 hover:text-white px-3 py-1.5 text-xs font-extrabold transition-all duration-150"
              >
                <LogOut size={13} />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile Page Switcher */}
          <div className="lg:hidden border-t border-blue-500/15 px-3 flex items-center justify-around">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `relative flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold transition-colors ${
                      isActive ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={15} />
                      <span>{item.label.split(' ')[0]}</span>
                      {item.alert && (
                        <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                      )}
                      {isActive && (
                        <motion.span
                          layoutId="mobile-page-underline"
                          className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-500 rounded-full"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </header>

        {/* DEDICATED ROUTE PAGE CONTENT */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 pb-44">
          <Outlet />
        </main>
      </div>

      {/* FRIENDLY RETRY TOAST */}
      <AnimatePresence>
        {retryToast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-36 left-1/2 lg:left-[calc(50%+9rem)] -translate-x-1/2 z-40 w-[92%] max-w-md rounded-2xl bg-[#0F1E3A] border border-blue-400/30 text-white px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <HelpCircle size={18} className="text-amber-400 shrink-0" />
              <span>{retryToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setRetryToast(null)}
              className="text-slate-400 hover:text-white"
              aria-label="Dismiss toast"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PERSISTENT STICKY BOTTOM VOICE DOCK */}
      <div className="fixed bottom-0 inset-x-0 lg:left-72 z-30 pointer-events-none">
        <div className="max-w-3xl mx-auto px-4 pb-4 flex flex-col items-center gap-2.5">
          {/* Streaming Transcript Pill */}
          <AnimatePresence>
            {(isListening || interimTranscript || isSpeaking) && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                className="pointer-events-auto rounded-full bg-[#0C1830]/95 text-white px-4 py-2 shadow-2xl border border-blue-400/40 flex items-center gap-3 max-w-md"
              >
                <AudioWaveform
                  active={isListening || isSpeaking}
                  bars={10}
                  colorClass="bg-cyan-400"
                  heightClass="h-5"
                />
                <span className="text-xs sm:text-sm font-semibold truncate">
                  {interimTranscript
                    ? `"${interimTranscript}"`
                    : isSpeaking
                      ? 'Speaking confirmation...'
                      : `Listening (${language})... Speak now`}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 5-Second Countdown Undo Bar */}
          <AnimatePresence>
            {undoState && undoSecondsLeft > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#0E1B34] border border-blue-400/30 shadow-2xl px-4 py-2.5 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      Saved: {undoState.summary}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Galti hui? Undo ({undoSecondsLeft}s)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-extrabold text-xs px-3.5 py-2 transition-all"
                  >
                    <RotateCcw size={13} />
                    Undo ({undoSecondsLeft}s)
                  </button>
                </div>
                <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: 5, ease: 'linear' }}
                    className="h-full bg-blue-500"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Keyboard / Mobile Dictation Bar (always accessible on every page) */}
          <AnimatePresence>
            {dockInputOpen && (
              <motion.form
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!dockCommand.trim()) return;
                  processTranscript(dockCommand.trim());
                  setDockCommand('');
                }}
                className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#0D182F]/95 backdrop-blur-md border border-blue-400/35 shadow-2xl p-2 flex items-center gap-2"
              >
                <input
                  type="text"
                  autoFocus
                  value={dockCommand}
                  onChange={(e) => setDockCommand(e.target.value)}
                  placeholder='Type or use phone mic (e.g. "Ramesh 250")...'
                  className="flex-1 bg-transparent px-3 py-1.5 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3 py-2 transition-colors"
                >
                  <Send size={12} />
                  Send
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Centered 80px Electric Blue Floating Mic Orb + Keyboard Input Toggle */}
          <div className="pointer-events-auto relative flex items-center justify-center gap-3">
            <div className="relative flex items-center justify-center">
              <motion.span
                animate={
                  isListening
                    ? { scale: [1, 1.45, 1], opacity: [0.55, 0.1, 0.55] }
                    : { scale: [1, 1.2, 1], opacity: [0.3, 0.08, 0.3] }
                }
                transition={{ duration: isListening ? 1.1 : 2.6, repeat: Infinity }}
                className={`absolute h-20 w-20 rounded-full ${
                  isListening ? 'bg-rose-500' : 'bg-blue-500'
                }`}
              />

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.07 }}
                onClick={() => (isListening ? stopListening() : startListening())}
                aria-label={isListening ? 'Stop voice listening' : 'Tap to speak'}
                className={`relative h-20 w-20 rounded-full flex flex-col items-center justify-center text-white shadow-2xl border-4 border-[#060D1A] cursor-pointer transition-all duration-200 ${
                  isListening
                    ? 'bg-rose-600 shadow-rose-600/40 hover:shadow-rose-500/60'
                    : 'bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 shadow-blue-600/40 hover:from-cyan-500 hover:to-blue-600 hover:shadow-blue-500/60'
                }`}
              >
                {isSpeechSupported ? (
                  isListening ? (
                    <MicOff size={28} strokeWidth={2.4} />
                  ) : (
                    <Mic size={28} strokeWidth={2.4} />
                  )
                ) : (
                  <Mic size={28} strokeWidth={2.4} />
                )}
                <span className="text-[9px] font-extrabold uppercase tracking-wider mt-0.5">
                  {isListening ? 'Stop' : 'Boliye'}
                </span>
              </motion.button>
            </div>

            <button
              type="button"
              onClick={() => setDockInputOpen((o) => !o)}
              aria-label="Toggle keyboard command input"
              title="Type or use mobile keyboard dictation"
              className={`h-11 w-11 rounded-full border flex items-center justify-center shadow-lg transition-all ${
                dockInputOpen
                  ? 'bg-blue-600 border-blue-400 text-white'
                  : 'bg-[#0E1B34]/95 border-blue-500/30 text-blue-300 hover:bg-blue-950 hover:text-white'
              }`}
            >
              {dockInputOpen ? <X size={18} /> : <Keyboard size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* DISAMBIGUATION MODAL */}
      <DisambiguationModal
        isOpen={Boolean(disambiguation)}
        queryName={disambiguation?.command.customerQuery || ''}
        candidates={disambiguation?.candidates || []}
        pendingDescription={disambiguation?.description || ''}
        onSelect={resolveDisambiguation}
        onCancel={() => setDisambiguation(null)}
      />

      {/* CUSTOMER LEDGER HISTORY DRAWER */}
      <CustomerLedgerDrawer
        customer={drawerCustomer}
        transactions={transactions}
        shopName={shop.shop_name}
        language={language}
        onClose={() => setSelectedCustomerId(null)}
        onQuickEntry={handleQuickDrawerEntry}
      />
    </div>
  );
};
