import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { useSpeech } from '../hooks/useSpeech';
import { storageService } from '../services/storageService';
import {
  AuthSession,
  ConfirmationCardData,
  Customer,
  InventoryItem,
  Language,
  ParsedVoiceCommand,
  Shop,
  StockActivityLog,
  Transaction,
  UndoState,
} from '../types';
import {
  buildSpokenConfirmation,
  getRetryMessage,
  matchCustomers,
  matchInventoryItem,
  parseVoiceCommand,
} from '../utils/voiceParser';

export interface PendingDisambiguation {
  command: ParsedVoiceCommand;
  candidates: Customer[];
  description: string;
}

export type ActivityFeedEntry =
  | {
      kind: 'TX';
      id: string;
      createdAt: string;
      tx: Transaction;
      customerName: string;
    }
  | {
      kind: 'STOCK';
      id: string;
      createdAt: string;
      log: StockActivityLog;
    };

interface WorkspaceContextValue {
  session: AuthSession;
  shop: Shop;
  customers: Customer[];
  transactions: Transaction[];
  inventory: InventoryItem[];
  stockLogs: StockActivityLog[];
  isLoadingData: boolean;
  language: Language;
  totalUdhaar: number;
  lowStockItems: InventoryItem[];
  activityFeed: ActivityFeedEntry[];
  confirmationCard: ConfirmationCardData | null;
  selectedCustomerId: string | null;
  highlightedCustomerId: string | null;
  undoState: UndoState | null;
  undoSecondsLeft: number;
  retryToast: string | null;
  disambiguation: PendingDisambiguation | null;
  isSpeechSupported: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  interimTranscript: string;
  setSelectedCustomerId: (id: string | null) => void;
  setRetryToast: (msg: string | null) => void;
  setDisambiguation: (val: PendingDisambiguation | null) => void;
  startListening: () => void;
  stopListening: () => void;
  processTranscript: (rawText: string) => Promise<void>;
  resolveDisambiguation: (chosen: Customer) => Promise<void>;
  handleUndo: () => Promise<void>;
  handleLanguageChange: (nextLang: Language) => Promise<void>;
  handleAddCustomer: (name: string, phone: string) => Promise<void>;
  handleManualStockStep: (item: InventoryItem, delta: number) => Promise<void>;
  handleQuickDrawerEntry: (
    customer: Customer,
    type: 'CREDIT' | 'PAYMENT',
    amount: number
  ) => Promise<void>;
  handleResetDemo: () => void;
  handleLogout: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

interface WorkspaceProviderProps {
  session: AuthSession;
  onSessionUpdate: (session: AuthSession) => void;
  onSignedOut: () => void;
  children: React.ReactNode;
}

export const WorkspaceProvider: React.FC<WorkspaceProviderProps> = ({
  session,
  onSessionUpdate,
  onSignedOut,
  children,
}) => {
  const navigate = useNavigate();

  const [shop, setShop] = useState<Shop>(session.shop);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stockLogs, setStockLogs] = useState<StockActivityLog[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [language, setLanguage] = useState<Language>(session.shop.preferred_language || 'Hinglish');

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [highlightedCustomerId, setHighlightedCustomerId] = useState<string | null>(null);
  const [confirmationCard, setConfirmationCard] = useState<ConfirmationCardData | null>(null);
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const [undoSecondsLeft, setUndoSecondsLeft] = useState<number>(0);
  const [retryToast, setRetryToast] = useState<string | null>(null);
  const [disambiguation, setDisambiguation] = useState<PendingDisambiguation | null>(null);

  const refreshData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const snapshot = await storageService.loadWorkspaceData(session);
      setShop(snapshot.shop);
      setLanguage(snapshot.shop.preferred_language || 'Hinglish');
      setCustomers(snapshot.customers);
      setTransactions(snapshot.transactions);
      setInventory(snapshot.inventory);
      setStockLogs(snapshot.stockLogs);
    } finally {
      setIsLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    setShop(session.shop);
    setConfirmationCard(null);
    setUndoState(null);
    setSelectedCustomerId(null);
    refreshData();

    const unsubscribe = storageService.subscribeToRealtime(session, () => {
      refreshData();
    });
    return () => unsubscribe();
    // Only re-initialize workspace when switching store/user, not on language metadata updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.shop.id, session.userId]);

  useEffect(() => {
    if (!undoState) {
      setUndoSecondsLeft(0);
      return;
    }

    const updateCountdown = () => {
      const remainingMs = undoState.expiresAt - Date.now();
      if (remainingMs <= 0) {
        setUndoState(null);
        setUndoSecondsLeft(0);
      } else {
        setUndoSecondsLeft(Math.ceil(remainingMs / 1000));
      }
    };

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 250);
    return () => window.clearInterval(interval);
  }, [undoState]);

