import type { Customer, InventoryItem, Language, ParsedVoiceCommand, VoiceIntentType } from '../types';

const WORD_NUMBERS: Record<string, number> = {
  // English / Hinglish / Tenglish
  zero: 0,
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
  che: 6,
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
  eleven: 11,
  gyarah: 11,
  twelve: 12,
  barah: 12,
  fifteen: 15,
  pandrah: 15,
  bees: 20,
  twenty: 20,
  iravai: 20,
  pachees: 25,
  twentyfive: 25,
  tees: 30,
  thirty: 30,
  mupphai: 30,
  chalis: 40,
  forty: 40,
  nalabhai: 40,
  pachas: 50,
  pachaas: 50,
  fifty: 50,
  yabhai: 50,
  saath: 60,
  sixty: 60,
  sattar: 70,
  seventy: 70,
  assi: 80,
  eighty: 80,
  nabbe: 90,
  ninety: 90,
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
  // Telugu script numbers
  'ఒకటి': 1,
  'రెండు': 2,
  'మూడు': 3,
  'నాలుగు': 4,
  'ఐదు': 5,
  'ఆరు': 6,
  'ఏడు': 7,
  'ఎనిమిది': 8,
  'తొమ్మిది': 9,
  'పది': 10,
  'ఇరవై': 20,
  'యాభై': 50,
  'వంద': 100,
  'వెయ్యి': 1000,
  // Devanagari Hindi numbers
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'बीस': 20,
  'पचास': 50,
  'सौ': 100,
  'हजार': 1000,
  'हज़ार': 1000,
};

const EXTRA_SCRIPT_ALIASES: Record<string, string[]> = {
  'Atta (Whole Wheat)': ['పిండి', 'గోధుమ పిండి', 'आटा', 'गेहूं'],
  'Chini / Sugar': ['చక్కెర', 'పంచదార', 'బెల్లం', 'चीनी', 'शक्कर'],
  'Toor Dal': ['పప్పు', 'కందిపప్పు', 'కంది పప్పు', 'दाल', 'तूर दाल', 'अरहर'],
  'Sunflower Oil': ['నూనె', 'ఆయిల్', 'వంట నూనె', 'तेल', 'ऑयल'],
  'Sona Masoori Rice': ['బియ్యం', 'అన్నం', 'चावल', 'बासमती'],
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
  'ledger',
  'lo',
  'ne',
  'se',
  'pe',
  'par',
  'rupaye',
  'rupees',
  'rupee',
  'rupess',
  'rupes',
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
  'cheyyi',
  'chedam',
  'veyi',
  'vesey',
  'vey',
  'pettu',
  'raayi',
  'ichadu',
  'icchadu',
  'ichindi',
  'icchindi',
  'icharu',
  'kattadu',
  'kattindi',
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
  'kardo',
  'karna',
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
  'kgs',
  'litre',
  'litres',
  'liter',
  'liters',
  'ltr',
  'packet',
  'packets',
  'pkt',
  'stock',
  'kam',
  'minus',
  'subtract',
  'deduct',
  'deducted',
  'reduce',
  'reduced',
  'less',
  'cut',
  'plus',
  'badha',
  'penchu',
  'tagginchu',
  'thaggichu',
  'ghata',
  'ghatao',
  'for',
  'to',
  'from',
  'of',
  'in',
  'on',
  'by',
  'via',
  'through',
  'with',
  'and',
  'the',
  'a',
  'an',
  'is',
  'are',
  'was',
  'were',
  'has',
  'have',
  'had',
  'been',
  'credited',
  'credit',
  'debit',
  'udhaar',
  'udhar',
  'payment',
  'received',
  'receive',
  'paid',
  'pay',
  'gave',
  'give',
  'given',
  'took',
  'take',
  'got',
  'sent',
  'return',
  'returned',
  'returning',
  'refund',
  'refunded',
  'repay',
  'repaid',
  'deposit',
  'deposited',
  'back',
  'settled',
  'settle',
  'clear',
  'cleared',
  'wapas',
  'vapas',
  'cash',
  'upi',
  'gpay',
  'phonepe',
  'paytm',
  'online',
  'amount',
  'bill',
  // Telugu & Hindi script stopwords
  'ఖాతా',
  'ఖాతాలో',
  'అకౌంట్',
  'అకౌంట్లో',
  'రూపాయలు',
  'వేయి',
  'పెట్టు',
  'జమ',
  'ఇచ్చాడు',
  'ఇచ్చింది',
  'కట్టాడు',
  'బ్యాలెన్స్',
  'ఎంత',
  'ఉంది',
  'బాకీ',
  'తగ్గించు',
  'పెంచు',
  'కిలో',
  'లీటర్',
  'స్టాక్',
  'के',
  'का',
  'की',
  'को',
  'में',
  'ने',
  'से',
  'खाते',
  'खाता',
  'रुपये',
  'रुपए',
  'डाल',
  'दो',
  'लिख',
  'जमा',
  'दिया',
  'दिए',
  'मिला',
  'मिले',
  'बाकी',
  'कितना',
  'है',
  'उधार',
  'कम',
  'बढ़ा',
  'करो',
  'किलो',
  'लीटर',
  'स्टॉक',
]);

