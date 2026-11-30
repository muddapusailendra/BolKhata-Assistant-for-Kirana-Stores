import type { Customer, InventoryItem, Language, ParsedVoiceCommand, VoiceIntentType } from '../types';

const WORD_NUMBERS: Record<string, number> = {
  ek: 1,
  one: 1,
  okati: 1,
  do: 2,
  two: 2,
  rendu: 2,
  teen: 3,
  three: 3,
  moodu: 3,
  char: 4,
  chaar: 4,
  four: 4,
  nalugu: 4,
  panch: 5,
  paanch: 5,
  five: 5,
  ayidu: 5,
  aidu: 5,
  chhe: 6,
  six: 6,
  aaru: 6,
  saat: 7,
  seven: 7,
  edu: 7,
  aath: 8,
  eight: 8,
  enimidi: 8,
  nau: 9,
  nine: 9,
  tommidi: 9,
  das: 10,
  ten: 10,
  padi: 10,
  bees: 20,
  twenty: 20,
  iravai: 20,
  tees: 30,
  thirty: 30,
  pachas: 50,
  pachaas: 50,
  fifty: 50,
  yabhai: 50,
  sau: 100,
  hundred: 100,
  vanda: 100,
  so: 100,
  dhai: 250,
  paanchsau: 500,
  hazaar: 1000,
  hazar: 1000,
  thousand: 1000,
  veyyi: 1000,
};

const STOPWORDS = new Set([
  'ke',
  'ka',
  'ki',
  'ko',
  'mein',
  'me',
  'main',
  'khate',
  'khata',
  'account',
  'lo',
  'ki',
  'ne',
  'se',
  'rupaye',
  'rupees',
  'rupee',
  'rs',
  'inr',
  'rupai',
  'dal',
  'daal',
  'do',
  'de',
  'diya',
  'diye',
  'jama',
  'kiye',
  'kiya',
  'add',
  'cheyi',
  'chey',
  'veyi',
  'pettu',
  'ichadu',
  'icchadu',
  'ichindi',
  'icchindi',
  'kattadu',
  'likh',
  'likho',
  'baki',
  'baaki',
  'kitna',
  'hai',
  'hain',
  'balance',
  'entha',
  'undi',
  'undhi',
  'batao',
  'cheppu',
  'check',
  'karo',
  'kar',
  'ji',
  'bhai',
  'anna',
  'garu',
  'sahab',
  'sir',
  'madam',
  'please',
  'kilo',
  'kg',
  'litre',
  'liter',
  'stock',
  'kam',
  'minus',
  'plus',
  'badha',
  'penchu',
  'tagginchu',
  'for',
  'to',
  'from',
  'of',
  'in',
  'the',
  'a',
  'an',
  'credited',
  'credit',
  'payment',
  'received',
  'paid',
  'amount',
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/₹/g, ' ')
    .replace(/,/g, '')
    .replace(/[^\p{L}\p{N}\s.]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractNumber(normalized: string): number | undefined {
  // Prefer explicit digits first
  const digitMatches = normalized.match(/\b\d+(?:\.\d{1,2})?\b/g);
  if (digitMatches && digitMatches.length > 0) {
    const val = parseFloat(digitMatches[0]);
    if (!Number.isNaN(val) && val > 0) return val;
  }

  // Fallback to spoken word numbers (including simple compound like "do sau" = 200)
  const tokens = normalized.split(' ');
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (WORD_NUMBERS[t] !== undefined) {
      const base = WORD_NUMBERS[t];
      const next = tokens[i + 1];
      if (next && (next === 'sau' || next === 'hundred' || next === 'vanda')) {
        return base * 100;
      }
      if (next && (next === 'hazaar' || next === 'hazar' || next === 'thousand' || next === 'veyyi')) {
        return base * 1000;
      }
      return base;
    }
  }
  return undefined;
}

function detectUnit(normalized: string): string | undefined {
  if (/\b(kg|kilo|kilos|kilogram|kilograms)\b/.test(normalized)) return 'kg';
  if (/\b(l|litre|litres|liter|liters|ltr)\b/.test(normalized)) return 'L';
  if (/\b(packet|packets|pkt|pack)\b/.test(normalized)) return 'pkt';
  return undefined;
}

export function matchInventoryItem(
  transcript: string,
  inventory: InventoryItem[]
): InventoryItem | undefined {
  const norm = normalizeText(transcript);
  let bestMatch: { item: InventoryItem; score: number } | undefined;

  for (const item of inventory) {
    const candidates = [item.item_name.toLowerCase(), ...item.aliases.map((a) => a.toLowerCase())];
    for (const candidate of candidates) {
      const cleanCand = normalizeText(candidate);
      if (!cleanCand) continue;
      const escaped = cleanCand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(norm)) {
        const score = cleanCand.length;
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { item, score };
        }
      }
    }
  }

  return bestMatch?.item;
}