  useEffect(() => {
    if (!retryToast) return;
    const t = window.setTimeout(() => setRetryToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [retryToast]);

  const showRetryToast = useCallback(
    (customMsg?: string) => {
      setRetryToast(customMsg || getRetryMessage(language));
    },
    [language]
  );

  const executeCustomerCommand = useCallback(
    async (
      cmd: ParsedVoiceCommand,
      targetCustomer: Customer,
      speakFn: (text: string) => void
    ) => {
      if (cmd.intent === 'CHECK_BALANCE') {
        const spoken = buildSpokenConfirmation({
          kind: 'CHECK_BALANCE',
          customerName: targetCustomer.name,
          due: targetCustomer.total_due,
          language,
        });
        speakFn(spoken);
        setHighlightedCustomerId(targetCustomer.id);
        navigate('/khata');
        setConfirmationCard({
          id: `conf-${Date.now()}`,
          intent: 'CHECK_BALANCE',
          title: targetCustomer.name,
          subtitle: 'Balance Check',
          amountOrQty: `₹${targetCustomer.total_due.toLocaleString('en-IN')}`,
          badgeText: targetCustomer.total_due > 0 ? 'Udhaar Baki' : 'Settled',
          tone: 'info',
          rawTranscript: cmd.rawTranscript,
          timestamp: new Date().toISOString(),
        });
        window.setTimeout(() => setHighlightedCustomerId(null), 4000);
        return;
      }

      if ((cmd.intent === 'ADD_CREDIT' || cmd.intent === 'RECEIVE_PAYMENT') && cmd.amount) {
        const txType = cmd.intent === 'ADD_CREDIT' ? 'CREDIT' : 'PAYMENT';
        const { transaction, updatedCustomer, previousDue } = await storageService.recordTransaction(
          session,
          {
            customer: targetCustomer,
            type: txType,
            amount: cmd.amount,
            rawVoiceTranscript: cmd.rawTranscript,
          }
        );

        setCustomers((prev) => prev.map((c) => (c.id === updatedCustomer.id ? updatedCustomer : c)));
        setTransactions((prev) => [transaction, ...prev]);

        const spoken = buildSpokenConfirmation({
          kind: cmd.intent,
          customerName: updatedCustomer.name,
          amount: cmd.amount,
          newDue: updatedCustomer.total_due,
          language,
        });
        speakFn(spoken);

        setConfirmationCard({
          id: transaction.id,
          intent: cmd.intent,
          title: updatedCustomer.name,
          subtitle:
            txType === 'CREDIT'
              ? `Udhaar added • New total: ₹${updatedCustomer.total_due.toLocaleString('en-IN')}`
              : `Payment received • Remaining: ₹${updatedCustomer.total_due.toLocaleString('en-IN')}`,
          amountOrQty: `${txType === 'CREDIT' ? '+' : '-'} ₹${cmd.amount.toLocaleString('en-IN')}`,
          badgeText: txType === 'CREDIT' ? 'UDHAAR' : 'JAMA',
          tone: txType === 'CREDIT' ? 'credit' : 'payment',
          rawTranscript: cmd.rawTranscript,
          timestamp: transaction.created_at,
        });

        setUndoState({
          id: transaction.id,
          kind: 'TRANSACTION',
          summary: `${txType === 'CREDIT' ? '+₹' : '-₹'}${cmd.amount} (${updatedCustomer.name})`,
          customerId: updatedCustomer.id,
          transactionId: transaction.id,
          previousDue,
          expiresAt: Date.now() + 5000,
        });
      }
    },
    [language, navigate, session]
  );

  const processTranscriptRef = useRef<(transcript: string) => Promise<void>>(async () => {});

  const {
    isSupported: isSpeechSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    startListening,
    stopListening,
    speak,
  } = useSpeech({
    language,
    onFinalTranscript: (text) => {
      processTranscriptRef.current(text);
    },
    onError: (reason) => {
      if (reason === 'not-allowed' || reason === 'service-not-allowed') {
        showRetryToast('Microphone permission denied. Allow mic access or use the text bar below.');
      } else if (reason === 'unsupported') {
        showRetryToast(
          'Live browser mic is unavailable on this device. Use the keyboard input bar below!'
        );
      } else if (reason === 'no-speech') {
        showRetryToast('No voice detected. Tap the mic and speak clearly, or type below.');
      } else if (reason === 'audio-capture') {
        showRetryToast('No microphone detected or mic is busy. Use the text bar below.');
      } else if (reason === 'network') {
        showRetryToast('Voice recognition needs internet on this browser. Use the text bar below.');
      } else {
        showRetryToast();
      }
    },
  });

  const processTranscript = useCallback(
    async (rawText: string) => {
      const parsed = parseVoiceCommand(rawText, customers, inventory);

      if (parsed.intent === 'UNKNOWN') {
        const preview = rawText.trim().slice(0, 40);
        showRetryToast(
          preview.length >= 2
            ? `Heard "${preview}" — try e.g. "Ramesh 250" or "5 kg chini minus".`
            : undefined
        );
        return;
      }

      if (parsed.intent === 'DEDUCT_STOCK' || parsed.intent === 'ADD_STOCK') {
        const matchedItem = matchInventoryItem(parsed.itemQuery || rawText, inventory);
        if (!matchedItem) {
          showRetryToast();
          return;
        }
        const action = parsed.intent === 'DEDUCT_STOCK' ? 'DEDUCT' : 'ADD';
        const delta = parsed.quantity || 1;
        const { updatedItem, previousQuantity, stockLog } =
          await storageService.updateInventoryQuantity(session, {
            item: matchedItem,
            action,
            delta,
            rawVoiceTranscript: parsed.rawTranscript,
          });

        setInventory((prev) => prev.map((i) => (i.id === updatedItem.id ? updatedItem : i)));
        setStockLogs((prev) => [stockLog, ...prev]);

        const isLow = updatedItem.quantity <= updatedItem.low_stock_threshold;
        const spoken = buildSpokenConfirmation({
          kind: 'STOCK_UPDATE',
          action,
          itemName: updatedItem.item_name,
          qty: delta,
          unit: updatedItem.unit,
          remaining: updatedItem.quantity,
          isLowStock: isLow,
          language,
        });
        speak(spoken);

        setConfirmationCard({
          id: stockLog.id,
          intent: parsed.intent,
          title: updatedItem.item_name,
          subtitle: `Stock ${action === 'DEDUCT' ? 'deducted' : 'added'} • Remaining: ${updatedItem.quantity} ${updatedItem.unit}`,
          amountOrQty: `${action === 'DEDUCT' ? '-' : '+'}${delta} ${updatedItem.unit}`,
          badgeText: isLow ? 'LOW STOCK' : 'STOCK UPDATED',
          tone: isLow ? 'warning' : 'payment',
          rawTranscript: parsed.rawTranscript,
          timestamp: stockLog.created_at,
        });

        setUndoState({
          id: stockLog.id,
          kind: 'STOCK',
          summary: `${action === 'DEDUCT' ? '-' : '+'}${delta}${updatedItem.unit} ${updatedItem.item_name}`,
          itemId: updatedItem.id,
          previousQuantity,
          stockLogId: stockLog.id,
          expiresAt: Date.now() + 5000,
        });
        return;
      }

      const candidates = matchCustomers(parsed.customerQuery, customers);

      if (candidates.length > 1) {
        const actionLabel =
          parsed.intent === 'CHECK_BALANCE'
            ? 'Check pending balance'
            : parsed.intent === 'ADD_CREDIT'
              ? `Add ₹${parsed.amount} Udhaar`
              : `Record ₹${parsed.amount} Payment`;

        setDisambiguation({
          command: parsed,
          candidates,
          description: actionLabel,
        });
        return;
      }

      if (candidates.length === 1) {
        await executeCustomerCommand(parsed, candidates[0], speak);
        return;
      }

      if (
        parsed.customerQuery &&
        (parsed.intent === 'ADD_CREDIT' || parsed.intent === 'RECEIVE_PAYMENT') &&
        parsed.amount
      ) {
        const newCust = await storageService.addCustomer(session, {
          name: parsed.customerQuery,
          phone: '',
          initialDue: 0,
        });
        setCustomers((prev) => [newCust, ...prev]);
        await executeCustomerCommand(parsed, newCust, speak);
        return;
      }

      if (parsed.intent === 'CHECK_BALANCE' && parsed.customerQuery) {
        showRetryToast(`Customer "${parsed.customerQuery}" not found in ${shop.shop_name} yet.`);
        return;
      }

      showRetryToast();
    },
    [customers, executeCustomerCommand, inventory, language, session, shop.shop_name, showRetryToast, speak]
  );

  useEffect(() => {
    processTranscriptRef.current = processTranscript;
  }, [processTranscript]);

  const resolveDisambiguation = useCallback(
    async (chosen: Customer) => {
      const pending = disambiguation;
      setDisambiguation(null);
      if (pending) {
        await executeCustomerCommand(pending.command, chosen, speak);
      }
    },
    [disambiguation, executeCustomerCommand, speak]
  );

  const handleUndo = useCallback(async () => {
    if (!undoState) return;
    const currentUndo = undoState;
    setUndoState(null);

    if (
      currentUndo.kind === 'TRANSACTION' &&
      currentUndo.transactionId &&
      currentUndo.customerId &&
      currentUndo.previousDue !== undefined
    ) {
      await storageService.revertTransaction(session, {
        transactionId: currentUndo.transactionId,
        customerId: currentUndo.customerId,
        previousDue: currentUndo.previousDue,
      });
      setTransactions((prev) => prev.filter((t) => t.id !== currentUndo.transactionId));
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === currentUndo.customerId ? { ...c, total_due: currentUndo.previousDue! } : c
        )
      );
      setConfirmationCard(null);
      speak(
        language === 'Tenglish'
          ? 'Last entry cancel chesamu.'
          : language === 'English'
            ? 'Last entry has been undone.'
            : 'Pichli entry wapas le li gayi hai.'
      );
      return;
    }

    if (
      currentUndo.kind === 'STOCK' &&
      currentUndo.itemId &&
      currentUndo.previousQuantity !== undefined &&
      currentUndo.stockLogId
    ) {
      await storageService.revertInventoryQuantity(session, {
        itemId: currentUndo.itemId,
        previousQuantity: currentUndo.previousQuantity,
        stockLogId: currentUndo.stockLogId,
      });
      setInventory((prev) =>
        prev.map((i) =>
          i.id === currentUndo.itemId ? { ...i, quantity: currentUndo.previousQuantity! } : i
        )
      );
      setStockLogs((prev) => prev.filter((l) => l.id !== currentUndo.stockLogId));
      setConfirmationCard(null);
      speak(
        language === 'Tenglish'
          ? 'Stock update undo chesamu.'
          : language === 'English'
            ? 'Stock update undone.'
            : 'Stock update wapas ho gaya.'
      );
    }
  }, [language, session, speak, undoState]);

