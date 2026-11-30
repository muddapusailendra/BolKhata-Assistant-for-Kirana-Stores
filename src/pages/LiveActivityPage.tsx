import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Mic,
  Package,
  Send,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

interface QuickChip {
  label: string;
  transcript: string;
  badge: string;
}

const SIMULATOR_CHIPS: QuickChip[] = [
  {
    label: 'Ramesh +₹250 Udhaar',
    transcript: 'Ramesh ke khate mein 250 rupaye dal do',
    badge: 'Hinglish',
  },
  {
    label: 'Suresh Reddy +₹450',
    transcript: 'Suresh Reddy account lo 450 rupees add cheyi',
    badge: 'Tenglish',
  },
  {
    label: 'Ramesh ₹500 Jama',
    transcript: 'Ramesh ne 500 rupaye jama kiye',
    badge: 'Payment',
  },
  {
    label: 'Lakshmi Balance Check',
    transcript: 'Lakshmi ka kitna baki hai?',
    badge: 'Query',
  },
  {
    label: '5kg Chini Kam Karo',
    transcript: '5 kilo chini stock se kam kar do',
    badge: 'Stock',
  },
  {
    label: '10L Oil Restock',
    transcript: '10 L sunflower oil stock add karo',
    badge: 'Restock',
  },
  {
    label: 'Suresh? (Ambiguity)',
    transcript: 'Suresh ke khate mein 200 dal do',
    badge: 'Disambiguate',
  },
  {
    label: 'Noisy Audio Test',
    transcript: 'hmm...',
    badge: 'Retry Toast',
  },
];

