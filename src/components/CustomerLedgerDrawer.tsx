import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { Customer, Language, Transaction } from '../types';

interface CustomerLedgerDrawerProps {
  customer: Customer | null;
  transactions: Transaction[];
  shopName: string;
  language: Language;
  onClose: () => void;
  onQuickEntry: (customer: Customer, type: 'CREDIT' | 'PAYMENT', amount: number) => void;
}

export function buildWhatsAppReminderUrl(
  customer: Customer,
  shopName: string,
  language: Language
): string {
  const digits = customer.phone.replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const due = customer.total_due.toLocaleString('en-IN');

  let message = '';
  if (language === 'Tenglish') {
    message = `Namaskaram ${customer.name} garu, ${shopName} lo mee khata balance ₹${due} undi. Dayachesi twaraga payment cheyandi. Dhanyavaadalu!`;
  } else if (language === 'English') {
    message = `Hello ${customer.name}, gentle reminder from ${shopName} that your pending khata balance is ₹${due}. Please clear it at your convenience. Thank you!`;
  } else {
    message = `Namaste ${customer.name} ji, ${shopName} par aapka kul ₹${due} udhaar baki hai. Kripya jaldi jama kar dein. Dhanyavaad!`;
  }

  const encoded = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export const CustomerLedgerDrawer: React.FC<CustomerLedgerDrawerProps> = ({
  customer,
  transactions,
  shopName,
  language,
  onClose,
  onQuickEntry,
}) => {
  const customerTx = customer ? transactions.filter((t) => t.customer_id === customer.id) : [];

  return (
    <AnimatePresence>
      {customer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#020617]/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-md bg-[#0B1426] text-slate-100 h-full shadow-2xl border-l border-blue-500/20 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-blue-500/15 flex items-start justify-between gap-3 bg-[#0F1B33]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                  Customer Khata Ledger
                </p>
                <h3 className="text-xl font-extrabold text-white mt-0.5">{customer.name}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                  <Phone size={12} />
                  {customer.phone || 'Phone not added'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-400 hover:bg-blue-950 hover:text-white transition-colors"
                aria-label="Close drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Balance Summary Card */}
            <div className="p-6 border-b border-blue-500/15 space-y-4">
              <div
                className={`rounded-2xl p-4 border ${
                  customer.total_due > 0
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : 'bg-emerald-500/10 border-emerald-500/30'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-300">
                      {customer.total_due > 0 ? 'Total Udhaar Baki' : 'All Clear / Settled'}
                    </p>
                    <p
                      className={`text-3xl font-extrabold tabular-nums mt-0.5 ${
                        customer.total_due > 0 ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      ₹{customer.total_due.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <a
                    href={buildWhatsAppReminderUrl(customer, shopName, language)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 text-white font-bold text-xs px-3.5 py-2.5 shadow-sm transition-all duration-200"
                  >
                    <MessageCircle size={15} />
                    WhatsApp Reminder
                  </a>
                </div>
              </div>

              {/* Quick 1-tap Counter Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onQuickEntry(customer, 'CREDIT', 100)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 hover:border-rose-400/50 hover:-translate-y-0.5 active:translate-y-0 text-rose-300 font-bold text-xs py-2.5 transition-all duration-150"
                >
                  <ArrowUpRight size={14} />+ ₹100 Udhaar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onQuickEntry(
                      customer,
                      'PAYMENT',
                      Math.min(100, Math.max(100, customer.total_due || 100))
                    )
                  }
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-400/50 hover:-translate-y-0.5 active:translate-y-0 text-emerald-300 font-bold text-xs py-2.5 transition-all duration-150"
                >
                  <ArrowDownLeft size={14} />- ₹100 Jama
                </button>
              </div>
            </div>

            {/* Transaction History */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Transaction History ({customerTx.length})
              </h4>

              {customerTx.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                  No transactions recorded yet for {customer.name}.
                </div>
              ) : (
                <div className="space-y-3">
                  {customerTx.map((tx) => {
                    const isCredit = tx.type === 'CREDIT';
                    return (
                      <div
                        key={tx.id}
                        className="rounded-xl border border-slate-800 hover:border-blue-500/35 bg-[#101C36] p-3.5 flex items-start justify-between gap-3 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isCredit
                                ? 'bg-rose-500/15 text-rose-400'
                                : 'bg-emerald-500/15 text-emerald-400'
                            }`}
                          >
                            {isCredit ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">
                              {isCredit ? 'Udhaar Given' : 'Payment Received'}
                            </p>
                            {tx.raw_voice_transcript && (
                              <p className="text-[11px] text-slate-400 italic mt-0.5">
                                &ldquo;{tx.raw_voice_transcript}&rdquo;
                              </p>
                            )}
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                              <Clock size={10} />
                              {new Date(tx.created_at).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-sm font-extrabold tabular-nums shrink-0 ${
                            isCredit ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {isCredit ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