  const handleLanguageChange = useCallback(
    async (nextLang: Language) => {
      setLanguage(nextLang);
      try {
        const updatedShop = await storageService.updateShopLanguage(session, nextLang);
        setShop(updatedShop);
        onSessionUpdate({ ...session, shop: updatedShop });
      } catch {
        // Keep UI responsive
      }
    },
    [onSessionUpdate, session]
  );

  const handleAddCustomer = useCallback(
    async (name: string, phone: string) => {
      const created = await storageService.addCustomer(session, { name, phone });
      setCustomers((prev) => [created, ...prev]);
    },
    [session]
  );

  const handleManualStockStep = useCallback(
    async (item: InventoryItem, delta: number) => {
      const action = delta < 0 ? 'DEDUCT' : 'ADD';
      const absDelta = Math.abs(delta);
      const { updatedItem, stockLog } = await storageService.updateInventoryQuantity(session, {
        item,
        action,
        delta: absDelta,
        rawVoiceTranscript: `Manual tap: ${delta > 0 ? '+' : ''}${delta} ${item.unit} ${item.item_name}`,
      });
      setInventory((prev) => prev.map((i) => (i.id === updatedItem.id ? updatedItem : i)));
      setStockLogs((prev) => [stockLog, ...prev]);
    },
    [session]
  );

