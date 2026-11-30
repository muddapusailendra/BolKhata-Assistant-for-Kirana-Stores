import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, Phone, UserCheck, X } from 'lucide-react';
import { Customer } from '../types';

interface DisambiguationModalProps {
  isOpen: boolean;
  queryName: string;
  candidates: Customer[];
  pendingDescription: string;
  onSelect: (customer: Customer) => void;
  onCancel: () => void;
}

export const DisambiguationModal: React.FC<DisambiguationModalProps> = ({
  isOpen,
  queryName,
  candidates,
  pendingDescription,
  onSelect,
  onCancel,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-[#020617]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-[#0F1B33] border border-blue-500/25 shadow-2xl shadow-blue-950/80 p-6 text-slate-100"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Kaunse {queryName}?</h3>
                  <p className="text-xs text-slate-400">
                    Multiple customers match &ldquo;{queryName}&rdquo;. Select one to continue:
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-950 hover:text-white transition-colors"
                aria-label="Close disambiguation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-[#091224] border border-blue-500/20 px-3.5 py-2.5 text-xs font-medium text-slate-300">
              Pending action: <span className="font-bold text-blue-300">{pendingDescription}</span>
            </div>

            <div className="space-y-2.5">
              {candidates.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => onSelect(customer)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-[#0B1528] hover:border-blue-400 hover:bg-blue-950/60 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-950/60 active:translate-y-0 p-3.5 text-left transition-all duration-200 group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-300 font-bold text-sm flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {customer.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-1.5">
                        {customer.name}
                        <UserCheck
                          size={14}
                          className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone size={11} />
                        {customer.phone || 'No phone saved'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Current Due
                    </p>
                    <p className="text-sm font-extrabold text-rose-400 tabular-nums">
                      ₹{customer.total_due.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
