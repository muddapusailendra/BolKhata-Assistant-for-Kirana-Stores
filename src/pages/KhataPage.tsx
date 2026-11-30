import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  MessageCircle,
  Plus,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { buildWhatsAppReminderUrl } from '../components/CustomerLedgerDrawer';
import { useWorkspace } from '../context/WorkspaceContext';

export const KhataPage: React.FC = () => {
  const {
    shop,
    language,
    customers,
    totalUdhaar,
    highlightedCustomerId,
    isLoadingData,
    setSelectedCustomerId,
    handleAddCustomer,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const debtorsCount = useMemo(
    () => customers.filter((c) => c.total_due > 0).length,
    [customers]
  );
  const settledCount = customers.length - debtorsCount;

  const onSubmitCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;
    await handleAddCustomer(newCustomerName.trim(), newCustomerPhone.trim());
    setNewCustomerName('');
    setNewCustomerPhone('');
    setShowAddCustomer(false);
  };

  if (isLoadingData) {
    return (
      <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-10 text-center text-sm text-slate-400">
        Loading {shop.shop_name} customers...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Khata Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-[#0D182F] border border-rose-500/25 p-4">
          <p className="text-xs font-bold text-slate-400">Total Udhaar Baki</p>
          <p className="text-2xl font-extrabold text-rose-400 tabular-nums mt-1">
            ₹{totalUdhaar.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-4">
          <p className="text-xs font-bold text-slate-400">Pending Accounts</p>
          <p className="text-2xl font-extrabold text-white tabular-nums mt-1">{debtorsCount}</p>
        </div>
        <div className="rounded-2xl bg-[#0D182F] border border-emerald-500/25 p-4">
          <p className="text-xs font-bold text-slate-400">Settled Accounts</p>
          <p className="text-2xl font-extrabold text-emerald-400 tabular-nums mt-1">
            {settledCount}
          </p>
        </div>
      </div>

      {/* Search + Add Customer Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer by name or mobile..."
            className="w-full rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#0D182F] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAddCustomer((s) => !s)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 text-white font-bold text-xs sm:text-sm px-4 py-2.5 shadow-sm transition-all duration-150"
        >
          <Plus size={16} />
          Add Customer
        </button>
      </div>

      {/* Inline Add Customer Form */}
      <AnimatePresence>
        {showAddCustomer && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={onSubmitCustomer}
            className="overflow-hidden rounded-2xl bg-[#0E1B34] border border-blue-500/30 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Customer Name</label>
              <input
                type="text"
                required
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                placeholder="e.g. Mahesh Verma"
                className="w-full rounded-xl border border-slate-700 bg-[#081020] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                WhatsApp / Mobile
              </label>
              <input
                type="tel"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
                placeholder="+91 98765 00000"
                className="w-full rounded-xl border border-slate-700 bg-[#081020] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-blue-600 text-white font-bold text-xs py-2.5 px-4 hover:bg-blue-500 transition-colors"
              >
                Save Customer
              </button>
              <button
                type="button"
                onClick={() => setShowAddCustomer(false)}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Customer Cards Grid or Clean Empty State */}
      {filteredCustomers.length === 0 ? (
        <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-blue-500/15 border border-blue-400/25 text-blue-400 flex items-center justify-center mx-auto">
            {customers.length === 0 ? <UserPlus size={22} /> : <Users size={22} />}
          </div>
          <h3 className="text-base font-extrabold text-white">
            {customers.length === 0
              ? `No customers in ${shop.shop_name} yet`
              : 'No matching customers found'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {customers.length === 0
              ? 'Click "Add Customer" above or tap the blue mic orb and say "Ramesh ke khate mein 250 rupaye dal do" to create your first khata automatically.'
              : 'Try a different name or phone number.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredCustomers.map((customer) => {
            const hasDue = customer.total_due > 0;
            const isHighlighted = highlightedCustomerId === customer.id;
            return (
              <motion.div
                key={customer.id}
                layout
                onClick={() => setSelectedCustomerId(customer.id)}
                className={`group cursor-pointer rounded-2xl bg-[#0D182F] border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                  isHighlighted
                    ? 'border-blue-400 ring-4 ring-blue-500/25 shadow-xl'
                    : 'border-slate-800 hover:border-blue-400/60 hover:shadow-lg'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 group-hover:scale-105 transition-transform ${
                        hasDue
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                      }`}
                    >
                      {customer.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-extrabold text-white truncate">
                        {customer.name}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">
                        {customer.phone || 'No mobile number'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-end gap-1">
                      {!hasDue && <CheckCircle2 size={10} className="text-emerald-400" />}
                      {hasDue ? 'Udhaar Baki' : 'Settled'}
                    </p>
                    <p
                      className={`text-xl font-extrabold tabular-nums ${
                        hasDue ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      ₹{customer.total_due.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 group-hover:text-blue-400 transition-colors">
                    Tap to view full ledger →
                  </span>
                  <a
                    href={buildWhatsAppReminderUrl(customer, shop.shop_name, language)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-600 border border-emerald-500/30 hover:border-emerald-500 text-emerald-300 hover:text-white font-bold text-xs px-3 py-1.5 transition-all duration-150"
                  >
                    <MessageCircle size={13} />
                    WhatsApp Reminder
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
