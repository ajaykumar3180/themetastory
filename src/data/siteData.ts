export interface NavLink {
  label: string;
  href: string;
}

export interface TelemetryStage {
  id: string;
  stepNumber: string;
  label: string;
  shortLabel: string;
  statusText: string;
  accent: 'amber' | 'emerald';
  metricLabel: string;
  metricValue: string;
  metricDelta: string;
  sparkline: number[];
  signalNote: string;
  subMetrics: {
    label: string;
    value: string;
  }[];
}

export interface AgencyMilestone {
  id: string;
  prefix?: string;
  numericValue?: number;
  suffix?: string;
  displayValue: string;
  label: string;
  detail: string;
  accent: 'amber' | 'emerald';
  isCounter: boolean;
}

export interface ServicePillar {
  id: string;
  tag: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface StudioCapability {
  id: string;
  title: string;
  metric: string;
  description: string;
}

export interface CaseStudy {
  id: string;
  brand: string;
  category: string;
  headlineMetric: string;
  summary: string;
  metrics: { label: string; value: string }[];
}

export interface PricingTier {
  id: string;
  name: string;
  category: 'launch-creative' | 'full-scale';
  badge?: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  highlightNote?: string;
  ctaLabel: string;
}

export interface DisciplineStep {
  id: string;
  number: string;
  title: string;
  description: string;
  tag: string;
}

export interface WeeklyReportTab {
  id: 'diagnose' | 'refine' | 'scale';
  label: string;
  summary: string;
  kpis: {
    label: string;
    value: string;
    delta: string;
    positive: boolean;
  }[];
  ledger: {
    creative: string;
    hookRate: string;
    cpa: string;
    marginImpact: string;
    decision: 'SCALE' | 'ITERATE' | 'KILL';
  }[];
}

export interface ComparisonRow {
  id: string;
  criterion: string;
  theMetaStory: string;
  typicalAgency: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BrandPortfolioItem {
  id: string;
  index: string;
  name: string;
  category: string;
  description: string;
  url: string;
  ctaLabel: string;
  accent: 'amber' | 'emerald';
  outcomeBadge: string;
  metrics: {
    label: string;
    value: string;
  }[];
  visualMonogram: string;
  visualPattern: 'astro' | 'weave' | 'gem';
  imageUrl: string;
  spotlightCutoutUrl: string;
  spotlightTagline: string;
  spotlightTelemetry: string[];
}

export interface ReelPortfolioItem {
  id: string;
  brand: string;
  title: string;
  handle: string;
  engagement: string;
  ctaLabel: string;
  instagramUrl: string;
  embedUrl?: string;
  formatTag: string;
  hookLine: string;
  accent: 'amber' | 'emerald';
  duration: string;
  imageUrl: string;
  videoUrl?: string;
}

export const siteData = {
  brand: {
    name: 'The Meta Story',
    wordmark: 'THE META STORY',
    logoUrl: '/images/brand-logo-dark.png',
    logoAlt: 'The Meta Story — D2C Growth Partner',
    domain: 'themetastory.com',
    tagline: 'India D2C Growth Partner',
    location: 'Bengaluru • Mumbai • Pan-India D2C',
    coverageBadge: 'PAN-INDIA D2C COVERAGE',
    workingHours: 'Mon – Sat • 10:00 AM – 7:30 PM IST',
    email: 'themetastoryinfo@gmail.com',
    secondaryEmail: 'business@themetastory.com',
    whatsappDisplay: '+91 86288 94025',
    whatsappNumber: '918628894025',
    calendlyUrl: 'https://calendly.com/ajay-themetastory/30min',
  },

  navigation: {
    links: [
      { label: 'Services', href: '#services' },
      { label: 'Studio', href: '#studio' },
      { label: 'Case Studies', href: '#case-studies' },
      { label: 'P&L Math', href: '#pnl-math' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ] as NavLink[],
    desktopCta: 'Book a Free Growth Call',
    mobileCta: 'Connect',
    mobileDrawerFooter: 'Audit-first growth sprints for Indian D2C founders.',
    mobileMenuOpenAriaLabel: 'Open navigation menu',
    mobileMenuCloseAriaLabel: 'Close navigation menu',
  },

  hero: {
    eyebrow: 'INDIA D2C GROWTH & CREATIVE STUDIO',
    headlineLines: ['Build the brand.', 'Scale with proof.'],
    subheadline:
      'Meta ads, high-converting studio creative, and D2C operations engineered for contribution-margin profit across India.',
    primaryCta: 'Book a Free Growth Call',
    primaryCtaMicroCopy:
      'We audit your ad account before the call & bring 3 actionable fixes',
    secondaryCta: 'Test Your Unit Economics ↓',
    secondaryCtaHref: '#pnl-math',
    floatingStickers: [
      {
        id: 'sticker-devpunya',
        handle: '@devpunya.official',
        metric: '35M+ Plays • 3.57M Likes',
        avatar: '/images/real/reel-devsthan.webp',
        position: 'top-right' as const,
      },
      {
        id: 'sticker-vastrika',
        handle: '@vastrika.in',
        metric: '+18% CM2 • 3.6× ROAS',
        avatar: '/images/real/vastrika-2.webp',
        position: 'bottom-left' as const,
      },
      {
        id: 'sticker-milestone',
        handle: '15-Day Sprint',
        metric: '₹10K → ₹1L/Day Sales',
        avatar: '/images/real/shellom-1.jpg',
        position: 'bottom-right' as const,
      },
    ],
    trustPills: [
      'Meta Performance Architecture',
      'In-House Creative Studio',
      'Unit Economics First',
    ],
    founderProofText: 'Trusted across ₹5Cr+ Meta ad spend & 2L+ Indian D2C orders',
  },

  telemetryCard: {
    headerBadge: 'GROWTH PIPELINE',
    accountTag: 'Weekly Sprint Flow',
    cycleHint: 'Click any stage to preview how we scale',
    footerStatusLabel: 'Cadence',
    footerStatusValue: '7-Day Creative & Media Sprints',
    footerUptime: 'Pre-Call Audit Ready',
    stages: [
      {
        id: 'diagnose',
        stepNumber: '01',
        label: 'Diagnose',
        shortLabel: 'Diagnose',
        statusText: 'Unit Economics & Funnel Audit',
        accent: 'amber',
        metricLabel: 'Breakeven ROAS',
        metricValue: '1.72x',
        metricDelta: 'COD RTO -9.4%',
        sparkline: [32, 41, 38, 52, 48, 61, 67],
        signalNote: 'Plugged ₹184/order leakage across prepaid vs COD cohorts.',
        subMetrics: [
          { label: 'Blended CAC', value: '₹412' },
          { label: 'Prepaid Share', value: '58%' },
          { label: 'Leaky SKU Spend', value: '-31%' },
        ],
      },
      {
        id: 'hook-test',
        stepNumber: '02',
        label: 'Creative Hook Test',
        shortLabel: 'Hook Test',
        statusText: '3-Second Thumbstop Matrix',
        accent: 'amber',
        metricLabel: 'Hook Rate (3s)',
        metricValue: '44.8%',
        metricDelta: '+16.2% vs baseline',
        sparkline: [28, 34, 49, 44, 62, 74, 82],
        signalNote: 'UGC founder-proof + studio macro packshot beat static 3.1x.',
        subMetrics: [
          { label: 'Hold Rate', value: '19.4%' },
          { label: 'Outbound CTR', value: '2.64%' },
          { label: 'Winners / Sprint', value: '4 / 12' },
        ],
      },
      {
        id: 'margin',
        stepNumber: '03',
        label: 'Contribution Margin +18%',
        shortLabel: 'Margin +18%',
        statusText: 'Net CM2 Profit Guardrail',
        accent: 'emerald',
        metricLabel: 'Contribution Margin',
        metricValue: '+18.0%',
        metricDelta: 'CM2 ₹318 / order',
        sparkline: [42, 48, 55, 64, 72, 84, 92],
        signalNote: 'Bundle AOV lift + automated WhatsApp COD confirmation active.',
        subMetrics: [
          { label: 'AOV Lift', value: '₹1,490' },
          { label: 'MER', value: '3.45x' },
          { label: 'Net Margin', value: '24.6%' },
        ],
      },
      {
        id: 'scale',
        stepNumber: '04',
        label: 'Scale',
        shortLabel: 'Scale',
        statusText: 'Vertical & Horizontal Budget Push',
        accent: 'emerald',
        metricLabel: 'Daily Run Rate',
        metricValue: '₹1.12L/day',
        metricDelta: '10x in 15 days',
        sparkline: [22, 35, 50, 68, 79, 91, 100],
        signalNote: 'Consolidated winning creatives into scale CBO with zero margin decay.',
        subMetrics: [
          { label: 'Daily Spend', value: '₹32.5K' },
          { label: 'Blended ROAS', value: '3.45x' },
          { label: 'Orders / Day', value: '76+' },
        ],
      },
    ] as TelemetryStage[],
  },

  proofStrip: {
    sectionLabel: 'Agency Milestones',
    aboutEyebrow: 'ABOUT THE META STORY',
    aboutTitle: 'We are a D2C growth studio that believes in creative proof and real profit.',
    aboutDescription:
      'Most agencies celebrate dashboard ROAS while brands lose money on shipping and COD returns. We unite studio filmmaking, Meta media buying, and unit-economics discipline so every scale sprint adds net cash.',
    verifiedBadge: 'Outcome',
    marqueeItems: [
      '₹5 Crore+ Meta Ad Spend Managed',
      '2 Lakh+ Orders Generated',
      '₹10K → ₹1L/Day Sales Milestone in 15 Days',
      'Weekly Sprints Transparent Client Reports',
    ],
    milestones: [
      {
        id: 'ad-spend',
        prefix: '₹',
        numericValue: 5,
        suffix: ' Crore+',
        displayValue: '₹5 Crore+',
        label: 'Meta Ad Spend Managed',
        detail: 'Deployed across high-velocity Indian D2C categories with strict MER guardrails.',
        accent: 'amber',
        isCounter: true,
      },
      {
        id: 'orders',
        prefix: '',
        numericValue: 2,
        suffix: ' Lakh+',
        displayValue: '2 Lakh+',
        label: 'Orders Generated',
        detail: 'Verified checkout & COD-confirmed deliveries tracked to SKU-level margin.',
        accent: 'emerald',
        isCounter: true,
      },
      {
        id: 'scale-velocity',
        prefix: '₹10K → ₹',
        numericValue: 1,
        suffix: 'L/Day',
        displayValue: '₹10K → ₹1L/Day',
        label: 'Sales Milestone in 15 Days',
        detail: 'Rapid creative testing + CBO consolidation without blowing up acquisition cost.',
        accent: 'amber',
        isCounter: true,
      },
      {
        id: 'weekly-sprints',
        displayValue: 'Weekly Sprints',
        label: 'Transparent Client Reports',
        detail: 'Live P&L dashboards, creative scorecards, and Monday-morning execution roadmaps.',
        accent: 'emerald',
        isCounter: false,
      },
    ] as AgencyMilestone[],
  },

  brandPortfolio: {
    eyebrow: 'D2C BRAND PORTFOLIO',
    title: 'Brands We Build & Scale',
    subtitle:
      'Outcome-first brand building across high-intent Indian D2C categories—from creative positioning to profitable Meta scale.',
    cursorBadge: 'Explore Brand ↗',
    items: [
      {
        id: 'doshmukti',
        index: '01',
        name: 'Doshmukti',
        category: 'Astrology Products & Remedies',
        description:
          'Full-funnel Meta performance, trust-led creatives, and order scaling.',
        url: 'https://doshmukti.com',
        ctaLabel: 'Visit Brand ↗',
        accent: 'amber',
        outcomeBadge: 'TRUST-LED META SCALE',
        metrics: [
          { label: 'Focus', value: 'Full-Funnel' },
          { label: 'Engine', value: 'Order Scaling' },
        ],
        visualMonogram: 'DM',
        visualPattern: 'astro',
        imageUrl: '/images/real/doshmukti-studio.jpg',
        spotlightCutoutUrl: '/images/real/doshmukti-spotlight-cutout.png',
        spotlightTagline: '2 Founders • Trust-First Puja & Remedy Storytelling',
        spotlightTelemetry: ['JAGANNATH & VRINDAVAN LINE', 'HIGH-TRUST CREATIVE HOOKS', 'PAN-INDIA COD SCALE'],
      },
      {
        id: 'vastrika',
        index: '02',
        name: 'Vastrika',
        category: 'Ethnic Wear D2C',
        description:
          'Catalogue scaling, high-CTR festive lookbook reels, and ROAS optimization.',
        url: 'https://thevastrika.in',
        ctaLabel: 'Visit Brand ↗',
        accent: 'emerald',
        outcomeBadge: 'HIGH-CTR CATALOGUE',
        metrics: [
          { label: 'Focus', value: 'Lookbook Reels' },
          { label: 'Engine', value: 'ROAS Growth' },
        ],
        visualMonogram: 'VK',
        visualPattern: 'weave',
        imageUrl: '/images/real/vastrika-studio.jpg',
        spotlightCutoutUrl: '/images/real/vastrika-spotlight-cutout.png',
        spotlightTagline: 'Festive Saree Couture • Dynamic Meta Catalogue Scaling',
        spotlightTelemetry: ['STUDIO LOOKBOOK FILMS', 'ADVANTAGE+ ROAS ENGINE', 'LOW-RTO PREPAID LIFT'],
      },
      {
        id: 'shellom',
        index: '03',
        name: 'Shellom',
        category: 'Spiritual Jewellery',
        description:
          'Brand positioning, storytelling video ads, and repeat-purchase retention.',
        url: 'https://shellom.in',
        ctaLabel: 'Visit Brand ↗',
        accent: 'amber',
        outcomeBadge: 'STORY-DRIVEN RETENTION',
        metrics: [
          { label: 'Focus', value: 'Video Ads' },
          { label: 'Engine', value: 'Repeat LTV' },
        ],
        visualMonogram: 'SH',
        visualPattern: 'gem',
        imageUrl: '/images/real/shellom-studio.jpg',
        spotlightCutoutUrl: '/images/real/shellom-spotlight-cutout.png',
        spotlightTagline: 'Handcrafted Sacred Jewellery • Story-Led Repeat Retention',
        spotlightTelemetry: ['MACRO ARTIFACT FILMS', 'STORYTELLING FUNNELS', 'HIGH REPEAT LTV'],
      },
    ] as BrandPortfolioItem[],
  },

  reelPortfolio: {
    eyebrow: 'SELECTED REEL CREATIVE STUDIO',
    title: 'Creatives That Stop the Scroll',
    subtitle:
      'Vertical 9:16 performance films and high-intent hook variations crafted for Astrotalk, Yajmaan, DevPunya, DevSthan, Shellom & The Vastrika.',
    mobileRailHint: 'Swipe or tap any reel to bring it center • Tap center reel to play',
    footnote: 'Tap any side reel to rotate · Click center reel to play right here or open on Instagram',
    previewLabel: 'Hook Breakdown',
    closePreviewLabel: 'Close Reel Preview',
    items: [
      {
        id: 'astrotalk-janmashtami',
        brand: 'Astrotalk',
        title: 'Janmashtami Belief Story',
        handle: '@astrotalk',
        engagement: '5,311+ Likes • High Retention',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/Dc062GqRfxO/',
        embedUrl: 'https://www.instagram.com/reel/Dc062GqRfxO/embed/',
        formatTag: 'STORYTELLING REEL',
        hookLine: 'Emotional Janmashtami storytelling (“Yashoda maa ne jab unhein…”) driving saves, shares & brand recall.',
        accent: 'amber',
        duration: '0:26',
        imageUrl: '/images/real/ig-Dc062GqRfxO.jpg',
        videoUrl: '/videos/reels/Dc062GqRfxO.mp4',
      },
      {
        id: 'astrotalk-rahu-mahadasha',
        brand: 'Astrotalk',
        title: '5 Signs of Rahu Mahadasha',
        handle: '@astrotalk',
        engagement: '2,305+ Likes • Direct Response',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/De6EmtFx1RD/',
        embedUrl: 'https://www.instagram.com/reel/De6EmtFx1RD/embed/',
        formatTag: 'ASTROLOGY SCALE',
        hookLine: 'Pain-point Rahu Mahadasha opener calibrated for instant astrology consultation bookings.',
        accent: 'emerald',
        duration: '0:29',
        imageUrl: '/images/real/ig-De6EmtFx1RD.jpg',
        videoUrl: '/videos/reels/De6EmtFx1RD.mp4',
      },
      {
        id: 'devpunya-jagannath-puri',
        brand: 'DevPunya',
        title: 'Jagannath Puri Chhappan Bhog',
        handle: '@devpunyaofficial',
        engagement: '3.56M+ Likes • 35M+ Plays',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/DVK1FYHkRov/',
        embedUrl: 'https://www.instagram.com/reel/DVK1FYHkRov/embed/',
        formatTag: 'VIRAL STORYTELLING',
        hookLine: '“Jahan aaj bhi dhadakti hai aastha…” — Jagannath Mandir Puri tradition film with massive organic reach.',
        accent: 'amber',
        duration: '0:34',
        imageUrl: '/images/real/ig-DVK1FYHkRov.jpg',
        videoUrl: '/videos/reels/DVK1FYHkRov.mp4',
      },
      {
        id: 'yajmaan-bootha-kola',
        brand: 'Yajmaan',
        title: 'Karkala Daivasthana Invite',
        handle: '@yajmaan.in',
        engagement: '167+ Likes • Trust Proof',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/DWbgnB-j3JA/',
        embedUrl: 'https://www.instagram.com/reel/DWbgnB-j3JA/embed/',
        formatTag: 'DEVOTIONAL STORY',
        hookLine: 'Swami Koragajja Daivasthana Bootha Kola showcase building regional faith and buyer credibility.',
        accent: 'emerald',
        duration: '0:31',
        imageUrl: '/images/real/ig-DWbgnB-j3JA.jpg',
        videoUrl: '/videos/reels/DWbgnB-j3JA.mp4',
      },
      {
        id: 'yajmaan-kedarnath-451',
        brand: 'Yajmaan',
        title: 'Kedarnath Dham ₹451 Seva',
        handle: '@yajmaan.in',
        engagement: '60+ Likes • Conversion Offer',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/DJrBhX2uIvf/',
        embedUrl: 'https://www.instagram.com/reel/DJrBhX2uIvf/embed/',
        formatTag: 'CONVERSION OFFER',
        hookLine: '“For Just ₹451” Kedarnath Rudraksh & Bel Patra sankalp film tuned for low-CAC acquisition.',
        accent: 'amber',
        duration: '0:24',
        imageUrl: '/images/real/ig-DJrBhX2uIvf.jpg',
        videoUrl: '/videos/reels/DJrBhX2uIvf.mp4',
      },
      {
        id: 'devsthan-maa-varahi',
        brand: 'DevSthan',
        title: 'Maa Varahi Ekadashi Seva',
        handle: '@devsthan.in',
        engagement: 'Ekadashi Mahayagya Campaign',
        ctaLabel: 'Watch on Instagram ↗',
        instagramUrl: 'https://www.instagram.com/reel/DHQqMCcsTSB/',
        embedUrl: 'https://www.instagram.com/reel/DHQqMCcsTSB/embed/',
        formatTag: 'SEVA PERFORMANCE',
        hookLine: '“Unlock Your Dream Home with Maa Varahi’s Blessings!” Ekadashi sankalp conversion hook.',
        accent: 'emerald',
        duration: '0:25',
        imageUrl: '/images/real/ig-DHQqMCcsTSB.jpg',
        videoUrl: '/videos/reels/DHQqMCcsTSB.mp4',
      },
      {
        id: 'shellom-sacred-craft',
        brand: 'Shellom',
        title: 'Sacred Jewellery Film',
        handle: '@shellom.in',
        engagement: 'High Repeat LTV • Macro',
        ctaLabel: 'Follow @shellom.in ↗',
        instagramUrl: 'https://www.instagram.com/shellom.in/',
        formatTag: 'STUDIO MACRO FILM',
        hookLine: 'High-contrast craft textures & AGL certification hook boosting buyer confidence.',
        accent: 'amber',
        duration: '0:24',
        imageUrl: '/images/real/shellom-karungali.jpg',
        videoUrl:
          'https://cdn.shopify.com/videos/c/vp/2ea7bf0f5b3641fbb17da72eb97a0844/2ea7bf0f5b3641fbb17da72eb97a0844.SD-480p-0.9Mbps-85699323.mp4',
      },
      {
        id: 'vastrika-lookbook-film',
        brand: 'The Vastrika',
        title: 'Festive Ethnic Lookbook',
        handle: '@thevastrika.shop',
        engagement: '3.6× ROAS • Ethnic Couture',
        ctaLabel: 'Follow @thevastrika.shop ↗',
        instagramUrl: 'https://www.instagram.com/thevastrika.shop/',
        formatTag: 'LOOKBOOK REEL',
        hookLine: 'Rich textile motion test engineered for high-CTR festive saree & kurta discovery.',
        accent: 'emerald',
        duration: '0:22',
        imageUrl: '/images/real/vastrika-2.webp',
        videoUrl:
          'https://d1311wbk6unapo.cloudfront.net/NushopCatalogue/tr:q-50/6a3e5549317e68f10eeeb63a/cat_vid/1791298674832_0ZN8N31TR3_2026-10-06_1.mp4',
      },
    ] as ReelPortfolioItem[],
  },

  services: {
    eyebrow: 'GROWTH ARCHITECTURE',
    title: 'Full-stack D2C scaling without agency silos.',
    subtitle:
      'Creative, media buying, and storefront economics operate inside one weekly sprint loop.',
    items: [
      {
        id: 'meta-performance',
        tag: '01 / MEDIA BUYING',
        title: 'Meta Ads & Scale Engineering',
        description:
          'Structured testing sandboxes and Advantage+ scale campaigns calibrated to your CM2 breakeven.',
        deliverables: ['Weekly creative testing pods', 'SKU-level ROAS & MER guardrails', 'COD vs Prepaid bid calibration'],
      },
      {
        id: 'creative-studio',
        tag: '02 / STUDIO PRODUCTION',
        title: 'High-Converting Ad Creative',
        description:
          'Studio shoots, founder scripts, and creator-led UGC engineered around 3-second thumbstop hooks.',
        deliverables: ['12–24 modular ad variations/mo', 'Hook & CTA split matrices', 'Static & carousel conversion packs'],
      },
      {
        id: 'd2c-operations',
        tag: '03 / D2C OPERATIONS',
        title: 'CRO, AOV & Retention Loops',
        description:
          'Landing pages, bundle pricing, and post-purchase WhatsApp flows that turn clicks into net profit.',
        deliverables: ['Checkout & RTO leak reduction', 'Bundle & upsell architecture', 'Retention cohort tracking'],
      },
    ] as ServicePillar[],
  },

  studio: {
    eyebrow: 'THE CREATIVE ENGINE',
    title: 'Built in our studio. Tested in your ad account.',
    subtitle:
      'Pretty brand reels rarely survive cold Meta traffic. We pair editorial production with direct-response hook science.',
    capabilities: [
      {
        id: 'hooks',
        title: 'Hook-First Storyboarding',
        metric: '42%+ Avg 3s Hook Rate',
        description: 'Every shoot starts with 3 distinct opening frames mapped to buyer pain points.',
      },
      {
        id: 'turnaround',
        title: '7-Day Iteration Speed',
        metric: 'Weekly Fresh Batches',
        description: 'Winning concepts get rapid micro-edits before creative fatigue hits frequency.',
      },
      {
        id: 'conversion-design',
        title: 'Editorial Meets Performance',
        metric: '2.4x–3.8x Blended MER',
        description: 'Visual identity that elevates brand equity while driving immediate checkout intent.',
      },
    ] as StudioCapability[],
  },

  caseStudies: {
    eyebrow: 'PROOF IN NUMBERS',
    title: 'Selected Indian D2C scale stories.',
    items: [
      {
        id: 'skincare-d2c',
        brand: 'Ayurvedic Skincare Brand',
        category: 'Beauty & Personal Care • Pan-India',
        headlineMetric: '₹10K → ₹1L/Day in 15 Days',
        summary:
          'Replaced generic lifestyle ads with dermatologist-backed problem-solution UGC and bundle PDP funnels.',
        metrics: [
          { label: 'Blended ROAS', value: '3.6x' },
          { label: 'CM2 Lift', value: '+18%' },
          { label: 'Prepaid Share', value: '64%' },
        ],
      },
      {
        id: 'apparel-d2c',
        brand: 'Contemporary Menswear Label',
        category: 'Fashion & Apparel • Tier 1 & 2',
        headlineMetric: '2.1x Order Volume at -22% CAC',
        summary:
          'Rebuilt Meta catalog dynamics and fabric-detail studio hooks while cutting RTO by 8.5 points.',
        metrics: [
          { label: 'Monthly Revenue', value: '₹42L+' },
          { label: 'Hook Rate', value: '46%' },
          { label: 'AOV Increase', value: '+₹340' },
        ],
      },
      {
        id: 'wellness-d2c',
        brand: 'Functional Nutrition D2C',
        category: 'Health & Wellness • Subscription',
        headlineMetric: '₹1.8Cr+ Revenue Tracked',
        summary:
          'Paired founder story ads with a quiz-to-bundle landing experience to scale cold acquisition profitably.',
        metrics: [
          { label: 'MER', value: '3.25x' },
          { label: 'Repeat Rate', value: '34%' },
          { label: 'Net CM2', value: '23%' },
        ],
      },
    ] as CaseStudy[],
  },

  pnlCalculator: {
    eyebrow: 'PER-ORDER UNIT ECONOMICS',
    title: 'Stop Celebrating Fake ROAS. Check Your Real Profit.',
    subtitle:
      'Adjust your per-order costs in ₹ INR to see true Contribution Margin and real Meta profit left after COGS, shipping, and RTO.',
    defaults: {
      orderValue: 1000,
      productCost: 350,
      shippingCost: 120,
      rtoCost: 100,
      adSpendPerOrder: 250,
    },
    ranges: {
      orderValue: { min: 0, max: 5000, step: 50 },
      productCost: { min: 0, max: 2500, step: 25 },
      shippingCost: { min: 0, max: 500, step: 10 },
      rtoCost: { min: 0, max: 500, step: 10 },
      adSpendPerOrder: { min: 0, max: 2000, step: 10 },
    },
    labels: {
      orderValue: 'Average Order Value (AOV)',
      productCost: 'Product Cost (COGS)',
      shippingCost: 'Forward Shipping Cost',
      rtoCost: 'Expected Returns & RTO Cost per Order',
      adSpendPerOrder: 'Meta Ad Spend per Order (CPA)',
      netProfitTitle: 'Net Profit Left',
      contributionMarginTitle: 'Net Contribution Margin',
      roasTitle: 'Dashboard ROAS',
      profitableBadge: 'PROFITABLE UNIT ECONOMICS',
      lossBadge: 'LOSS-MAKING PER ORDER',
      breakdownHeading: 'Per-Order Rupee Share Breakdown',
      chartSegments: {
        cogs: 'COGS',
        shipping: 'Shipping',
        rto: 'RTO',
        adSpend: 'Ad Spend',
        netProfit: 'Net Profit',
        lossExcess: 'Net Loss Deficit',
      },
      disclaimer:
        'Illustrative order-level contribution calculator (excludes fixed overheads & GST).',
      ctaLabel: 'Build My Growth Report →',
      resetLabel: 'Reset Sample Defaults',
    },
  },

  operatingMethodology: {
    eyebrow: 'HOW WE WORK • 4 DISCIPLINES',
    title: 'One weekly sprint engine from research to inventory.',
    subtitle:
      'Every creative, bid adjustment, and SKU push runs through a disciplined 4-step loop tied directly to contribution margin.',
    steps: [
      {
        id: 'research',
        number: '01',
        title: 'Deep Pre-Creative Research',
        description:
          'Competitor ad library teardown, customer objections & angle mapping.',
        tag: 'AUDIT & POSITIONING',
      },
      {
        id: 'hook-testing',
        number: '02',
        title: 'Hook & Angle Testing',
        description:
          'Systematic 3-second hook variations before scaling budget.',
        tag: 'THUMBSTOP LAB',
      },
      {
        id: 'ad-scaling',
        number: '03',
        title: 'Horizontal & Vertical Ad Scaling',
        description:
          'CBO/ABO rules tied strictly to contribution margin.',
        tag: 'META MEDIA BUYING',
      },
      {
        id: 'd2c-ops',
        number: '04',
        title: 'Inventory & D2C Operations Consulting',
        description:
          'Hero SKU stock forecasting, RTO reduction & AOV bundles.',
        tag: 'OPERATIONAL LEVERAGE',
      },
    ] as DisciplineStep[],
    weeklyReport: {
      badge: 'Illustrative Sample Weekly Report',
      title: 'Weekly Sprint Ledger Preview',
      subtitle: 'Diagnose → Refine → Scale visibility delivered every Monday.',
      ledgerHeaders: ['Creative Asset', '3s Hook', 'CPA', 'CM2 Impact', 'Action'],
      tabs: [
        {
          id: 'diagnose',
          label: 'Diagnose',
          summary: 'Identified high-RTO pincodes & fatigued static ads dragging blended CM2 down.',
          kpis: [
            { label: 'Weekly Spend', value: '₹1,42,000', delta: 'Baseline', positive: true },
            { label: 'Blended CPA', value: '₹318', delta: '+14% drift', positive: false },
            { label: 'RTO Rate', value: '24.6%', delta: '-3.2% target', positive: false },
            { label: 'Net CM2', value: '11.2%', delta: 'Audit Flag', positive: true },
          ],
          ledger: [
            { creative: 'Static_Catalog_v4', hookRate: '18.4%', cpa: '₹384', marginImpact: '-₹42 / ord', decision: 'KILL' },
            { creative: 'Founder_Origin_Reel', hookRate: '39.1%', cpa: '₹262', marginImpact: '+₹128 / ord', decision: 'ITERATE' },
            { creative: 'COD_Trust_Unboxing', hookRate: '42.6%', cpa: '₹245', marginImpact: '+₹154 / ord', decision: 'SCALE' },
          ],
        },
        {
          id: 'refine',
          label: 'Refine',
          summary: 'Launched 6 new 3-second hook variations + WhatsApp prepaid nudge to recover margin.',
          kpis: [
            { label: 'Weekly Spend', value: '₹1,88,000', delta: '+32% WoW', positive: true },
            { label: 'Blended CPA', value: '₹254', delta: '-20.1% CPA', positive: true },
            { label: 'RTO Rate', value: '18.1%', delta: '-6.5 pts', positive: true },
            { label: 'Net CM2', value: '16.4%', delta: '+5.2 pts', positive: true },
          ],
          ledger: [
            { creative: 'HookB_Pain_Question', hookRate: '45.8%', cpa: '₹229', marginImpact: '+₹176 / ord', decision: 'SCALE' },
            { creative: 'Macro_Craft_Studio', hookRate: '41.2%', cpa: '₹248', marginImpact: '+₹149 / ord', decision: 'SCALE' },
            { creative: 'Offer_451_Split_02', hookRate: '33.0%', cpa: '₹281', marginImpact: '+₹92 / ord', decision: 'ITERATE' },
          ],
        },
        {
          id: 'scale',
          label: 'Scale',
          summary: 'Graduated winning hook cohorts into Advantage+ & Scale CBO with strict CM2 floor.',
          kpis: [
            { label: 'Weekly Spend', value: '₹2,75,000', delta: '+46% WoW', positive: true },
            { label: 'Blended CPA', value: '₹236', delta: '-7.1% CPA', positive: true },
            { label: 'Dashboard ROAS', value: '4.12×', delta: 'On Guardrail', positive: true },
            { label: 'Net CM2', value: '18.8%', delta: '+2.4 pts', positive: true },
          ],
          ledger: [
            { creative: 'HookB_Bundle_Scale', hookRate: '47.4%', cpa: '₹218', marginImpact: '+₹198 / ord', decision: 'SCALE' },
            { creative: 'Creator_Proof_Combo', hookRate: '43.9%', cpa: '₹234', marginImpact: '+₹182 / ord', decision: 'SCALE' },
            { creative: 'Festive_Lookbook_v3', hookRate: '36.5%', cpa: '₹264', marginImpact: '+₹124 / ord', decision: 'ITERATE' },
          ],
        },
      ] as WeeklyReportTab[],
    },
  },

  pricing: {
    eyebrow: 'TRANSPARENT PRICING MATRIX',
    title: 'Clear Scopes. Zero Hidden Math.',
    subtitle:
      'Choose a focused launch sprint or an end-to-end growth plan built for your current revenue stage.',
    filters: [
      { id: 'all', label: 'All Plans' },
      { id: 'launch-creative', label: 'Launch & Creative' },
      { id: 'full-scale', label: 'Full-Scale Growth' },
    ] as const,
    commercialTermsBar:
      'All prices exclude 18% GST. Ad spend is paid directly to Meta from your own ad account.',
    items: [
      {
        id: 'brand-starter',
        name: 'Brand Starter',
        category: 'launch-creative',
        price: 'From ₹25,000',
        cadence: 'One-time',
        description:
          'Logo, brand colours, typography, mini brand guide, Instagram growth foundation, and 15 launch videos.',
        features: [
          'Logo, brand colours & typography system',
          'Mini brand guide for consistent creative',
          'Instagram growth foundation setup',
          '15 high-intent launch videos',
        ],
        ctaLabel: 'Start Here',
      },
      {
        id: 'studio-lite',
        name: 'Studio Lite',
        category: 'launch-creative',
        price: 'From ₹35,000',
        cadence: '/ month',
        description:
          '6 performance videos + 8 static ads/month, media planning & buying, and weekly reports.',
        features: [
          '6 performance videos / month',
          '8 conversion static ads / month',
          'Meta media planning & buying',
          'Weekly sprint performance reports',
        ],
        ctaLabel: 'Start Here',
      },
      {
        id: 'meta-growth',
        name: 'Meta Growth',
        category: 'full-scale',
        badge: 'Most Popular for Scaling D2C',
        price: '₹40,000',
        cadence: '/ month + 8%–12% of ad spend',
        description:
          'Media planning/buying, structured A/B testing, hero product campaigns, weekly reports.',
        features: [
          'Full Meta media planning & buying',
          'Structured A/B hook & audience testing',
          'Hero product scaling campaigns',
          'Weekly transparent sprint reports',
        ],
        highlightNote:
          'Percentage fee applies ONLY after contribution-margin positivity. Google Ads excluded.',
        ctaLabel: 'Start Here',
      },
      {
        id: 'launch-bundle',
        name: 'Launch Bundle',
        category: 'launch-creative',
        price: 'From ₹1.6 Lakh',
        cadence: '3-Month Sprint',
        description:
          'Combines Brand Starter + Studio Lite + Meta Growth, structured A/B testing, festive-season scaling, and weekly reports.',
        features: [
          'Includes Brand Starter + Studio Lite + Meta Growth',
          'Structured A/B creative & funnel testing',
          'Festive-season scale readiness',
          'Weekly sprint reporting across 3 months',
        ],
        ctaLabel: 'Start Here',
      },
      {
        id: 'brand-growth-partner',
        name: 'Brand Growth Partner',
        category: 'full-scale',
        price: '₹2,00,000',
        cadence: '/ month • End-to-End D2C Partner',
        description:
          'Logistics management, inventory planning, custom dashboards/analytics, customer management, Meta media planning/buying, and weekly reports.',
        features: [
          'Logistics management & inventory planning',
          'Custom unit-economics dashboards & analytics',
          'Customer management & retention loops',
          'Full Meta media planning/buying + weekly reports',
        ],
        ctaLabel: 'Start Here',
      },
    ] as PricingTier[],
  },

  comparison: {
    eyebrow: 'WHY FOUNDERS SWITCH',
    title: 'The Meta Story vs. Typical Agencies',
    subtitle:
      'Built for Indian D2C founders tired of paying commissions on unprofitable ROAS screenshots.',
    columns: {
      criterion: 'Operating Dimension',
      theMetaStory: 'The Meta Story',
      typicalAgency: 'Typical Agencies',
    },
    rows: [
      {
        id: 'integrated-team',
        criterion: 'Integrated Team',
        theMetaStory: 'Brand + Creative + Media + Ops under one roof',
        typicalAgency: 'Siloed freelancers',
      },
      {
        id: 'speed-to-launch',
        criterion: 'Speed to Launch',
        theMetaStory: 'First creative batch live in ~10 days',
        typicalAgency: '4–6 weeks of onboarding delays',
      },
      {
        id: 'profit-alignment',
        criterion: 'Profit-First Alignment',
        theMetaStory: 'Fee triggers tied to contribution margin',
        typicalAgency: 'Blind spend-based commissions',
      },
      {
        id: 'weekly-reporting',
        criterion: 'Weekly Sprint Reporting',
        theMetaStory: 'Transparent creative & margin ledger',
        typicalAgency: 'Monthly vanity PDF dumps',
      },
      {
        id: 'asset-ownership',
        criterion: '100% Asset & Ad Account Ownership',
        theMetaStory: 'Client owns Business Manager & creatives',
        typicalAgency: 'Agency lock-in',
      },
      {
        id: 'transparent-pricing',
        criterion: 'Published Transparent Pricing',
        theMetaStory: 'Clear starting tiers',
        typicalAgency: 'Hidden custom quotes',
      },
    ] as ComparisonRow[],
  },

  faq: {
    eyebrow: 'CLARITY FIRST',
    title: 'Frequently Asked Questions',
    subtitle: 'Straight answers on budgets, ownership, timelines, and how our sprints operate.',
    items: [
      {
        id: 'faq-budget',
        question: 'What is the minimum monthly Meta ad budget recommended to work together?',
        answer:
          'We recommend a minimum Meta ad budget of ₹1L–₹1.5L/month so Meta’s algorithm has enough conversion volume to exit the learning phase and our A/B testing framework produces statistically meaningful creative winners.',
      },
      {
        id: 'faq-ownership',
        question: 'Who owns the Meta Business Manager, ad account, and produced creatives?',
        answer:
          'You retain 100% client ownership of your Business Manager, ad account, pixel/CAPI data, and every raw or edited creative asset produced during our engagement. Ad spend is always billed directly by Meta to your own payment method.',
      },
      {
        id: 'faq-timeline',
        question: 'How fast can we launch campaigns and see meaningful Meta testing data?',
        answer:
          'Onboarding to first creative batch live takes ~10 days. Expect a focused 2–4 weeks Meta testing window to validate winning 3-second hooks, stabilize CPA, and graduate winners into contribution-margin scale campaigns.',
      },
      {
        id: 'faq-lockin',
        question: 'Are we locked into long annual contracts?',
        answer:
          'No long lock-ins. Monthly retainers operate month-to-month with 30 days’ notice. If you opt for the Launch Bundle, it runs as a dedicated 3-month sprint designed to take you from brand foundation through festive/scale testing.',
      },
      {
        id: 'faq-studio-inclusions',
        question: 'What is included in your studio creative batches?',
        answer:
          'Depending on your tier: Brand Starter includes 15 launch videos alongside brand identity; Studio Lite includes 6 performance videos + 8 static ads/month; and Launch Bundle combines both with ongoing Meta execution.',
      },
      {
        id: 'faq-weekly-reports',
        question: 'What does your weekly reporting actually cover?',
        answer:
          'Every week you receive a transparent sprint ledger covering spend, CPA, Dashboard ROAS, contribution margin impact, hook/hold rates per creative, and exact next-week Diagnose → Refine → Scale actions.',
      },
      {
        id: 'faq-ab-testing',
        question: 'How does your structured A/B testing framework avoid wasting ad spend?',
        answer:
          'We isolate variables—testing 3-second visual hooks, offers, and problem-solution angles in controlled sandboxes tied to your target CPA before moving proven winners into CBO scale budgets.',
      },
      {
        id: 'faq-free-audit',
        question: 'What happens on the Free Growth Call / Audit?',
        answer:
          'Before we meet, we audit your existing Meta ad account, creative library, and order-level unit economics, then walk onto the call with 3 actionable fixes you can implement immediately—whether we work together or not.',
      },
    ] as FaqItem[],
  },

  leadForm: {
    eyebrow: 'GROWTH AUDIT & STRATEGY CALL',
    title: 'Book Your Free Growth Call',
    subtitle:
      'Share your store, unit economics context, and monthly Meta ad budget. We come prepared—no generic sales pitch.',
    checklist: [
      {
        step: '01',
        text: 'Pre-call teardown of your current Meta ads & landing page',
      },
      {
        step: '02',
        text: 'Unit economics & RTO leak check',
      },
      {
        step: '03',
        text: "Three actionable fixes you can implement immediately—even if you don't hire us",
      },
    ],
    contactMetaLabels: {
      email: 'Direct Email',
      whatsapp: 'WhatsApp Desk',
      hours: 'Operating Hours',
    },
    steps: {
      stepOneLabel: '01. Brand & Contact',
      stepTwoLabel: '02. Budget & Goals',
      continueLabel: 'Continue to Budget & Goals →',
      backLabel: '← Edit Brand Details',
      selectedBadgePrefix: 'Selected Plan:',
    },
    packageLabel: 'Service / Package Interest',
    defaultPackage: 'Meta Growth',
    packageOptions: [
      'Free Ad Account Audit',
      'Brand Starter',
      'Studio Lite',
      'Meta Growth',
      'Launch Bundle',
      'Brand Growth Partner',
    ],
    fields: {
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'Aarav Mehta',
      brandUrlLabel: 'Brand Name & Website / Instagram URL *',
      brandUrlPlaceholder: 'Vastrika — https://vastrika.in or @vastrika',
      emailLabel: 'Work Email *',
      emailPlaceholder: 'founder@yourbrand.in',
      phoneLabel: 'Phone / WhatsApp Number *',
      phoneDefault: '+91 ',
      phonePlaceholder: '+91 98XXX XXXXX',
      budgetLabel: 'Monthly Meta Ad Budget *',
      budgetOptions: [
        'Under ₹1L/mo',
        '₹1L – ₹3L/mo',
        '₹3L – ₹10L/mo',
        '₹10L+/mo',
      ],
      goalsLabel: 'Short Description of Current Stage & Goals',
      goalsPlaceholder:
        'e.g., Currently at ₹12L/mo, want to cut COD RTO and scale Meta creative testing profitably...',
      consentLabel:
        'I consent to The Meta Story contacting me regarding my D2C growth audit and agree to the Privacy Notice.',
      honeypotLabel: 'Leave this field empty',
    },
    validationErrors: {
      fullName: 'Please enter your full name.',
      brandUrl: 'Please enter your brand name and website or Instagram URL.',
      email: 'Please enter a valid work email address.',
      phone: 'Please enter a valid 10-digit WhatsApp or phone number.',
      consent: 'Please confirm privacy consent before submitting.',
    },
    submitLabel: 'Request Free Growth Audit →',
    submittingLabel: 'Sending Audit Request...',
    successTitle: 'Audit Request Confirmed',
    successEndpointMessage:
      'Your brand details and pre-call audit request have been submitted. Expect calendar slots and our initial teardown notes within 12 working hours.',
    successFallbackMessage:
      'Your audit brief is ready! Send it in one tap via WhatsApp so our growth strategist can start your pre-call ad account teardown immediately.',
    whatsappFallbackLabel: 'Send Details via WhatsApp',
    resetLabel: 'Submit Another Brand',
  },

  whatsappLauncher: {
    pillLabel: 'WhatsApp Desk',
    shortLabel: 'WhatsApp Desk',
    prefilledMessage:
      "Hi The Meta Story team, I'd like to discuss scaling my D2C brand.",
    ariaLabel: 'Chat with The Meta Story on WhatsApp (+91 86288 94025)',
  },

  aiAgent: {
    mascotUrl: '/images/ai-mascot-face.png',
    mascotAlt: 'The Meta Story AI Growth Assistant',
    nudgeMessage: 'Hi! How may I help you?',
    nudgeDismissAriaLabel: 'Dismiss AI greeting popup',
    dockLabel: 'AI Growth Copilot',
    dockSubLabel: 'Hooks • P&L • 30s Audit',
    dockBadge: 'AI',
    openAriaLabel: 'Open The Meta Story AI Growth Copilot',
    closeAriaLabel: 'Close AI Growth Copilot',
    title: 'The Meta Story AI Copilot',
    subtitle: 'Instant Hook Lab, P&L Math & 30-Second Audit',
    statusBadge: 'LIVE D2C COPILOT',
    modeTabs: [
      { id: 'chat', label: 'AI Chat & P&L' },
      { id: 'hooks', label: '3s Hook Lab' },
      { id: 'audit', label: '30s Brand Audit' },
    ] as const,
    thinkingLabel: 'Analyzing unit economics & Meta creative benchmarks...',
    welcomeMessage:
      "Hey founder! Ask me to calculate your real per-order profit (e.g. 'AOV 1200 COGS 380 CPA 260'), generate 3-second Reel hooks for your category, or run a 30-second brand audit.",
    inputPlaceholder: 'Type "AOV 1499 COGS 420 CPA 300" or "hooks for ethnic wear"...',
    sendAriaLabel: 'Send message to AI Growth Copilot',
    resetLabel: 'Reset Chat',
    whatsappEscalationLabel: 'Send Blueprint to WhatsApp (+91 86288 94025) ↗',
    quickPrompts: [
      {
        id: 'qp-pnl-calc',
        label: 'Test ₹1,200 AOV Profit',
        prompt: 'AOV 1200 COGS 380 Ship 110 RTO 90 CPA 280',
      },
      {
        id: 'qp-hooks',
        label: '3s Hooks for Jewellery',
        prompt: 'Generate 3s reel hooks for spiritual jewellery',
      },
      {
        id: 'qp-pricing',
        label: 'Best Scaling Package',
        prompt: 'Which pricing package fits a scaling Indian D2C brand?',
      },
      {
        id: 'qp-rto',
        label: 'Fix High COD RTO',
        prompt: 'How do we reduce COD RTO and improve contribution margin?',
      },
    ],
    hookCategories: [
      {
        id: 'jewellery',
        label: 'Spiritual / Jewellery',
        hooks: [
          {
            angle: 'Macro Craft Proof',
            hook: '"Most ₹999 pendants tarnish in 14 days—watch what happens when we test 925 sterling under flame."',
            targetMetric: '44%+ 3s Hook Rate',
          },
          {
            angle: 'Founder Story',
            hook: '"Why we rejected 17 temple-town workshops before casting this one batch."',
            targetMetric: '2.8% Outbound CTR',
          },
          {
            angle: 'Gifting Offer',
            hook: '"If you are gifting something meaningful under ₹1,500 this month, pause for 6 seconds."',
            targetMetric: '+22% Bundle AOV',
          },
        ],
      },
      {
        id: 'ethnic',
        label: 'Ethnic Wear D2C',
        hooks: [
          {
            angle: 'Fabric Motion Test',
            hook: '"Stop buying festive kurtas that shrink on wash #1—look at this drape in slow motion."',
            targetMetric: '46% 3s Hook Rate',
          },
          {
            angle: 'Fit & Confidence',
            hook: '"3 tailoring details Indian ethnic brands hide—and why our sleeves never pull."',
            targetMetric: '-8.5 pts COD RTO',
          },
          {
            angle: 'Festive Lookbook',
            hook: '"One handloom set styled 3 ways from morning puja to evening sangeet."',
            targetMetric: '3.6× Catalogue ROAS',
          },
        ],
      },
      {
        id: 'astro',
        label: 'Astrology & Remedies',
        hooks: [
          {
            angle: 'High-Intent Question',
            hook: '"Delayed career breakthroughs despite hard work? Check these 2 signs before buying any remedy."',
            targetMetric: '5,307+ Ad Likes',
          },
          {
            angle: 'Trust & Authenticity',
            hook: '"9 out of 10 online Rudraksha beads fail this simple lab check—here is our certificate."',
            targetMetric: '3.4× Blended MER',
          },
          {
            angle: 'Store Walkthrough',
            hook: '"Step inside our energized sanctum where every ₹451 starter kit is packed by hand."',
            targetMetric: '27K+ Organic/Paid Plays',
          },
        ],
      },
      {
        id: 'skincare',
        label: 'Skincare / Wellness',
        hooks: [
          {
            angle: 'Problem-Solution',
            hook: '"Using vitamin C every morning and still seeing dark spots? Your pH order is backwards."',
            targetMetric: '42% 3s Thumbstop',
          },
          {
            angle: 'Ingredient Breakdown',
            hook: '"Why our ₹1,000 routine replaced 4 separate bottles on Indian humid skin."',
            targetMetric: '₹180+ CM2 / Order',
          },
          {
            angle: '15-Day Proof Log',
            hook: '"Day 1 vs Day 15 under zero studio filter—the exact texture shift customers report."',
            targetMetric: '34% Repeat Cohort',
          },
        ],
      },
    ],
    auditDiagnostic: {
      stageLabel: '1. Current Monthly Revenue',
      stages: ['Pre-Launch / <₹5L', '₹5L – ₹25L / mo', '₹25L – ₹1Cr+ / mo'],
      bottleneckLabel: '2. Biggest Growth Bottleneck',
      bottlenecks: [
        'Low ROAS / High CPA',
        'High COD RTO & Thin Margins',
        'Creative Fatigue & Slow Testing',
      ],
      generateLabel: 'Generate 3-Fix Growth Blueprint →',
      resultHeading: 'Your Custom 3-Fix Blueprint',
    },
    actions: {
      openCalculator: 'Open Full P&L Calculator →',
      bookAudit: 'Book Free Growth Call →',
      applyMetaGrowth: 'Select Meta Growth & Book →',
      applyBrandStarter: 'Select Brand Starter & Book →',
      applyStudioLite: 'Select Studio Lite & Book →',
      applyLaunchBundle: 'Select Launch Bundle & Book →',
      applyPartner: 'Select Brand Growth Partner →',
    },
    responses: {
      unitEconomics:
        'Platform ROAS hides COGS, shipping, and COD RTO losses. Our formula is: Net Profit Left = Order Value - Product Cost - Forward Shipping - RTO - Ad Spend. On our default ₹1,000 AOV example (₹350 COGS, ₹120 ship, ₹100 RTO, ₹250 CPA), ROAS looks like 4.0× while real Net Profit is ₹180 (18.0% CM2).',
      pricingOverview:
        'We offer 5 transparent tiers (ex-18% GST, ad spend paid directly to Meta): Brand Starter (From ₹25,000 one-time), Studio Lite (From ₹35,000/mo), Meta Growth (₹40,000/mo + 8%–12% ONLY after CM2 positivity), Launch Bundle (From ₹1.6L / 3-month sprint), and Brand Growth Partner (₹2,00,000/mo end-to-end).',
      launchTimeline:
        'Onboarding to your first creative batch live takes ~10 days, followed by a focused 2–4 week Meta testing window to validate winning 3-second hooks before scaling budget vertically & horizontally.',
      auditScope:
        'Before your Free Growth Call, we teardown your current Meta ad account, landing page, and unit economics—and bring 3 actionable fixes you can implement immediately even if we never work together.',
      ownership:
        'You retain 100% ownership of your Meta Business Manager, ad account, pixel/CAPI data, and all produced creatives. Zero agency lock-in, and monthly plans run month-to-month with 30 days’ notice.',
      rtoTips:
        'To recover margin from COD RTO: 1) Separate prepaid vs COD margin guardrails, 2) Use WhatsApp order confirmation nudges, 3) Push ₹1,200+ AOV bundles so shipping & RTO stay a smaller % of order value.',
      creativeStudio:
        'Our studio produces direct-response 9:16 reels and static ads built around 3-second thumbstop hooks—just like our campaigns for Doshmukti, Vastrika, Shellom, DevPunya, Astrotalk, and Yajmaan.',
      fallback:
        "I can answer questions about The Meta Story's services, pricing plans, client results (Doshmukti, Vastrika, Shellom), calculate your CM2 unit economics (e.g. 'AOV 1500 COGS 450 CPA 300'), or generate 3s Reel hooks. What would you like to explore?",
    },
  },

  footer: {
    ctaBannerTitle: "Let's Scale Something",
    ctaBannerHighlight: 'Profitable',
    ctaBannerSuffix: 'Together.',
    ctaBannerSubtitle:
      'Have a D2C brand ready for its next growth sprint? Book your free account audit.',
    ctaBannerButton: 'Book a Free Growth Call →',
    proposition: 'Build the brand. Scale with proof.',
    description:
      'India-focused D2C growth partner connecting brand, creative, Meta performance, and D2C operations to contribution-margin profit.',
    quickLinksHeading: 'Navigation',
    legalHeading: 'Commercial & Legal',
    operationsHeading: 'Pan-India Operations',
    commercialLinkLabel: 'Commercial Terms',
    privacyLinkLabel: 'Privacy Notice',
    commercialPolicyText:
      'All pricing excludes 18% GST. Meta ad spend is paid directly by the client to Meta from their own Business Manager ad account. Percentage fees on Meta Growth apply only after contribution-margin positivity; Google Ads are excluded.',
    privacyPolicyText:
      'We use submitted store URLs, contact details, and ad-spend ranges strictly to prepare your pre-call growth audit and respond to your inquiry. We never sell or share founder data with third-party brokers.',
    closePolicyLabel: 'Close',
    copyright:
      '© 2026 The Meta Story (themetastory.com). All rights reserved.',
  },
} as const;
