import { isSupabaseConfigured, supabase } from './supabaseClient';
import {
  AuthSession,
  Customer,
  InventoryItem,
  Language,
  Shop,
  StockActivityLog,
  Transaction,
  TransactionType,
} from '../types';

const DEMO_SHOP_ID = 'demo-shop-balaji-001';

const STORAGE_KEYS = {
  SESSION: 'bolkhata_session_v2',
  LOCAL_USERS: 'bolkhata_local_users_v2',
};

function shopStoreKey(shopId: string): string {
  return `bolkhata_store_${shopId}_v2`;
}

interface LocalUserAccount {
  id: string;
  shopId: string;
  email: string;
  password: string;
  phone?: string;
  ownerName: string;
  shopName: string;
  city: string;
  preferredLanguage: Language;
}

export interface WorkspaceSnapshot {
  shop: Shop;
  customers: Customer[];
  transactions: Transaction[];
  inventory: InventoryItem[];
  stockLogs: StockActivityLog[];
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function createStarterInventory(shopId: string, withLowStockAlerts: boolean): InventoryItem[] {
  return [
    {
      id: generateId('inv'),
      shop_id: shopId,
      item_name: 'Atta (Whole Wheat)',
      aliases: ['atta', 'aata', 'pindi', 'godhuma pindi', 'wheat', 'flour', 'gehu'],
      quantity: withLowStockAlerts ? 42 : 25,
      unit: 'kg',
      low_stock_threshold: 15,
    },
    {
      id: generateId('inv'),
      shop_id: shopId,
      item_name: 'Chini / Sugar',
      aliases: ['chini', 'cheeni', 'sugar', 'shakkar', 'chakkera', 'bellam'],
      quantity: withLowStockAlerts ? 8 : 20,
      unit: 'kg',
      low_stock_threshold: 10,
    },
    {
      id: generateId('inv'),
      shop_id: shopId,
      item_name: 'Toor Dal',
      aliases: ['toor dal', 'toor', 'dal', 'daal', 'kandi pappu', 'pappu', 'arhar'],
      quantity: withLowStockAlerts ? 28 : 18,
      unit: 'kg',
      low_stock_threshold: 10,
    },
    {
      id: generateId('inv'),
      shop_id: shopId,
      item_name: 'Sunflower Oil',
      aliases: ['sunflower oil', 'oil', 'tel', 'nune', 'refined oil', 'cooking oil'],
      quantity: withLowStockAlerts ? 6 : 15,
      unit: 'L',
      low_stock_threshold: 12,
    },
    {
      id: generateId('inv'),
      shop_id: shopId,
      item_name: 'Sona Masoori Rice',
      aliases: ['sona masoori rice', 'sona masoori', 'rice', 'chawal', 'biyyam', 'basmati'],
      quantity: withLowStockAlerts ? 65 : 40,
      unit: 'kg',
      low_stock_threshold: 20,
    },
  ];
}

function createDemoSeedData(): WorkspaceSnapshot {
  const now = Date.now();
  const shopId = DEMO_SHOP_ID;

  const shop: Shop = {
    id: shopId,
    owner_id: 'demo-owner-001',
    shop_name: 'Sri Balaji Kirana Store',
    owner_name: 'Rajesh Gupta',
    city: 'Hyderabad',
    preferred_language: 'Hinglish',
    created_at: new Date(now - 86400000 * 30).toISOString(),
  };

  const customers: Customer[] = [
    {
      id: 'cust-ramesh-001',
      shop_id: shopId,
      name: 'Ramesh Kumar',
      phone: '+91 98765 43210',
      total_due: 1450,
      updated_at: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'cust-suresh-r-002',
      shop_id: shopId,
      name: 'Suresh Reddy',
      phone: '+91 98480 11223',
      total_due: 820,
      updated_at: new Date(now - 1000 * 60 * 95).toISOString(),
    },
    {
      id: 'cust-suresh-s-003',
      shop_id: shopId,
      name: 'Suresh Sharma',
      phone: '+91 99123 45678',
      total_due: 350,
      updated_at: new Date(now - 1000 * 60 * 240).toISOString(),
    },
    {
      id: 'cust-lakshmi-004',
      shop_id: shopId,
      name: 'Lakshmi Devi',
      phone: '+91 97011 88990',
      total_due: 600,
      updated_at: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
    },
  ];

  const transactions: Transaction[] = [
    {
      id: 'tx-seed-001',
      shop_id: shopId,
      customer_id: 'cust-ramesh-001',
      type: 'CREDIT',
      amount: 450,
      raw_voice_transcript: 'Ramesh Kumar ke khate mein 450 rupaye dal do',
      created_at: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'tx-seed-002',
      shop_id: shopId,
      customer_id: 'cust-suresh-r-002',
      type: 'PAYMENT',
      amount: 300,
      raw_voice_transcript: 'Suresh Reddy 300 ichadu',
      created_at: new Date(now - 1000 * 60 * 95).toISOString(),
    },
    {
      id: 'tx-seed-003',
      shop_id: shopId,
      customer_id: 'cust-lakshmi-004',
      type: 'CREDIT',
      amount: 600,
      raw_voice_transcript: 'Lakshmi Devi account lo 600 rupees add cheyi',
      created_at: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
    },
    {
      id: 'tx-seed-004',
      shop_id: shopId,
      customer_id: 'cust-suresh-s-003',
      type: 'CREDIT',
      amount: 350,
      raw_voice_transcript: 'Suresh Sharma ke khate mein 350 rupaye dal do',
      created_at: new Date(now - 1000 * 60 * 60 * 22).toISOString(),
    },
  ];

  const inventory = createStarterInventory(shopId, true);

  const stockLogs: StockActivityLog[] = [
    {
      id: 'stock-seed-001',
      item_id: inventory[1].id,
      item_name: 'Chini / Sugar',
      action: 'DEDUCT',
      delta: 4,
      unit: 'kg',
      new_quantity: 8,
      raw_voice_transcript: '4 kilo chini stock se kam kar do',
      created_at: new Date(now - 1000 * 60 * 50).toISOString(),
    },
  ];

  return { shop, customers, transactions, inventory, stockLogs };
}

function createFreshShopData(shop: Shop): WorkspaceSnapshot {
  return {
    shop,
    customers: [],
    transactions: [],
    inventory: createStarterInventory(shop.id, false),
    stockLogs: [],
  };
}

function readLocalJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
}