function toAsciiDigits(input: string): string {
  return input
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[౦-౯]/g, (d) => String(d.charCodeAt(0) - 0x0c66));
}

function normalizeText(input: string): string {
  return toAsciiDigits(input)
    .toLowerCase()
    .replace(/₹/g, ' ')
    .replace(/\/-/g, ' ')
    .replace(/,/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s.]/gu, ' ')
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

  // Parse compound spoken number words (e.g., "two hundred fifty" = 250, "do sau pachas" = 250)
  const tokens = normalized.split(' ');
  let total = 0;
  let current = 0;
  let foundAny = false;

  for (const t of tokens) {
    const val = WORD_NUMBERS[t];
    if (val === undefined) {
      if (foundAny && t !== 'and' && t !== 'aur') break;
      continue;
    }
    foundAny = true;
    if (val === 100) {
      current = (current === 0 ? 1 : current) * 100;
    } else if (val === 1000) {
      total += (current === 0 ? 1 : current) * 1000;
      current = 0;
    } else {
      current += val;
    }
  }

  const combined = total + current;
  return foundAny && combined > 0 ? combined : undefined;
}

function detectUnit(normalized: string): string | undefined {
  if (/(?:^|\s)(kg|kgs|kilo|kilos|kilogram|kilograms|కిలో|కిలోలు|किलो)(?=\s|$)/i.test(normalized)) {
    return 'kg';
  }
  if (/(?:^|\s)(l|litre|litres|liter|liters|ltr|లీటర్|లీటర్లు|लीटर)(?=\s|$)/i.test(normalized)) {
    return 'L';
  }
  if (/(?:^|\s)(packet|packets|pkt|pack|ప్యాకెట్|पैकेट)(?=\s|$)/i.test(normalized)) {
    return 'pkt';
  }
  return undefined;
}

function containsToken(norm: string, patterns: string[]): boolean {
  const tokens = new Set(norm.split(' '));
  return patterns.some((p) => {
    if (p.includes(' ')) return norm.includes(p);
    return tokens.has(p);
  });
}

