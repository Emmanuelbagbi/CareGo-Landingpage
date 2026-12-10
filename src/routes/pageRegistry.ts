export interface PageStylesheet {
  id: string;
  href: string;
  media: string;
}

export interface PageInlineStyle {
  id: string;
  css: string;
}

export interface PagePopup {
  id: string;
  settings: string;
  html: string;
}

export interface ProvaraPageData {
  slug: string;
  route: string;
  title: string;
  description: string;
  keywords: string;
  bodyClass: string;
  stylesheets: PageStylesheet[];
  inlineStyles: PageInlineStyle[];
  headerHtml: string;
  pageHtml: string;
  popups: PagePopup[];
}

export interface PageIndexEntry {
  slug: string;
  route: string;
  title: string;
  description: string;
  headings: string[];
}

export const PAGE_LOADERS: Record<string, () => Promise<{ default: ProvaraPageData }>> = {
  'about__careers': () => import('../content/pages/about__careers.json'),
  'about': () => import('../content/pages/about.json'),
  'about__our-philosophy': () => import('../content/pages/about__our-philosophy.json'),
  'about__team': () => import('../content/pages/about__team.json'),
  'consulting-company': () => import('../content/pages/consulting-company.json'),
  'contact-us': () => import('../content/pages/contact-us.json'),
  'home': () => import('../content/pages/home.json'),
  'industries__automotive': () => import('../content/pages/industries__automotive.json'),
  'industries__banking-capital-markets': () => import('../content/pages/industries__banking-capital-markets.json'),
  'industries__consumer-products': () => import('../content/pages/industries__consumer-products.json'),
  'industries__defense-security-justice': () => import('../content/pages/industries__defense-security-justice.json'),
  'industries__energy-chemicals': () => import('../content/pages/industries__energy-chemicals.json'),
  'industries__federal-health': () => import('../content/pages/industries__federal-health.json'),
  'industries__health-care': () => import('../content/pages/industries__health-care.json'),
  'industries': () => import('../content/pages/industries.json'),
  'industries__industrial-products-construction': () => import('../content/pages/industries__industrial-products-construction.json'),
  'industries__insurance': () => import('../content/pages/industries__insurance.json'),
  'industries__investment-management': () => import('../content/pages/industries__investment-management.json'),
  'industries__life-sciences': () => import('../content/pages/industries__life-sciences.json'),
  'industries__media-entertainment': () => import('../content/pages/industries__media-entertainment.json'),
  'industries__power-utilities-renewables-2': () => import('../content/pages/industries__power-utilities-renewables-2.json'),
  'industries__retail-wholesale-distribution': () => import('../content/pages/industries__retail-wholesale-distribution.json'),
  'industries__state-local': () => import('../content/pages/industries__state-local.json'),
  'industries__technology': () => import('../content/pages/industries__technology.json'),
  'industries__telecommunications': () => import('../content/pages/industries__telecommunications.json'),
  'insights': () => import('../content/pages/insights.json'),
  'privacy-policy': () => import('../content/pages/privacy-policy.json'),
  'services__ai-analytics': () => import('../content/pages/services__ai-analytics.json'),
  'services__alternative-investments': () => import('../content/pages/services__alternative-investments.json'),
  'services__audit-assurance': () => import('../content/pages/services__audit-assurance.json'),
  'services__consulting': () => import('../content/pages/services__consulting.json'),
  'services__financial-planing': () => import('../content/pages/services__financial-planing.json'),
  'services': () => import('../content/pages/services.json'),
  'services__insurance-risk-management': () => import('../content/pages/services__insurance-risk-management.json'),
  'services__investment-management': () => import('../content/pages/services__investment-management.json'),
  'services__ma-restructuring': () => import('../content/pages/services__ma-restructuring.json'),
  'services__risk-financial-advisory': () => import('../content/pages/services__risk-financial-advisory.json'),
  'services__tax-services': () => import('../content/pages/services__tax-services.json'),
  'success-story': () => import('../content/pages/success-story.json'),
  'terms-conditions': () => import('../content/pages/terms-conditions.json'),
  'testimonials': () => import('../content/pages/testimonials.json'),
};