function readOrInitShopStore(shop: Shop, isDemoStore = false): WorkspaceSnapshot {
  const key = shopStoreKey(shop.id);
  const existing = readLocalJson<WorkspaceSnapshot>(key);
  if (existing && existing.shop) {
    return existing;
  }

  const snapshot = isDemoStore ? createDemoSeedData() : createFreshShopData(shop);
  writeLocalJson(key, snapshot);
  return snapshot;
}

function writeShopStore(snapshot: WorkspaceSnapshot): void {
  writeLocalJson(shopStoreKey(snapshot.shop.id), snapshot);
}

async function ensureSupabaseShopCreated(
  userId: string,
  meta?: { shopName?: string; ownerName?: string; city?: string; preferredLanguage?: Language }
): Promise<Shop> {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data: existingShops, error: fetchError } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_id', userId)
    .limit(1);

  if (fetchError) {
    throw fetchError;
  }

  if (existingShops && existingShops.length > 0) {
    return existingShops[0] as Shop;
  }

  const { data: createdShop, error: insertError } = await supabase
    .from('shops')
    .insert({
      owner_id: userId,
      shop_name: meta?.shopName || 'My Kirana Store',
      owner_name: meta?.ownerName || 'Shopkeeper',
      city: meta?.city || 'India',
      preferred_language: meta?.preferredLanguage || 'Hinglish',
    })
    .select()
    .single();

  if (insertError || !createdShop) {
    throw insertError || new Error('Unable to create shop profile');
  }

  const shop = createdShop as Shop;
  const starterInventory = createStarterInventory(shop.id, false).map((i) => ({
    shop_id: shop.id,
    item_name: i.item_name,
    aliases: i.aliases,
    quantity: i.quantity,
    unit: i.unit,
    low_stock_threshold: i.low_stock_threshold,
  }));

  await supabase.from('inventory').insert(starterInventory);
  return shop;
}

