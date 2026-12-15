import { siteData } from '../data/siteData';

export interface StructuredPnlCard {
  aov: number;
  cogs: number;
  ship: number;
  rto: number;
  cpa: number;
  netProfit: number;
  cm2Percent: string;
  roas: string;
  isProfitable: boolean;
}

export interface StructuredHookItem {
  angle: string;
  hook: string;
  targetMetric: string;
}

export interface AgentReply {
  text: string;
  pnlCard?: StructuredPnlCard;
  hookCards?: {
    categoryLabel: string;
    items: StructuredHookItem[];
  };
  recommendedPackage?: {
    name: string;
    price: string;
    cadence: string;
    reason: string;
  };
  action?: {
    label: string;
    type: 'scroll' | 'package';
    target: string;
  };
}

function extractNumberAfterKeyword(input: string, keywords: string[]): number | null {
  for (const kw of keywords) {
    const regex = new RegExp(
      `(?:^|\\b)${kw}\\s*(?:is|of|ka|ki|at|around|about|:|=)?\\s*₹?\\s*(\\d+(?:\\.\\d+)?)`,
      'i'
    );
    const match = input.match(regex);
    if (match && match[1]) {
      const val = Number(match[1]);
      if (Number.isFinite(val) && val >= 0) return val;
    }
  }
  return null;
}

function countKeywordHits(text: string, terms: string[]): number {
  let score = 0;
  for (const term of terms) {
    if (text.includes(term)) {
      score += term.includes(' ') ? 3 : 2;
    }
  }
  return score;
}

export function buildAuditBlueprint(
  stage: string,
  bottleneck: string
): {
  fixes: string[];
  recommendedPackage: string;
  packageReason: string;
} {
  const recommendedPackage = stage.includes('Pre-Launch')
    ? 'Launch Bundle'
    : stage.includes('25L')
      ? 'Brand Growth Partner'
      : 'Meta Growth';

  const packageReason =
    recommendedPackage === 'Launch Bundle'
      ? 'Combines brand foundation + 15 launch videos + Meta testing sprint.'
      : recommendedPackage === 'Brand Growth Partner'
        ? 'Full-stack media buying, inventory forecasting, custom dashboards & retention.'
        : 'Performance scaling with percentage fee applied ONLY after CM2 positivity.';

  if (bottleneck.includes('RTO')) {
    return {
      fixes: [
        'Split prepaid vs COD campaigns and cap COD CPA 20% below prepaid breakeven.',
        'Enable automated WhatsApp COD order verification + prepaid ₹50–₹100 checkout nudge.',
        'Lift AOV above ₹1,200 via 2-unit hero bundles so shipping & RTO stay under 18% of order value.',
      ],
      recommendedPackage,
      packageReason,
    };
  }

  if (bottleneck.includes('Fatigue')) {
    return {
      fixes: [
        'Ship 3 new 3-second visual hooks per winning concept every 7 days before frequency crosses 2.4.',
        'Isolate hook tests in controlled ABO sandboxes before graduating winners to Scale CBO.',
        'Pair creator-led problem-solution UGC with high-contrast studio macro product cutaways.',
      ],
      recommendedPackage,
      packageReason,
    };
  }

  return {
    fixes: [
      'Recalibrate Meta campaigns around true CM2 breakeven ROAS rather than platform ROAS.',
      'Replace generic lifestyle ads with pain-point hook openers targeting 40%+ 3s thumbstop rate.',
      'Introduce a high-margin starter bundle offer on your PDP to bring cold CPA below ₹280.',
    ],
    recommendedPackage,
    packageReason,
  };
}