export function matchInventoryItem(
  transcript: string,
  inventory: InventoryItem[]
): InventoryItem | undefined {
  const norm = normalizeText(transcript);
  const tokens = norm.split(' ');
  let bestMatch: { item: InventoryItem; score: number } | undefined;

  for (const item of inventory) {
    const extraAliases = EXTRA_SCRIPT_ALIASES[item.item_name] || [];
    const candidates = [item.item_name, ...item.aliases, ...extraAliases];

    for (const candidate of candidates) {
      const cleanCand = normalizeText(candidate);
      if (!cleanCand) continue;

      const isMatch = cleanCand.includes(' ')
        ? norm.includes(cleanCand)
        : tokens.includes(cleanCand);

      if (isMatch) {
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

  const exact = customers.filter((c) => normalizeText(c.name) === cleanQuery);
  if (exact.length > 0) return exact;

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
  return scored.filter((s) => s.score === topScore).map((s) => s.customer);
}

function extractCustomerQuery(normalized: string, customers: Customer[]): string | undefined {
  const normTokens = normalized.split(' ');
  const directHits: { customer: Customer; score: number }[] = [];

  for (const c of customers) {
    const parts = normalizeText(c.name).split(' ');
    let matchedParts = 0;
    for (const part of parts) {
      if (part.length >= 2 && normTokens.includes(part)) {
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
    const firstTokens = normalizeText(tied[0].customer.name).split(' ');
    const matchedToken = firstTokens.find((t) => normTokens.includes(t));
    return matchedToken ?? tied[0].customer.name;
  }

  const cleanedTokens = normTokens.filter(
    (t) =>
      t.length >= 2 &&
      !/^\d+(?:\.\d+)?$/.test(t) &&
      !STOPWORDS.has(t) &&
      WORD_NUMBERS[t] === undefined
  );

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
  if (!trimmed || trimmed.length < 2) {
    return {
      intent: 'UNKNOWN',
      rawTranscript,
      confidence: 0,
      reason: 'empty_or_too_short',
    };
  }

  const norm = normalizeText(trimmed);
  if (/^(hm+|um+|uh+|ah+|ok|okay|hello|hi|test)$/i.test(norm)) {
    return {
      intent: 'UNKNOWN',
      rawTranscript: trimmed,
      confidence: 0,
      reason: 'filler_noise',
    };
  }

  const amountOrQty = extractNumber(norm);
  const matchedItem = matchInventoryItem(norm, inventory);
  const unit = detectUnit(norm);

  const hasStockDeductWord = containsToken(norm, [
    'kam',
    'minus',
    'ghata',
    'ghatao',
    'sold',
    'sell',
    'bech',
    'becha',
    'bik',
    'bika',
    'deduct',
    'subtract',
    'remove',
    'reduce',
    'nikal',
    'nikalo',
    'tagginchu',
    'thaggichu',
    'theesey',
    'thiyyi',
    'khatam',
    'ayipoyindi',
    'less',
    'తగ్గించు',
    'తీసేయ్',
    'అమ్మాము',
    'कम',
    'घटा',
    'घटाओ',
    'बेचा',
    'निकाल',
  ]);

  const hasStockAddWord = containsToken(norm, [
    'restock',
    'plus',
    'badha',
    'badhao',
    'penchu',
    'aaya',
    'aagaya',
    'stock add',
    'stock mein add',
    'stock mein dal',
    'add stock',
    'kharida',
    'పెంచు',
    'బడా',
    'बढ़ा',
    'बढ़ाओ',
    'खरीदा',
  ]);

  const mentionsStockContext = containsToken(norm, [
    'stock',
    'inventory',
    'kilo',
    'kg',
    'kgs',
    'litre',
    'litres',
    'liter',
    'liters',
    'pkt',
    'packet',
    'packets',
    'కిలో',
    'లీటర్',
    'స్టాక్',
    'किलो',
    'लीटर',
    'स्टॉक',
  ]);

  // 1. Inventory Intents (also allow e.g. "5 chini" or "sugar 5 kg")
  if (matchedItem && (hasStockDeductWord || hasStockAddWord || mentionsStockContext || unit || amountOrQty)) {
    const qty = amountOrQty ?? 1;
    const isAddOnly =
      (hasStockAddWord || (containsToken(norm, ['add', 'jod', 'యాడ్', 'जोड़']) && !hasStockDeductWord)) &&
      !hasStockDeductWord;
    const intent: VoiceIntentType = isAddOnly ? 'ADD_STOCK' : 'DEDUCT_STOCK';
    return {
      intent,
      rawTranscript: trimmed,
      itemQuery: matchedItem.item_name,
      quantity: qty,
      unit: unit || matchedItem.unit,
      confidence: 0.92,
    };
  }

  // 2. Balance Check Keywords
  const hasBalanceKeyword = containsToken(norm, [
    'kitna',
    'baki',
    'baaki',
    'balance',
    'hisab',
    'hisaab',
    'entha',
    'undi',
    'undhi',
    'batao',
    'cheppu',
    'check',
    'dues',
    'due',
    'pending',
    'status',
    'ఎంత',
    'బ్యాలెన్స్',
    'బాకీ',
    'ఉంది',
    'హిసాబ్',
    'कितना',
    'बाकी',
    'बकाया',
    'बैलेंस',
    'हिसाब',
    'बताओ',
  ]);

  // 3. Payment Received / Return / Subtract Keywords (takes priority over generic "account"/"khata" nouns)
  const hasPaymentKeyword = containsToken(norm, [
    'jama',
    'diya',
    'diye',
    'de diya',
    'mila',
    'mile',
    'received',
    'receive',
    'paid',
    'pay',
    'payment',
    'wapas',
    'vapas',
    'vasool',
    'ichadu',
    'icchadu',
    'ichindi',
    'icchindi',
    'icharu',
    'kattadu',
    'katta',
    'kattindi',
    'pampinchadu',
    'settled',
    'settle',
    'clear',
    'cleared',
    'chukta',
    'bheja',
    'gave',
    'given',
    'sent',
    'return',
    'returned',
    'returning',
    'refund',
    'refunded',
    'repay',
    'repaid',
    'deposit',
    'deposited',
    'back',
    'minus',
    'subtract',
    'deduct',
    'deducted',
    'reduce',
    'reduced',
    'less',
    'cut',
    'kam',
    'ghata',
    'ghatao',
    'nikal',
    'nikalo',
    'tagginchu',
    'thaggichu',
    'theesey',
    'thiyyi',
    'జమ',
    'ఇచ్చాడు',
    'ఇచ్చింది',
    'ఇచ్చారు',
    'కట్టాడు',
    'వసూల్',
    'తగ్గించు',
    'తీసేయ్',
    'వాపస్',
    'जमा',
    'दिया',
    'दिए',
    'मिला',
    'मिले',
    'वापस',
    'पेमेंट',
    'कम',
    'घटा',
    'घटाओ',
  ]);

  // 4. Add Credit Keywords
  const hasCreditKeyword = containsToken(norm, [
    'dal',
    'daal',
    'likh',
    'likho',
    'credit',
    'udhaar',
    'udhar',
    'khate',
    'khata',
    'account',
    'veyi',
    'vesey',
    'vey',
    'pettu',
    'raayi',
    'cheyi',
    'chey',
    'cheyyi',
    'add',
    'rasuko',
    'chadhana',
    'chadha',
    'liya',
    'liye',
    'le gaya',
    'took',
    'take',
    'bill',
    'jod',
    'jodo',
    'ఖాతా',
    'ఖాతాలో',
    'అకౌంట్',
    'వేయి',
    'పెట్టు',
    'రాసుకో',
    'యాడ్',
    'डाल',
    'लिख',
    'उधार',
    'खाते',
    'खाता',
    'अकाउंट',
    'जोड़',
  ]);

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

  // Natural shorthand: e.g. "Ramesh 250", "250 Ramesh", "Ramesh ₹250", "Ramesh 250 rupees"
  if (customerQuery && amountOrQty) {
    return {
      intent: hasPaymentKeyword ? 'RECEIVE_PAYMENT' : 'ADD_CREDIT',
      rawTranscript: trimmed,
      customerQuery,
      amount: amountOrQty,
      confidence: 0.82,
    };
  }

  // Balance check when customer is known or balance word is present
  if (hasBalanceKeyword && customerQuery && !hasCreditKeyword && !hasPaymentKeyword) {
    return {
      intent: 'CHECK_BALANCE',
      rawTranscript: trimmed,
      customerQuery,
      confidence: 0.85,
    };
  }

  // Direct single-name lookup for an existing customer (e.g. just speaking "Ramesh")
  if (customerQuery && !amountOrQty && matchCustomers(customerQuery, customers).length > 0) {
    return {
      intent: 'CHECK_BALANCE',
      rawTranscript: trimmed,
      customerQuery,
      confidence: 0.8,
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