export const ROUTE_TO_SLUG: Record<string, string> = {
  '/about/careers': 'about__careers',
  '/about': 'about',
  '/about/our-philosophy': 'about__our-philosophy',
  '/about/team': 'about__team',
  '/consulting-company': 'consulting-company',
  '/contact-us': 'contact-us',
  '/': 'home',
  '/industries/automotive': 'industries__automotive',
  '/industries/banking-capital-markets': 'industries__banking-capital-markets',
  '/industries/consumer-products': 'industries__consumer-products',
  '/industries/defense-security-justice': 'industries__defense-security-justice',
  '/industries/energy-chemicals': 'industries__energy-chemicals',
  '/industries/federal-health': 'industries__federal-health',
  '/industries/health-care': 'industries__health-care',
  '/industries': 'industries',
  '/industries/industrial-products-construction': 'industries__industrial-products-construction',
  '/industries/insurance': 'industries__insurance',
  '/industries/investment-management': 'industries__investment-management',
  '/industries/life-sciences': 'industries__life-sciences',
  '/industries/media-entertainment': 'industries__media-entertainment',
  '/industries/power-utilities-renewables-2': 'industries__power-utilities-renewables-2',
  '/industries/retail-wholesale-distribution': 'industries__retail-wholesale-distribution',
  '/industries/state-local': 'industries__state-local',
  '/industries/technology': 'industries__technology',
  '/industries/telecommunications': 'industries__telecommunications',
  '/insights': 'insights',
  '/privacy-policy': 'privacy-policy',
  '/services/ai-analytics': 'services__ai-analytics',
  '/services/alternative-investments': 'services__alternative-investments',
  '/services/audit-assurance': 'services__audit-assurance',
  '/services/consulting': 'services__consulting',
  '/services/financial-planing': 'services__financial-planing',
  '/services': 'services',
  '/services/insurance-risk-management': 'services__insurance-risk-management',
  '/services/investment-management': 'services__investment-management',
  '/services/ma-restructuring': 'services__ma-restructuring',
  '/services/risk-financial-advisory': 'services__risk-financial-advisory',
  '/services/tax-services': 'services__tax-services',
  '/success-story': 'success-story',
  '/terms-conditions': 'terms-conditions',
  '/testimonials': 'testimonials',
};

