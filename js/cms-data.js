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
        description: 'Tailored solutions for manufacturing, healthcare, education, retail, government, fintech and startups across 12+ countries.',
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
        content: '<p><strong>Direct Answer:</strong> Sanna Innovations, a Bangalore-based AI and technology company founded in 2015, engineered the Astra AI ecosystem to unify quantitative trading (Astra Quant), content automation (Astra Flow), ad campaign optimization (Astra Ads), and smart CRM management into an integrated business platform serving 500+ enterprises globally.</p>',
        coverImage: 'sanna_ecosystem.png',
        published: true,
        createdAt: '2026-08-01T10:00:00.000Z'
      }
    ],

    testimonials: [
      {
        id: uid(),
        name: 'Rajesh Menon',
        role: 'Chief Technology Officer',
        company: 'Apex Manufacturing Ltd.',
        content: 'Sanna Innovations completely transformed our production ERP. What used to be a 3-day monthly reporting cycle now runs in under 4 hours — fully automated. The team\'s architectural rigor and attention to business outcomes is unlike any vendor we\'ve worked with before.',
        rating: 5,
        avatar: '',
        industry: 'Manufacturing',
        createdAt: nowISO(),
      },
      {
        id: uid(),
        name: 'Priya Sharma',
        role: 'CEO',
        company: 'NexHealth Diagnostics',
        content: 'The AI-powered patient engagement platform they built for us has been a game-changer. Patient retention improved by 34% in the first quarter, and our clinical teams spend less time on admin and more time on care. Truly a strategic technology partner.',
        rating: 5,
        avatar: '',
        industry: 'Healthcare',
        createdAt: nowISO(),
      },
      {
        id: uid(),
        name: 'Arjun Kapoor',
        role: 'VP Digital Strategy',
        company: 'RetailEdge Group',
        content: 'We launched our entire omnichannel retail platform — 50,000 SKUs, 12 distribution centers — in just 8 weeks. The Sanna team delivered on an impossibly tight deadline without compromising quality. Their Astra CRM integration alone doubled our sales team productivity.',
        rating: 5,
        avatar: '',
        industry: 'Retail',
        createdAt: nowISO(),
      },
      {
        id: uid(),
        name: 'Dr. Sunita Rao',
        role: 'Director, Digital Initiatives',
        company: 'EduFuture Academy',
        content: 'From a static website to a full-featured LMS serving 80,000 students in under 3 months. The scalability and uptime have been impeccable — zero downtime during our peak exam season. Sanna\'s cloud infrastructure (via Hi Papa) gave us confidence we couldn\'t find elsewhere.',
        rating: 5,
        avatar: '',
        industry: 'Education',
        createdAt: nowISO(),
      },
      {
        id: uid(),
        name: 'Vikram Iyer',
        role: 'Founder & Managing Director',
        company: 'FinWave Capital',
        content: 'Astra Quant gave our trading desk a genuine edge. The AI-driven signal generation and risk management layer processed 2.4 million data points per second during live market hours. Our risk-adjusted returns improved by 22% in the first trading quarter post-deployment.',
        rating: 5,
        avatar: '',
        industry: 'Fintech',
        createdAt: nowISO(),
      },
    ],

    caseStudies: [
      {
        id: uid(),
        title: 'AI-Powered ERP Transformation for Apex Manufacturing',
        client: 'Apex Manufacturing Ltd.',
        industry: 'Manufacturing',
        challenge: 'Apex operated across 8 plants with siloed data systems — no unified visibility into production, inventory, or financials. Monthly reporting took 3 days and was riddled with reconciliation errors.',
        solution: 'We architected a cloud-native ERP platform with real-time data pipelines connecting all 8 plants. AI modules automated demand forecasting, predictive maintenance scheduling, and financial reconciliation. A unified executive dashboard gave leadership live operational intelligence.',
        results: ['Reporting cycle reduced from 72 hours to 4 hours', 'Inventory carrying costs reduced by 28%', 'Machine downtime reduced by 41% through predictive maintenance', 'ERP adoption rate: 98% across 1,200 users within 60 days'],
        image: '',
        tags: ['ERP', 'AI', 'Manufacturing', 'Cloud', 'Automation'],
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: uid(),
        title: 'Patient Engagement Platform — NexHealth Diagnostics',
        client: 'NexHealth Diagnostics',
        industry: 'Healthcare',
        challenge: 'NexHealth struggled with patient no-shows (28% rate), poor follow-up compliance, and fragmented patient records across 14 diagnostic centers. Manual appointment reminders consumed 3 FTEs daily.',
        solution: 'Built an AI-powered patient engagement platform with automated appointment reminders (WhatsApp + SMS + Email), intelligent rescheduling, and a unified health record portal. Integrated with their existing LIMS for seamless lab result delivery.',
        results: ['Patient no-show rate reduced from 28% to 9%', 'Patient retention increased by 34%', '3 FTEs redeployed to clinical roles', 'Lab result delivery time cut from 48 hours to real-time'],
        image: '',
        tags: ['Healthcare', 'AI', 'Patient Engagement', 'WhatsApp', 'Automation'],
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: uid(),
        title: 'Omnichannel Retail Platform — RetailEdge Group',
        client: 'RetailEdge Group',
        industry: 'Retail',
        challenge: 'RetailEdge needed to launch a complete omnichannel commerce platform — covering 50,000+ SKUs, 12 distribution centers, and 300+ retail points — within an 8-week deadline ahead of the festive season.',
        solution: 'Deployed a modular e-commerce + inventory + CRM platform using microservices architecture. Astra CRM integration gave the sales team a 360° customer view. Real-time inventory sync across all channels prevented oversell and stockout scenarios.',
        results: ['Full platform live in 8 weeks, ahead of schedule', 'Sales team productivity doubled via Astra CRM', 'Zero oversell incidents during peak festive season (1.2M orders)', 'Avg. order fulfillment time reduced by 37%'],
        image: '',
        tags: ['Retail', 'E-commerce', 'CRM', 'Omnichannel', 'Inventory'],
        featured: false,
        createdAt: nowISO(),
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
        id: 'brochure-seed-1',
        type: 'brochure',
        title: 'Sanna Innovations Corporate Profile 2026',
        category: 'Brochures',
        client: 'Sanna Corporate',
        description: 'Comprehensive 2026 corporate overview detailing company capabilities, deep-tech AI research, software engineering services, cloud hosting, and client success stories.',
        image: 'sanna_logo_new_trans.png',
        images: ['sanna_logo_new_trans.png'],
        fileUrl: 'Sanna corporate profile.pdf',
        fileName: 'Sanna Corporate Profile 2026.pdf',
        fileSize: '22.6 MB',
        featured: true,
        createdAt: nowISO(),
      },
      {
        id: 'brochure-seed-2',
        type: 'brochure',
        title: 'Astra AI Product Suite Capabilities Guide',
        category: 'Brochures',
        client: 'Sanna AI Research',
        description: 'Technical brochure outlining Astra Quant, Astra CRM, Astra Flow, and Astra Ads features, deployment architecture, and enterprise security SLAs.',
        image: 'ASTRA LOGO.png',
        images: ['ASTRA LOGO.png'],
        fileUrl: 'Sanna corporate profile.pdf',
        fileName: 'Astra_AI_Suite_Guide.pdf',
        fileSize: '8.4 MB',
        featured: false,
        createdAt: nowISO(),
      },
    ],
    pricing: {
      starter: { monthly: '799', annual: '639' },
      pro: { monthly: '2,499', annual: '1,999' },
      enterprise: { monthly: 'Custom', annual: 'Custom' }
    }
  };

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

    if (!load(KEYS.testimonials)) save(KEYS.testimonials, SEED.testimonials);
    if (!load(KEYS.caseStudies)) save(KEYS.caseStudies, SEED.caseStudies);
    if (!load(KEYS.portfolio)) save(KEYS.portfolio, SEED.portfolio);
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
      const items = load(KEYS.portfolio) || [];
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

        if (data.testimonials) localStorage.setItem(KEYS.testimonials, JSON.stringify(data.testimonials));
        if (data.caseStudies) localStorage.setItem(KEYS.caseStudies, JSON.stringify(data.caseStudies));
        if (data.portfolio) localStorage.setItem(KEYS.portfolio, JSON.stringify(data.portfolio));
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