export const LiveActivityPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    shop,
    language,
    customers,
    lowStockItems,
    totalUdhaar,
    activityFeed,
    confirmationCard,
    isLoadingData,
    processTranscript,
    setSelectedCustomerId,
  } = useWorkspace();

  const [chipsExpanded, setChipsExpanded] = useState(true);
  const [manualCommand, setManualCommand] = useState('');

  if (isLoadingData) {
    return (
      <div className="rounded-2xl bg-[#0E1930] border border-blue-500/20 p-10 text-center text-sm text-slate-400">
        Loading {shop.shop_name} activity...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Quick Summary Cards linking to Separate Pages */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => navigate('/khata')}
          className="group text-left rounded-2xl bg-[#0D182F] border border-blue-500/20 hover:border-blue-400/50 hover:-translate-y-0.5 p-4 transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Total Udhaar</span>
            <ArrowRight
              size={14}
              className="text-blue-400 group-hover:translate-x-0.5 transition-transform"
            />
          </div>
          <p className="text-2xl font-extrabold text-rose-400 tabular-nums mt-1.5">
            ₹{totalUdhaar.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Open Khata Ledger →</p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/khata')}
          className="group text-left rounded-2xl bg-[#0D182F] border border-blue-500/20 hover:border-blue-400/50 hover:-translate-y-0.5 p-4 transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Customers</span>
            <Users size={15} className="text-blue-400" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums mt-1.5">
            {customers.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Active store accounts →</p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/stock')}
          className="group text-left rounded-2xl bg-[#0D182F] border border-blue-500/20 hover:border-amber-400/50 hover:-translate-y-0.5 p-4 transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Low Stock Alerts</span>
            <Package size={15} className="text-amber-400" />
          </div>
          <p
            className={`text-2xl font-extrabold tabular-nums mt-1.5 ${
              lowStockItems.length > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {lowStockItems.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Open Stock Inventory →</p>
        </button>
      </div>

      {/* Latest Voice-Logged Receipt Card or Hero Banner */}
      {confirmationCard ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-2xl border p-4 sm:p-5 bg-[#0E1B34] shadow-xl ${
            confirmationCard.tone === 'credit'
              ? 'border-rose-500/40'
              : confirmationCard.tone === 'warning'
                ? 'border-amber-400/40'
                : 'border-blue-400/40'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmationCard.tone === 'credit'
                    ? 'bg-rose-500/15 text-rose-400'
                    : confirmationCard.tone === 'warning'
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <CheckCircle2 size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/20">
                    Latest Voice Receipt
                  </span>
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      confirmationCard.tone === 'credit'
                        ? 'bg-rose-500/15 text-rose-300'
                        : confirmationCard.tone === 'warning'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {confirmationCard.badgeText}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
                  {confirmationCard.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">{confirmationCard.subtitle}</p>
                <p className="text-xs text-slate-400 italic mt-1 flex items-center gap-1.5">
                  <Volume2 size={12} className="text-blue-400" />
                  &ldquo;{confirmationCard.rawTranscript}&rdquo;
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p
                className={`text-lg sm:text-2xl font-extrabold tabular-nums ${
                  confirmationCard.tone === 'credit'
                    ? 'text-rose-400'
                    : confirmationCard.tone === 'warning'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                }`}
              >
                {confirmationCard.amountOrQty}
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl bg-gradient-to-r from-[#0F254B] via-[#133163] to-[#1D4ED8] border border-blue-400/30 text-white p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              {shop.shop_name} • Voice Counter Ready ({language})
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">
              Tap the blue mic orb below &amp; speak naturally
            </h2>
            <p className="text-xs text-blue-100/85 mt-1">
              Try: &ldquo;Ramesh ke khate mein 250 rupaye dal do&rdquo; or &ldquo;5 kilo chini kam kar do&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() => processTranscript('Ramesh ke khate mein 250 rupaye dal do')}
            className="shrink-0 rounded-xl bg-white text-[#0B1D3D] font-extrabold text-xs px-4 py-2.5 shadow-md hover:bg-blue-50 hover:-translate-y-0.5 transition-all"
          >
            Try Sample Entry →
          </button>
        </div>
      )}

      {/* Collapsible Quick Voice Simulator Chips */}
      <section className="rounded-2xl bg-[#0D182F] border border-blue-500/20 overflow-hidden">
        <button
          type="button"
          onClick={() => setChipsExpanded((e) => !e)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#11203D] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center">
              <Sparkles size={15} />
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-extrabold text-white">
                Quick Voice Simulator Chips
              </h3>
              <p className="text-[11px] text-slate-400">
                Test Hinglish, Tenglish, stock alerts &amp; disambiguation without a mic
              </p>
            </div>
          </div>
          {chipsExpanded ? (
            <ChevronUp size={18} className="text-slate-400" />
          ) : (
            <ChevronDown size={18} className="text-slate-400" />
          )}
        </button>

        <AnimatePresence>
          {chipsExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-slate-800 px-4 sm:px-5 py-4 space-y-3"
            >
              <div className="flex flex-wrap gap-2">
                {SIMULATOR_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => processTranscript(chip.transcript)}
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-700/90 bg-[#081020] hover:border-blue-400 hover:bg-blue-950/70 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 px-3 py-2 text-xs font-bold text-slate-200 transition-all duration-150 cursor-pointer"
                  >
                    <Mic
                      size={12}
                      className="text-blue-400 group-hover:scale-110 transition-transform"
                    />
                    <span>{chip.label}</span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-blue-300">
                      {chip.badge}
                    </span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!manualCommand.trim()) return;
                  processTranscript(manualCommand.trim());
                  setManualCommand('');
                }}
                className="flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={manualCommand}
                  onChange={(e) => setManualCommand(e.target.value)}
                  placeholder='Type any command (e.g. "Lakshmi 200 ichindi" or "2 kg atta minus")...'
                  className="flex-1 rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#081020] px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 text-white font-bold text-xs px-4 py-2.5 transition-all"
                >
                  <Send size={13} />
                  Run
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Chronological Activity Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Recent Store Activity ({activityFeed.length})
          </h3>
          <span className="text-[11px] text-slate-500">Newest first</span>
        </div>

        {activityFeed.length === 0 ? (
          <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-200">
              No voice activity yet in {shop.shop_name}
            </p>
            <p className="text-xs text-slate-400">
              Tap the blue mic orb below or click a Voice Simulator Chip above to record your first entry.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activityFeed.map((item) => {
              if (item.kind === 'TX') {
                const isCredit = item.tx.type === 'CREDIT';
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => setSelectedCustomerId(item.tx.customer_id)}
                    className="group cursor-pointer rounded-2xl bg-[#0D182F] border border-slate-800 hover:border-blue-400/50 hover:shadow-lg hover:-translate-y-0.5 p-4 flex items-center justify-between gap-3 transition-all duration-200"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                          isCredit
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {isCredit ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-extrabold text-white">{item.customerName}</p>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isCredit
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {isCredit ? 'Udhaar' : 'Jama'}
                          </span>
                        </div>
                        {item.tx.raw_voice_transcript && (
                          <p className="text-xs text-slate-400 italic truncate mt-0.5">
                            &ldquo;{item.tx.raw_voice_transcript}&rdquo;
                          </p>
                        )}
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                          <Clock size={10} />
                          {new Date(item.createdAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`text-base sm:text-lg font-extrabold tabular-nums shrink-0 ${
                        isCredit ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {isCredit ? '+' : '-'} ₹{item.tx.amount.toLocaleString('en-IN')}
                    </p>
                  </motion.div>
                );
              }

              const isDeduct = item.log.action === 'DEDUCT';
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => navigate('/stock')}
                  className="group cursor-pointer rounded-2xl bg-[#0D182F] border border-slate-800 hover:border-amber-400/50 hover:shadow-lg hover:-translate-y-0.5 p-4 flex items-center justify-between gap-3 transition-all duration-200"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Package size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-extrabold text-white">{item.log.item_name}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                          Stock {isDeduct ? 'Sold/Deducted' : 'Restocked'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 italic truncate mt-0.5">
                        &ldquo;{item.log.raw_voice_transcript}&rdquo;
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                        <Clock size={10} />
                        Remaining: {item.log.new_quantity} {item.log.unit}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`text-sm sm:text-base font-extrabold tabular-nums shrink-0 ${
                      isDeduct ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {isDeduct ? '-' : '+'}
                    {item.log.delta} {item.log.unit}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
