import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Package } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const StockPage: React.FC = () => {
  const { shop, inventory, lowStockItems, isLoadingData, handleManualStockStep } = useWorkspace();

  if (isLoadingData) {
    return (
      <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-10 text-center text-sm text-slate-400">
        Loading {shop.shop_name} inventory...
      </div>
    );
  }

  const healthyCount = inventory.length - lowStockItems.length;

  return (
    <div className="space-y-5">
      {/* Stock KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-4">
          <p className="text-xs font-bold text-slate-400">Tracked Ration Items</p>
          <p className="text-2xl font-extrabold text-white tabular-nums mt-1">{inventory.length}</p>
        </div>
        <div className="rounded-2xl bg-[#0D182F] border border-amber-400/30 p-4">
          <p className="text-xs font-bold text-slate-400">Low Stock Alerts</p>
          <p className="text-2xl font-extrabold text-amber-400 tabular-nums mt-1">
            {lowStockItems.length}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0D182F] border border-emerald-500/25 p-4">
          <p className="text-xs font-bold text-slate-400">Healthy Stock</p>
          <p className="text-2xl font-extrabold text-emerald-400 tabular-nums mt-1">
            {healthyCount}
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="rounded-2xl bg-[#0D182F] border border-blue-500/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
            <Package size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Smart Multilingual Ration Inventory
            </h3>
            <p className="text-xs text-slate-400">
              Speak aliases like &ldquo;chini&rdquo;, &ldquo;atta/pindi&rdquo;, &ldquo;tel/nune&rdquo;, or &ldquo;chawal/biyyam&rdquo; to update stock hands-free.
            </p>
          </div>
        </div>
        {lowStockItems.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 px-3 py-1.5 text-xs font-extrabold text-amber-300 shrink-0">
            <AlertTriangle size={14} className="animate-pulse" />
            {lowStockItems.length} Items Low on Stock
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1.5 text-xs font-extrabold text-emerald-300 shrink-0">
            <CheckCircle2 size={14} />
            All Stock Healthy
          </span>
        )}
      </div>

      {/* Inventory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {inventory.map((item) => {
          const isLow = item.quantity <= item.low_stock_threshold;
          const maxReference = Math.max(item.low_stock_threshold * 3, item.quantity, 25);
          const pct = Math.min(100, Math.round((item.quantity / maxReference) * 100));

          return (
            <motion.div
              key={item.id}
              layout
              className={`rounded-2xl bg-[#0D182F] border p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                isLow
                  ? 'border-amber-400/45 hover:border-amber-300'
                  : 'border-slate-800 hover:border-blue-400/45'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-extrabold text-white">{item.item_name}</h4>
                    {isLow && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 animate-pulse">
                        <AlertTriangle size={10} />
                        LOW STOCK
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Voice aliases: {item.aliases.slice(0, 4).join(', ')}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-2xl font-extrabold tabular-nums ${
                      isLow ? 'text-amber-400' : 'text-white'
                    }`}
                  >
                    {item.quantity}{' '}
                    <span className="text-xs font-bold text-slate-400">{item.unit}</span>
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Alert below {item.low_stock_threshold} {item.unit}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.35 }}
                    className={`h-full rounded-full ${isLow ? 'bg-amber-400' : 'bg-blue-500'}`}
                  />
                </div>
              </div>

              {/* Quick Manual Controls */}
              <div className="mt-3.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-medium">Quick counter adjust:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleManualStockStep(item, -1)}
                    className="rounded-lg border border-slate-700 bg-[#081020] hover:bg-slate-800 hover:border-slate-500 hover:-translate-y-0.5 active:translate-y-0 px-2.5 py-1 text-xs font-bold text-slate-200 transition-all duration-150"
                  >
                    -1 {item.unit}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleManualStockStep(item, 5)}
                    className="rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-600 hover:text-white hover:border-blue-500 hover:-translate-y-0.5 active:translate-y-0 px-2.5 py-1 text-xs font-bold text-blue-300 transition-all duration-150"
                  >
                    +5 {item.unit}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
