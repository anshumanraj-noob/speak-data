class SpeakDataParser {
  constructor() {
    this.SMALL_NUMBERS = {
      // English
      zero: 0,
      one: 1,
      two: 2,
      three: 3,
      four: 4,
      five: 5,
      six: 6,
      seven: 7,
      eight: 8,
      nine: 9,
      ten: 10,
      eleven: 11,
      twelve: 12,
      thirteen: 13,
      fourteen: 14,
      fifteen: 15,
      sixteen: 16,
      seventeen: 17,
      eighteen: 18,
      nineteen: 19,
      twenty: 20,
      thirty: 30,
      forty: 40,
      fourty: 40,
      fifty: 50,
      sixty: 60,
      seventy: 70,
      eighty: 80,
      ninety: 90,

      // Hindi (with common phonetic/ASR variants)
      shunya: 0,
      ek: 1,
      eik: 1,
      aik: 1,
      do: 2,
      doo: 2,
      teen: 3,
      tin: 3,
      char: 4,
      chaar: 4,
      paanch: 5,
      panch: 5,
      paach: 5,
      chhah: 6,
      chhe: 6,
      chhey: 6,
      cheh: 6,
      chay: 6,
      saat: 7,
      sat: 7,
      aath: 8,
      aat: 8,
      nau: 9,
      no: 9,
      now: 9,
      das: 10,
      dus: 10,
      gyarah: 11,
      gyara: 11,
      barah: 12,
      bara: 12,
      terah: 13,
      tera: 13,
      chaudah: 14,
      chauda: 14,
      choudah: 14,
      pandrah: 15,
      pandra: 15,
      pandhra: 15,
      solah: 16,
      sola: 16,
      satrah: 17,
      satra: 17,
      atharah: 18,
      athara: 18,
      attharah: 18,
      unees: 19,
      unnis: 19,
      unnees: 19,
      bees: 20,
      bis: 20,
      ikkees: 21,
      ikkis: 21,
      baees: 22,
      bais: 22,
      teees: 23,
      teis: 23,
      chaubees: 24,
      chaubis: 24,
      pachees: 25,
      pachis: 25,
      pachchees: 25,
      chhabbees: 26,
      chhabis: 26,
      sattaees: 27,
      sattais: 27,
      atthaees: 28,
      atthais: 28,
      untees: 29,
      untis: 29,
      tees: 30,
      tis: 30,
      iktees: 31,
      battees: 32,
      tentees: 33,
      chautees: 34,
      paintees: 35,
      chhattees: 36,
      saintees: 37,
      adtees: 38,
      untalees: 39,
      chalees: 40,
      chalis: 40,
      iktalees: 41,
      bayalees: 42,
      tentalees: 43,
      chauwalees: 44,
      paintalees: 45,
      chhiyalees: 46,
      saintalees: 47,
      adtalees: 48,
      unchas: 49,
      pachaas: 50,
      pachas: 50,
      ikyawan: 51,
      bawan: 52,
      tirpan: 53,
      chauwan: 54,
      pachpan: 55,
      chhappan: 56,
      sattawan: 57,
      atthawan: 58,
      unsath: 59,
      saath: 60,
      sath: 60,
      iksath: 61,
      basath: 62,
      tirsath: 63,
      chausath: 64,
      painsath: 65,
      chhiyasath: 66,
      sarsath: 67,
      adsath: 68,
      unhattar: 69,
      sattar: 70,
      ikhattar: 71,
      bahattar: 72,
      tihattar: 73,
      chauhattar: 74,
      pachhattar: 75,
      chhihattar: 76,
      sathattar: 77,
      athattar: 78,
      unyasi: 79,
      assi: 80,
      asee: 80,
      ikyasi: 81,
      bayasi: 82,
      tirasi: 83,
      chaurasi: 84,
      pachasi: 85,
      chhiyasi: 86,
      satasi: 87,
      athasi: 88,
      nawasi: 89,
      nabbe: 90,
      nabbey: 90,
      navve: 90,
      ikyanabe: 91,
      banabe: 92,
      tiranabe: 93,
      chauranabe: 94,
      panchanabe: 95,
      chhiyanabe: 96,
      satanabe: 97,
      athanabe: 98,
      ninyanabe: 99,

      // Bengali
      shunno: 0,
      dui: 2,
      chhoy: 6,
      choy: 6,
      noy: 9,
      noi: 9,
      dosh: 10,
      dos: 10,
      egaro: 11,
      baro: 12,
      tero: 13,
      choddo: 14,
      ponero: 15,
      ponoro: 15,
      sholo: 16,
      shotero: 17,
      atharo: 18,
      unish: 19,
      bish: 20,
      kuri: 20,
      ekush: 21,
      baish: 22,
      teish: 23,
      chobbish: 24,
      pochish: 25,
      pachish: 25,
      chhabbish: 26,
      shatash: 27,
      athash: 28,
      untirish: 29,
      teerish: 30,
      tirish: 30,
      chollish: 40,
      challis: 40,
      ponchaash: 50,
      panchash: 50,
      shaath: 60,
      shath: 60,
      shottor: 70,
      sattor: 70,
      ashi: 80,
      nobboi: 90,
      noboi: 90,

      // Indian fractional words
      dedh: 1.5,
      derh: 1.5,
      dhai: 2.5
    };

    this.FRACTION_MODIFIERS = {
      sawa: 0.25,
      sadhe: 0.5,
      saadhe: 0.5,
      sare: 0.5,
      paune: -0.25
    };

    this.SCALE_NUMBERS = {
      hundred: 100,
      sau: 100,
      so: 100,
      sow: 100,
      sho: 100,
      shoto: 100,
      thousand: 1000,
      hazar: 1000,
      hazaar: 1000,
      hajaar: 1000,
      hajar: 1000,
      lakh: 100000,
      lakhs: 100000,
      lac: 100000,
      lacs: 100000,
      lokkho: 100000,
      million: 1000000,
      crore: 10000000,
      crores: 10000000,
      karod: 10000000,
      koti: 10000000
    };

    this.TENS_VALUES = new Set([20, 30, 40, 50, 60, 70, 80, 90]);

    this.SALE_VERBS = new Set([
      'bika', 'bikka', 'bikha', 'bike', 'biki', 'bik',
      'becha', 'bechaa', 'bechi', 'beche', 'bech',
      'biklo', 'bikri', 'bechlam', 'dilam', 'nilo',
      'sold', 'sell', 'sale', 'sales', 'billed', 'delivered',
      'diya', 'de', 'diye', 'diyeche', 'holo', 'geche', 'niye'
    ]);

    this.PRICE_PREFIX_KEYWORDS = new Set([
      'rate', 'ret', 'rait', 'price', 'daam', 'dam', 'kimat', 'keemat',
      'bhav', 'taka', 'tk', 'rs', 'inr', '₹', 'rupees', 'rupee',
      'rupaye', 'rupay', 'rupiya', 'rupaiya', 'at', '@', 'cost', 'mrp'
    ]);

    this.PRICE_SUFFIX_KEYWORDS = new Set([
      'rupees', 'rupee', 'rupaye', 'rupay', 'rupiya', 'rupaiya',
      'rs', 'inr', '₹', 'taka', 'tk', 'each', 'ech', 'ich', 'apiece',
      'kore', 'karke', 'wala', 'wali', 'only'
    ]);

    this.PRICE_CONNECTORS = new Set(['is', 'of', 'per', 'par', 'ka', 'ke', 'se', 'hisab']);

    this.QUANTITY_UNITS = new Set([
      'piece', 'pieces', 'pc', 'pcs', 'unit', 'units', 'nos', 'no',
      'box', 'boxes', 'packet', 'packets', 'pkt', 'pkts', 'pack', 'packs',
      'kg', 'kgs', 'gram', 'grams', 'gm', 'gms', 'litre', 'litres', 'liter', 'liters', 'ltr',
      'dozen', 'dozens', 'set', 'sets', 'pair', 'pairs', 'nag', 'ta', 'ti', 'khana'
    ]);

    this.ITEM_SPEC_UNITS = new Set([
      'watt', 'watts', 'w', 'kw', 'volt', 'volts', 'v', 'amp', 'amps', 'a',
      'ah', 'mah', 'kva', 'va', 'hp', 'gb', 'tb', 'mb', 'mm', 'cm', 'inch',
      'inches', 'ft', 'feet', 'meter', 'metre', 'meters', 'metres', 'rpm', 'ton'
    ]);

    this.PENDING_PHRASES = [
      'payment pending', 'pay pending', 'bill pending', 'amount pending',
      'baki ache', 'baaki ache', 'baki aache', 'baki hai', 'baaki hai', 'baki chhe',
      'baad mein', 'baad me', 'bad mein', 'bad me', 'pore debe',
      'not paid', 'on credit', 'khate mein', 'khate me',
      'abhi nahi diya', 'paisa nahi diya', 'pending', 'baki', 'baaki',
      'udhar', 'udhaar', 'udhari', 'udhaari', 'bakaya', 'unpaid', 'due',
      'later', 'credit'
    ];

    this.PAID_PHRASES = [
      'payment received', 'payment done', 'payment paid', 'full paid',
      'fully paid', 'cash paid', 'paid in cash', 'mil gaya', 'de diya',
      'diye diyeche', 'ho gaya', 'paid', 'nagad', 'naqad', 'cash',
      'upi', 'gpay', 'phonepe', 'paytm'
    ];

    this.CUSTOMER_POSTPOSITIONS = new Set(['ko', 'ke']);
    this.CUSTOMER_PREPOSITIONS = new Set(['to', 'for', 'customer', 'party', 'buyer', 'client', 'naam']);

    this.FILLER_WORDS = new Set([
      'haan', 'ha', 'bhai', 'bhaiya', 'sir', 'madam', 'please', 'ok', 'okay',
      'aur', 'toh', 'matlab', 'aaj', 'abhi', 'ekdam', 'the', 'a', 'an', 'of',
      'karo', 'kardo', 'kar', 'do', 'diya', 'hai', 'tha', 'thi', 'ho', 'gaya',
      'ache', 'holo', 'se', 'mein', 'me', 'par', 'pe', 'ka', 'ki'
    ]);
  }

  /**
   * Convert Devanagari and Bengali digits to ASCII 0-9 and clean basic currency/comma artifacts.
   */
  _normalizeDigitsAndChars(text) {
    if (!text) return '';
    const devanagariOffset = '०'.charCodeAt(0) - 48;
    const bengaliOffset = '০'.charCodeAt(0) - 48;
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 0x0966 && code <= 0x096F) {
        out += String.fromCharCode(code - devanagariOffset);
      } else if (code >= 0x09E6 && code <= 0x09EF) {
        out += String.fromCharCode(code - bengaliOffset);
      } else {
        out += text[i];
      }
    }
    return out;
  }

  /**
   * Classify a single normalized word for number parsing.
   */
  _classifyNumberToken(rawToken) {
    const clean = rawToken
      .toLowerCase()
      .replace(/^₹+/, '')
      .replace(/\/-$/, '')
      .replace(/,/g, '');

    if (!clean) return null;

    if (/^\d+(\.\d+)?$/.test(clean)) {
      const val = parseFloat(clean);
      return { kind: 'digit', value: val };
    }

    if (Object.prototype.hasOwnProperty.call(this.SMALL_NUMBERS, clean)) {
      return { kind: 'small', value: this.SMALL_NUMBERS[clean] };
    }

    if (Object.prototype.hasOwnProperty.call(this.SCALE_NUMBERS, clean)) {
      return { kind: 'scale', value: this.SCALE_NUMBERS[clean] };
    }

    if (Object.prototype.hasOwnProperty.call(this.FRACTION_MODIFIERS, clean)) {
      return { kind: 'modifier', value: this.FRACTION_MODIFIERS[clean] };
    }

    if (clean === 'and') {
      return { kind: 'connector', value: 0 };
    }

    return null;
  }

  /**
   * Normalize Hindi, Bengali, English, compound, and formatted numbers into a JS number.
   * Returns NaN if the input cannot be parsed as a valid number expression.
   */
  normalizeNumber(word) {
    if (typeof word === 'number') {
      return Number.isFinite(word) ? word : NaN;
    }
    if (typeof word !== 'string') return NaN;

    let text = this._normalizeDigitsAndChars(word).trim().toLowerCase();
    if (!text) return NaN;

    // Strip optional currency symbol or trailing /- and Indian/Western commas inside digits
    text = text
      .replace(/₹/g, ' ')
      .replace(/\brs\.?\s*/g, ' ')
      .replace(/(\d),(?=\d)/g, '$1')
      .replace(/\/-$/g, '')
      .replace(/-/g, ' ')
      .trim();

    if (!text) return NaN;

    if (/^\d+(\.\d+)?$/.test(text)) {
      return parseFloat(text);
    }

    const parts = text.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return NaN;

    const classified = [];
    for (let i = 0; i < parts.length; i++) {
      const info = this._classifyNumberToken(parts[i]);
      if (!info) return NaN;
      classified.push(info);
    }

    // Reject standalone connectors or trailing modifiers
    if (classified.every(c => c.kind === 'connector' || c.kind === 'modifier')) {
      return NaN;
    }

    const result = this._evaluateNumberSequence(classified);
    return result !== null && Number.isFinite(result) ? result : NaN;
  }

  /**
   * Evaluate a validated sequence of classified number tokens into a single number,
   * or return null if the sequence is grammatically two separate numbers (e.g. "5 2500").
   */
  _evaluateNumberSequence(seq) {
    let total = 0;
    let current = 0;
    let pendingModifier = 0;
    let hasCurrent = false;
    let lastGroupKind = null; // 'digit' | 'small' | 'scale'
    let lastScale = Infinity;

    for (let i = 0; i < seq.length; i++) {
      const tok = seq[i];

      if (tok.kind === 'connector') {
        if (i === 0 || i === seq.length - 1) return null;
        continue;
      }

      if (tok.kind === 'modifier') {
        if (i === seq.length - 1) return null;
        pendingModifier = tok.value;
        continue;
      }

      if (tok.kind === 'digit') {
        if (lastGroupKind === 'digit' || lastGroupKind === 'small') {
          return null;
        }
        let val = tok.value;
        if (pendingModifier !== 0) {
          val += pendingModifier;
          pendingModifier = 0;
        }
        current += val;
        hasCurrent = true;
        lastGroupKind = 'digit';
        continue;
      }

      if (tok.kind === 'small') {
        const val = tok.value + pendingModifier;
        pendingModifier = 0;

        if (!hasCurrent) {
          current = val;
          hasCurrent = true;
        } else if (
          lastGroupKind === 'small' &&
          this.TENS_VALUES.has(current % 100) &&
          val > 0 &&
          val < 10
        ) {
          current += val;
        } else if (lastGroupKind === 'scale') {
          current += val;
        } else {
          return null;
        }
        lastGroupKind = 'small';
        continue;
      }

      if (tok.kind === 'scale') {
        const scale = tok.value;
        if (pendingModifier !== 0) {
          // e.g. "sadhe" alone before scale isn't standard without base number
          return null;
        }

        const base = hasCurrent ? current : 1;

        if (scale === 100) {
          if (lastScale <= 100 && lastGroupKind === 'scale') return null;
          current = base * 100;
          hasCurrent = true;
          lastGroupKind = 'scale';
          lastScale = 100;
        } else {
          if (scale >= lastScale && lastGroupKind === 'scale') {
            return null;
          }
          total += base * scale;
          current = 0;
          hasCurrent = false;
          lastGroupKind = 'scale';
          lastScale = scale;
        }
      }
    }

    if (pendingModifier !== 0) return null;
    return total + current;
  }

  /**
   * Find all contiguous number spans in an array of lowercase/raw tokens.
   */
  _findNumberSpans(tokens) {
    const spans = [];
    let i = 0;

    while (i < tokens.length) {
      const firstInfo = this._classifyNumberToken(tokens[i]);
      if (!firstInfo || firstInfo.kind === 'connector') {
        i++;
        continue;
      }

      let bestEnd = -1;
      let bestVal = null;

      // Try extending as far as grammatically valid
      const seq = [];
      for (let j = i; j < tokens.length; j++) {
        // Handle hyphenated token like "twenty-five"
        const subParts = tokens[j].includes('-')
          ? tokens[j].split('-').filter(Boolean)
          : [tokens[j]];

        let subOk = true;
        const added = [];
        for (const sp of subParts) {
          const info = this._classifyNumberToken(sp);
          if (!info) {
            subOk = false;
            break;
          }
          added.push(info);
        }
        if (!subOk) break;

        seq.push(...added);

        // Do not end a span on a connector or modifier; keep checking if next token completes it
        const last = seq[seq.length - 1];
        if (last.kind === 'connector' || last.kind === 'modifier') {
          continue;
        }

        const val = this._evaluateNumberSequence(seq);
        if (val !== null && Number.isFinite(val)) {
          bestEnd = j + 1;
          bestVal = val;
        } else {
          break;
        }
      }

      if (bestEnd !== -1) {
        spans.push({
          start: i,
          end: bestEnd,
          value: bestVal,
          raw: tokens.slice(i, bestEnd).join(' ')
        });
        i = bestEnd;
      } else {
        i++;
      }
    }

    return spans;
  }

  /**
   * Standard Levenshtein distance between two strings.
   */
  _levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const prev = new Array(n + 1);
    const curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;

    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(
          prev[j] + 1,
          curr[j - 1] + 1,
          prev[j - 1] + cost
        );
      }
      for (let j = 0; j <= n; j++) prev[j] = curr[j];
    }
    return prev[n];
  }

  /**
   * Phonetic normalization tailored for Indian-accented English / Hinglish ASR artifacts.
   */
  _phoneticNormalize(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\b(the|a|an)\b/g, ' ')
      .replace(/ph/g, 'f')
      .replace(/sh/g, 's')
      .replace(/zh/g, 'j')
      .replace(/kh/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/bh/g, 'b')
      .replace(/dh/g, 'd')
      .replace(/th/g, 't')
      .replace(/ck/g, 'k')
      .replace(/qu/g, 'k')
      .replace(/w/g, 'v')
      .replace(/z/g, 'j')
      .replace(/ee/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/aa/g, 'a')
      .replace(/(.)\1+/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Basic singularization for English product names (e.g. fans -> fan, batteries -> battery).
   */
  _singularize(str) {
    return str
      .split(/\s+/)
      .map(w => {
        if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
        if (w.length > 4 && (w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes') || w.endsWith('ses'))) {
          return w.slice(0, -2);
        }
        if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
        return w;
      })
      .join(' ');
  }

  /**
   * Compute fuzzy similarity [0, 1] between spoken text and a vocabulary candidate.
   */
  _computeSimilarity(spoken, candidate) {
    const a = spoken.toLowerCase().trim();
    const b = candidate.toLowerCase().trim();
    if (!a || !b) return 0;
    if (a === b) return 1;

    const sa = this._singularize(a);
    const sb = this._singularize(b);
    if (sa === sb) return 0.98;

    const maxLen = Math.max(a.length, b.length);
    const rawSim = 1 - this._levenshtein(a, b) / maxLen;

    const singMax = Math.max(sa.length, sb.length);
    const singSim = 1 - this._levenshtein(sa, sb) / singMax;

    const pa = this._phoneticNormalize(sa);
    const pb = this._phoneticNormalize(sb);
    let phonSim = 0;
    if (pa && pb) {
      if (pa === pb) {
        phonSim = 0.94;
      } else {
        phonSim = (1 - this._levenshtein(pa, pb) / Math.max(pa.length, pb.length)) * 0.94;
      }
    }

    return Math.max(rawSim, singSim, phonSim);
  }

  /**
   * Fuzzy-match a candidate string against a vocabulary list.
   * Returns { match, score } or null if no match exceeds threshold.
   */
  _matchVocabulary(query, list) {
    if (!query || !Array.isArray(list) || list.length === 0) return null;
    const cleanQuery = query.trim();
    if (!cleanQuery) return null;

    let bestMatch = null;
    let bestScore = 0;

    for (const entry of list) {
      if (typeof entry !== 'string' || !entry.trim()) continue;
      const score = this._computeSimilarity(cleanQuery, entry);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }

    const minThreshold = cleanQuery.length <= 4 ? 0.75 : 0.72;
    if (bestMatch && bestScore >= minThreshold) {
      return { match: bestMatch, score: bestScore };
    }
    return null;
  }

  /**
   * Scan unconsumed token n-grams in a clause against a vocabulary list.
   */
  _findVocabSpanInTokens(tokens, used, vocabList) {
    if (!Array.isArray(vocabList) || vocabList.length === 0) return null;

    let best = null;
    const maxN = Math.min(5, tokens.length);

    for (let len = maxN; len >= 1; len--) {
      for (let start = 0; start <= tokens.length - len; start++) {
        let anyUsed = false;
        for (let k = start; k < start + len; k++) {
          if (used[k]) {
            anyUsed = true;
            break;
          }
        }
        if (anyUsed) continue;

        const phrase = tokens.slice(start, start + len).join(' ');
        const matched = this._matchVocabulary(phrase, vocabList);
        if (matched) {
          // Prefer higher score, then longer token span
          if (
            !best ||
            matched.score > best.score + 0.03 ||
            (Math.abs(matched.score - best.score) <= 0.03 && len > best.end - best.start)
          ) {
            best = {
              start,
              end: start + len,
              match: matched.match,
              score: matched.score
            };
          }
        }
      }
    }
    return best;
  }

  /**
   * Normalize spoken transcript before clause splitting.
   */
  _preprocessTranscript(transcript) {
    let text = this._normalizeDigitsAndChars(transcript);

    // Protect commas inside numbers: "1,000" -> "1000", "1,00,000" -> "100000"
    text = text.replace(/(\d),(?=\d)/g, '$1');

    // Normalize currency symbols and Rs. abbreviations
    text = text
      .replace(/₹\s*/g, ' ₹ ')
      .replace(/\b(?:rs\.?|inr)\s*(?=\d)/gi, 'rs ')
      .replace(/(\d+)\s*\/-/g, '$1')
      .replace(/\/-/g, ' ')
      .replace(/\s*@\s*/g, ' @ ');

    // Normalize clause delimiters
    text = text.replace(/[;|\n।]/g, ',');
    return text;
  }

  /**
   * Detect payment status and replace matched payment phrases with commas to act as boundaries.
   */
  _extractPaymentStatus(text) {
    let working = text;
    let status = 'paid';
    let explicit = false;

    const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    for (const phrase of this.PENDING_PHRASES) {
      const re = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'gi');
      if (re.test(working)) {
        status = 'pending';
        explicit = true;
        working = working.replace(re, ' , ');
      }
    }

    if (!explicit) {
      for (const phrase of this.PAID_PHRASES) {
        const re = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'gi');
        if (re.test(working)) {
          status = 'paid';
          explicit = true;
          working = working.replace(re, ' , ');
        }
      }
    }

    // Clean leftover standalone "payment" word if followed/preceded by comma
    working = working.replace(/\bpayment\b(?=\s*(?:,|$))/gi, ' , ');

    return { paymentStatus: status, hasExplicitPayment: explicit, cleanedText: working };
  }

  /**
   * Tokenize a single clause preserving original casing alongside lowercase form.
   */
  _tokenizeClause(clause) {
    const rawTokens = clause
      .trim()
      .split(/\s+/)
      .map(t => t.replace(/^[.,!?:;"'()]+|[.,!?:;"'()]+$/g, ''))
      .filter(Boolean);

    const lowerTokens = rawTokens.map(t => t.toLowerCase());
    return { rawTokens, lowerTokens };
  }

  /**
   * Extract pricePerUnit from clauses using prefix/suffix price cues.
   */
  _extractPrice(clauseObjs) {
    // Pass 1: Explicit price keywords before or after a number span
    for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
      const c = clauseObjs[cIdx];
      const { lowerTokens, used, numberSpans } = c;

      for (const span of numberSpans) {
        if (this._isSpanUsed(used, span.start, span.end)) continue;

        let prefixStart = span.start;
        let suffixEnd = span.end;
        let hasPriceCue = false;

        // Check up to 2 tokens before span (e.g., "rate 3500", "taka 500", "rate is 3500", "at 2500")
        let p = span.start - 1;
        while (p >= 0 && !used[p] && this.PRICE_CONNECTORS.has(lowerTokens[p])) {
          p--;
        }
        if (p >= 0 && !used[p] && this.PRICE_PREFIX_KEYWORDS.has(lowerTokens[p])) {
          hasPriceCue = true;
          prefixStart = p;
        }

        // Check suffix tokens (e.g. "rupees each", "taka kore", "per piece", "rupaye")
        let s = span.end;
        while (s < lowerTokens.length && !used[s]) {
          const w = lowerTokens[s];
          if (this.PRICE_SUFFIX_KEYWORDS.has(w)) {
            hasPriceCue = true;
            suffixEnd = s + 1;
            s++;
            continue;
          }
          if (
            (w === 'per' || w === 'par') &&
            s + 1 < lowerTokens.length &&
            !used[s + 1] &&
            this.QUANTITY_UNITS.has(lowerTokens[s + 1])
          ) {
            hasPriceCue = true;
            suffixEnd = s + 2;
            s += 2;
            continue;
          }
          if (
            w === 'ka' &&
            s + 1 < lowerTokens.length &&
            !used[s + 1] &&
            (lowerTokens[s + 1] === 'ek' || this.QUANTITY_UNITS.has(lowerTokens[s + 1]))
          ) {
            hasPriceCue = true;
            suffixEnd = s + 2;
            s += 2;
            continue;
          }
          break;
        }

        if (hasPriceCue && span.value > 0) {
          this._markUsed(used, prefixStart, suffixEnd);
          return {
            pricePerUnit: span.value,
            clauseIndex: cIdx,
            start: prefixStart,
            end: suffixEnd,
            explicit: true
          };
        }
      }
    }

    return null;
  }

  /**
   * Extract customer using explicit postpositions ("ko"/"ke"), prepositions ("to"/"for"),
   * or vocabulary matching.
   */
  _extractCustomerExplicit(clauseObjs, vocabulary) {
    // 1. Check Hindi/Bengali postposition: "<Name> ko" or "<Name> ke"
    for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
      const c = clauseObjs[cIdx];
      const { rawTokens, lowerTokens, used } = c;

      for (let i = 0; i < lowerTokens.length; i++) {
        if (used[i]) continue;
        if (!this.CUSTOMER_POSTPOSITIONS.has(lowerTokens[i])) continue;

        // Walk backwards to collect contiguous unused non-number, non-verb, non-price tokens
        let start = i - 1;
        while (start >= 0 && !used[start]) {
          const w = lowerTokens[start];
          if (
            this.SALE_VERBS.has(w) ||
            this.PRICE_PREFIX_KEYWORDS.has(w) ||
            this.PRICE_SUFFIX_KEYWORDS.has(w) ||
            this.CUSTOMER_PREPOSITIONS.has(w) ||
            this._isTokenInNumberSpan(c.numberSpans, start)
          ) {
            break;
          }
          start--;
        }
        start++;

        if (start < i) {
          const candidate = rawTokens.slice(start, i).join(' ').trim();
          if (candidate && !this.FILLER_WORDS.has(candidate.toLowerCase())) {
            this._markUsed(used, start, i + 1);
            const vocabMatch = this._matchVocabulary(candidate, vocabulary.customers);
            return {
              customer: vocabMatch ? vocabMatch.match : candidate,
              score: vocabMatch ? vocabMatch.score : 0.95,
              fromVocab: Boolean(vocabMatch),
              explicit: true
            };
          }
        }
      }
    }

    // 2. Check English prepositions: "sold to <Name>", "to <Name>", "for <Name>", "customer <Name>"
    for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
      const c = clauseObjs[cIdx];
      const { rawTokens, lowerTokens, used } = c;

      for (let i = 0; i < lowerTokens.length; i++) {
        if (used[i]) continue;
        if (!this.CUSTOMER_PREPOSITIONS.has(lowerTokens[i])) continue;

        let end = i + 1;
        // Skip optional "is" / ":"
        if (end < lowerTokens.length && lowerTokens[end] === 'is') end++;

        const nameStart = end;
        while (end < lowerTokens.length && !used[end]) {
          const w = lowerTokens[end];
          if (
            this.SALE_VERBS.has(w) ||
            this.PRICE_PREFIX_KEYWORDS.has(w) ||
            this.PRICE_SUFFIX_KEYWORDS.has(w) ||
            this._isTokenInNumberSpan(c.numberSpans, end)
          ) {
            break;
          }
          end++;
        }

        if (end > nameStart) {
          const candidate = rawTokens.slice(nameStart, end).join(' ').trim();
          if (candidate && !this.FILLER_WORDS.has(candidate.toLowerCase())) {
            this._markUsed(used, i, end);
            const vocabMatch = this._matchVocabulary(candidate, vocabulary.customers);
            return {
              customer: vocabMatch ? vocabMatch.match : candidate,
              score: vocabMatch ? vocabMatch.score : 0.95,
              fromVocab: Boolean(vocabMatch),
              explicit: true
            };
          }
        }
      }
    }

    // 3. Scan vocabulary.customers across unused spans
    for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
      const c = clauseObjs[cIdx];
      const match = this._findVocabSpanInTokens(c.lowerTokens, c.used, vocabulary.customers);
      if (match) {
        this._markUsed(c.used, match.start, match.end);
        return {
          customer: match.match,
          score: match.score,
          fromVocab: true,
          explicit: false
        };
      }
    }

    return null;
  }

  /**
   * Extract quantity from remaining unconsumed number spans.
   */
  _extractQuantity(clauseObjs) {
    // Prefer numbers followed by quantity unit, item words, or sale verb
    let fallbackSpan = null;

    for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
      const c = clauseObjs[cIdx];
      const { lowerTokens, used, numberSpans } = c;

      for (const span of numberSpans) {
        if (this._isSpanUsed(used, span.start, span.end)) continue;
        if (span.value <= 0) continue;

        // Skip spec numbers like "9 watt", "12 volt" if preceded by item words
        const nextTok = span.end < lowerTokens.length ? lowerTokens[span.end] : '';
        if (span.start > 0 && this.ITEM_SPEC_UNITS.has(nextTok)) {
          continue;
        }

        const prevTok = span.start > 0 ? lowerTokens[span.start - 1] : '';
        const isExplicitQty =
          prevTok === 'qty' ||
          prevTok === 'quantity' ||
          this.QUANTITY_UNITS.has(nextTok);

        if (isExplicitQty || span.start === 0 || this.SALE_VERBS.has(prevTok)) {
          let markStart = span.start;
          let markEnd = span.end;
          if (prevTok === 'qty' || prevTok === 'quantity') markStart--;
          if (this.QUANTITY_UNITS.has(nextTok)) markEnd++;

          this._markUsed(used, markStart, markEnd);
          return {
            quantity: span.value,
            clauseIndex: cIdx,
            start: markStart,
            end: markEnd
          };
        }

        if (!fallbackSpan) {
          fallbackSpan = { clauseIndex: cIdx, span };
        }
      }
    }

    if (fallbackSpan) {
      const { clauseIndex, span } = fallbackSpan;
      this._markUsed(clauseObjs[clauseIndex].used, span.start, span.end);
      return {
        quantity: span.value,
        clauseIndex,
        start: span.start,
        end: span.end
      };
    }

    return null;
  }

  /**
   * Extract item name from remaining tokens (prioritizing the clause with quantity or sale verb).
   */
  _extractItem(clauseObjs, qtyInfo, vocabulary) {
    // 1. Check vocabulary.items across unused tokens first (preferring qty clause)
    const searchOrder = [];
    if (qtyInfo && qtyInfo.clauseIndex !== undefined) {
      searchOrder.push(qtyInfo.clauseIndex);
    }
    for (let i = 0; i < clauseObjs.length; i++) {
      if (!searchOrder.includes(i)) searchOrder.push(i);
    }

    for (const cIdx of searchOrder) {
      const c = clauseObjs[cIdx];
      const vocabHit = this._findVocabSpanInTokens(c.lowerTokens, c.used, vocabulary.items);
      if (vocabHit) {
        this._markUsed(c.used, vocabHit.start, vocabHit.end);
        // Also mark adjacent sale verbs in that clause as used
        this._consumeSaleVerbs(c);
        return { item: vocabHit.match, score: vocabHit.score, fromVocab: true, clauseIndex: cIdx };
      }
    }

    // 2. Extract from the clause containing quantity or a sale verb
    let targetClauseIdx = qtyInfo ? qtyInfo.clauseIndex : -1;
    if (targetClauseIdx === -1) {
      targetClauseIdx = clauseObjs.findIndex(c =>
        c.lowerTokens.some((t, idx) => !c.used[idx] && this.SALE_VERBS.has(t))
      );
    }
    if (targetClauseIdx === -1) {
      targetClauseIdx = clauseObjs.findIndex(c => c.used.some(u => !u));
    }

    if (targetClauseIdx !== -1) {
      const c = clauseObjs[targetClauseIdx];

      // Find contiguous unused non-verb, non-filler tokens (preferring right after quantity if present)
      let startIdx = 0;
      if (qtyInfo && qtyInfo.clauseIndex === targetClauseIdx) {
        // Look right after quantity first
        let s = qtyInfo.end;
        while (
          s < c.lowerTokens.length &&
          (c.used[s] || this.FILLER_WORDS.has(c.lowerTokens[s]))
        ) {
          s++;
        }
        if (s < c.lowerTokens.length && !this.SALE_VERBS.has(c.lowerTokens[s])) {
          startIdx = s;
        }
      }

      const collected = [];
      let collectStart = -1;
      let collectEnd = -1;

      for (let i = startIdx; i < c.lowerTokens.length; i++) {
        if (c.used[i]) {
          if (collected.length > 0) break;
          continue;
        }
        const lw = c.lowerTokens[i];
        if (this.SALE_VERBS.has(lw)) {
          c.used[i] = true;
          if (collected.length > 0) break;
          continue;
        }
        if (this.FILLER_WORDS.has(lw) || lw === 'qty' || lw === 'quantity') {
          if (collected.length > 0) break;
          continue;
        }
        if (collectStart === -1) collectStart = i;
        collectEnd = i + 1;
        collected.push(c.rawTokens[i]);
      }

      if (collected.length > 0) {
        this._markUsed(c.used, collectStart, collectEnd);
        this._consumeSaleVerbs(c);
        const candidate = collected.join(' ').trim();
        const vocabMatch = this._matchVocabulary(candidate, vocabulary.items);
        return {
          item: vocabMatch ? vocabMatch.match : candidate,
          score: vocabMatch ? vocabMatch.score : 0.85,
          fromVocab: Boolean(vocabMatch),
          clauseIndex: targetClauseIdx
        };
      }
    }

    return null;
  }

  /**
   * Fallback customer extraction for unmarked trailing clauses or post-price/post-verb segments
   * (e.g. "das table lamp becha, paanch sau rupaye, Gupta Electronics").
   */
  _extractCustomerFallback(clauseObjs, vocabulary) {
    for (let cIdx = clauseObjs.length - 1; cIdx >= 0; cIdx--) {
      const c = clauseObjs[cIdx];
      const parts = [];
      const indices = [];

      for (let i = 0; i < c.rawTokens.length; i++) {
        if (c.used[i]) {
          if (parts.length > 0) break;
          continue;
        }
        const lw = c.lowerTokens[i];
        if (
          this.SALE_VERBS.has(lw) ||
          this.PRICE_PREFIX_KEYWORDS.has(lw) ||
          this.PRICE_SUFFIX_KEYWORDS.has(lw) ||
          this.ITEM_SPEC_UNITS.has(lw) ||
          this.QUANTITY_UNITS.has(lw) ||
          this._isTokenInNumberSpan(c.numberSpans, i)
        ) {
          if (parts.length > 0) break;
          continue;
        }
        if (this.FILLER_WORDS.has(lw) && parts.length === 0) {
          continue;
        }
        parts.push(c.rawTokens[i]);
        indices.push(i);
      }

      if (parts.length > 0) {
        for (const idx of indices) c.used[idx] = true;
        const candidate = parts.join(' ').trim();
        const vocabMatch = this._matchVocabulary(candidate, vocabulary.customers);
        return {
          customer: vocabMatch ? vocabMatch.match : candidate,
          score: vocabMatch ? vocabMatch.score : 0.8,
          fromVocab: Boolean(vocabMatch),
          explicit: false
        };
      }
    }
    return null;
  }

  _consumeSaleVerbs(clauseObj) {
    for (let i = 0; i < clauseObj.lowerTokens.length; i++) {
      if (!clauseObj.used[i] && this.SALE_VERBS.has(clauseObj.lowerTokens[i])) {
        clauseObj.used[i] = true;
      }
    }
  }

  _isSpanUsed(used, start, end) {
    for (let i = start; i < end; i++) {
      if (used[i]) return true;
    }
    return false;
  }

  _markUsed(used, start, end) {
    for (let i = start; i < end; i++) {
      used[i] = true;
    }
  }

  _isTokenInNumberSpan(spans, idx) {
    return spans.some(s => idx >= s.start && idx < s.end);
  }

  /**
   * Parse a spoken sale transcript into structured sale fields.
   * @param {string} transcript
   * @param {{items?: string[], customers?: string[]}} [vocabulary]
   */
  parse(transcript, vocabulary = {}) {
    const vocab = {
      items: Array.isArray(vocabulary?.items) ? vocabulary.items : [],
      customers: Array.isArray(vocabulary?.customers) ? vocabulary.customers : []
    };

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return {
        item: '',
        quantity: null,
        pricePerUnit: null,
        total: 0,
        customer: '',
        paymentStatus: 'paid',
        missingFields: ['item', 'quantity', 'pricePerUnit', 'customer'],
        confidence: 0
      };
    }

    const preprocessed = this._preprocessTranscript(transcript);
    const { paymentStatus, hasExplicitPayment, cleanedText } = this._extractPaymentStatus(preprocessed);

    const rawClauses = cleanedText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const clauseObjs = rawClauses.map(clause => {
      const { rawTokens, lowerTokens } = this._tokenizeClause(clause);
      return {
        rawTokens,
        lowerTokens,
        used: new Array(rawTokens.length).fill(false),
        numberSpans: this._findNumberSpans(lowerTokens)
      };
    });

    const hasSaleVerb = clauseObjs.some(c =>
      c.lowerTokens.some(t => this.SALE_VERBS.has(t))
    );

    // 1. Price (explicit keywords first)
    let priceInfo = this._extractPrice(clauseObjs);

    // 2. Customer (explicit ko/ke/to/for or vocabulary match)
    let customerInfo = this._extractCustomerExplicit(clauseObjs, vocab);

    // 3. Quantity
    const qtyInfo = this._extractQuantity(clauseObjs);

    // 4. Fallback price if a second standalone number remains after quantity was taken
    if (!priceInfo) {
      for (let cIdx = 0; cIdx < clauseObjs.length; cIdx++) {
        const c = clauseObjs[cIdx];
        for (const span of c.numberSpans) {
          if (this._isSpanUsed(c.used, span.start, span.end)) continue;
          if (span.value <= 0) continue;
          const nextTok = span.end < c.lowerTokens.length ? c.lowerTokens[span.end] : '';
          if (this.ITEM_SPEC_UNITS.has(nextTok)) continue;

          this._markUsed(c.used, span.start, span.end);
          priceInfo = {
            pricePerUnit: span.value,
            clauseIndex: cIdx,
            start: span.start,
            end: span.end,
            explicit: false
          };
          break;
        }
        if (priceInfo) break;
      }
    }

    // 5. Item
    const itemInfo = this._extractItem(clauseObjs, qtyInfo, vocab);

    // 6. Fallback customer from remaining unused clause/segment
    if (!customerInfo) {
      customerInfo = this._extractCustomerFallback(clauseObjs, vocab);
    }

    const item = itemInfo ? itemInfo.item : '';
    const quantity = qtyInfo ? qtyInfo.quantity : null;
    const pricePerUnit = priceInfo ? priceInfo.pricePerUnit : null;
    const customer = customerInfo ? customerInfo.customer : '';
    const total =
      quantity !== null && pricePerUnit !== null
        ? Math.round(quantity * pricePerUnit * 100) / 100
        : 0;

    const missingFields = [];
    if (!item) missingFields.push('item');
    if (quantity === null || quantity <= 0) missingFields.push('quantity');
    if (pricePerUnit === null || pricePerUnit <= 0) missingFields.push('pricePerUnit');
    if (!customer) missingFields.push('customer');

    let confidence = 0;
    if (item) {
      confidence += 0.25 * (itemInfo.fromVocab ? itemInfo.score : 0.9);
      if (itemInfo.fromVocab) confidence += 0.03;
    }
    if (quantity !== null && quantity > 0) {
      confidence += 0.25;
    }
    if (pricePerUnit !== null && pricePerUnit > 0) {
      confidence += priceInfo.explicit ? 0.25 : 0.2;
    }
    if (customer) {
      confidence += 0.17 * (customerInfo.fromVocab ? customerInfo.score : 0.9);
      if (customerInfo.explicit || customerInfo.fromVocab) confidence += 0.03;
    }
    if (hasSaleVerb || hasExplicitPayment) {
      confidence += 0.05;
    }

    confidence = Math.max(0, Math.min(1, Math.round(confidence * 100) / 100));

    return {
      item,
      quantity,
      pricePerUnit,
      total,
      customer,
      paymentStatus,
      missingFields,
      confidence
    };
  }

  /**
   * Parse voice edit or delete commands targeting a specific table row.
   * @param {string} transcript
   * @returns {{type:'edit'|'delete', row:number, field?:string, value?:*}|null}
   */
  parseEditCommand(transcript) {
    if (!transcript || typeof transcript !== 'string') return null;

    let text = this._normalizeDigitsAndChars(transcript)
      .replace(/(\d),(?=\d)/g, '$1')
      .replace(/₹/g, ' ')
      .replace(/\brs\.?\s*/gi, ' ')
      .replace(/(\d+)\s*\/-/g, '$1')
      .trim();

    if (!text) return null;

    const lower = text.toLowerCase();

    // Check delete commands
    const deleteMatch =
      lower.match(/\b(?:delete|remove|cancel|hatao)\s+(?:row|line|entry|serial|number|no\.?)\s+([a-z0-9-]+)\b/i) ||
      lower.match(/\b(?:row|line|entry|serial)\s+([a-z0-9-]+)\s+(?:delete|remove|cancel|hatao)(?:\s+karo|\s+kardo)?\b/i);

    if (deleteMatch) {
      const rowNum = this.normalizeNumber(deleteMatch[1]);
      if (Number.isFinite(rowNum) && rowNum > 0) {
        return { type: 'delete', row: Math.floor(rowNum) };
      }
    }

    // Check edit commands with explicit row reference
    const rowPattern = /\b(?:change|edit|update|set|make|karo)?\s*(?:row|line|entry|serial)\s+([a-z0-9-]+)\b(.*)$/i;
    const rowMatch = text.match(rowPattern);
    if (!rowMatch) return null;

    const rowNum = this.normalizeNumber(rowMatch[1]);
    if (!Number.isFinite(rowNum) || rowNum <= 0) return null;

    let remainder = rowMatch[2].trim();
    // Strip leading Hindi/English connectors like "ka", "ki", "'s"
    remainder = remainder.replace(/^(?:ka|ki|ke|'s)\b\s*/i, '').trim();
    if (!remainder) return null;

    const remLower = remainder.toLowerCase();

    // Direct status shorthand: "row 4 paid" / "row 4 pending" / "mark row 4 as baki"
    if (/^(?:as\s+|to\s+)?(?:paid|done|clear|cash|nagad)$/i.test(remLower)) {
      return { type: 'edit', row: Math.floor(rowNum), field: 'paymentStatus', value: 'paid' };
    }
    if (/^(?:as\s+|to\s+)?(?:pending|baki|baaki|udhar|udhaar|unpaid|due|credit)$/i.test(remLower)) {
      return { type: 'edit', row: Math.floor(rowNum), field: 'paymentStatus', value: 'pending' };
    }

    const fieldAliases = [
      { pattern: /^(?:price\s+per\s+unit|unit\s+price|price|rate|daam|dam|kimat|keemat|cost|amount)\b/i, field: 'pricePerUnit', numeric: true },
      { pattern: /^(?:quantity|qty|count|pieces|pcs|nos)\b/i, field: 'quantity', numeric: true },
      { pattern: /^(?:total(?:\s+price)?|grand\s+total)\b/i, field: 'total', numeric: true },
      { pattern: /^(?:payment\s+status|payment|status)\b/i, field: 'paymentStatus', numeric: false },
      { pattern: /^(?:customer(?:\s+name)?|client|party|buyer|naam)\b/i, field: 'customer', numeric: false },
      { pattern: /^(?:item(?:\s+name)?|product|saman|saaman|maal)\b/i, field: 'item', numeric: false }
    ];

    for (const def of fieldAliases) {
      const fMatch = remainder.match(def.pattern);
      if (!fMatch) continue;

      let valStr = remainder.slice(fMatch[0].length).trim();
      valStr = valStr.replace(/^(?:to|as|is|=|ko|ke)\b\s*/i, '').trim();
      valStr = valStr.replace(/\s+(?:karo|kardo|kar\s+do|please)$/i, '').trim();
      if (!valStr) return null;

      let value = valStr;
      if (def.numeric) {
        const num = this.normalizeNumber(valStr);
        if (!Number.isFinite(num)) return null;
        value = num;
      } else if (def.field === 'paymentStatus') {
        const vLow = valStr.toLowerCase();
        if (this.PENDING_PHRASES.some(p => vLow.includes(p))) {
          value = 'pending';
        } else if (this.PAID_PHRASES.some(p => vLow.includes(p))) {
          value = 'paid';
        }
      }

      return {
        type: 'edit',
        row: Math.floor(rowNum),
        field: def.field,
        value
      };
    }

    return null;
  }

  /**
   * Use Groq / OpenAI LLM to accurately parse multilingual / Devanagari / Bengali / Hinglish
   * sales transcripts into clean English structured fields, matching known vocabulary.
   */
  async parseWithAI(transcript, vocabulary = {}, { apiKey = '', provider = 'auto', defaultProducts = [], defaultCustomers = [] } = {}) {
    const clean = String(transcript || '').trim();
    const key = String(apiKey || '').trim();
    if (!clean || !key || provider === 'browser') {
      return null;
    }

    const useGroq = provider === 'groq' || (provider === 'auto' && key.startsWith('gsk_'));
    const url = useGroq
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';
    const models = useGroq
      ? ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']
      : ['gpt-4o-mini'];

    const knownItems = Array.isArray(vocabulary.items) ? vocabulary.items : [];
    const catalogProducts = Array.isArray(defaultProducts) && defaultProducts.length > 0
      ? defaultProducts
      : knownItems;
    const knownCustomers = Array.isArray(vocabulary.customers) ? vocabulary.customers : [];
    const catalogCustomers = Array.isArray(defaultCustomers) && defaultCustomers.length > 0
      ? [...new Set([...defaultCustomers, ...knownCustomers])]
      : knownCustomers;

    const systemPrompt = [
      'You are a structured sales-log extractor for an Indian shopkeeper app (Speak Data).',
      'The user speaks in Hindi (often transcribed in Devanagari), Hinglish, Bengali, or English.',
      'Speech-to-text often mixes Hindi & English or mishears words (e.g. "bika" -> "by का" / "बाय का", "Ashok" -> "अशोक", "Fridge Stand" -> "फ्रिज स्टैंड" or "फिश टैंक", "ke hisaab se" -> "के हिसाब से").',
      'Return ONLY a valid JSON object.',
      '',
      'If the user is asking to EDIT or DELETE an existing row (e.g., "change row 3 price to 1200", "delete row 2", "row 1 quantity 5 karo"):',
      'Return: {"isEditCommand": true, "type": "edit"|"delete", "row": <number>, "field": "item"|"quantity"|"pricePerUnit"|"customer"|"paymentStatus", "value": <string or number>}',
      '',
      'Otherwise, extract a SALE entry:',
      'Return: {"isEditCommand": false, "item": <string|null>, "quantity": <number|null>, "pricePerUnit": <number|null>, "customer": <string|null>, "paymentStatus": "paid"|"pending"}',
      '',
      'STRICT RULES:',
      '1. Always write "item" and "customer" in clean Title-Case English (transliterate Devanagari/Bengali: "इन्वर्टर स्टेंड" -> "Inverter Stand", "अशोक furniture" -> "Ashok Furniture", "निर्मल फरनीचर्स" -> "Nirmal Furniture").',
      '2. IMPORTANT — PRODUCT CATALOG MATCHING: This business primarily sells the products listed in "defaultProducts". Whenever the spoken item is in Hindi/English/Bengali or phonetically close/misheard (e.g. "फिश टैंक" / "फ्रिज स्टैंड" -> "Fridge Stand"), ALWAYS map "item" to the exact matching name in "defaultProducts"!',
      '3. IMPORTANT — CUSTOMER CATALOG MATCHING: Match "customer" to the closest name in "defaultCustomers" / "knownCustomers" if phonetically similar (e.g. "अशोक" / "Ashok" -> "Ashok Furniture", "निर्मल फरनीचर्स" -> "Nirmal Furniture").',
      '3. NEVER include filler/ASR-noise words like "ko", "ke", "se", "piece", "pcs", "bika", "by का", "sold", "ke hisaab se", "wala", "rupaye", "each", "uska", "ho chuka hai" inside item or customer.',
      '4. If customer name is NOT clearly mentioned, set "customer" to null.',
      '5. "ke hisaab se" / "each" / "per piece" / "wala" / "rate" means pricePerUnit. If user says "total 5000" for 10 pcs, divide to get pricePerUnit = 500.',
      '6. paymentStatus: "pending" if words like pending/baki/udhar/credit/due/baaki/baki hai are mentioned; "paid" if paid/ho chuka hai/mil gaya/de diya/cash or default.',
      '',
      'EXAMPLES:',
      'Input: "365 inverter stand by का अशोक furniture को ₹1,000 के हिसाब से payment उसका हो चुका है"',
      'Output: {"isEditCommand":false,"item":"Inverter Stand","quantity":365,"pricePerUnit":1000,"customer":"Ashok Furniture","paymentStatus":"paid"}',
      'Input: "दस पीस बैटरी निर्मल फरनीचर्स को पांच सौ रुपये वाले बाकी है"',
      'Output: {"isEditCommand":false,"item":"Battery","quantity":10,"pricePerUnit":500,"customer":"Nirmal Furniture","paymentStatus":"pending"}'
    ].join('\n');

    const userPrompt = JSON.stringify({
      transcript: clean,
      defaultProducts: catalogProducts,
      defaultCustomers: catalogCustomers,
      knownItems,
      knownCustomers
    });

    for (const model of models) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`
          },
          body: JSON.stringify({
            model,
            temperature: 0,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ]
          })
        });

        if (!response.ok) {
          console.warn(`[SpeakData AI] ${model} failed with status ${response.status}`);
          continue;
        }
        const data = await response.json();
        const rawContent = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (!rawContent) continue;

        const parsed = JSON.parse(rawContent);
        if (parsed && parsed.isEditCommand) {
          return {
            isEditCommand: true,
            type: parsed.type === 'delete' ? 'delete' : 'edit',
            row: Number(parsed.row) || 1,
            field: parsed.field || 'pricePerUnit',
            value: parsed.value
          };
        }

        const qty = Number(parsed.quantity);
        const price = Number(parsed.pricePerUnit);
        return {
          isEditCommand: false,
          item: parsed.item ? String(parsed.item).trim() : null,
          quantity: Number.isFinite(qty) && qty > 0 ? qty : null,
          pricePerUnit: Number.isFinite(price) && price > 0 ? price : null,
          customer: parsed.customer ? String(parsed.customer).trim() : null,
          paymentStatus: parsed.paymentStatus === 'pending' ? 'pending' : 'paid'
        };
      } catch (err) {
        console.warn(`[SpeakData AI] ${model} error:`, err);
      }
    }
    return null;
  }
}

if (typeof window !== 'undefined') {
  window.SpeakDataParser = SpeakDataParser;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpeakDataParser;
}
