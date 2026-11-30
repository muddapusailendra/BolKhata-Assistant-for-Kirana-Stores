export type Language = 'Hinglish' | 'Tenglish' | 'English';

export type TransactionType = 'CREDIT' | 'PAYMENT';

export interface Shop {
  id: string;
  owner_id: string;
  shop_name: string;
  owner_name?: string;
  city?: string;
  preferred_language: Language;
  created_at: string;
}

export interface Customer {
  id: string;
  shop_id: string;
  name: string;
  phone: string;
  total_due: number;
  updated_at: string;
}

export interface Transaction {
  id: string;
  shop_id: string;
  customer_id: string;
  type: TransactionType;
  amount: number;
  raw_voice_transcript: string;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  shop_id: string;
  item_name: string;
  aliases: string[];
  quantity: number;
  unit: string;
  low_stock_threshold: number;
}

export interface StockActivityLog {
  id: string;
  item_id: string;
  item_name: string;
  action: 'DEDUCT' | 'ADD';
  delta: number;
  unit: string;
  new_quantity: number;
  raw_voice_transcript: string;
  created_at: string;
}

export type AuthMode = 'supabase' | 'demo';

export interface AuthSession {
  mode: AuthMode;
  userId: string;
  email?: string;
  phone?: string;
  ownerName: string;
  shop: Shop;
}

export type VoiceIntentType =
  | 'ADD_CREDIT'
  | 'RECEIVE_PAYMENT'
  | 'CHECK_BALANCE'
  | 'DEDUCT_STOCK'
  | 'ADD_STOCK'
  | 'UNKNOWN';

export interface ParsedVoiceCommand {
  intent: VoiceIntentType;
  rawTranscript: string;
  customerQuery?: string;
  amount?: number;
  itemQuery?: string;
  quantity?: number;
  unit?: string;
  confidence: number;
  reason?: string;
}

export interface UndoState {
  id: string;
  kind: 'TRANSACTION' | 'STOCK';
  summary: string;
  customerId?: string;
  transactionId?: string;
  previousDue?: number;
  itemId?: string;
  previousQuantity?: number;
  stockLogId?: string;
  expiresAt: number;
}

export interface ConfirmationCardData {
  id: string;
  intent: VoiceIntentType;
  title: string;
  subtitle: string;
  amountOrQty: string;
  badgeText: string;
  tone: 'credit' | 'payment' | 'info' | 'warning';
  rawTranscript: string;
  timestamp: string;
}