export function generateAgentReply(rawInput: string): AgentReply {
  const input = rawInput.trim();
  const lower = input
    .toLowerCase()
    .replace(/[?!.,'"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const responses = siteData.aiAgent.responses;
  const actions = siteData.aiAgent.actions;

  // 1. Live P&L Math Calculator whenever explicit or casual unit numbers are shared
  const aov = extractNumberAfterKeyword(lower, ['aov', 'order value', 'price', 'mrp', 'ticket', 'sells for', 'selling']);
  const cogs = extractNumberAfterKeyword(lower, ['cogs', 'product cost', 'making cost', 'cost']);
  const cpa = extractNumberAfterKeyword(lower, ['cpa', 'ad spend', 'adspend', 'cac', 'cpp', 'ads cost']);
  const ship = extractNumberAfterKeyword(lower, ['ship', 'shipping', 'delivery']);
  const rto = extractNumberAfterKeyword(lower, ['rto', 'return']);

  if (aov !== null && aov > 0 && (cogs !== null || cpa !== null || ship !== null || rto !== null)) {
    const finalCogs = cogs ?? Math.round(aov * 0.35);
    const finalShip = ship ?? 120;
    const finalRto = rto ?? 100;
    const finalCpa = cpa ?? Math.round(aov * 0.25);

    const netProfit = aov - finalCogs - finalShip - finalRto - finalCpa;
    const cm2Percent = ((netProfit / aov) * 100).toFixed(1);
    const roas = finalCpa > 0 ? `${(aov / finalCpa).toFixed(1)}×` : '—';
    const isProfitable = netProfit >= 0;

    return {
      text: isProfitable
        ? `At ₹${Math.round(aov)} AOV and ₹${Math.round(finalCpa)} CPA, your unit economics are profitable! Here is your real CM2 breakdown per delivered order:`
        : `Heads up — even if dashboard ROAS looks like ${roas}, after COGS, shipping, and COD RTO you lose ₹${Math.abs(Math.round(netProfit))} per order:`,
      pnlCard: {
        aov: Math.round(aov),
        cogs: Math.round(finalCogs),
        ship: Math.round(finalShip),
        rto: Math.round(finalRto),
        cpa: Math.round(finalCpa),
        netProfit: Math.round(netProfit),
        cm2Percent,
        roas,
        isProfitable,
      },
      action: {
        label: actions.openCalculator,
        type: 'scroll',
        target: '#pnl-math',
      },
    };
  }

  // 2. Natural Conversational Greetings, Hinglish & Courtesy
  if (
    /^(hi|hii+|hello+|hey+|helo+|namaste|hola|sup|yo|good\s*(morning|afternoon|evening)|how\s*(are|r)\s*(you|u)|how\s*is\s*it\s*going|what'?s\s*up|kaise\s*ho|kya\s*haal|thik\s*ho|sab\s*badiya)(\s+(bro|bhai|yaar|team|there|mate|sir|ji))?$/i.test(
      lower
    )
  ) {
    return {
      text: "Doing great, thanks for asking! Ask me anything about Meta Ads scaling, cutting COD RTO, improving Shopify conversions, 3-second Reel hooks, client results, or our agency plans — what's on your mind?",
    };
  }

  if (/^(thanks|thank\s*you|thx|ok|okay|cool|nice|great|awesome|perfect|got\s*it|haan|ha|yes|sure|sahi|badiya|theek)$/i.test(lower)) {
    return {
      text: 'Glad to help! Let me know if you want to explore another strategy question, check exact numbers, or book a free 30-minute audit with our team.',
      action: {
        label: actions.bookAudit,
        type: 'scroll',
        target: '#lead-form',
      },
    };
  }

  if (countKeywordHits(lower, ['hindi', 'hinglish', 'language', 'english', 'baat kro', 'baat karo']) >= 2) {
    return {
      text: "Bilkul! Aap English, Hindi ya Hinglish me kuch bhi pooch sakte ho — chahe Meta ads scaling ho, ROAS vs profit samajhna ho, COD RTO kam karna ho, ya pricing plans dekhne hon. Btao aaj kya discuss karein?",
    };
  }

  if (countKeywordHits(lower, ['what can you do', 'what do you know', 'who are you', 'your name', 'kya puch', 'aap kaun', 'kaun ho']) >= 2) {
    return {
      text: "I'm The Meta Story AI — trained specifically on Indian D2C growth and everything we offer. You can ask me practical strategy questions (Meta ABO/CBO scaling, cutting COD RTO, Shopify CRO, UGC vs Studio ads), check our client results (Doshmukti, Vastrika, Shellom, Astrotalk, DevPunya), calculate CM2 unit profit, generate 3-second Reel hooks, or compare our 5 plans.",
    };
  }

  // 3. Weighted Topic Scoring (Prevents naive keyword mismatches!)
  const candidates: Array<{ id: string; score: number }> = [
    {
      id: 'specific-plan',
      score: countKeywordHits(lower, ['brand starter', '25k', '25,000', 'studio lite', '35k', '35,000', 'launch bundle', '1.6l', '1.6 lakh', 'brand growth partner', '2l', '2 lakh', '2,00,000']),
    },
    {
      id: 'pricing-general',
      score: countKeywordHits(lower, ['price', 'pricing', 'plan', 'plans', 'package', 'packages', 'retainer', 'agency fee', 'fees', 'how much do you charge', 'kitna charge', 'pricing tier', 'meta growth']),
    },
    {
      id: 'rto-cod',
      score: countKeywordHits(lower, ['rto', 'cod', 'cash on delivery', 'return rate', 'returns', 'prepaid', 'fake order', 'ndr', 'pincode']),
    },
    {
      id: 'meta-scaling',
      score: countKeywordHits(lower, ['cbo', 'abo', 'advantage+', 'advantage plus', 'scaling', 'scale budget', 'increase budget', 'budget badhaye', 'frequency', 'creative fatigue', 'ad fatigue', 'roas drop', 'learning phase', 'meta testing', 'targeting', 'audience']),
    },
    {
      id: 'roas-cm2',
      score: countKeywordHits(lower, ['cm2', 'contribution margin', 'roas vs', 'not making money', 'losing money', 'real profit', 'unit economics', 'mer', 'breakeven roas', 'profit margin', 'net profit']),
    },
    {
      id: 'cro-aov',
      score: countKeywordHits(lower, ['cro', 'aov', 'average order', 'bundle', 'bundles', 'shopify', 'landing page', 'website not converting', 'no purchases', 'clicks but no sales', 'add to cart', 'checkout', 'upsell', 'ltv', 'retention', 'repeat']),
    },
    {
      id: 'creative-format',
      score: countKeywordHits(lower, ['ugc vs', 'static vs', 'static ads', 'type of ad', 'best creative', 'how to make good', 'winning ad', 'ad structure', 'video shoot', 'studio filming', 'shoot krte']),
    },
    {
      id: 'hooks-generate',
      score: countKeywordHits(lower, ['hook', 'hooks', 'script', 'scripts', 'thumbstop', 'reel idea', 'hooks for', 'jewellery', 'jewel', 'ethnic', 'saree', 'kurta', 'skincare', 'beauty', 'astrology', 'rudraksha']),
    },
    {
      id: 'portfolio',
      score: countKeywordHits(lower, ['doshmukti', 'vastrika', 'shellom', 'devpunya', 'astrotalk', 'yajmaan', 'devsthan', 'client', 'clients', 'portfolio', 'case study', 'case studies', 'past work', 'results', 'proof', 'who have you']),
    },
    {
      id: 'google-vs-meta',
      score: countKeywordHits(lower, ['google ads', 'seo', 'ppc', 'search ads', 'youtube ads', 'which platform']),
    },
    {
      id: 'new-brand',
      score: countKeywordHits(lower, ['new brand', 'naya brand', 'starting out', 'just started', 'pre-launch', 'pre launch', 'from scratch', 'zero sales', 'small budget', '50k', '50,000', 'minimum budget', 'how much budget']),
    },
    {
      id: 'agency-model',
      score: countKeywordHits(lower, ['how do you work', 'operating system', 'diagnose', 'sprint', 'why switch', 'why meta story', 'different from other', 'typical agency', 'guarantee', 'timeline', 'how fast', '10 days', 'launch time']),
    },
    {
      id: 'ownership-terms',
      score: countKeywordHits(lower, ['own', 'ownership', 'lock in', 'lock-in', 'contract', 'cancel', 'gst', 'ad account', 'business manager', 'pixel', 'capi']),
    },
    {
      id: 'contact',
      score: countKeywordHits(lower, ['contact', 'phone', 'number', 'whatsapp', 'email', 'mail', 'call', 'book', 'meeting', 'audit', 'location', 'office', 'connect']),
    },
    {
      id: 'agency-overview',
      score: countKeywordHits(lower, ['meta story', 'what do you do', 'services', 'offer', 'help my business', 'about you', 'tell me more']),
    },
  ];

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates[0];

  if (top && top.score >= 2) {
    switch (top.id) {
      case 'specific-plan': {
        if (lower.includes('starter') || lower.includes('25k') || lower.includes('25,000')) {
          const t = siteData.pricing.items[0];
          return {
            text: `${t.name} is ideal for new or rebranding stores — you get brand identity + 15 launch creatives in one upfront scope:`,
            recommendedPackage: { name: t.name, price: t.price, cadence: t.cadence, reason: t.description },
            action: { label: actions.applyBrandStarter, type: 'package', target: t.name },
          };
        }
        if (lower.includes('studio') || lower.includes('35k') || lower.includes('35,000')) {
          const t = siteData.pricing.items[1];
          return {
            text: `${t.name} gives steady monthly 9:16 video + static creative production alongside Meta media buying:`,
            recommendedPackage: { name: t.name, price: t.price, cadence: t.cadence, reason: t.description },
            action: { label: actions.applyStudioLite, type: 'package', target: t.name },
          };
        }
        if (lower.includes('launch') || lower.includes('1.6')) {
          const t = siteData.pricing.items[3];
          return {
            text: `${t.name} bundles branding, creative studio production, and 3 months of structured Meta scaling:`,
            recommendedPackage: { name: t.name, price: t.price, cadence: t.cadence, reason: t.description },
            action: { label: actions.applyLaunchBundle, type: 'package', target: t.name },
          };
        }
        const t = siteData.pricing.items[4];
        return {
          text: `${t.name} embeds our end-to-end growth team across logistics, inventory forecasting, custom P&L analytics, and Meta scaling:`,
          recommendedPackage: { name: t.name, price: t.price, cadence: t.cadence, reason: t.description },
          action: { label: actions.applyPartner, type: 'package', target: t.name },
        };
      }

      case 'pricing-general': {
        const tier = siteData.pricing.items[2];
        return {
          text: `${responses.pricingOverview} Most scaling brands choose Meta Growth because percentage upside only activates once your contribution margin stays positive:`,
          recommendedPackage: {
            name: tier.name,
            price: tier.price,
            cadence: tier.cadence,
            reason: tier.highlightNote || tier.description,
          },
          action: { label: actions.applyMetaGrowth, type: 'package', target: tier.name },
        };
      }

      case 'rto-cod':
        return {
          text: 'Indian D2C RTO typically burns 15%–30% of shipped orders if unmanaged. Four direct levers we deploy: 1) Automated WhatsApp COD confirmation before dispatch, 2) Prepaid checkout incentive (₹50–₹100 instant off) via Razorpay Magic/GoKwik, 3) Strict pincode risk filtering, and 4) Setting COD target CPA 20% lower than prepaid breakeven.',
          action: { label: actions.openCalculator, type: 'scroll', target: '#pnl-math' },
        };

      case 'meta-scaling':
        return {
          text: 'To scale Meta Ads without blowing up CPA: 1) Keep hook/concept tests inside isolated ABO sandboxes judging by 3-second thumbstop (>35%) & Hold Rate (>15%); 2) Move proven winners into a consolidated Scale CBO or Advantage+ campaign; 3) Increase daily budgets strictly by 15%–20% every 48–72 hours; and 4) Ship 3 fresh opening hooks weekly before frequency passes 2.4.',
          action: { label: 'See Our Sprint System →', type: 'scroll', target: '#services' },
        };

      case 'roas-cm2':
        return {
          text: 'Platform ROAS often misleads founders because Meta counts overlapping organic/branded buys and ignores COGS (~30–40%), forward/reverse shipping (₹90–₹140), payment fees, and COD RTO. Real profitability requires CM2 (Order Value - COGS - Ship - RTO - CPA) paired with blended MER across total store revenue.',
          action: { label: actions.openCalculator, type: 'scroll', target: '#pnl-math' },
        };

      case 'cro-aov':
        return {
          text: 'If people click your ads but do not buy — or orders feel too small to profit — focus on 3 fixes: 1) Match the exact ad hook in the first screen of your product page; 2) Add starter bundles or Buy-2 pricing tiers above ₹1,200 AOV (so ₹100 shipping stays under 9% of revenue); and 3) Show verified reviews, prepaid savings, and clear delivery dates before checkout.',
          action: { label: actions.bookAudit, type: 'scroll', target: '#lead-form' },
        };

      case 'creative-format':
        return {
          text: 'Winning Indian D2C ad accounts layer 3 formats together: 1) Founder & creator UGC Reels for authentic cold-audience trust (best for 3s thumbstop); 2) Clean studio macro films to elevate perceived product value on ₹1,200+ SKUs; and 3) High-contrast static comparison / offer cards that convert high-intent retargeting traffic at low CPM.',
          action: { label: 'Watch Studio Reels →', type: 'scroll', target: '#studio' },
        };

      case 'hooks-generate': {
        const categories = siteData.aiAgent.hookCategories;
        const matched = hasAny(lower, ['ethnic', 'wear', 'apparel', 'kurta', 'saree', 'fashion', 'clothing'])
          ? categories[1]
          : hasAny(lower, ['astro', 'rudraksha', 'remed', 'puja', 'spiritual'])
            ? categories[2]
            : hasAny(lower, ['skin', 'beauty', 'wellness', 'serum', 'cosmetic'])
              ? categories[3]
              : categories[0];

        return {
          text: `Here are 3 proven 3-second Reel hooks for ${matched.label} — designed to hold attention before presenting the product:`,
          hookCards: { categoryLabel: matched.label, items: [...matched.hooks] },
          action: { label: 'Watch Studio Reels →', type: 'scroll', target: '#studio' },
        };
      }

      case 'portfolio':
        return {
          text: 'Across ₹5Cr+ in managed Meta ad spend and 2L+ Indian D2C orders, our featured client partnerships include Doshmukti (trust-led Vrindavan & remedy funnel scale), The Vastrika (festive ethnic lookbook & catalogue ROAS), Shellom (sacred jewellery storytelling & repeat LTV), plus viral performance Reels for DevPunya (35M+ plays), Astrotalk, and Yajmaan.',
          action: { label: 'View Brand Portfolio →', type: 'scroll', target: '#case-studies' },
        };

      case 'google-vs-meta':
        return {
          text: 'Meta Ads (Instagram & Facebook) create demand visually for D2C products — ideal for discovery in apparel, jewellery, skincare, gifting, and remedies. Google Search captures existing demand once customers actively search your brand or category. Most Indian D2C brands scale fastest on Meta first, then capture branded search on Google.',
          action: { label: actions.bookAudit, type: 'scroll', target: '#lead-form' },
        };

      case 'new-brand': {
        const starter = siteData.pricing.items[0];
        return {
          text: 'For minimum ad spend, we typically recommend ₹1L–₹1.5L/month in Meta budget so conversion volume exits learning smoothly (~₹3K–₹5K/day). If you are starting lean under ₹1L/month, focus 100% of spend on one hero SKU/bundle with 4–6 strong video hooks — and start with Brand Starter to lock brand identity + 15 launch films:',
          recommendedPackage: { name: starter.name, price: starter.price, cadence: starter.cadence, reason: starter.description },
          action: { label: actions.applyBrandStarter, type: 'package', target: starter.name },
        };
      }

      case 'agency-model':
        return {
          text: 'Unlike typical agencies that take 4–6 weeks onboarding and bill commissions on blind ROAS screenshots, we go live with your first creative batch in ~10 days and run 7-day sprints (Diagnose → Hook Test → Margin Guardrail → Scale) with transparent Monday P&L ledgers.',
          action: { label: 'Explore Sprint Pipeline →', type: 'scroll', target: '#services' },
        };

      case 'ownership-terms':
        return {
          text: `${responses.ownership} ${siteData.pricing.commercialTermsBar}`,
          action: { label: 'View Pricing Plans →', type: 'scroll', target: '#pricing' },
        };

      case 'contact':
        return {
          text: `You can reach The Meta Story directly on WhatsApp/Call at ${siteData.brand.whatsappDisplay} or email ${siteData.brand.email} / ${siteData.brand.secondaryEmail}. Or click below to book your Free 30-Minute Growth Call directly on Calendly — we audit your ad account & storefront beforehand and come ready with 3 fixes.`,
          action: { label: actions.bookAudit, type: 'scroll', target: '#lead-form' },
        };

      case 'agency-overview':
        return {
          text: 'The Meta Story connects three pillars under one team: 1) Performance Meta media buying tuned to CM2 profit, 2) In-house 9:16 Reels/UGC studio production, and 3) AOV, CRO & COD RTO optimization — helping Indian D2C brands scale sustainably (such as ₹10K → ₹1L/day in 15 days).',
          action: { label: actions.bookAudit, type: 'scroll', target: '#lead-form' },
        };
    }
  }

  // 4. General D2C / Ecommerce Mentions (if query is broad D2C advice not matched above)
  if (
    hasAny(lower, ['brand', 'business', 'product', 'sell', 'customer', 'order', 'd2c', 'ecommerce', 'scale', 'growth', 'strategy', 'marketing', 'kaise', 'help', 'suggest'])
  ) {
    return {
      text: `For scaling "${input}", the fastest D2C lever is aligning three numbers first: 1) Keep AOV above ₹1,200 with smart bundles so shipping & RTO stay under 18%; 2) Test 4–6 distinct 3-second Reel hooks weekly to push CTR above 2%; and 3) Only scale budgets on creatives beating your CM2 breakeven CPA. Tell me your product category or monthly spend and I can tailor this further!`,
      action: { label: actions.bookAudit, type: 'scroll', target: '#lead-form' },
    };
  }

  // 5. Honest Out-of-Domain / Unfamiliar Guardrail
  return {
    text: `I want to stay accurate and helpful — I don't have verified information on "${input}" specifically, since I'm trained as The Meta Story's D2C growth specialist. Ask me anything about Meta Ads scaling, cutting COD RTO, Shopify CRO, Reel hooks, client results, or our agency plans — or connect with our team directly below.`,
    action: {
      label: actions.bookAudit,
      type: 'scroll',
      target: '#lead-form',
    },
  };
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}