export const PAGE_SEARCH_INDEX: PageIndexEntry[] = [
  {
    "slug": "about",
    "route": "/about",
    "title": "Provara - About Us",
    "description": "Learn how Provara is transforming the $500B+ personal care industry with vetted professionals, seamless booking, and escrow-protected payments.",
    "headings": [
      "Our Story",
      "A Trusted Partner Committed to Your Beauty & Wellness",
      "We Operate with Unwavering Safety & Integrity",
      "How We Built Provara",
      "The Vision",
      "Technology"
    ]
  },
  {
    "slug": "about__careers",
    "route": "/about/careers",
    "title": "Provara - Careers",
    "description": "Join the Provara team and help build the future of safe, on-demand beauty and wellness worldwide.",
    "headings": [
      "Careers",
      "Get an Inside Look at Our Culture and Team",
      "We value our employees",
      "Outside Experts Agree - People Love it Here",
      "We Bring Our Heads and Hearts to Everything We Do",
      "Join the Provara Family"
    ]
  },
  {
    "slug": "about__our-philosophy",
    "route": "/about/our-philosophy",
    "title": "Provara - Our Philosophy",
    "description": "Discover Provara's core principles: mandatory provider vetting, transparent upfront pricing, escrow protection, and fair earnings for independent pros.",
    "headings": [
      "Our philosophy",
      "Your Safety & Quality Comes First",
      "Personalized Beauty & Wellness Rooted in Core Values",
      "Putting Trust & Safety First",
      "Empowering Independent Providers",
      "Building a Strong Trust Foundation"
    ]
  },
  {
    "slug": "about__team",
    "route": "/about/team",
    "title": "Provara - Leadership & Team",
    "description": "Meet the team building Provara's trusted on-demand beauty and wellness marketplace.",
    "headings": [
      "Team",
      "A Culture Built on Collaboration and Passion",
      "Empowering with Expertise & Experience",
      "Ready to Take Control of your Self-Care?"
    ]
  },
  {
    "slug": "consulting-company",
    "route": "/consulting-company",
    "title": "Provara Business - Hospitality & Corporate Wellness",
    "description": "Partner with Provara for on-demand hotel spa services, corporate wellness days, and mobile tools for independent beauty professionals.",
    "headings": [
      "Your Trusted",
      "Beauty Marketplace",
      "Elevating Your",
      "Wellness Lifestyle",
      "Book Today, Radiate",
      "Tomorrow"
    ]
  },
  {
    "slug": "contact-us",
    "route": "/contact-us",
    "title": "Provara - Contact Us",
    "description": "Reach the Provara team for customer support, provider onboarding, or corporate and hotel partnerships.",
    "headings": [
      "Talk to Us",
      "Let’s Book Now",
      "Join Provara",
      "Launch Regions",
      "Provara Global",
      "Lagos"
    ]
  },
  {
    "slug": "home",
    "route": "/",
    "title": "Provara - On-Demand Beauty & Wellness Marketplace",
    "description": "Book vetted, licensed beauty and wellness professionals directly to your home, office, or hotel with transparent pricing and escrow protection.",
    "headings": [
      "Luxury Beauty At Home, Delivered",
      "Provara",
      "Market+",
      "24/7",
      "2026",
      "Managed marketplace delivering vetted beauty & care anywhere."
    ]
  },
  {
    "slug": "industries",
    "route": "/industries",
    "title": "Provara - Categories & Solutions",
    "description": "Explore how Provara serves busy professionals, families, luxury hotels, corporate teams, and independent beauty specialists.",
    "headings": [
      "Service Overview",
      "We Blend Beauty & Wellness Delivered Wherever You Are Today",
      "Uncovering the Best Solutions in a Changing World",
      "Our Marketplace Spans Every Personal Care Moment",
      "Bringing Five-Star Beauty & Wellness Everywhere",
      "You’ll Know What"
    ]
  },
  {
    "slug": "industries__automotive",
    "route": "/industries/automotive",
    "title": "Provara - At-Home Haircare",
    "description": "Salon-quality mobile haircare delivered straight to your door by licensed specialists.",
    "headings": [
      "Haircare",
      "Elevating Every Haircare Visit.",
      "Delivering Five-Star Haircare Everywhere",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__banking-capital-markets",
    "route": "/industries/banking-capital-markets",
    "title": "Provara - Executive & VIP Care",
    "description": "Time-saving at-home and in-office grooming, styling, and wellness for busy urban professionals.",
    "headings": [
      "Executive VIP Care & Grooming",
      "Effortless Care for Executive Schedules.",
      "Tailored Beauty & Grooming for Busy Executives",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__consumer-products",
    "route": "/industries/consumer-products",
    "title": "Provara - At-Home Packages",
    "description": "Curated multi-service beauty and wellness packages delivered right to your doorstep.",
    "headings": [
      "At-Home Care Packages",
      "Curating the Full Art of At-Home Wellness.",
      "Elevated Multi-Service Beauty & Spa Packages at Home",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__defense-security-justice",
    "route": "/industries/defense-security-justice",
    "title": "Provara - Corporate Wellness",
    "description": "Bring vetted chair massage, grooming, and wellness perks directly to your workplace.",
    "headings": [
      "Corporate Wellness",
      "Elevating Workplace Wellness Culture.",
      "Bringing Vetted Chair Massage & Care to Your Team",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__energy-chemicals",
    "route": "/industries/energy-chemicals",
    "title": "Provara - Holistic Vitality",
    "description": "Restorative aromatherapy and licensed bodywork designed to recharge mind and body at home.",
    "headings": [
      "Holistic Vitality",
      "Restoring Vitality At Your Door.",
      "Delivering Deep Relaxation Straight Home",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__federal-health",
    "route": "/industries/federal-health",
    "title": "Provara - Community & Senior Care",
    "description": "Gentle, vetted at-home beauty and personal care tailored for seniors and post-operative recovery.",
    "headings": [
      "Gentle Wellness",
      "Bringing Compassionate Care Home Safely.",
      "Trusted Personal Care for Every Life Stage",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__health-care",
    "route": "/industries/health-care",
    "title": "Provara - Beauty & Spa Care",
    "description": "Comprehensive at-home beauty, skincare, and wellness treatments by verified licensed professionals.",
    "headings": [
      "Holistic Wellness",
      "Caring for Every Detail.",
      "Who We Serve Across Personal Care",
      "Clients Expect Vetted Quality at Home",
      "Our Client Impact in Beauty & Wellness",
      "Who We Serve with Holistic Care"
    ]
  },
  {
    "slug": "industries__industrial-products-construction",
    "route": "/industries/industrial-products-construction",
    "title": "Provara - Bridal & Group Events",
    "description": "Coordinated teams of vetted stylists and makeup artists delivered directly to your venue.",
    "headings": [
      "Bridal & Group Events",
      "Styling Flawless Bridal & Event Looks Safely.",
      "Coordinated Event Teams",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__insurance",
    "route": "/industries/insurance",
    "title": "Provara - Trust & Escrow Safety",
    "description": "Learn how Provara protects clients and providers with mandatory vetting, masked chat, and escrow payments.",
    "headings": [
      "Escrow & Trust",
      "Engineering the Safest Beauty Marketplace.",
      "Protecting Both Clients and Pros End-to-End",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__investment-management",
    "route": "/industries/investment-management",
    "title": "Provara - Mindful Recovery",
    "description": "Scheduled restorative massage and at-home self-care without the salon commute.",
    "headings": [
      "Mindful Recovery",
      "Reclaiming Your Calm Without the Commute.",
      "Restorative Bodywork Delivered to You",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__life-sciences",
    "route": "/industries/life-sciences",
    "title": "Provara - Aromatherapy & Spa",
    "description": "Tranquil in-home spa and aromatherapy rituals delivered by licensed wellness specialists.",
    "headings": [
      "Aroma & Home Spa",
      "Elevating Luxury in Aromatherapy Care.",
      "Delivering Vetted Spa & Aromatherapy Directly to You",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__media-entertainment",
    "route": "/industries/media-entertainment",
    "title": "Provara - Editorial & Bridal",
    "description": "Camera-ready hair, makeup, and grooming delivered on set, backstage, or at home.",
    "headings": [
      "Editorial & On-Set Glam",
      "Elevating Every Mobile Experience.",
      "Delivering Trusted Beauty Care for Modern Lifestyles",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__power-utilities-renewables-2",
    "route": "/industries/power-utilities-renewables-2",
    "title": "Provara - Hotels & Hospitality",
    "description": "Five-star in-room beauty and spa services for luxury hotels, resorts, and business travelers.",
    "headings": [
      "Hotels, Resorts & Hospitality",
      "Elevating Guest Care in Luxury Hospitality Suites.",
      "Delivering In-Room Beauty & Spa for Top Hotels",
      "Guests Expect In-Room Care",
      "Our Impact in Luxury Hospitality",
      "Driving In-Room Care for Modern Hotels"
    ]
  },
  {
    "slug": "industries__retail-wholesale-distribution",
    "route": "/industries/retail-wholesale-distribution",
    "title": "Provara - Salon Partners",
    "description": "Helping boutique salons and independent pros extend their mobile reach and fill off-peak hours.",
    "headings": [
      "Boutique Salon Partners",
      "Expanding Your Salon Beyond Four Walls.",
      "Helping Boutique Salons Grow Mobile Revenue",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__state-local",
    "route": "/industries/state-local",
    "title": "Provara - City & Metro Hubs",
    "description": "Localized beauty and wellness marketplace networks expanding city by city across urban centers.",
    "headings": [
      "City & Metro",
      "Scaling Local Care in City & Metro Hubs.",
      "Building Trusted Local Networks City by City",
      "Cities Want Effortless Care",
      "Our Strategy for City Expansion",
      "Driving Local Care for Major Metros"
    ]
  },
  {
    "slug": "industries__technology",
    "route": "/industries/technology",
    "title": "Provara - Customer Mobile App",
    "description": "Browse verified pros, book in real time, track arrival via GPS, and pay securely through Provara escrow.",
    "headings": [
      "Mobile App",
      "Elevating Every Mobile App Experience.",
      "Seamless Discovery, Booking & Escrow in One App",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "industries__telecommunications",
    "route": "/industries/telecommunications",
    "title": "Provara - Provider Pro App",
    "description": "Keep more earnings without salon chair rent with Provara's Provider App, smart calendar, and next-day payouts.",
    "headings": [
      "Provider Pro",
      "Elevating Every Mobile Experience.",
      "Empowering Independent Pros with Smart Mobile Tools",
      "Clients Expect Salon Quality",
      "Our Marketplace Impact Today",
      "Driving Personal Care for Modern Lifestyles"
    ]
  },
  {
    "slug": "insights",
    "route": "/insights",
    "title": "Provara - Insights",
    "description": "Stories, guides, and market insights on on-demand beauty, wellness, provider economics, and safe at-home care.",
    "headings": [
      "Insights",
      "Hear Directly From Provara Experts",
      "Ready to Take Control of your Self-Care?"
    ]
  },
  {
    "slug": "privacy-policy",
    "route": "/privacy-policy",
    "title": "Provara - Privacy Policy",
    "description": "Read Provara's Privacy Policy detailing data security, TLS encryption, escrow privacy, and your data rights.",
    "headings": [
      "Privacy Policy",
      "Privacy Policy Information",
      "1. Introduction & Scope",
      "2. Information We Collect",
      "3. How We Use Your Information",
      "4. Legal Basis for Processing (NDPR & GDPR Compliance)"
    ]
  },
  {
    "slug": "services",
    "route": "/services",
    "title": "Provara - Beauty & Wellness Services",
    "description": "Explore vetted at-home hair styling, massage therapy, skincare, nails, makeup, grooming, and bridal care delivered to your door.",
    "headings": [
      "Service Overview",
      "We Bring Quality Care Straight to Your Doorstep",
      "Connecting Customers with Professional Experts for On-Demand Beauty",
      "Professional Experts for Every Phase of Your Personal Care",
      "We Offer a Wide Range of Services to Meet your Needs",
      "Vetted Pros & Escrow Payments Power Effortless Self-Care"
    ]
  },
  {
    "slug": "services__ai-analytics",
    "route": "/services/ai-analytics",
    "title": "Provara - Smart Booking",
    "description": "Discover how Provara's real-time matching, GPS tracking, and escrow flow make booking beauty care effortless.",
    "headings": [
      "Smart Booking",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care Every Visit",
      "See What Our Clients Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__alternative-investments",
    "route": "/services/alternative-investments",
    "title": "Provara - Nails & Manicure",
    "description": "Book vetted nail technicians for luxury manicures, pedicures, and nail artistry in the comfort of your home or hotel.",
    "headings": [
      "Nails & Manicure",
      "Luxury Care At Your Door",
      "Flawless Finish",
      "How Provara Delivers Nail Care To Your Door",
      "Hear From Our Verified Guests",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__audit-assurance",
    "route": "/services/audit-assurance",
    "title": "Provara - Grooming & Care",
    "description": "Licensed mobile barbering and executive grooming delivered directly to your home, office, or hotel.",
    "headings": [
      "Mobile & Grooming",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care To Your Door",
      "See What Our Members Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__consulting",
    "route": "/services/consulting",
    "title": "Provara - Self-Care",
    "description": "Effortless on-demand self-care delivered by vetted, background-checked beauty and wellness specialists.",
    "headings": [
      "Self-Care",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care To Your Door",
      "See What Our Members Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__financial-planing",
    "route": "/services/financial-planing",
    "title": "Provara - Hair & Styling",
    "description": "Book licensed mobile hairstylists for cuts, blowouts, braiding, and event styling at your home, office, or hotel.",
    "headings": [
      "Hair & Styling",
      "Seamless On-Demand Experience",
      "Effortless Hair Styling",
      "How Provara Delivers Salon Styling To Your Door",
      "See What Our Clients Are Saying",
      "You’ll Experience"
    ]
  },
  {
    "slug": "services__insurance-risk-management",
    "route": "/services/insurance-risk-management",
    "title": "Provara - Skincare & Facials",
    "description": "Enjoy licensed at-home facials and aesthetic skincare treatments with upfront pricing and escrow protection.",
    "headings": [
      "Skincare & Facial Treatments",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care Every Visit",
      "See What Our Clients Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__investment-management",
    "route": "/services/investment-management",
    "title": "Provara - Massage Therapy",
    "description": "Book verified massage therapists for relaxation, deep tissue, and therapeutic bodywork delivered straight to your door.",
    "headings": [
      "Massage & Bodywork",
      "Seamless On-Demand Experience",
      "Deep Tension Relief",
      "How Provara Delivers Seamless Care Every Visit",
      "See What Our Clients Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__ma-restructuring",
    "route": "/services/ma-restructuring",
    "title": "Provara - Bridal & Events",
    "description": "Coordinate vetted hairstylists and makeup artists on location for weddings, celebrations, and group bookings.",
    "headings": [
      "Luxury Bridal & Events",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care To Your Door",
      "See What Our Members Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__risk-financial-advisory",
    "route": "/services/risk-financial-advisory",
    "title": "Provara - Body & Recovery",
    "description": "Restorative bodywork and recovery sessions brought directly to your doorstep by licensed therapists.",
    "headings": [
      "Body & Recovery",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care To Your Door",
      "See What Our Members Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "services__tax-services",
    "route": "/services/tax-services",
    "title": "Provara - Makeup & Glam",
    "description": "Book professional makeup artists for bridal, editorial, event, and everyday glam at your preferred location.",
    "headings": [
      "Makeup & Event Glam",
      "Seamless On-Demand Experience",
      "Effortless Self-Care",
      "How Provara Delivers Seamless Care To Your Door",
      "See What Our Members Are Saying",
      "You’ll Know What"
    ]
  },
  {
    "slug": "success-story",
    "route": "/success-story",
    "title": "Provara - Success Stories",
    "description": "See how Provara empowers independent beauty pros, delights busy clients, and elevates hospitality partners.",
    "headings": [
      "Success story",
      "Partnering for Impact",
      "Building a Trusted Beauty Ecosystem",
      "Ready to Take Control of your Self-Care?"
    ]
  },
  {
    "slug": "terms-conditions",
    "route": "/terms-conditions",
    "title": "Provara - Terms & Conditions",
    "description": "Review Provara's Terms & Conditions covering marketplace bookings, escrow payments, vetting, and safety standards.",
    "headings": [
      "Terms & Conditions",
      "1. Agreement to Terms & Conditions",
      "2. Definitions",
      "3. Description of Platform and Relationship of Parties",
      "4. Account Registration & KYC (Know Your Customer)",
      "5. Escrow Payment Services & Fees"
    ]
  },
  {
    "slug": "testimonials",
    "route": "/testimonials",
    "title": "Provara - Testimonials",
    "description": "Read verified feedback from Provara clients and independent beauty and wellness specialists.",
    "headings": [
      "Testimonials",
      "Verified Client Feedback",
      "Real Stories Coming Soon",
      "Building a Trusted Beauty Ecosystem",
      "Ready to Take Control of your Self-Care?"
    ]
  }
];