  const handleQuickDrawerEntry = useCallback(
    async (customer: Customer, type: 'CREDIT' | 'PAYMENT', amount: number) => {
      const { transaction, updatedCustomer } = await storageService.recordTransaction(session, {
        customer,
        type,
        amount,
        rawVoiceTranscript: `Counter quick ${type === 'CREDIT' ? 'udhaar' : 'payment'} entry`,
      });
      setCustomers((prev) => prev.map((c) => (c.id === updatedCustomer.id ? updatedCustomer : c)));
      setTransactions((prev) => [transaction, ...prev]);
    },
    [session]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = storageService.resetDemoStore();
    setShop(fresh.shop);
    setCustomers(fresh.customers);
    setTransactions(fresh.transactions);
    setInventory(fresh.inventory);
    setStockLogs(fresh.stockLogs);
    setConfirmationCard(null);
    setUndoState(null);
  }, []);

  const handleLogout = useCallback(async () => {
    await storageService.signOut();
    onSignedOut();
    navigate('/');
  }, [navigate, onSignedOut]);

  const totalUdhaar = useMemo(
    () => customers.reduce((sum, c) => sum + Number(c.total_due || 0), 0),
    [customers]
  );

  const lowStockItems = useMemo(
    () => inventory.filter((item) => item.quantity <= item.low_stock_threshold),
    [inventory]
  );

  const customerMap = useMemo(() => {
    const map = new Map<string, Customer>();
    customers.forEach((c) => map.set(c.id, c));
    return map;
  }, [customers]);

  const activityFeed = useMemo<ActivityFeedEntry[]>(() => {
    const txItems: ActivityFeedEntry[] = transactions.map((t) => ({
      kind: 'TX',
      id: t.id,
      createdAt: t.created_at,
      tx: t,
      customerName: customerMap.get(t.customer_id)?.name || 'Customer',
    }));
    const stockItems: ActivityFeedEntry[] = stockLogs.map((s) => ({
      kind: 'STOCK',
      id: s.id,
      createdAt: s.created_at,
      log: s,
    }));
    return [...txItems, ...stockItems].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [customerMap, stockLogs, transactions]);

  const value: WorkspaceContextValue = {
    session,
    shop,
    customers,
    transactions,
    inventory,
    stockLogs,
    isLoadingData,
    language,
    totalUdhaar,
    lowStockItems,
    activityFeed,
    confirmationCard,
    selectedCustomerId,
    highlightedCustomerId,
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
    handleAddCustomer,
    handleManualStockStep,
    handleQuickDrawerEntry,
    handleResetDemo,
    handleLogout,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
};

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