export const storageService = {
  isSupabaseReady(): boolean {
    return isSupabaseConfigured && Boolean(supabase);
  },

  async getActiveSession(): Promise<AuthSession | null> {
    const cached = readLocalJson<AuthSession>(STORAGE_KEYS.SESSION);
    if (cached && cached.mode === 'demo') {
      const store = readOrInitShopStore(cached.shop, cached.shop.id === DEMO_SHOP_ID);
      return { ...cached, shop: store.shop };
    }

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        const user = data.session.user;
        const userMeta = (user.user_metadata || {}) as Record<string, string | undefined>;
        const shop = await ensureSupabaseShopCreated(user.id, {
          shopName: userMeta.shop_name,
          ownerName: userMeta.owner_name,
          city: userMeta.city,
          preferredLanguage: (userMeta.preferred_language as Language) || 'Hinglish',
        });
        const session: AuthSession = {
          mode: 'supabase',
          userId: user.id,
          email: user.email,
          phone: user.phone,
          ownerName: shop.owner_name || userMeta.owner_name || user.email?.split('@')[0] || 'Owner',
          shop,
        };
        writeLocalJson(STORAGE_KEYS.SESSION, session);
        return session;
      }
    }

    return cached;
  },

  launchDemoStore(): AuthSession {
    const demoShop: Shop = {
      id: DEMO_SHOP_ID,
      owner_id: 'demo-owner-001',
      shop_name: 'Sri Balaji Kirana Store',
      owner_name: 'Rajesh Gupta',
      city: 'Hyderabad',
      preferred_language: 'Hinglish',
      created_at: new Date().toISOString(),
    };
    const store = readOrInitShopStore(demoShop, true);
    const session: AuthSession = {
      mode: 'demo',
      userId: store.shop.owner_id,
      email: 'demo@bolkhata.in',
      ownerName: store.shop.owner_name || 'Rajesh Gupta',
      shop: store.shop,
    };
    writeLocalJson(STORAGE_KEYS.SESSION, session);
    return session;
  },

  resetDemoStore(): WorkspaceSnapshot {
    const seed = createDemoSeedData();
    writeShopStore(seed);
    return seed;
  },

  async signInWithEmail(email: string, password: string): Promise<AuthSession> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Unable to sign in.');

      const userMeta = (data.user.user_metadata || {}) as Record<string, string | undefined>;
      const shop = await ensureSupabaseShopCreated(data.user.id, {
        shopName: userMeta.shop_name,
        ownerName: userMeta.owner_name,
        city: userMeta.city,
        preferredLanguage: (userMeta.preferred_language as Language) || 'Hinglish',
      });

      const session: AuthSession = {
        mode: 'supabase',
        userId: data.user.id,
        email: data.user.email,
        ownerName: shop.owner_name || userMeta.owner_name || email.split('@')[0],
        shop,
      };
      writeLocalJson(STORAGE_KEYS.SESSION, session);
      return session;
    }

    // Local fallback: load ONLY the store belonging to this specific user account
    const users = readLocalJson<LocalUserAccount[]>(STORAGE_KEYS.LOCAL_USERS) || [];
    const matched = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!matched) {
      throw new Error('Account not found locally. Create a shop account or click Explore Live Demo Store.');
    }
    if (matched.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }

    const userShop: Shop = {
      id: matched.shopId,
      owner_id: matched.id,
      shop_name: matched.shopName,
      owner_name: matched.ownerName,
      city: matched.city,
      preferred_language: matched.preferredLanguage,
      created_at: new Date().toISOString(),
    };
    const store = readOrInitShopStore(userShop, false);

    const session: AuthSession = {
      mode: 'demo',
      userId: matched.id,
      email: matched.email,
      ownerName: matched.ownerName,
      shop: store.shop,
    };
    writeLocalJson(STORAGE_KEYS.SESSION, session);
    return session;
  },

  async createShopAccount(payload: {
    email: string;
    password: string;
    shopName: string;
    ownerName: string;
    city: string;
    preferredLanguage: Language;
  }): Promise<{ session: AuthSession | null; requiresEmailConfirmation: boolean }> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            shop_name: payload.shopName,
            owner_name: payload.ownerName,
            city: payload.city,
            preferred_language: payload.preferredLanguage,
          },
        },
      });
      if (error) throw new Error(error.message);
      if (!data.session || !data.user) {
        return { session: null, requiresEmailConfirmation: true };
      }

      const shop = await ensureSupabaseShopCreated(data.user.id, {
        shopName: payload.shopName,
        ownerName: payload.ownerName,
        city: payload.city,
        preferredLanguage: payload.preferredLanguage,
      });

      const session: AuthSession = {
        mode: 'supabase',
        userId: data.user.id,
        email: data.user.email,
        ownerName: payload.ownerName,
        shop,
      };
      writeLocalJson(STORAGE_KEYS.SESSION, session);
      return { session, requiresEmailConfirmation: false };
    }

    // Local fallback: create an isolated store for this shopkeeper
    const users = readLocalJson<LocalUserAccount[]>(STORAGE_KEYS.LOCAL_USERS) || [];
    const exists = users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) {
      throw new Error('An account with this email already exists. Please Sign In instead.');
    }

    const userId = generateId('owner');
    const shopId = `local-shop-${userId}`;
    const newUser: LocalUserAccount = {
      id: userId,
      shopId,
      email: payload.email,
      password: payload.password,
      ownerName: payload.ownerName,
      shopName: payload.shopName,
      city: payload.city,
      preferredLanguage: payload.preferredLanguage,
    };
    writeLocalJson(STORAGE_KEYS.LOCAL_USERS, [...users, newUser]);

    const newShop: Shop = {
      id: shopId,
      owner_id: userId,
      shop_name: payload.shopName,
      owner_name: payload.ownerName,
      city: payload.city,
      preferred_language: payload.preferredLanguage,
      created_at: new Date().toISOString(),
    };
    const freshStore = createFreshShopData(newShop);
    writeShopStore(freshStore);

    const session: AuthSession = {
      mode: 'demo',
      userId,
      email: payload.email,
      ownerName: payload.ownerName,
      shop: freshStore.shop,
    };
    writeLocalJson(STORAGE_KEYS.SESSION, session);
    return { session, requiresEmailConfirmation: false };
  },

  async sendOtp(contact: string, channel: 'phone' | 'email'): Promise<{ mode: 'supabase' | 'demo' }> {
    if (isSupabaseConfigured && supabase) {
      if (channel === 'phone') {
        const formatted = contact.startsWith('+') ? contact : `+91${contact.replace(/\D/g, '')}`;
        const { error } = await supabase.auth.signInWithOtp({ phone: formatted });
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email: contact });
        if (error) throw new Error(error.message);
      }
      return { mode: 'supabase' };
    }
    return { mode: 'demo' };
  },

  async verifyPhoneOtp(contact: string, otp: string): Promise<AuthSession> {
    if (isSupabaseConfigured && supabase) {
      const isEmail = contact.includes('@');
      const verifyPayload = isEmail
        ? { email: contact, token: otp, type: 'email' as const }
        : {
            phone: contact.startsWith('+') ? contact : `+91${contact.replace(/\D/g, '')}`,
            token: otp,
            type: 'sms' as const,
          };
      const { data, error } = await supabase.auth.verifyOtp(verifyPayload);
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('OTP verification failed.');
      const shop = await ensureSupabaseShopCreated(data.user.id);
      const session: AuthSession = {
        mode: 'supabase',
        userId: data.user.id,
        email: data.user.email,
        phone: data.user.phone,
        ownerName: shop.owner_name || 'Shopkeeper',
        shop,
      };
      writeLocalJson(STORAGE_KEYS.SESSION, session);
      return session;
    }

    if (otp.trim().length < 4) {
      throw new Error('Please enter the 6-digit OTP (use 123456 in local demo mode).');
    }

    // If contact matches an existing local user email/phone, open their store; else create/open a clean OTP store scoped to contact
    const users = readLocalJson<LocalUserAccount[]>(STORAGE_KEYS.LOCAL_USERS) || [];
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === contact.toLowerCase() ||
        (u.phone && u.phone.replace(/\D/g, '') === contact.replace(/\D/g, ''))
    );

    if (matched) {
      const userShop: Shop = {
        id: matched.shopId,
        owner_id: matched.id,
        shop_name: matched.shopName,
        owner_name: matched.ownerName,
        city: matched.city,
        preferred_language: matched.preferredLanguage,
        created_at: new Date().toISOString(),
      };
      const store = readOrInitShopStore(userShop, false);
      const session: AuthSession = {
        mode: 'demo',
        userId: matched.id,
        email: matched.email,
        phone: matched.phone,
        ownerName: matched.ownerName,
        shop: store.shop,
      };
      writeLocalJson(STORAGE_KEYS.SESSION, session);
      return session;
    }

    const sanitizedId = contact.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'otpuser';
    const otpShopId = `local-otp-shop-${sanitizedId}`;
    const otpShop: Shop = {
      id: otpShopId,
      owner_id: `otp-${sanitizedId}`,
      shop_name: `Kirana Store (${contact})`,
      owner_name: 'Shopkeeper',
      city: 'India',
      preferred_language: 'Hinglish',
      created_at: new Date().toISOString(),
    };
    const store = readOrInitShopStore(otpShop, false);
    const session: AuthSession = {
      mode: 'demo',
      userId: otpShop.owner_id,
      phone: contact.includes('@') ? undefined : contact,
      email: contact.includes('@') ? contact : undefined,
      ownerName: store.shop.owner_name || 'Shopkeeper',
      shop: store.shop,
    };
    writeLocalJson(STORAGE_KEYS.SESSION, session);
    return session;
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch {
      // ignore
    }
  },

  async loadWorkspaceData(session: AuthSession): Promise<WorkspaceSnapshot> {
    if (session.mode === 'supabase' && supabase) {
      const shopId = session.shop.id;
      const [shopRes, custRes, txRes, invRes] = await Promise.all([
        supabase.from('shops').select('*').eq('id', shopId).single(),
        supabase.from('customers').select('*').eq('shop_id', shopId).order('updated_at', { ascending: false }),
        supabase
          .from('transactions')
          .select('*')
          .eq('shop_id', shopId)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('inventory').select('*').eq('shop_id', shopId).order('item_name', { ascending: true }),
      ]);

      const shop = (shopRes.data as Shop) || session.shop;
      const customers = ((custRes.data as Customer[]) || []).map((c) => ({
        ...c,
        total_due: Number(c.total_due),
      }));
      const transactions = ((txRes.data as Transaction[]) || []).map((t) => ({
        ...t,
        amount: Number(t.amount),
      }));
      const inventory = ((invRes.data as InventoryItem[]) || []).map((i) => ({
        ...i,
        quantity: Number(i.quantity),
        low_stock_threshold: Number(i.low_stock_threshold),
      }));

      const stockLogs = readLocalJson<StockActivityLog[]>(`bolkhata_stock_logs_${shopId}`) || [];
      return { shop, customers, transactions, inventory, stockLogs };
    }

    return readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
  },

  async updateShopLanguage(session: AuthSession, language: Language): Promise<Shop> {
    const updatedShop: Shop = { ...session.shop, preferred_language: language };

    if (session.mode === 'supabase' && supabase) {
      const { error } = await supabase
        .from('shops')
        .update({ preferred_language: language })
        .eq('id', session.shop.id);
      if (error) throw new Error(error.message);
    } else {
      const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
      writeShopStore({ ...store, shop: updatedShop });
    }

    const updatedSession: AuthSession = { ...session, shop: updatedShop };
    writeLocalJson(STORAGE_KEYS.SESSION, updatedSession);
    return updatedShop;
  },

  async addCustomer(
    session: AuthSession,
    payload: { name: string; phone?: string; initialDue?: number }
  ): Promise<Customer> {
    const nowIso = new Date().toISOString();
    const initialDue = payload.initialDue ?? 0;

    if (session.mode === 'supabase' && supabase) {
      const { data, error } = await supabase
        .from('customers')
        .insert({
          shop_id: session.shop.id,
          name: payload.name.trim(),
          phone: payload.phone?.trim() || '',
          total_due: initialDue,
          updated_at: nowIso,
        })
        .select()
        .single();
      if (error || !data) throw new Error(error?.message || 'Failed to add customer');
      return { ...(data as Customer), total_due: Number((data as Customer).total_due) };
    }

    const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
    const newCustomer: Customer = {
      id: generateId('cust'),
      shop_id: session.shop.id,
      name: payload.name.trim(),
      phone: payload.phone?.trim() || '',
      total_due: initialDue,
      updated_at: nowIso,
    };
    writeShopStore({
      ...store,
      customers: [newCustomer, ...store.customers],
    });
    return newCustomer;
  },

  async recordTransaction(
    session: AuthSession,
    payload: {
      customer: Customer;
      type: TransactionType;
      amount: number;
      rawVoiceTranscript: string;
    }
  ): Promise<{ transaction: Transaction; updatedCustomer: Customer; previousDue: number }> {
    const nowIso = new Date().toISOString();
    const previousDue = Number(payload.customer.total_due);
    const nextDue =
      payload.type === 'CREDIT'
        ? Number((previousDue + payload.amount).toFixed(2))
        : Math.max(0, Number((previousDue - payload.amount).toFixed(2)));

    if (session.mode === 'supabase' && supabase) {
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .insert({
          shop_id: session.shop.id,
          customer_id: payload.customer.id,
          type: payload.type,
          amount: payload.amount,
          raw_voice_transcript: payload.rawVoiceTranscript,
        })
        .select()
        .single();

      if (txError || !txData) throw new Error(txError?.message || 'Failed to record transaction');

      const { data: custData, error: custError } = await supabase
        .from('customers')
        .update({ total_due: nextDue, updated_at: nowIso })
        .eq('id', payload.customer.id)
        .select()
        .single();

      if (custError || !custData) throw new Error(custError?.message || 'Failed to update customer due');

      return {
        transaction: { ...(txData as Transaction), amount: Number((txData as Transaction).amount) },
        updatedCustomer: { ...(custData as Customer), total_due: Number((custData as Customer).total_due) },
        previousDue,
      };
    }

    const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
    const transaction: Transaction = {
      id: generateId('tx'),
      shop_id: session.shop.id,
      customer_id: payload.customer.id,
      type: payload.type,
      amount: payload.amount,
      raw_voice_transcript: payload.rawVoiceTranscript,
      created_at: nowIso,
    };

    const updatedCustomer: Customer = {
      ...payload.customer,
      total_due: nextDue,
      updated_at: nowIso,
    };

    writeShopStore({
      ...store,
      transactions: [transaction, ...store.transactions],
      customers: store.customers.map((c) => (c.id === updatedCustomer.id ? updatedCustomer : c)),
    });

    return { transaction, updatedCustomer, previousDue };
  },

  async revertTransaction(
    session: AuthSession,
    payload: { transactionId: string; customerId: string; previousDue: number }
  ): Promise<void> {
    const nowIso = new Date().toISOString();

    if (session.mode === 'supabase' && supabase) {
      await supabase.from('transactions').delete().eq('id', payload.transactionId);
      await supabase
        .from('customers')
        .update({ total_due: payload.previousDue, updated_at: nowIso })
        .eq('id', payload.customerId);
      return;
    }

    const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
    writeShopStore({
      ...store,
      transactions: store.transactions.filter((t) => t.id !== payload.transactionId),
      customers: store.customers.map((c) =>
        c.id === payload.customerId ? { ...c, total_due: payload.previousDue, updated_at: nowIso } : c
      ),
    });
  },

  async updateInventoryQuantity(
    session: AuthSession,
    payload: {
      item: InventoryItem;
      action: 'DEDUCT' | 'ADD';
      delta: number;
      rawVoiceTranscript: string;
    }
  ): Promise<{ updatedItem: InventoryItem; previousQuantity: number; stockLog: StockActivityLog }> {
    const previousQuantity = Number(payload.item.quantity);
    const nextQuantity =
      payload.action === 'DEDUCT'
        ? Math.max(0, Number((previousQuantity - payload.delta).toFixed(2)))
        : Number((previousQuantity + payload.delta).toFixed(2));

    if (session.mode === 'supabase' && supabase) {
      const { data, error } = await supabase
        .from('inventory')
        .update({ quantity: nextQuantity })
        .eq('id', payload.item.id)
        .select()
        .single();
      if (error || !data) throw new Error(error?.message || 'Failed to update inventory');

      const stockLog: StockActivityLog = {
        id: generateId('stocklog'),
        item_id: payload.item.id,
        item_name: payload.item.item_name,
        action: payload.action,
        delta: payload.delta,
        unit: payload.item.unit,
        new_quantity: nextQuantity,
        raw_voice_transcript: payload.rawVoiceTranscript,
        created_at: new Date().toISOString(),
      };
      const logKey = `bolkhata_stock_logs_${session.shop.id}`;
      const existingLogs = readLocalJson<StockActivityLog[]>(logKey) || [];
      writeLocalJson(logKey, [stockLog, ...existingLogs].slice(0, 30));

      return {
        updatedItem: {
          ...(data as InventoryItem),
          quantity: Number((data as InventoryItem).quantity),
          low_stock_threshold: Number((data as InventoryItem).low_stock_threshold),
        },
        previousQuantity,
        stockLog,
      };
    }

    const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
    const updatedItem: InventoryItem = { ...payload.item, quantity: nextQuantity };
    const stockLog: StockActivityLog = {
      id: generateId('stocklog'),
      item_id: payload.item.id,
      item_name: payload.item.item_name,
      action: payload.action,
      delta: payload.delta,
      unit: payload.item.unit,
      new_quantity: nextQuantity,
      raw_voice_transcript: payload.rawVoiceTranscript,
      created_at: new Date().toISOString(),
    };

    writeShopStore({
      ...store,
      inventory: store.inventory.map((i) => (i.id === updatedItem.id ? updatedItem : i)),
      stockLogs: [stockLog, ...store.stockLogs].slice(0, 30),
    });

    return { updatedItem, previousQuantity, stockLog };
  },

  async revertInventoryQuantity(
    session: AuthSession,
    payload: { itemId: string; previousQuantity: number; stockLogId: string }
  ): Promise<void> {
    if (session.mode === 'supabase' && supabase) {
      await supabase
        .from('inventory')
        .update({ quantity: payload.previousQuantity })
        .eq('id', payload.itemId);
      const logKey = `bolkhata_stock_logs_${session.shop.id}`;
      const logs = readLocalJson<StockActivityLog[]>(logKey) || [];
      writeLocalJson(
        logKey,
        logs.filter((l) => l.id !== payload.stockLogId)
      );
      return;
    }

    const store = readOrInitShopStore(session.shop, session.shop.id === DEMO_SHOP_ID);
    writeShopStore({
      ...store,
      inventory: store.inventory.map((i) =>
        i.id === payload.itemId ? { ...i, quantity: payload.previousQuantity } : i
      ),
      stockLogs: store.stockLogs.filter((l) => l.id !== payload.stockLogId),
    });
  },

  subscribeToRealtime(session: AuthSession, onChange: () => void): () => void {
    if (session.mode !== 'supabase' || !supabase) {
      return () => {};
    }

    const client = supabase;
    const shopId = session.shop.id;
    const channel = client
      .channel(`bolkhata-shop-${shopId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customers', filter: `shop_id=eq.${shopId}` },
        () => onChange()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions', filter: `shop_id=eq.${shopId}` },
        () => onChange()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventory', filter: `shop_id=eq.${shopId}` },
        () => onChange()
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  },
};