export function matchCustomers(query: string | undefined, customers: Customer[]): Customer[] {
  if (!query) return [];
  const cleanQuery = normalizeText(query);
  if (!cleanQuery) return [];

  // Exact full-name match first
  const exact = customers.filter((c) => normalizeText(c.name) === cleanQuery);
  if (exact.length > 0) return exact;

  // Token / partial match
  const queryTokens = cleanQuery.split(' ').filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  if (queryTokens.length === 0) return [];

  const scored: { customer: Customer; score: number }[] = [];
  for (const customer of customers) {
    const nameNorm = normalizeText(customer.name);
    const nameTokens = nameNorm.split(' ');
    let score = 0;

    for (const qt of queryTokens) {
      if (nameTokens.includes(qt)) {
        score += 10;
      } else if (nameTokens.some((nt) => nt.startsWith(qt) || qt.startsWith(nt))) {
        score += 6;
      } else if (nameNorm.includes(qt)) {
        score += 3;
      }
    }

    if (score > 0) {
      scored.push({ customer, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length === 0) return [];

  const topScore = scored[0].score;
  // Return all tied top matches so duplicate first names like "Suresh" return both Suresh Reddy & Suresh Sharma
  return scored.filter((s) => s.score === topScore).map((s) => s.customer);
}

function extractCustomerQuery(normalized: string, customers: Customer[]): string | undefined {
  // First try direct matching against known customers inside the full sentence
  const directHits: { customer: Customer; score: number }[] = [];
  for (const c of customers) {
    const parts = normalizeText(c.name).split(' ');
    let matchedParts = 0;
    for (const part of parts) {
      if (part.length >= 2 && new RegExp(`\\b${part}\\b`, 'i').test(normalized)) {
        matchedParts += 1;
      }
    }
    if (matchedParts > 0) {
      directHits.push({ customer: c, score: matchedParts });
    }
  }

  if (directHits.length > 0) {
    directHits.sort((a, b) => b.score - a.score);
    const top = directHits[0].score;
    const tied = directHits.filter((h) => h.score === top);
    if (tied.length === 1) return tied[0].customer.name;
    // Multiple tied (e.g. "Suresh"): return the common first token so disambiguation kicks in
    const firstTokens = normalizeText(tied[0].customer.name).split(' ');
    const matchedToken = firstTokens.find((t) => new RegExp(`\\b${t}\\b`, 'i').test(normalized));
    return matchedToken ?? tied[0].customer.name;
  }

  // Fallback: extract non-stopword, non-numeric tokens as potential new/spoken customer name
  const cleanedTokens = normalized
    .split(' ')
    .filter((t) => t.length >= 2 && !/^\d+(\.\d+)?$/.test(t) && !STOPWORDS.has(t) && !WORD_NUMBERS[t]);

  if (cleanedTokens.length === 0) return undefined;
  return cleanedTokens
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function parseVoiceCommand(
  rawTranscript: string,
  customers: Customer[],
  inventory: InventoryItem[]
): ParsedVoiceCommand {
  const trimmed = rawTranscript.trim();
  if (!trimmed || trimmed.length < 3) {
    return {
      intent: 'UNKNOWN',
      rawTranscript,
      confidence: 0,
      reason: 'empty_or_too_short',
    };
  }

  const norm = normalizeText(trimmed);
  const amountOrQty = extractNumber(norm);
  const matchedItem = matchInventoryItem(norm, inventory);
  const unit = detectUnit(norm);

  const hasStockDeductWord =
    /\b(kam|minus|ghata|ghatao|sold|bech|becha|bik|bika|deduct|reduce|nikal|nikalo|tagginchu|theesey|thiyyi|khatam|ayipoyindi|less)\b/.test(
      norm
    );
  const hasStockAddWord =
    /\b(restock|plus|badha|badhao|penchu|aaya|aagaya|stock add|stock mein add|stock mein dal|add stock|kharida)\b/.test(
      norm
    );
  const mentionsStockContext = /\b(stock|inventory|kilo|kg|litre|liter|pkt|packet)\b/.test(norm);

  // 1. Inventory Intents
  if (matchedItem && (hasStockDeductWord || hasStockAddWord || mentionsStockContext || unit)) {
    const qty = amountOrQty ?? 1;
    const intent: VoiceIntentType = hasStockAddWord && !hasStockDeductWord ? 'ADD_STOCK' : 'DEDUCT_STOCK';
    return {
      intent,
      rawTranscript: trimmed,
      itemQuery: matchedItem.item_name,
      quantity: qty,
      unit: unit || matchedItem.unit,
      confidence: 0.92,
    };
  }

  // 2. Check Balance Intent
  const hasBalanceKeyword =
    /\b(kitna|baki|baaki|balance|hisab|hisaab|entha|undi|undhi|batao|cheppu|check|dues|due|pending|status)\b/.test(
      norm
    );

  // 3. Payment Received Intent
  const hasPaymentKeyword =
    /\b(jama|diya|diye|de diya|mila|mile|received|paid|pay|payment|wapas|vasool|ichadu|icchadu|ichindi|icchindi|kattadu|katta|pampinchadu|settled|chukta|bheja)\b/.test(
      norm
    );

  // 4. Add Credit Intent
  const hasCreditKeyword =
    /\b(dal|daal|likh|likho|credit|udhaar|udhar|khate|khata|account|veyi|pettu|cheyi|chey|add|rasuko|chadhana|chadha|liya|liye|le gaya|bill)\b/.test(
      norm
    );

  const customerQuery = extractCustomerQuery(norm, customers);

  if (hasBalanceKeyword && !amountOrQty && customerQuery) {
    return {
      intent: 'CHECK_BALANCE',
      rawTranscript: trimmed,
      customerQuery,
      confidence: 0.9,
    };
  }

  if (hasPaymentKeyword && amountOrQty && customerQuery) {
    return {
      intent: 'RECEIVE_PAYMENT',
      rawTranscript: trimmed,
      customerQuery,
      amount: amountOrQty,
      confidence: 0.93,
    };
  }

  if (hasCreditKeyword && amountOrQty && customerQuery) {
    return {
      intent: 'ADD_CREDIT',
      rawTranscript: trimmed,
      customerQuery,
      amount: amountOrQty,
      confidence: 0.93,
    };
  }

  // Soft fallback when both customer and rupees are clearly stated
  if (customerQuery && amountOrQty && /\b(rupaye|rupees|rs|rupai|khate|account)\b/.test(norm)) {
    return {
      intent: hasPaymentKeyword ? 'RECEIVE_PAYMENT' : 'ADD_CREDIT',
      rawTranscript: trimmed,
      customerQuery,
      amount: amountOrQty,
      confidence: 0.78,
    };
  }

  // Check balance even if customer is matched & balance word exists
  if (hasBalanceKeyword && customerQuery && !hasCreditKeyword && !hasPaymentKeyword) {
    return {
      intent: 'CHECK_BALANCE',
      rawTranscript: trimmed,
      customerQuery,
      confidence: 0.85,
    };
  }

  return {
    intent: 'UNKNOWN',
    rawTranscript: trimmed,
    customerQuery,
    amount: amountOrQty,
    confidence: 0.2,
    reason: 'unclear_intent_or_missing_entities',
  };
}

export function buildSpokenConfirmation(
  params:
    | {
        kind: 'ADD_CREDIT';
        customerName: string;
        amount: number;
        newDue: number;
        language: Language;
      }
    | {
        kind: 'RECEIVE_PAYMENT';
        customerName: string;
        amount: number;
        newDue: number;
        language: Language;
      }
    | {
        kind: 'CHECK_BALANCE';
        customerName: string;
        due: number;
        language: Language;
      }
    | {
        kind: 'STOCK_UPDATE';
        action: 'DEDUCT' | 'ADD';
        itemName: string;
        qty: number;
        unit: string;
        remaining: number;
        isLowStock: boolean;
        language: Language;
      }
): string {
  const { language } = params;

  if (params.kind === 'ADD_CREDIT') {
    if (language === 'Tenglish') {
      return `${params.customerName} account lo ${params.amount} rupees add chesamu. Total balance ${params.newDue} rupees undi.`;
    }
    if (language === 'English') {
      return `Added ${params.amount} rupees credit to ${params.customerName}'s ledger. Total due is now ${params.newDue} rupees.`;
    }
    return `${params.customerName} ke khate mein ${params.amount} rupaye jod diye. Ab kul baki ${params.newDue} rupaye hai.`;
  }

  if (params.kind === 'RECEIVE_PAYMENT') {
    if (language === 'Tenglish') {
      return `${params.customerName} nunchi ${params.amount} rupees receive ayindi. Remaining balance ${params.newDue} rupees.`;
    }
    if (language === 'English') {
      return `Recorded ${params.amount} rupees payment from ${params.customerName}. Remaining due is ${params.newDue} rupees.`;
    }
    return `${params.customerName} ke ${params.amount} rupaye jama ho gaye. Ab baki ${params.newDue} rupaye hai.`;
  }

  if (params.kind === 'CHECK_BALANCE') {
    if (language === 'Tenglish') {
      return `${params.customerName} balance ${params.due} rupees undi.`;
    }
    if (language === 'English') {
      return `${params.customerName} has a pending due of ${params.due} rupees.`;
    }
    return `${params.customerName} ka kul ${params.due} rupaye baki hai.`;
  }

  // STOCK_UPDATE
  const lowNoteHi = params.isLowStock ? ' Dhyaan dein, stock kam ho gaya hai.' : '';
  const lowNoteTe = params.isLowStock ? ' Alert: stock thakkuva undi.' : '';
  const lowNoteEn = params.isLowStock ? ' Alert: stock is running low.' : '';

  if (language === 'Tenglish') {
    const verb = params.action === 'DEDUCT' ? 'thaggichamu' : 'add chesamu';
    return `${params.itemName} ${params.qty} ${params.unit} ${verb}. Balance ${params.remaining} ${params.unit} undi.${lowNoteTe}`;
  }
  if (language === 'English') {
    const verb = params.action === 'DEDUCT' ? 'deducted from' : 'added to';
    return `${params.qty} ${params.unit} of ${params.itemName} ${verb} stock. Remaining: ${params.remaining} ${params.unit}.${lowNoteEn}`;
  }
  const verbHi = params.action === 'DEDUCT' ? 'kam kar diya' : 'stock mein jod diya';
  return `${params.itemName} ${params.qty} ${params.unit} ${verbHi}. Ab ${params.remaining} ${params.unit} bacha hai.${lowNoteHi}`;
}

export function getRetryMessage(language: Language): string {
  if (language === 'Tenglish') return 'Voice clear ga raledu, malli cheppandi.';
  if (language === 'English') return "Didn't catch that clearly. Please speak again.";
  return 'Awaaz clear nahi aayi, phir se bolein.';
}
