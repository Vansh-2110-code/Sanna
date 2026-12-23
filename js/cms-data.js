/**
 * Sanna Innovations — CMS Data Store
 * localStorage-backed dynamic content manager
 * All CRUD operations for: SEO, Blogs, Testimonials, Case Studies, Portfolio
 */

(function () {
  'use strict';

  const KEYS = {
    seo: 'sanna_cms_seo',
    blogs: 'sanna_cms_blogs',
    testimonials: 'sanna_cms_testimonials',
    caseStudies: 'sanna_cms_case_studies',
    portfolio: 'sanna_cms_portfolio',
    pricing: 'sanna_cms_pricing',
    auth: 'sanna_cms_auth',
  };

  /* ============================================================
     HELPERS
  ============================================================ */
  function load(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('localStorage quota exceeded for key', key);
    }
    return true;
  }

  function syncSingleItem(table, action, id, item) {
    if (typeof window === 'undefined') return;
    let url = '/api/db/' + table;
    let method = 'POST';
    if (action === 'update' && id) {
      url += '/' + id;
      method = 'PUT';
    } else if (action === 'delete' && id) {
      url += '/' + id;
      method = 'DELETE';
    }
    const token = sessionStorage.getItem('sanna_auth_token') || '';
    fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: method === 'DELETE' ? null : JSON.stringify({ item: item })
    }).catch(err => console.error('Error syncing single item:', err));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  function nowISO() {
    return new Date().toISOString();
  }

  /* ============================================================
     SEED DATA
  ============================================================ */
  const SEED = {
    seo: {
      'index.html': {
        title: 'Sanna Innovations | One Ecosystem. Endless Possibilities.',
        description: 'Sanna Innovations is a deep-tech enterprise delivering AI-driven solutions, scalable technology, and exceptional digital transformation for businesses worldwide.',
      },
      'solutions.html': {
        title: 'Technology Solutions | Sanna Innovations',
        description: 'Custom software, web & mobile development, ERP systems, enterprise portals and government-grade secure digital platforms built to scale.',
      },
      'astra.html': {
        title: 'Astra AI Suite | Sanna Innovations',
        description: 'Purpose-built AI platforms — Astra Quant, Astra CRM, Astra Flow & Astra Ads — for intelligent trading, sales automation and advertising.',
      },
      'hipapa.html': {
        title: 'Hi Papa Cloud | Sanna Innovations',
        description: 'Enterprise-grade cloud hosting, SSD servers, SSL security, domain management, daily backups, and 24/7 technical support.',
      },
      'digital.html': {
        title: 'Digital Growth | Sanna Innovations',
        description: 'Performance marketing, branding, SEO, social media growth, and creative design driving measurable digital presence for your business.',
      },
      'lab.html': {
        title: 'Innovation Lab R&D | Sanna Innovations',
        description: 'Frontier research in AI/ML, blockchain, advanced trading algorithms and computer vision powering next-generation products.',
      },
      'services.html': {
        title: 'Business Services | Sanna Innovations',
        description: 'End-to-end business services including consulting, digital strategy, managed IT, and enterprise transformation programs.',
      },
      'industries.html': {
        title: 'Industries Served | Sanna Innovations',
        description: 'Tailored solutions for manufacturing, healthcare, education, retail, government, fintech and startups across 6+ global markets.',
      },
      'blog.html': {
        title: 'Insights & Blog | Sanna Innovations',
        description: 'Expert insights, industry trends, AI research, and technology deep-dives from the Sanna Innovations team.',
      },
      'case-studies.html': {
        title: 'Case Studies | Sanna Innovations',
        description: 'Real-world digital transformation success stories — how Sanna Innovations helped enterprises scale, automate, and grow.',
      },
      'portfolio.html': {
        title: 'Portfolio | Sanna Innovations',
        description: 'Explore our portfolio of enterprise software, AI platforms, web applications, and digital transformation projects.',
      },
      'website-design-bangalore.html': {
        title: 'Website Design Company in Bangalore | Custom Web Development | Sanna Innovations',
        description: 'Trusted Bangalore website design and web application company since 2015. Explore live client websites, screenshots, government portals, and measurable SEO & conversion outcomes.',
      },
      'website-design-bangalore': {
        title: 'Website Design Company in Bangalore | Custom Web Development | Sanna Innovations',
        description: 'Trusted Bangalore website design and web application company since 2015. Explore live client websites, screenshots, government portals, and measurable SEO & conversion outcomes.',
      },
    },

    blogs: [
      {
        id: 'blog-seed-1',
        title: 'What is AI-Powered Social Media Automation?',
        slug: 'what-is-ai-powered-social-media-automation',
        category: 'Artificial Intelligence',
        author: 'Astra AI Team',
        excerpt: 'AI-powered social media automation uses machine learning and natural language algorithms to generate multi-format posts, optimize posting times across platforms, analyze audience engagement, and trigger automated lead capture without manual intervention.',
        content: '<p><strong>Direct Answer:</strong> AI-powered social media automation uses machine learning and natural language algorithms to generate multi-format posts, optimize posting times across platforms, analyze audience engagement, and trigger automated lead capture without manual intervention.</p><h2>How Does AI Content Generation Work?</h2><p>Modern platforms like <strong>Astra Flow</strong> synthesize corporate product catalogues, industry news, and user engagement metrics into platform-tailored copy for LinkedIn, X (Twitter), Instagram, and YouTube. Algorithms analyze performance metrics to adjust brand tone and visual layout automatically.</p><h2>Key Benefits for Enterprises</h2><ul><li><strong>70% Reduction in Creation Time:</strong> Automated drafting frees strategy teams for high-level creative execution.</li><li><strong>Multi-Channel Publishing:</strong> Publish across YouTube, Instagram, Facebook, LinkedIn, and X from a single console.</li><li><strong>Intelligent Lead Capture:</strong> Automatically route inbound comments and inquiries into CRM pipelines.</li></ul>',
        coverImage: 'astra_flow_logo_trans.png',
        published: true,
        createdAt: '2026-07-15T10:00:00.000Z'
      },
      {
        id: 'blog-seed-2',
        title: 'How Does Algorithmic Trading Work? A Beginner\'s Guide',
        slug: 'how-does-algorithmic-trading-work',
        category: 'Technology',
        author: 'Quantitative Engineering Group',
        excerpt: 'Algorithmic trading utilizes quantitative mathematical models, historical backtesting, and automated execution engines to execute financial orders at high speeds. Platforms like Astra Quant integrate RandomForest and reinforcement learning.',
        content: '<p><strong>Direct Answer:</strong> Algorithmic trading utilizes quantitative mathematical models, historical backtesting, and automated execution engines to execute financial orders at high speeds. Platforms like Astra Quant integrate RandomForest and reinforcement learning to control risk and maximize yields.</p><h2>What are Quantitative Trading Algorithms?</h2><p>Trading algorithms parse live exchange data streams, order book depth, and market sentiment indicators in milliseconds. They automatically trigger buy/sell decisions when predefined risk parameters, technical indicators, or predictive ML probability thresholds are met.</p><h2>Risk Management in AI Trading</h2><p>Automated execution systems employ dynamic stop-loss levels, portfolio rebalancing rules, and capital allocation limits. Dedicated VPS infrastructure ensures 24/7 uptime and sub-millisecond latency for institutional-grade reliability.</p>',
        coverImage: 'astra_quant_logo_trans.png',
        published: true,
        createdAt: '2026-07-20T10:00:00.000Z'
      },
      {
        id: 'blog-seed-3',
        title: 'Astra Flow vs Buffer vs Hootsuite: Which AI Content Tool is Best in 2026?',
        slug: 'astra-flow-vs-buffer-vs-hootsuite',
        category: 'Artificial Intelligence',
        author: 'Sanna Tech Analysts',
        excerpt: 'Astra Flow distinguishes itself from legacy tools like Buffer and Hootsuite by combining AI content creation, automated image generation, cross-channel smart scheduling, and direct CRM lead integration into a single platform.',
        content: '<p><strong>Direct Answer:</strong> Astra Flow distinguishes itself from legacy tools like Buffer and Hootsuite by combining AI content creation, automated image generation, cross-channel smart scheduling, and direct CRM lead integration into a single platform engineered by Sanna Innovations.</p><h2>Feature Comparison Table</h2><table><thead><tr><th>Feature</th><th>Astra Flow</th><th>Buffer</th><th>Hootsuite</th></tr></thead><tbody><tr><td>AI Content Generation</td><td>Native Multi-Model</td><td>Basic Plugin</td><td>OwlyWriter AI</td></tr><tr><td>Native CRM Integration</td><td>Yes (Astra CRM)</td><td>No</td><td>Third-party app</td></tr><tr><td>Automated Lead Routing</td><td>Built-in</td><td>Manual</td><td>Manual</td></tr></tbody></table>',
        coverImage: 'sanna_logo_new_trans.png',
        published: true,
        createdAt: '2026-07-25T10:00:00.000Z'
      },
      {
        id: 'blog-seed-4',
        title: 'What is an AI-Powered CRM? Benefits and Features Explained',
        slug: 'what-is-an-ai-powered-crm',
        category: 'Digital Marketing',
        author: 'Enterprise CRM Specialists',
        excerpt: 'An AI-powered CRM automatically logs customer interactions, predicts lead conversion probabilities using machine learning, automates email follow-ups, and prioritizes deal pipelines so sales teams focus strictly on high-intent prospects.',
        content: '<p><strong>Direct Answer:</strong> An AI-powered CRM automatically logs customer interactions, predicts lead conversion probabilities using machine learning, automates email follow-ups, and prioritizes deal pipelines so sales teams focus strictly on high-intent prospects.</p><h2>Core Modules of Astra CRM</h2><p>Astra CRM combines automated lead scoring, interaction sentiment tracking, automated contract follow-ups, and revenue forecasting dashboards. Designed by Sanna Innovations for global enterprise scale.</p>',
        coverImage: 'astra_crm_logo_trans.png',
        published: true,
        createdAt: '2026-07-28T10:00:00.000Z'
      },
      {
        id: 'blog-seed-5',
        title: 'How Sanna Innovations Built the Astra AI Ecosystem',
        slug: 'how-sanna-innovations-built-astra-ai-ecosystem',
        category: 'Technology',
        author: 'Sanna Innovations Executive Office',
        excerpt: 'Sanna Innovations, a Bangalore-based technology company founded in 2015, engineered the Astra AI ecosystem to unify quantitative trading (Astra Quant), content automation (Astra Flow), ad campaign optimization (Astra Ads), and smart CRM management.',
        content: '<p><strong>Direct Answer:</strong> Sanna Innovations, a Bangalore-based AI and technology company founded in 2015, engineered the Astra AI ecosystem to unify quantitative trading (Astra Quant), content automation (Astra Flow), ad campaign optimization (Astra Ads), and smart CRM management into an integrated business platform built for growing enterprises across India and global markets.</p>',
        coverImage: 'sanna_ecosystem.png',
        published: true,
        createdAt: '2026-08-01T10:00:00.000Z'
      }
    ],

    testimonials: [
      {
        id: 'proof-klwb-1',
        name: 'Karnataka Labour Welfare Board',
        role: 'Dept. of Labour, Govt. of Karnataka',
        company: 'klwbapps.karnataka.gov.in',
        content: 'Engineered a multi-module education assistance web application (2 use cases, 8 sub-modules) tracking 13,472 registered industries, ₹18 Cr in welfare contributions, 35,785 registered students, and 19,771 applications (9,796 approved).',
        rating: 5,
        avatar: '',
        industry: 'Government',
        liveUrl: 'https://klwbapps.karnataka.gov.in/',
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'proof-galaxypvd-2',
        name: 'Galaxy PVD Coating',
        role: 'Technical SEO, GMB & Content Positioning',
        company: 'Bangalore & India B2B',
        content: 'Resolved technical SEO errors, revamped Google Business Profile, and rebuilt industry content positioning — resulting in Top 1–2 Google rankings for PVD keywords in India & Bangalore, 54K+ organic views, and 43,000 accounts reached.',
        rating: 5,
        avatar: '',
        industry: 'Manufacturing',
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'proof-jalmahal-3',
        name: 'Jal Mahal Resort & Spa',
        role: 'Booking Lead Funnel & Performance Tracking',
        company: 'jalmahalresort.com',
        content: 'Deployed luxury storytelling reels, structured booking funnels, and conversion tracking — reaching 73,690 unique accounts and driving a 2× monthly revenue lift from ₹20,000 in July to ₹40,000 in August.',
        rating: 5,
        avatar: '',
        industry: 'Hospitality',
        liveUrl: 'https://www.jalmahalresort.com/',
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'proof-masscoders-4',
        name: 'Mass Coders',
        role: 'Website Structure, SEO & GMB Optimization',
        company: 'EdTech & Tech Training',
        content: 'Built digital presence from scratch by restructuring the website, fixing Google Business Profile local discovery, and launching educational reels — generating 3.2L+ total views, 2.4L accounts reached, and 71 student enquiries.',
        rating: 5,
        avatar: '',
        industry: 'Education',
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'proof-srilalitha-5',
        name: 'Sri Lalitha Tours & Travels',
        role: 'Corporate Mobility Website · 280+ Fleet',
        company: 'srilalithatours.in · Bengaluru',
        content: 'Designed and launched a responsive corporate bus transportation portal for a Bengaluru fleet operator managing 280+ vehicles since 2018, structured for high-volume enterprise travel inquiries.',
        rating: 5,
        avatar: '',
        industry: 'Transport',
        liveUrl: 'https://www.srilalithatours.in/',
        createdAt: '2026-07-19T14:00:38.078Z',
      },
    ],

    caseStudies: [
      {
        id: 'cs-klwb-1',
        title: 'Education Assistance Portal — Karnataka Labour Welfare Board',
        client: 'Karnataka Labour Welfare Board (Dept. of Labour, Govt. of Karnataka)',
        industry: 'Government',
        challenge: 'The Board needed a structured, auditable web application to manage welfare fund contributions from thousands of registered industries across Karnataka and process high-volume student education assistance applications.',
        solution: 'Engineered a full-stack web application covering 2 core use cases and 8 specialized sub-modules at klwbapps.karnataka.gov.in — unifying industry contribution tracking, student registration, and multi-stage application approval workflows.',
        results: [
          '13,472 registered industries tracked on the platform',
          '₹18 Cr in welfare fund contributions recorded',
          '35,785 total students registered across Karnataka',
          '19,771 applications received with 9,796 approved'
        ],
        image: 'portfolio_klwb.png',
        liveUrl: 'https://klwbapps.karnataka.gov.in/',
        tags: ['Web Application', '8 Sub-Modules', 'Government of Karnataka', 'Public Portal'],
        featured: true,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'cs-galaxypvd-2',
        title: 'Technical SEO & B2B Authority Revival — Galaxy PVD Coating',
        client: 'Galaxy PVD Coating',
        industry: 'Manufacturing',
        challenge: 'Galaxy PVD Coating suffered from an inactive social presence, poor website SEO structure, low Google rankings, and weak B2B brand authority in a competitive stainless-steel coating market.',
        solution: 'Executed a complete technical SEO audit and fix, optimized Google My Business for local discovery, repositioned content around luxury industrial durability, and launched educational PVD product reels.',
        results: [
          'Ranked Top 1–2 on Google for PVD-related keywords in India & Bangalore',
          '54,000+ organic views generated across content channels',
          '43,000 accounts reached without heavy ad spend',
          'Improved website visibility and B2B buyer discovery'
        ],
        image: '',
        tags: ['Technical SEO', 'GMB Optimization', 'B2B Manufacturing', 'Bangalore'],
        featured: true,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'cs-jalmahal-3',
        title: 'Hospitality Funnel & 2× Booking Lift — Jal Mahal Resort & Spa',
        client: 'Jal Mahal Resort & Spa (Mysuru)',
        industry: 'Hospitality',
        challenge: 'Low digital visibility, no short-form video strategy, and difficulty converting social media reach into measurable resort room and event bookings.',
        solution: 'Launched a luxury storytelling reels strategy paired with a dedicated booking lead funnel, festival/offer campaigns, and end-to-end performance tracking connected to jalmahalresort.com.',
        results: [
          '2× monthly revenue lift in 1 month (₹20,000 in July → ₹40,000 in August)',
          '73,690 unique user accounts reached',
          'Qualified hospitality lead generation & verified closures',
          'Repeatable reels-to-booking acquisition funnel established'
        ],
        image: '',
        liveUrl: 'https://www.jalmahalresort.com/',
        tags: ['Lead Funnel', 'Reels Marketing', 'Hospitality', 'Performance Tracking'],
        featured: true,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'cs-masscoders-4',
        title: 'Zero-to-One Digital Presence & GMB Overhaul — Mass Coders',
        client: 'Mass Coders',
        industry: 'Education',
        challenge: 'Started with virtually zero digital presence, poor website SEO structure, an incomplete Google My Business profile limiting local discovery, and inconsistent ad efforts.',
        solution: 'Restructured the website for search visibility, corrected and optimized Google My Business for local search & student reviews, and launched targeted Instagram educational content.',
        results: [
          '3.2L+ (320,000+) total content views achieved',
          '2.4L (240,000) accounts reached',
          '71 direct student enquiries generated',
          '135 organic followers gained & active local GMB visibility'
        ],
        image: '',
        tags: ['Website SEO', 'GMB Optimization', 'EdTech', 'Instagram Growth'],
        featured: false,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'cs-rainbowpvd-5',
        title: 'Technical SEO & Social Foundation — Rainbow PVD Coating',
        client: 'Rainbow PVD Coating',
        industry: 'Manufacturing',
        challenge: 'No active digital presence, weak website SEO & keyword visibility, inactive Google My Business profile, and low brand awareness in the architectural & industrial PVD sector.',
        solution: 'Optimized website technical SEO and blogs, activated Google My Business for local search discovery, and launched product-focused reels and social media pages.',
        results: [
          '42,000+ social views and 30,000+ accounts reached',
          '180 organic followers built from zero',
          'GMB activated and live for local B2B discovery',
          'Strengthened SEO foundation ready for paid lead scaling'
        ],
        image: '',
        tags: ['Technical SEO', 'GMB', 'Social Launch', 'Manufacturing'],
        featured: false,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
      {
        id: 'cs-srilalitha-6',
        title: 'Corporate Fleet Web Platform — Sri Lalitha Tours & Travels',
        client: 'Sri Lalitha Tours & Travels (Bengaluru)',
        industry: 'Transport',
        challenge: 'Needed a credible, fast digital storefront reflecting a 280+ vehicle corporate transportation fleet serving Bangalore enterprises since 2018.',
        solution: 'Designed and developed a responsive web platform at srilalithatours.in highlighting fleet scale, operational discipline, gallery proof, and instant corporate inquiry CTAs.',
        results: [
          'Digital showcase representing 280+ corporate fleet vehicles',
          'Direct call and corporate mobility inquiry conversion flow',
          'Mobile-first responsive experience across desktop, tablet & phone'
        ],
        image: 'portfolio_srilalitha.png',
        liveUrl: 'https://www.srilalithatours.in/',
        tags: ['Website Design', 'Bangalore', 'Corporate Mobility', 'Responsive UI'],
        featured: false,
        createdAt: '2026-07-19T14:00:38.078Z',
      },
    ],

    portfolio: [
      {
        id: 'branding-seed-1',
        type: 'branding',
        title: 'Sanna Innovations & Astra AI Suite Brand Identity',
        category: 'Branding',
        client: 'Sanna Corporate',
        description: 'Complete corporate visual identity system, vector logotypes, color palettes, and digital brand collateral for Sanna Innovations and the Astra AI product suite.',
        image: 'sanna_logo_new_trans.png',
        images: [
          'sanna_logo_new_trans.png',
          'ASTRA LOGO.png',
          'astra_crm_logo_trans.png',
          'astra_flow_logo_trans.png',
          'astra_ads_logo_trans.png',
          'astra_quant_logo_trans.png',
          'sanna_logo_golden_New.png'
        ],
        logoTitles: {
          'sanna_logo_new_trans.png': 'Sanna Innovations Corporate Identity',
          'ASTRA LOGO.png': 'Astra AI Suite Master Emblem',
          'astra_crm_logo_trans.png': 'Astra CRM Product Logo',
          'astra_flow_logo_trans.png': 'Astra Flow Product Logo',
          'astra_ads_logo_trans.png': 'Astra Ads Product Logo',
          'astra_quant_logo_trans.png': 'Astra Quant Product Logo',
          'sanna_logo_golden_New.png': 'Sanna Innovations Anniversary Crest'
        },
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: 'website-seed-1',
        type: 'website',
        title: 'Astra AI Suite Official Portal',
        category: 'Websites',
        client: 'Sanna Enterprise',
        description: 'High-conversion web platform showcasing Astra AI modules, real-time trading metrics, interactive demos, and automated CRM integrations.',
        image: 'astra_logo_cropped.png',
        images: ['astra_logo_cropped.png'],
        liveUrl: 'astra.html',
        techStack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js'],
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: 'website-seed-2',
        type: 'website',
        title: 'Hi Papa Cloud Infrastructure Portal',
        category: 'Websites',
        client: 'Hi Papa Cloud Services',
        description: 'Enterprise cloud hosting portal featuring interactive server configurators, domain management, SSL provisioning, and SSD pricing calculators.',
        image: 'sanna_ecosystem.png',
        images: ['sanna_ecosystem.png'],
        liveUrl: 'hipapa.html',
        techStack: ['JavaScript', 'CSS Grid', 'Cloud Hosting'],
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: 'website-seed-3',
        type: 'website',
        title: 'ALIS Technology — Intelligent IT, Cybersecurity & AI',
        category: 'Websites',
        client: 'ALIS Technology (Chicago · New York)',
        description: 'Enterprise IT, cybersecurity, generative AI, and modern cloud infrastructure solutions portal for healthcare, education, sports venues, and global enterprises.',
        image: 'portfolio_alis.png',
        images: ['portfolio_alis.png'],
        liveUrl: 'https://alistechnology.com/',
        techStack: ['HTML5', 'CSS3'],
        featured: false,
        createdAt: '2026-09-17T10:00:00.000Z',
      },
      {
        id: 'website-seed-4',
        type: 'website',
        title: 'IVRAN Infotech — Structural Steel Detailing',
        category: 'Websites',
        client: 'IVRAN Infotech LLP',
        description: 'Engineering excellence portal providing professional structural steel detailing services, advanced 3D modeling, shop drawings, connection details, and plate works for global fabricators.',
        image: 'portfolio_ivran.png',
        images: ['portfolio_ivran.png'],
        liveUrl: 'https://ivraninfotech.com/',
        techStack: ['HTML5', 'PHP'],
        featured: false,
        createdAt: '2026-09-17T10:01:00.000Z',
      },
      {
        id: 'website-seed-5',
        type: 'website',
        title: 'Vishal Infinity — Residential Layouts & Farmlands',
        category: 'Websites',
        client: 'Vishal Infinity Developers',
        description: 'Real estate and land development showcase portal for high-value residential layouts, gated communities, and farmland investments in Bangalore.',
        image: 'portfolio_vishal.png',
        images: ['portfolio_vishal.png'],
        liveUrl: 'https://vishalinfinity.com/',
        techStack: ['HTML5', 'PHP'],
        featured: false,
        createdAt: '2026-09-17T10:02:00.000Z',
      },
      {
        id: 'website-seed-6',
        type: 'website',
        title: 'Myscira Naturals — 100% Organic Luxury Soaps',
        category: 'Websites',
        client: 'Myscira Naturals',
        description: 'Brand showcase and e-commerce portal for handcrafted 100% organic luxury soaps, deep detox skincare, and herbal bath essentials.',
        image: 'portfolio_myscira.png',
        images: ['portfolio_myscira.png'],
        liveUrl: 'https://myscira.in/',
        techStack: ['WordPress'],
        featured: false,
        createdAt: '2026-09-17T10:03:00.000Z',
      },
      {
        id: 'website-seed-7',
        type: 'website',
        title: 'Mentem Legal — Advocates & Legal Consultants',
        category: 'Websites',
        client: 'Mentem Legal',
        description: 'Corporate and litigation legal practice portal delivering personalized legal services, commercial dispute resolutions, and advisory across industries.',
        image: 'portfolio_mentem.png',
        images: ['portfolio_mentem.png'],
        liveUrl: 'https://mentemlegal.com/',
        techStack: ['WordPress'],
        featured: false,
        createdAt: '2026-09-17T10:04:00.000Z',
      },
      {
        id: 'website-seed-9',
        type: 'website',
        title: 'Galaxy Inn — Where Comfort Meets Cuisine',
        category: 'Websites',
        client: 'Galaxy Inn Hospitality',
        description: 'Boutique hotel and fine dining web portal featuring room accommodations, event bookings, amenities showcase, and guest reservation system.',
        image: 'portfolio_galaxyinn.png',
        images: ['portfolio_galaxyinn.png'],
        liveUrl: 'https://galaxyinn.co.in/',
        techStack: ['WordPress'],
        featured: false,
        createdAt: '2026-09-17T10:06:00.000Z',
      },
      {
        id: 'website-seed-10',
        type: 'website',
        title: 'Karnataka Labour Welfare Board — Education Assistance Portal',
        category: 'Websites',
        client: 'Department of Labour, Govt. of Karnataka',
        description: 'Government web application (2 use cases, 8 sub-modules) supporting 13,472 registered industries, ₹18 Cr welfare contributions, and 35,785 registered students.',
        image: 'portfolio_klwb.png',
        images: ['portfolio_klwb.png'],
        liveUrl: 'https://klwbapps.karnataka.gov.in/',
        techStack: ['Web Application', '8 Sub-Modules', 'Public Sector'],
        featured: true,
        createdAt: '2026-09-17T10:07:00.000Z',
      },
      {
        id: 'website-seed-11',
        type: 'website',
        title: 'Sri Lalitha Tours & Travels — Corporate Mobility',
        category: 'Websites',
        client: 'Sri Lalitha Tours & Travels (Bengaluru)',
        description: 'Responsive corporate bus transportation website representing a 280+ vehicle fleet serving Bengaluru enterprises since 2018.',
        image: 'portfolio_srilalitha.png',
        images: ['portfolio_srilalitha.png'],
        liveUrl: 'https://www.srilalithatours.in/',
        techStack: ['HTML5', 'CSS3', 'Responsive Web'],
        featured: false,
        createdAt: '2026-09-17T10:08:00.000Z',
      },
      {
        id: 'website-seed-12',
        type: 'website',
        title: 'Artikel Inox — Commercial Kitchen Equipment',
        category: 'Websites',
        client: 'Artikel Inox',
        description: 'Corporate website paired with a 60-page product catalogue and 26-page company profile for commercial stainless steel catering equipment.',
        image: 'portfolio_artikelinox.png',
        images: ['portfolio_artikelinox.png'],
        liveUrl: 'https://www.artikelinox.com/',
        techStack: ['HTML5', 'CSS3', 'B2B Catalogue'],
        featured: false,
        createdAt: '2026-09-17T10:09:00.000Z',
      },
      {
        id: 'brochure-seed-3',
        type: 'brochure',
        title: 'Sanna Creative Portfolio — 10 Years Anniversary',
        category: 'Brochures',
        client: 'Sanna Innovations',
        description: 'Commemorative 10-Year Anniversary Creative Portfolio featuring 84 pages of brand identity systems, corporate catalogues, packaging designs, enterprise web applications, and digital marketing growth case studies.',
        image: 'sanna_creative_portfolio_cover.png',
        images: ['sanna_creative_portfolio_cover.png'],
        fileUrl: 'Sanna_Creative_Portfolio.pdf',
        fileName: 'Sanna Creative Portfolio - 10 Years Anniversary.pdf',
        fileSize: '8.8 MB · 84 Pages',
        featured: true,
        createdAt: '2026-09-16T10:00:00.000Z',
      },
      {
        id: 'brochure-seed-1',
        type: 'brochure',
        title: 'Sanna Innovations Corporate Profile 2026',
        category: 'Brochures',
        client: 'Sanna Corporate',
        description: 'Comprehensive 2026 corporate overview detailing company capabilities, deep-tech AI research, software engineering services, cloud hosting, and client success stories.',
        image: 'sanna_corporate_profile_cover.png',
        images: ['sanna_corporate_profile_cover.png'],
        fileUrl: 'Sanna_Corporate_Profile.pdf',
        fileName: 'Sanna Corporate Profile 2026.pdf',
        fileSize: '3.5 MB · 18 Pages',
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: 'brochure-seed-2',
        type: 'brochure',
        title: 'Sanna Innovations Official Company Brochure',
        category: 'Brochures',
        client: 'Sanna Innovations',
        description: 'Official corporate services brochure detailing Web Design & Development, Enterprise Cloud Hosting, Graphic Design, Digital Marketing, and Mobile App Engineering.',
        image: 'sanna_brochure_cover.png',
        images: ['sanna_brochure_cover.png'],
        fileUrl: 'SANNA_Brochure_Updated.pdf',
        fileName: 'Sanna Innovations Company Brochure.pdf',
        fileSize: '3.2 MB · 4 Pages',
        featured: true,
        createdAt: nowISO(),
      },
    ],
    pricing: {
      starter: { monthly: '799', annual: '639' },
      pro: { monthly: '2,499', annual: '1,999' },
      enterprise: { monthly: 'Custom', annual: 'Custom' }
    }
  };

  const LEGACY_FAKE_CLIENTS = [
    'Apex Manufacturing Ltd.',
    'NexHealth Diagnostics',
    'RetailEdge Group',
    'EduFuture Academy',
    'FinWave Capital',
    'Rajesh Menon',
    'Priya Sharma',
    'Arjun Kapoor',
    'Dr. Sunita Rao',
    'Vikram Iyer'
  ];

  function isLegacyPlaceholder(item) {
    if (!item) return true;
    return LEGACY_FAKE_CLIENTS.includes(item.name) || LEGACY_FAKE_CLIENTS.includes(item.company) || LEGACY_FAKE_CLIENTS.includes(item.client);
  }

  /* ============================================================
     INIT — Seed default data if localStorage is empty
  ============================================================ */
  function init() {
    if (!load(KEYS.seo)) save(KEYS.seo, SEED.seo);
    
    const existingBlogs = load(KEYS.blogs);
    if (!existingBlogs || !existingBlogs.length) {
      save(KEYS.blogs, SEED.blogs);
    } else if (Array.isArray(existingBlogs)) {
      const blogMap = new Map();
      SEED.blogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
      existingBlogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
      save(KEYS.blogs, Array.from(blogMap.values()));
    }

    const existingTestimonials = load(KEYS.testimonials);
    const cleanTestimonials = Array.isArray(existingTestimonials) ? existingTestimonials.filter(t => !isLegacyPlaceholder(t)) : [];
    save(KEYS.testimonials, cleanTestimonials.length ? cleanTestimonials : SEED.testimonials);

    const existingCaseStudies = load(KEYS.caseStudies);
    const cleanCaseStudies = Array.isArray(existingCaseStudies) ? existingCaseStudies.filter(c => !isLegacyPlaceholder(c)) : [];
    save(KEYS.caseStudies, cleanCaseStudies.length ? cleanCaseStudies : SEED.caseStudies);
    
    const existingPortfolio = load(KEYS.portfolio);
    if (!existingPortfolio || !existingPortfolio.length) {
      save(KEYS.portfolio, SEED.portfolio);
    } else if (Array.isArray(existingPortfolio)) {
      const portMap = new Map();
      SEED.portfolio.forEach(p => { if (p && p.id) portMap.set(p.id, p); });
      existingPortfolio.forEach(p => {
        if (p && p.id && !p.id.includes('seed-') && p.id !== 'website-seed-8' && !(p.title && p.title.includes('Manjunath'))) {
          portMap.set(p.id, p);
        }
      });
      save(KEYS.portfolio, Array.from(portMap.values()));
    }

    if (!load(KEYS.pricing)) save(KEYS.pricing, SEED.pricing);
  }

  /* ============================================================
     AUTH
  ============================================================ */
  const auth = {
    async login(password) {
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const data = await res.json();
        if (data.success && data.token) {
          sessionStorage.setItem('sanna_auth_token', data.token);
          save(KEYS.auth, { loggedIn: true, ts: nowISO() });
          return true;
        }
        return false;
      } catch (err) {
        console.error('Login request failed:', err);
        return false;
      }
    },
    getToken() {
      return sessionStorage.getItem('sanna_auth_token') || '';
    },
    logout() {
      sessionStorage.removeItem('sanna_auth_token');
      localStorage.removeItem(KEYS.auth);
    },
    isLoggedIn() {
      const s = load(KEYS.auth);
      const token = sessionStorage.getItem('sanna_auth_token');
      return !!(s && s.loggedIn && token);
    },
    requireAuth() {
      if (!this.isLoggedIn()) {
        window.location.href = '../admin/index.html';
      }
    },
  };

  /* ============================================================
     SEO MODULE
  ============================================================ */
  const seo = {
    getAll() {
      return load(KEYS.seo) || {};
    },
    getPage(page) {
      const all = this.getAll();
      return all[page] || { title: '', description: '' };
    },
    setPage(page, title, description) {
      const all = this.getAll();
      all[page] = { title, description };
      save(KEYS.seo, all);
    },
    getCurrentPageKey() {
      const path = window.location.pathname;
      const file = path.split('/').pop() || 'index.html';
      return file || 'index.html';
    },
    injectCurrentPage() {
      const pageKey = this.getCurrentPageKey();
      const data = this.getPage(pageKey);
      if (data.title) {
        document.title = data.title;
      }
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      if (data.description) {
        metaDesc.content = data.description;
      }
    },
  };

  const DUMMY_TITLES = [
    'How AI is Reshaping Enterprise Decision-Making in 2026',
    'Building Scalable SaaS Architecture: Lessons from 200+ Deployments',
    'Digital Growth Playbook: How Indian SMEs Can Win Online in 2026'
  ];

  /* ============================================================
     BLOGS MODULE
  ============================================================ */
  const blogs = {
    list() {
      const items = load(KEYS.blogs) || [];
      return items.filter(b => b && b.title && !DUMMY_TITLES.includes(b.title));
    },
    published() {
      return this.list().filter(b => b.published !== false && b.published !== 'false' && b.published !== 0);
    },
    get(id) {
      return this.list().find(b => b.id === id) || null;
    },
    getBySlug(slug) {
      return this.list().find(b => b.slug === slug) || null;
    },
    create(data) {
      const items = this.list();
      const item = { id: uid(), createdAt: nowISO(), updatedAt: nowISO(), published: true, ...data };
      items.unshift(item);
      save(KEYS.blogs, items);
      syncSingleItem('blogs', 'create', item.id, item);
      return item;
    },
    update(id, data) {
      const items = this.list();
      const idx = items.findIndex(b => b.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...data, updatedAt: nowISO() };
      save(KEYS.blogs, items);
      syncSingleItem('blogs', 'update', id, items[idx]);
      return items[idx];
    },
    delete(id) {
      const items = this.list().filter(b => b.id !== id);
      save(KEYS.blogs, items);
      syncSingleItem('blogs', 'delete', id);
    },
    categories() {
      const cats = [...new Set(this.list().map(b => b.category).filter(Boolean))];
      return cats;
    },
  };

  /* ============================================================
     TESTIMONIALS MODULE
  ============================================================ */
  const testimonials = {
    list() {
      return load(KEYS.testimonials) || [];
    },
    get(id) {
      return this.list().find(t => t.id === id) || null;
    },
    create(data) {
      const items = this.list();
      const item = { id: uid(), createdAt: nowISO(), rating: 5, ...data };
      items.unshift(item);
      save(KEYS.testimonials, items);
      syncSingleItem('testimonials', 'create', item.id, item);
      return item;
    },
    update(id, data) {
      const items = this.list();
      const idx = items.findIndex(t => t.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...data };
      save(KEYS.testimonials, items);
      syncSingleItem('testimonials', 'update', id, items[idx]);
      return items[idx];
    },
    delete(id) {
      const items = this.list().filter(t => t.id !== id);
      save(KEYS.testimonials, items);
      syncSingleItem('testimonials', 'delete', id);
    },
  };

  /* ============================================================
     CASE STUDIES MODULE
  ============================================================ */
  const caseStudies = {
    list() {
      return load(KEYS.caseStudies) || [];
    },
    get(id) {
      return this.list().find(c => c.id === id) || null;
    },
    create(data) {
      const items = this.list();
      const item = { id: uid(), createdAt: nowISO(), featured: false, results: [], tags: [], ...data };
      items.unshift(item);
      save(KEYS.caseStudies, items);
      syncSingleItem('caseStudies', 'create', item.id, item);
      return item;
    },
    update(id, data) {
      const items = this.list();
      const idx = items.findIndex(c => c.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...data };
      save(KEYS.caseStudies, items);
      syncSingleItem('caseStudies', 'update', id, items[idx]);
      return items[idx];
    },
    delete(id) {
      const items = this.list().filter(c => c.id !== id);
      save(KEYS.caseStudies, items);
      syncSingleItem('caseStudies', 'delete', id);
    },
    industries() {
      return [...new Set(this.list().map(c => c.industry).filter(Boolean))];
    },
  };

  /* ============================================================
     PORTFOLIO MODULE
  ============================================================ */
  const portfolio = {
    list(filter) {
      const items = (load(KEYS.portfolio) || []).filter(p => p && p.id !== 'website-seed-8' && !(p.title && p.title.includes('Manjunath')));
      if (!filter || filter === 'all') return items;
      const lower = filter.toLowerCase();
      return items.filter(p => (p.type && p.type.toLowerCase() === lower) || (p.category && p.category.toLowerCase() === lower));
    },
    get(id) {
      return this.list().find(p => p.id === id) || null;
    },
    create(data) {
      const items = this.list();
      const item = { id: uid(), createdAt: nowISO(), featured: false, techStack: [], ...data };
      items.unshift(item);
      save(KEYS.portfolio, items);
      syncSingleItem('portfolio', 'create', item.id, item);
      return item;
    },
    update(id, data) {
      const items = this.list();
      const idx = items.findIndex(p => p.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...data };
      save(KEYS.portfolio, items);
      syncSingleItem('portfolio', 'update', id, items[idx]);
      return items[idx];
    },
    delete(id) {
      const items = this.list().filter(p => p.id !== id);
      save(KEYS.portfolio, items);
      syncSingleItem('portfolio', 'delete', id);
    },
    categories() {
      return [...new Set(this.list().map(p => p.category).filter(Boolean))];
    },
  };

  /* ============================================================
     PRICING MODULE
  ============================================================ */
  const pricing = {
    get() {
      return load(KEYS.pricing) || SEED.pricing;
    },
    update(data) {
      save(KEYS.pricing, data);
      return data;
    }
  };

  function loadFromServer() {
    fetch('/api/all-data')
      .then(res => {
        if (!res.ok) return fetch('/js/cms-data.json').then(r => r.json());
        return res.json();
      })
      .then(data => {
        if (data.seo) localStorage.setItem(KEYS.seo, JSON.stringify(data.seo));
        
        // Smart merge for blogs: preserve any blogs created in localStorage while incorporating server & seed blogs
        const localRaw = localStorage.getItem(KEYS.blogs);
        let localBlogs = [];
        try { localBlogs = localRaw ? JSON.parse(localRaw) : []; } catch(e){}
        
        const blogMap = new Map();
        // 1. Seed blogs
        SEED.blogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
        // 2. Server DB blogs
        if (data.blogs && Array.isArray(data.blogs)) {
          data.blogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
        }
        // 3. User's local blogs
        if (Array.isArray(localBlogs)) {
          localBlogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
        }
        
        const cleanBlogs = Array.from(blogMap.values()).filter(b => !DUMMY_TITLES.includes(b.title));
        localStorage.setItem(KEYS.blogs, JSON.stringify(cleanBlogs));

        if (data.testimonials && Array.isArray(data.testimonials)) {
          const validTestimonials = data.testimonials.filter(t => !isLegacyPlaceholder(t));
          localStorage.setItem(KEYS.testimonials, JSON.stringify(validTestimonials.length ? validTestimonials : SEED.testimonials));
        }
        if (data.caseStudies && Array.isArray(data.caseStudies)) {
          const validCaseStudies = data.caseStudies.filter(c => !isLegacyPlaceholder(c));
          localStorage.setItem(KEYS.caseStudies, JSON.stringify(validCaseStudies.length ? validCaseStudies : SEED.caseStudies));
        }
        
        // Smart merge for portfolio
        const localPortRaw = localStorage.getItem(KEYS.portfolio);
        let localPort = [];
        try { localPort = localPortRaw ? JSON.parse(localPortRaw) : []; } catch(e){}
        const portMap = new Map();
        SEED.portfolio.forEach(p => { if (p && p.id && p.id !== 'website-seed-8' && !(p.title && p.title.includes('Manjunath'))) portMap.set(p.id, p); });
        if (data.portfolio && Array.isArray(data.portfolio)) {
          data.portfolio.forEach(p => {
            if (p && p.id && p.id !== 'website-seed-8' && !(p.title && p.title.includes('Manjunath'))) {
              portMap.set(p.id, p);
            }
          });
        }
        if (Array.isArray(localPort)) {
          localPort.forEach(p => {
            if (p && p.id && !p.id.includes('seed-') && p.id !== 'website-seed-8' && !(p.title && p.title.includes('Manjunath'))) {
              portMap.set(p.id, p);
            }
          });
        }
        localStorage.setItem(KEYS.portfolio, JSON.stringify(Array.from(portMap.values())));

        if (data.pricing) localStorage.setItem(KEYS.pricing, JSON.stringify(data.pricing));
        
        // Notify page scripts to re-render
        document.dispatchEvent(new CustomEvent('cms-loaded', { detail: { ...data, blogs: cleanBlogs } }));
      })
      .catch(err => {
        console.warn('Could not sync CMS data from server DB, using local cache / fallbacks:', err);
        const rawBlogs = localStorage.getItem(KEYS.blogs);
        let currentBlogs = SEED.blogs;
        if (rawBlogs) {
          try {
            const parsed = JSON.parse(rawBlogs);
            if (Array.isArray(parsed) && parsed.length > 0) currentBlogs = parsed;
          } catch(e) {}
        }
        const clean = currentBlogs.filter(b => !DUMMY_TITLES.includes(b.title));
        localStorage.setItem(KEYS.blogs, JSON.stringify(clean));
        document.dispatchEvent(new CustomEvent('cms-loaded', { detail: null }));
      });
  }

  function syncAllToServer() {
    const keys = [KEYS.seo, KEYS.blogs, KEYS.testimonials, KEYS.caseStudies, KEYS.portfolio, KEYS.pricing];
    const promises = keys.map(k => {
      const data = load(k);
      if (data) {
        return fetch('/api/cms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: k, data: data, password: 'sanna2026' })
        }).catch(err => console.error('Error syncing', k, err));
      }
      return Promise.resolve();
    });
    return Promise.all(promises);
  }

  /* ============================================================
     EXPOSE GLOBAL
  ============================================================ */
  init();
  loadFromServer();

  window.SannaCMS = { auth, seo, blogs, testimonials, caseStudies, portfolio, pricing, syncAllToServer };

})();
