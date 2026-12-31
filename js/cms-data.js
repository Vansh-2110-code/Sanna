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
        description: 'Purpose-built AI platforms — Astra Quant, Astra Flow, Astra CRM, Astra Ads, Astra Linkora & Astra Leads — for trading, content, sales, ads, SEO backlinks, and B2B outreach.',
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
        id: 'blog-software-development-cost-india-2027',
        title: 'Software Development Cost in India (2027): Comprehensive Guide',
        slug: 'software-development-cost-in-india-2027',
        category: 'Software Development',
        author: 'Sanna Innovations Engineering Team',
        excerpt: 'Discover estimated software development costs in India for 2027, key pricing factors, developer hourly rates, engagement models, and practical budgeting tips for startups and growing businesses.',
        content: '<p><strong>Direct Answer:</strong> In 2027, the estimated software development cost in India typically ranges from <strong>INR 5,00,000 to INR 50,00,000</strong> (and up to INR 1,00,00,000 for large enterprise ERP platforms), depending on project type, feature complexity, UI/UX design, technology stack, and team experience.</p><p>Navigating the landscape of software development costs in India can be challenging, especially for startup founders, entrepreneurs, and small business owners looking to invest in <a href="https://custom-software.sannainnovations.com" target="_blank" rel="noopener noreferrer">custom software solutions</a>. As you plan for 2027, understanding the factors that influence software development pricing is crucial for making informed financial and technical decisions.</p><p>In this comprehensive guide, you will discover the different types of software and their estimated costs, the key elements that drive pricing, how to break down and calculate your budget step by step, how custom software pricing models compare, and practical budgeting tips tailored for startups and growing businesses.</p><h2>Understanding Software Development Costs</h2><p>Software development costs encompass a wide range of expenses associated with creating, maintaining, and updating software applications. Understanding these costs is essential for startups, entrepreneurs, and small business owners in India as they plan their budgets for 2027.</p><h3>What is Software Development Cost?</h3><p>Software development cost refers to the total financial investment required to design, build, launch, and sustain a software product. It includes five primary components:</p><ul><li><strong>Labor Costs:</strong> Compensation for developers, UI/UX designers, QA testers, and project managers involved in the build.</li><li><strong>Technology Costs:</strong> Expenses for software tools, frameworks, licenses, and third-party APIs or services.</li><li><strong>Infrastructure Costs:</strong> Cloud services, servers, storage, networking, and hosting resources.</li><li><strong>Maintenance Costs:</strong> Ongoing technical support, version updates, security patches, and bug fixes.</li><li><strong>Miscellaneous Costs:</strong> Project management tools, third-party system integrations, and team training.</li></ul><p>These costs vary significantly based on the type of software being developed, its complexity, and the specific features required. For instance, a straightforward mobile application costs substantially less than a comprehensive enterprise ERP system due to differences in architecture, integrations, and development effort.</p><h3>Importance of Understanding Costs</h3><p>Grasping the full cost of software development before writing code is essential for four reasons:</p><ul><li><strong>Budgeting:</strong> Helps set realistic financial expectations and prevents mid-project overspending.</li><li><strong>Decision Making:</strong> Informs whether to invest in custom software solutions or adopt off-the-shelf products.</li><li><strong>Resource Allocation:</strong> Aids in allocating engineering, design, and testing budgets effectively across development phases.</li><li><strong>Investment Justification:</strong> Assists in justifying capital investment to stakeholders by demonstrating projected ROI.</li></ul><p>Understanding software development costs is not just about knowing a price tag&mdash;it is about making strategic decisions that align with your business goals and financial capabilities.</p><h2>Types of Software and Their Estimated Costs</h2><p>Different categories of software come with very different architectural and engineering requirements. Below is a breakdown of estimated development costs in India across the most common software types for 2027.</p><h3>Web Applications</h3><p><a href="https://web-app.sannainnovations.com" target="_blank" rel="noopener noreferrer">Web applications</a> are versatile and range from lightweight portals to multi-tenant enterprise platforms. Estimated development costs vary significantly by complexity:</p><ul><li><strong>Simple Web Apps:</strong> ₹1,00,000 &ndash; ₹3,00,000</li><li><strong>Medium Complexity Web Apps:</strong> ₹3,00,000 &ndash; ₹8,00,000</li><li><strong>High Complexity Web Apps:</strong> ₹8,00,000 &ndash; ₹20,00,000</li></ul><h3>Mobile Applications</h3><p><a href="https://mobile-app.sannainnovations.com" target="_blank" rel="noopener noreferrer">Mobile applications</a> are critical for businesses engaging customers on smartphones. Costs depend on whether the app is native (iOS/Android), cross-platform hybrid, or web-based:</p><ul><li><strong>Basic Mobile Apps:</strong> ₹1,50,000 &ndash; ₹4,00,000</li><li><strong>Medium Complexity Mobile Apps:</strong> ₹4,00,000 &ndash; ₹10,00,000</li><li><strong>Advanced Mobile Apps:</strong> ₹10,00,000 &ndash; ₹25,00,000</li></ul><h3>SaaS Platforms</h3><p>Software as a Service (SaaS) platforms require multi-tenant architecture, subscription billing, robust cloud infrastructure, and continuous feature releases, leading to higher overall investment:</p><ul><li><strong>Basic SaaS Solutions:</strong> ₹5,00,000 &ndash; ₹15,00,000</li><li><strong>Advanced SaaS Solutions:</strong> ₹15,00,000 &ndash; ₹50,00,000</li></ul><h3>CRM Systems</h3><p><a href="https://crm.sannainnovations.com" target="_blank" rel="noopener noreferrer">Customer Relationship Management (CRM) systems</a> help businesses track leads, automate follow-ups, and manage customer lifecycles effectively:</p><ul><li><strong>Basic CRM Systems:</strong> ₹2,00,000 &ndash; ₹5,00,000</li><li><strong>Feature-Rich CRM Systems:</strong> ₹5,00,000 &ndash; ₹20,00,000</li></ul><h3>ERP Systems</h3><p><a href="https://erp.sannainnovations.com" target="_blank" rel="noopener noreferrer">Enterprise Resource Planning (ERP) systems</a> unify accounting, inventory, procurement, HR, and operations, making them the most comprehensive and resource-intensive category:</p><ul><li><strong>Basic ERP Solutions:</strong> ₹10,00,000 &ndash; ₹25,00,000</li><li><strong>Advanced ERP Solutions:</strong> ₹25,00,000 &ndash; ₹1,00,00,000</li></ul><h3>Summary: Estimated Cost Range by Software Type</h3><table><thead><tr><th>Software Type</th><th>Estimated Cost Range (INR)</th></tr></thead><tbody><tr><td>Web Applications</td><td>₹1,00,000 &ndash; ₹20,00,000</td></tr><tr><td>Mobile Applications</td><td>₹1,50,000 &ndash; ₹25,00,000</td></tr><tr><td>SaaS Platforms</td><td>₹5,00,000 &ndash; ₹50,00,000</td></tr><tr><td>CRM Systems</td><td>₹2,00,000 &ndash; ₹20,00,000</td></tr><tr><td>ERP Systems</td><td>₹10,00,000 &ndash; ₹1,00,00,000</td></tr></tbody></table><p>These estimates are illustrative and vary based on exact project specifications, technology stack, UI/UX complexity, and the experience level of your engineering team.</p><h2>Factors Affecting Software Development Costs</h2><p>When scoping a software project, five primary cost drivers determine where your budget will land:</p><h3>1. Project Complexity</h3><p>Project complexity is the single biggest determinant of cost. Straightforward applications with standard workflows cost significantly less than complex systems with custom business logic, multi-role permissions, and heavy integrations. For example, a basic mobile app may cost <strong>₹2,00,000 to ₹5,00,000</strong>, whereas a complex ERP system typically starts at <strong>₹10,00,000</strong> and scales upward.</p><h3>2. Features and Functionality</h3><p>Essential features such as user authentication and standard data storage are cost-effective to implement. Advanced capabilities&mdash;such as real-time analytics, AI integration, payment gateways, or complex third-party API orchestration&mdash;increase engineering, testing, and maintenance hours substantially. A detailed cost breakdown helps prioritize high-ROI features first.</p><h3>3. UI/UX Design</h3><p>Investing in thoughtful UI/UX design improves adoption, usability, and customer retention. Simple, clean interfaces typically cost around <strong>₹50,000</strong>, while bespoke, research-backed, multi-screen design systems can range from <strong>₹1,00,000 to ₹2,50,000 or more</strong>.</p><h3>4. Technology Stack</h3><p>Your choice of programming languages, frameworks, and cloud infrastructure impacts both build speed and developer availability. Widely adopted ecosystems like React, Node.js, or Python are often more cost-effective than niche technologies requiring specialized engineers.</p><h3>5. Developer Experience</h3><p>Senior developers command higher hourly rates, but their architectural experience leads to cleaner code, fewer defects, and faster time-to-market. Hiring purely on the lowest junior rate may lower upfront estimates while increasing timelines and rework costs over the life of the product.</p><h2>Software Development Cost Breakdown</h2><p>Across a software product\'s full lifecycle, investment typically splits into two broad buckets: <strong>Initial One-Time Costs (~40%)</strong> covering planning &amp; design (15%), development &amp; coding (20%), and testing &amp; QA (5%), and <strong>Ongoing Recurring Costs (~60%)</strong> covering infrastructure &amp; hosting (25%), maintenance &amp; updates (20%), support &amp; operations (10%), and feature enhancements &amp; scaling (5%).</p><h3>Initial Development Costs</h3><p>Initial development covers all upfront expenses required to design, engineer, test, and deploy version 1.0 of your software. Here is a practical mid-market benchmark for initial build costs in India:</p><table><thead><tr><th>Software Type</th><th>Estimated Initial Cost (INR)</th></tr></thead><tbody><tr><td>Web Applications</td><td>₹3,00,000 &ndash; ₹10,00,000</td></tr><tr><td>Mobile Applications</td><td>₹4,00,000 &ndash; ₹12,00,000</td></tr><tr><td>SaaS Platforms</td><td>₹5,00,000 &ndash; ₹15,00,000</td></tr><tr><td>CRM Systems</td><td>₹3,50,000 &ndash; ₹9,00,000</td></tr><tr><td>ERP Systems</td><td>₹8,00,000 &ndash; ₹20,00,000</td></tr><tr><td>Custom Business Software</td><td>₹6,00,000 &ndash; ₹18,00,000</td></tr></tbody></table><p>These figures include UI/UX design, engineering, quality assurance, and initial deployment, and fluctuate depending on custom modules and integrations.</p><h3>Ongoing Maintenance Costs</h3><p>Once your software goes live, continuous maintenance keeps it secure, fast, and compatible with evolving platforms. Annual maintenance typically accounts for <strong>15%&ndash;20% of the initial development cost</strong> and covers:</p><ul><li>Bug fixes and issue resolution</li><li>Framework, OS, and security updates and upgrades</li><li>Server and application performance monitoring</li><li>Ongoing technical support</li></ul><p>For example, if your initial development cost was <strong>INR 10,00,000</strong>, plan to budget approximately <strong>INR 1,50,000 to INR 2,00,000 per year</strong> for maintenance.</p><h3>Hidden Costs to Plan For</h3><p>Many project overruns happen because teams overlook secondary expenses. Account for these early:</p><ul><li><strong>Training Costs:</strong> Onboarding internal staff and administrators to adopt the new software effectively.</li><li><strong>Integration Costs:</strong> Connecting the new application with legacy ERPs, payment providers, or third-party tools.</li><li><strong>Hosting Fees:</strong> Ongoing cloud server, database, CDN, and backup costs (which scale with traffic&mdash;see <a href="/hipapa.html">Hi Papa Cloud</a> for predictable managed hosting).</li><li><strong>Compliance and Security:</strong> Audits, encryption, and data-privacy controls required for industry or regulatory compliance.</li></ul><h2>How to Calculate Software Development Costs</h2><p>A systematic five-step estimation process helps startups and businesses produce a reliable budget before committing to development.</p><h3>Step 1: Define Your Project Scope</h3><p>Clearly outline the software category (web app, mobile app, SaaS, CRM, or ERP), target users, supported platforms, and core business objectives. A well-defined scope keeps estimates accurate and minimizes scope creep during execution.</p><h3>Step 2: Identify Required Features</h3><p>List every desired capability and separate it into <strong>Must-Have</strong> and <strong>Nice-to-Have</strong> tiers so your initial release focuses on core value:</p><ul><li><strong>Must-Have Features:</strong> User authentication, core data storage, payment processing.</li><li><strong>Nice-to-Have Features:</strong> Social media integration, advanced analytics dashboards.</li></ul><h3>Step 3: Estimate Development Time</h3><p>Estimate engineering hours per feature based on complexity and team seniority. As a rule of thumb, a simple module may take <strong>20&ndash;40 hours</strong>, whereas a complex workflow or integration can require <strong>100+ hours</strong>.</p><h3>Step 4: Calculate Developer Rates</h3><p>In India, typical software developer hourly rates range from <strong>INR 800 to INR 3,000/hour</strong> depending on experience level, location, and technical specialization:</p><table><thead><tr><th>Developer Type</th><th>Hourly Rate (INR)</th></tr></thead><tbody><tr><td>Junior Developer</td><td>₹800 &ndash; ₹1,500</td></tr><tr><td>Mid-Level Developer</td><td>₹1,500 &ndash; ₹2,500</td></tr><tr><td>Senior Developer</td><td>₹2,500 &ndash; ₹3,000</td></tr></tbody></table><h3>Step 5: Add Additional Costs</h3><p>Layer non-coding costs on top of your engineering estimate to establish your true launch budget:</p><ul><li><strong>Hosting and Infrastructure:</strong> Monthly or annual fees for servers, storage, and managed databases.</li><li><strong>Licensing Fees:</strong> Paid APIs, fonts, third-party SDKs, and commercial tools.</li><li><strong>Maintenance Costs:</strong> Post-launch support, patches, and updates.</li><li><strong>Contingency Fund:</strong> Reserve <strong>10%&ndash;20%</strong> of your total budget for unexpected requirements or scope adjustments.</li></ul><p>While online cost calculators provide fast ballpark figures, building a feature-by-feature estimate grounded in your exact scope yields far greater accuracy.</p><h3>Real-World Cost Calculation Example</h3><p>Consider a hypothetical startup building a lightweight <strong>fitness-tracking mobile app</strong> with three initial features: user authentication (must-have), push notifications (must-have), and social media sharing (nice-to-have):</p><ol><li><strong>Project Scope:</strong> Mobile application for fitness tracking.</li><li><strong>Estimated Development Time:</strong> User authentication (30 hours) + Push notifications (20 hours) + Social media sharing (15 hours) = <strong>65 total hours</strong>.</li><li><strong>Developer Rate:</strong> Mid-level developer at <strong>INR 2,000/hour</strong>.</li><li><strong>Core Development Cost:</strong> 65 hours &times; INR 2,000 = <strong>INR 1,30,000</strong>.</li><li><strong>Additional Costs (hosting, licensing, maintenance):</strong> <strong>INR 50,000</strong>.</li></ol><p><strong>Total Estimated Budget: INR 1,80,000.</strong></p><h2>Custom Software Development Pricing Models</h2><p>Selecting the right engagement model is just as important as estimating hours. Three primary pricing models are widely used by software development companies in India:</p><h3>1. Fixed Price Model</h3><p>The client and development team agree on a fixed total cost, scope, and timeline before work begins. Best suited for projects with well-defined, stable requirements.</p><ul><li><strong>Advantages:</strong> Predictable budget and no billing surprises.</li><li><strong>Disadvantages:</strong> Low flexibility for mid-project changes; risk of quality compromises if scope is underestimated.</li></ul><h3>2. Time and Material Model</h3><p>Clients are billed based on actual engineering hours worked and resources consumed. Ideal when requirements are evolving or discovery happens iteratively.</p><ul><li><strong>Advantages:</strong> High flexibility to adapt to changing priorities; well suited for complex, iterative products.</li><li><strong>Disadvantages:</strong> Less upfront cost predictability; requires active tracking to stay within budget targets.</li></ul><h3>3. Dedicated Team Model</h3><p>A dedicated group of engineers, designers, and QA specialists works exclusively on your product on a monthly retainer. Best for long-term roadmaps and continuous product evolution.</p><ul><li><strong>Advantages:</strong> Full control over priorities and direct daily communication with the team.</li><li><strong>Disadvantages:</strong> Higher ongoing commitment and greater management involvement from the client side.</li></ul><h3>Pricing Models Comparison</h3><table><thead><tr><th>Model</th><th>Ideal For</th><th>Cost Predictability</th><th>Flexibility to Change</th></tr></thead><tbody><tr><td>Fixed Price</td><td>Well-defined projects</td><td>High</td><td>Low</td></tr><tr><td>Time and Material</td><td>Evolving projects</td><td>Medium</td><td>High</td></tr><tr><td>Dedicated Team</td><td>Long-term projects</td><td>Low</td><td>Medium</td></tr></tbody></table><p><strong>Understanding the Impact of Pricing Models:</strong> Your choice directly shapes project outcomes. Fixed-price contracts offer certainty when specifications are locked, whereas Time &amp; Material or Dedicated Team models give growing products the agility to pivot based on user feedback without painful change-order delays.</p><h2>Budgeting Tips for Startups and Small Businesses</h2><p>Startups and small businesses can stretch every rupee further by approaching software budgeting strategically:</p><h3>Setting a Realistic Budget</h3><ol><li><strong>Research Average Costs:</strong> Benchmark typical market ranges for your category before soliciting quotes&mdash;for example, a production-grade business web application may range from <strong>₹5,00,000 to ₹15,00,000</strong>, while a full SaaS platform often starts upwards of <strong>₹20,00,000</strong>.</li><li><strong>Include All Expenses:</strong> Factor in both initial build costs and recurring infrastructure, maintenance, and upgrade expenses to prevent surprise cash-flow crunches.</li></ol><h3>Prioritizing Features</h3><ul><li><strong>MVP Approach:</strong> Launch with a Minimum Viable Product (MVP) containing only essential features so you reach real users faster and validate demand without overspending.</li><li><strong>Iterative Development:</strong> Plan phased releases driven by real customer feedback and market demand rather than attempting to build every feature in release one.</li></ul><h3>Planning for Future Updates</h3><ul><li><strong>Allocate Funds for Maintenance:</strong> Reserve <strong>15%&ndash;20%</strong> of your initial build budget annually for ongoing maintenance, security patches, and updates.</li><li><strong>Consider Scalability:</strong> Invest early in clean, modular architecture so your software can scale traffic and add new features smoothly as your business grows.</li></ul><h2>Conclusion</h2><p>Understanding software development costs in India is fundamental to smart budgeting and execution in 2027. By accounting for project type, complexity, developer experience, initial versus ongoing lifecycle costs, hidden expenses, and the right pricing model, startups and enterprises can avoid budget overruns and maximize return on investment.</p><p>For tailored architecture estimates, transparent sprint breakdowns, and end-to-end custom software engineering, reach out to <a href="/solutions.html#contact"><strong>Sanna Innovations</strong></a>. Call <strong>+91 99727 88225</strong> or email <strong>connect@sannainnovations.com</strong> to plan and execute your next software project with confidence.</p><h2>Frequently Asked Questions</h2><h3>What are the main factors that influence software development costs in India?</h3><p>The main factors include project complexity, technology stack, team expertise, geographical location, and delivery timeline. The choice between custom-built software and off-the-shelf platforms also significantly impacts overall cost.</p><h3>How can I use a software development cost calculator effectively?</h3><p>Provide accurate, specific inputs regarding your feature list, user roles, platform targets (web, Android, iOS), technology requirements, and desired timeline. The clearer your scope inputs, the closer the estimate will align with real engineering effort.</p><h3>What types of software have varying development costs?</h3><p>Costs vary widely across mobile apps, web applications, SaaS platforms, CRM tools, and enterprise ERP systems due to differences in backend architecture, security requirements, integrations, and UI/UX complexity.</p><h3>How does custom software development differ in pricing compared to off-the-shelf solutions?</h3><p>Custom software typically requires a higher upfront investment because it involves dedicated design, engineering, and QA tailored to your workflows. However, it eliminates recurring per-seat licensing lock-in and delivers superior long-term fit and scalability.</p><h3>What budgeting tips should startups consider for software development?</h3><p>Startups should define clear requirements early, launch with an MVP focused on core features, maintain a 10%&ndash;20% contingency reserve for unforeseen needs, and allocate 15%&ndash;20% annually for post-launch maintenance and updates.</p><h3>What is the average timeline for software development projects in India?</h3><p>Timelines depend directly on project scope and complexity. Simple applications typically take a few months to design, build, and launch, while larger enterprise or multi-module systems can take six months to a year or more.</p>',
        coverImage: 'images/blog/software-development-cost-in-india-2027.jpg',
        published: true,
        createdAt: '2026-12-30T10:00:00.000Z'
      },
      {
        id: 'blog-industry-it-saas-1',
        title: 'How IT & SaaS Companies Can Build, Launch, and Scale with Digital Growth & AI',
        slug: 'it-and-saas-digital-growth-and-ai-guide',
        category: 'IT & SaaS',
        author: 'Sanna Innovations Engineering Team',
        excerpt: 'From conversion-ready product websites and custom SaaS development to AI automation, SEO, and managed cloud hosting — how technology companies accelerate product launches and recurring growth.',
        content: '<p><strong>Direct Answer:</strong> IT and SaaS companies scale faster when product engineering, brand positioning, search growth, AI automation, and cloud infrastructure operate under one coordinated roadmap instead of disconnected vendors.</p><h2>Why Tech Products Stall After Launch</h2><p>Many strong software products struggle to turn technical capability into steady demos and trials because their website explains features instead of outcomes, onboarding feels fragmented, or paid and organic acquisition are disconnected from product analytics and CRM follow-ups.</p><h2>Six Core Pillars for IT &amp; SaaS Growth</h2><ul><li><strong>Product Websites &amp; Landing Pages:</strong> Fast, clear, mobile-first marketing pages structured around buyer workflows, live proof, and low-friction demo capture.</li><li><strong>SaaS Growth Marketing &amp; SEO:</strong> Technical SEO, comparison and solution pages, and attribution-backed campaigns built to capture high-intent product searches.</li><li><strong>Custom Web &amp; App Development:</strong> Multi-tenant SaaS platforms, customer portals, and responsive apps built with role-based access control, documented REST APIs, and 100% client code ownership via our <a href="https://web-app.sannainnovations.com" target="_blank" rel="noopener noreferrer">Web Application Development</a> and <a href="https://custom-software.sannainnovations.com" target="_blank" rel="noopener noreferrer">Custom Software</a> teams.</li><li><strong>Product &amp; Brand Positioning:</strong> Clear messaging hierarchy, visual identity, and pitch-ready product collateral that distinguish your platform in crowded software categories.</li><li><strong>AI Integration &amp; Automation:</strong> Practical document extraction, internal-knowledge assistants, predictive lead scoring, and automated nurture pipelines powered by our <a href="/astra.html">Astra AI Suite</a>.</li><li><strong>Cloud, DevOps &amp; Hosting:</strong> SSD infrastructure, automated backups, SSL security, CI/CD pipelines, and 24/7 support through <a href="/hipapa.html">Hi Papa Cloud</a>.</li></ul><h2>Proven Global Technology Delivery</h2><p>Our Vijayanagar, Bengaluru team delivers cross-border platforms for international technology brands including <a href="https://alistechnology.com/" target="_blank" rel="noopener noreferrer">ALIS Technology</a> (Chicago &amp; New York), alongside our own multi-tenant AI products serving businesses across India, the USA, the UAE, Australia, Singapore, and Portugal.</p><h2>Ready to Accelerate Your SaaS Growth?</h2><p>Book a scoping conversation with our engineering and growth team at <a href="/solutions.html#contact">sannainnovations.com/solutions.html</a>, call <strong>+91 99727 88225</strong>, or email <strong>connect@sannainnovations.com</strong>.</p>',
        coverImage: 'images/blog/it-saas-digital-growth.jpg',
        published: true,
        createdAt: '2026-12-23T09:00:00.000Z'
      },
      {
        id: 'blog-industry-fitness-2',
        title: 'How Fitness & Wellness Brands Attract More Members and Scale Digitally',
        slug: 'digital-growth-guide-for-fitness-and-wellness-brands',
        category: 'Fitness & Wellness',
        author: 'Sanna Digital Growth Team',
        excerpt: 'How gyms, studios, and wellness brands combine mobile-first booking apps, local SEO, automated member CRM, and high-impact workout content to convert local discovery into loyal communities.',
        content: '<p><strong>Direct Answer:</strong> Fitness and wellness brands grow membership consistently by pairing frictionless online class and membership booking with local search visibility, automated trial-to-member CRM follow-ups, and authentic video storytelling.</p><h2>Where Gyms and Wellness Studios Lose Prospective Members</h2><p>Most prospective members discover a gym, yoga studio, or wellness centre on Google Maps or Instagram after hours. When schedules require phone calls, trial enquiries sit unanswered, or brand visuals look inconsistent, leads move straight to a nearby competitor.</p><h2>Six Capabilities That Drive Membership Growth</h2><ul><li><strong>Fitness Studio Websites &amp; Apps:</strong> Fast, mobile-first sites and <a href="https://mobile-app.sannainnovations.com" target="_blank" rel="noopener noreferrer">custom mobile apps</a> showcasing trainers, programs, pricing, transformations, and direct enquiry flows.</li><li><strong>Membership &amp; Booking Systems:</strong> Online class scheduling, slot reservations, trial pass sign-ups, subscription tracking, and automated payment reminders that remove front-desk friction.</li><li><strong>Local SEO &amp; Digital Marketing:</strong> Google Business Profile optimization, neighbourhood keyword pages, and geo-targeted campaigns designed to turn nearby searches into walk-ins and booked trials.</li><li><strong>CRM &amp; Member Engagement:</strong> Automated WhatsApp and email follow-ups for trial leads, renewal nudges, attendance check-ins, and reactivation flows built with our <a href="https://crm.sannainnovations.com" target="_blank" rel="noopener noreferrer">CRM Software</a> solutions.</li><li><strong>Branding &amp; Social Media Content:</strong> Consistent identity systems, launch creatives, challenge campaigns, and social calendars that build a recognizable community.</li><li><strong>Photo &amp; Video Production:</strong> High-energy workout reels, trainer spotlights, and facility showcases that convey studio atmosphere before a prospect ever steps inside.</li></ul><h2>Turn Local Interest Into Long-Term Retention</h2><p>Explore our <a href="/digital.html">Digital Growth services</a> or contact Sanna Innovations at <strong>connect@sannainnovations.com</strong> or <strong>+91 99727 88225</strong> to build your fitness growth system.</p>',
        coverImage: 'images/blog/fitness-wellness-growth.jpg',
        published: true,
        createdAt: '2026-12-22T09:00:00.000Z'
      },
      {
        id: 'blog-industry-hospitality-3',
        title: 'How Restaurants & Hospitality Brands Boost Direct Bookings and Guest Loyalty',
        slug: 'digital-marketing-and-booking-growth-for-restaurants-and-hospitality',
        category: 'Hospitality',
        author: 'Sanna Digital Growth Team',
        excerpt: 'Bring more guests, increase direct room and table bookings, and reduce aggregator dependence with conversion-focused hospitality websites, local SEO, visual storytelling, and guest CRM.',
        content: '<p><strong>Direct Answer:</strong> Restaurants, resorts, and boutique hotels increase direct bookings and repeat guests by combining mobile-friendly booking websites, strong Google Maps visibility, high-appetite photography and reels, and automated guest engagement workflows.</p><h2>Why Direct Digital Channels Matter More Than Ever</h2><p>Third-party directories and aggregators introduce guests — but relying on them alone erodes margins and hides your guest relationships. A complete direct digital ecosystem lets travellers and diners discover your ambience, book smoothly, and return directly for events and seasonal offers.</p><h2>Our Six-Part Hospitality Growth Stack</h2><ul><li><strong>Restaurant &amp; Hotel Websites:</strong> Fast, visually immersive websites highlighting rooms, dining menus, banquet spaces, galleries, and instant inquiry CTAs — delivered for properties such as <a href="https://galaxyinn.co.in/" target="_blank" rel="noopener noreferrer">Galaxy Inn</a>.</li><li><strong>Online Reservations &amp; Ordering:</strong> Streamlined table booking, stay enquiry funnels, and direct ordering experiences built for mobile browsers.</li><li><strong>Local SEO &amp; Google Profile Growth:</strong> Optimised Google Business Profiles, reviews workflows, location keywords, and structured schema so guests searching nearby find you first.</li><li><strong>CRM &amp; Guest Engagement:</strong> Lead tracking for weddings, corporate offsites, and table bookings plus automated WhatsApp and festive offer campaigns.</li><li><strong>Food &amp; Ambience Photography:</strong> Editorial-quality dish, interior, and resort storytelling reels that convert casual scrollers into booked guests.</li><li><strong>Branding &amp; Social Media:</strong> Cohesive identity across menus, signage, packaging, Instagram reels, and paid seasonal campaigns.</li></ul><h2>Verified Hospitality Outcome</h2><p>For <strong>Jal Mahal Resort &amp; Spa</strong> (<a href="https://www.jalmahalresort.com/" target="_blank" rel="noopener noreferrer">jalmahalresort.com</a>), Sanna Innovations deployed luxury storytelling reels, structured booking funnels, and conversion tracking — reaching <strong>73,690 unique accounts</strong> and lifting monthly revenue <strong>2&times; from ₹20,000 in July to ₹40,000 in August</strong>.</p><h2>Elevate Your Hospitality Brand</h2><p>Connect with our Bengaluru team at <strong>connect@sannainnovations.com</strong> or <strong>+91 99727 88225</strong>, or explore <a href="/digital.html">Digital Growth</a> and <a href="/portfolio.html">our client portfolio</a>.</p>',
        coverImage: 'images/blog/restaurants-hospitality-growth.jpg',
        published: true,
        createdAt: '2026-12-21T09:00:00.000Z'
      },
      {
        id: 'blog-industry-education-4',
        title: 'How Education & Coaching Businesses Attract Students and Scale Globally',
        slug: 'how-education-and-coaching-brands-scale-student-enrolments',
        category: 'Education',
        author: 'Sanna EdTech & Growth Team',
        excerpt: 'From scalable LMS platforms and student enrolment CRMs to local discovery, course mobile apps, and AI-assisted learning — a practical blueprint for schools, institutes, and coaching brands.',
        content: '<p><strong>Direct Answer:</strong> Education institutions and coaching businesses scale enrolments reliably when their discovery channels (SEO, reels, ads) flow directly into mobile-first course portals, structured enrolment CRMs, and scalable LMS delivery.</p><h2>Turning Student Interest Into Completed Enrolments</h2><p>Students and parents compare multiple institutes online before submitting an enquiry. Broken course pages, incomplete Google profiles, and slow manual follow-ups drop high-intent admissions every week. Unifying marketing, enrolment, and delivery closes that leak.</p><h2>Six Core Solutions for Education &amp; Coaching</h2><ul><li><strong>Educational Websites &amp; LMS:</strong> Fast institutional websites and scalable learning management systems built to handle courses, assessments, progress tracking, and student portals.</li><li><strong>Student Enrolment &amp; CRM:</strong> Track every admission enquiry from ads, WhatsApp, and website forms with automated counselling reminders and pipeline reporting via <a href="https://crm.sannainnovations.com" target="_blank" rel="noopener noreferrer">custom CRM platforms</a>.</li><li><strong>Digital Marketing &amp; Student Acquisition:</strong> Search optimization, local Google Business Profile growth, and targeted Instagram/YouTube campaigns that bring qualified student leads.</li><li><strong>Course Platforms &amp; Mobile Apps:</strong> Cross-platform Android and iOS learning apps delivered via <a href="https://mobile-app.sannainnovations.com" target="_blank" rel="noopener noreferrer">Mobile App Development</a> so learners engage anywhere.</li><li><strong>Branding &amp; Creative Content:</strong> Credible institute identities, prospectuses, social reels, and outcome storytelling that build parent and student trust.</li><li><strong>AI for Learning &amp; Automation:</strong> Automated FAQ assistants, smart follow-up sequences, and analytics dashboards highlighting engagement and conversion trends.</li></ul><h2>Verified Education &amp; Public-Sector Outcomes</h2><ul><li><strong>Mass Coders (EdTech):</strong> Website SEO restructuring, Google Business Profile optimization, and educational reels generated <strong>3.2L+ total views</strong>, <strong>2.4L accounts reached</strong>, and <strong>71 direct student enquiries</strong>.</li></ul><h2>Take Your Education Brand Global</h2><p>Email <strong>connect@sannainnovations.com</strong> or call <strong>+91 99727 88225</strong> to scope your website, LMS, or student acquisition system with Sanna Innovations.</p>',
        coverImage: 'images/blog/education-coaching-growth.jpg',
        published: true,
        createdAt: '2026-12-20T09:00:00.000Z'
      },
      {
        id: 'blog-industry-manufacturing-5',
        title: 'Digital Transformation for Manufacturing & Industrial Brands: B2B Leads, Portals & ERP',
        slug: 'manufacturing-and-industrial-digital-transformation-guide',
        category: 'Manufacturing',
        author: 'Sanna Enterprise Solutions Team',
        excerpt: 'How industrial companies combine high-ranking B2B websites, product catalogues, dealer CRM portals, plant photography, and ERPNext/custom ERP systems to win buyers and unify operations.',
        content: '<p><strong>Direct Answer:</strong> Manufacturing and industrial brands generate stronger B2B pipelines and cleaner plant operations by pairing technical SEO websites and print-ready product catalogues with dealer portals, CRM tracking, and unified ERP software.</p><h2>Bridging the Gap Between Factory Capability and Digital Discovery</h2><p>Procurement teams across India, the UAE, Europe, and the USA shortlist suppliers online long before sending an RFQ. Manufacturers with outdated sites, scattered Excel inventories, or unindexed technical specifications lose deals to less capable but more visible competitors.</p><h2>Six Pillars for Manufacturing &amp; Industrial Growth</h2><ul><li><strong>Industrial Websites &amp; Catalogues:</strong> Spec-rich B2B websites and print/digital product catalogues designed to help engineers and buyers request quotes quickly.</li><li><strong>Lead Generation &amp; B2B Marketing:</strong> Technical SEO, Google Business Profile optimization, and targeted B2B campaigns capturing high-intent industrial search demand.</li><li><strong>Product &amp; Plant Photography / Videos:</strong> Facility walkthroughs, machinery visuals, and product reels demonstrating real production capacity and quality control.</li><li><strong>Custom Portals &amp; Dealer CRM:</strong> Distributor ordering portals, quote approvals, and enquiry pipelines connecting field sales directly to plant operations.</li><li><strong>Branding &amp; Corporate Brochures:</strong> Unified visual identities, technical brochures, and exhibition collateral crafted by our <a href="https://graphic-design.sannainnovations.com" target="_blank" rel="noopener noreferrer">Graphic Design team</a>.</li><li><strong>ERP &amp; Business Solutions:</strong> Custom ERP or open-source ERPNext and Odoo implementation via <a href="https://erp.sannainnovations.com" target="_blank" rel="noopener noreferrer">ERP Software Development</a> — covering inventory, multi-warehouse tracking, procurement, GST billing, Tally/Zoho migration, MRP, BOM, and factory-floor IoT dashboards.</li></ul><h2>Verified Manufacturing &amp; Engineering Work</h2><ul><li><strong>Galaxy PVD Coating:</strong> Technical SEO, GMB overhaul, and industrial reels delivered <strong>Top 1&ndash;2 Google rankings</strong> for PVD keywords in India &amp; Bangalore, <strong>54,000+ organic views</strong>, and <strong>43,000 accounts reached</strong>.</li><li><strong>Rainbow PVD Coating:</strong> Technical SEO, GMB activation, and social foundation delivered <strong>42,000+ social views</strong> and <strong>30,000+ accounts reached</strong>.</li><li><strong>Artikel Inox &amp; IVRAN Infotech:</strong> Built <a href="https://www.artikelinox.com/" target="_blank" rel="noopener noreferrer">artikelinox.com</a> paired with a 60-page product catalogue and 26-page company profile, plus the structural steel engineering portal at <a href="https://ivraninfotech.com/" target="_blank" rel="noopener noreferrer">ivraninfotech.com</a>.</li></ul><h2>Digitize Your Manufacturing Business</h2><p>Reach our Bengaluru engineering and marketing team at <strong>connect@sannainnovations.com</strong> or <strong>+91 99727 88225</strong>, or explore <a href="/solutions.html#erp">our ERP solutions</a>.</p>',
        coverImage: 'images/blog/manufacturing-industrial-growth.jpg',
        published: true,
        createdAt: '2026-12-19T09:00:00.000Z'
      },
      {
        id: 'blog-industry-prof-services-6',
        title: 'How Professional Services Firms Build Digital Authority and Attract High-Value Clients',
        slug: 'how-professional-services-firms-build-authority-and-win-high-value-clients',
        category: 'Professional Services',
        author: 'Sanna Digital Strategy Team',
        excerpt: 'How legal, consulting, advisory, and B2B service firms combine credible websites, corporate branding, CRM pipelines, thought leadership, and secure cloud hosting to win enterprise retainers.',
        content: '<p><strong>Direct Answer:</strong> Professional services firms win high-value clients online by replacing brochure-only websites with authoritative digital profiles, structured practice branding, consistent thought leadership, secure cloud infrastructure, and disciplined CRM follow-up.</p><h2>Trust Is Decided Before the First Consultation</h2><p>Whether a client is hiring a law firm, chartered advisory, engineering consultancy, or corporate agency, they vet credibility online first. Slow pages, generic templates, missing SSL or outdated insights signal risk before a single call happens.</p><h2>Six Core Capabilities for Professional Firms</h2><ul><li><strong>Professional Websites &amp; Portfolios:</strong> Clean, fast, authority-first websites built by our <a href="https://web-development.sannainnovations.com" target="_blank" rel="noopener noreferrer">Web Development team</a> highlighting practice areas, team credentials, client work, and direct consultation flows.</li><li><strong>Lead Generation &amp; Digital Marketing:</strong> Search-intent SEO and targeted campaigns attracting decision-makers looking for specialist expertise.</li><li><strong>CRM &amp; Client Relationship Management:</strong> Client pipelines, consultation scheduling, proposal tracking, and automated follow-ups engineered on <a href="https://crm.sannainnovations.com" target="_blank" rel="noopener noreferrer">client-owned CRM systems</a>.</li><li><strong>Branding &amp; Corporate Identity:</strong> Cohesive logotypes, stationery, pitch decks, and corporate profiles via <a href="https://graphic-design.sannainnovations.com" target="_blank" rel="noopener noreferrer">Graphic Design &amp; Brand Systems</a>.</li><li><strong>Content &amp; Thought Leadership:</strong> Structured guides, research articles, and multi-channel executive content that answer buyer questions directly across Google and AI search platforms.</li><li><strong>Secure Cloud Hosting:</strong> SSD servers, SSL certificates, daily automated backups, and 24/7 support managed under <a href="/hipapa.html">Hi Papa Cloud</a>.</li></ul><h2>Live Practice Example</h2><p>Sanna Innovations delivered the corporate and litigation web platform for <strong>Mentem Legal</strong> (<a href="https://mentemlegal.com/" target="_blank" rel="noopener noreferrer">mentemlegal.com</a>), presenting commercial dispute advisory and practice credentials in a crisp, trustworthy digital experience.</p><h2>Build a Stronger Professional Brand</h2><p>Schedule a consultation via <a href="/solutions.html#contact">sannainnovations.com/solutions.html</a>, email <strong>connect@sannainnovations.com</strong>, or call <strong>+91 99727 88225</strong>.</p>',
        coverImage: 'images/blog/professional-services-growth.jpg',
        published: true,
        createdAt: '2026-12-18T09:00:00.000Z'
      }
    ],

    testimonials: [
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
          'astra_linkora_logo_trans.png',
          'astra_leads_logo_trans.png',
          'sanna_logo_golden_New.png'
        ],
        logoTitles: {
          'sanna_logo_new_trans.png': 'Sanna Innovations Corporate Identity',
          'ASTRA LOGO.png': 'Astra AI Suite Master Emblem',
          'astra_crm_logo_trans.png': 'Astra CRM Product Logo',
          'astra_flow_logo_trans.png': 'Astra Flow Product Logo',
          'astra_ads_logo_trans.png': 'Astra Ads Product Logo',
          'astra_quant_logo_trans.png': 'Astra Quant Product Logo',
          'astra_linkora_logo_trans.png': 'Astra Linkora Product Logo',
          'astra_leads_logo_trans.png': 'Astra Leads Product Logo',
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
        description: 'Commemorative 10-Year Anniversary Creative Portfolio featuring 83 pages of brand identity systems, corporate catalogues, packaging designs, enterprise web applications, and digital marketing growth case studies.',
        image: 'sanna_creative_portfolio_cover.png',
        images: ['sanna_creative_portfolio_cover.png'],
        fileUrl: 'Sanna_Creative_Portfolio.pdf',
        fileName: 'Sanna Creative Portfolio - 10 Years Anniversary.pdf',
        fileSize: '8.7 MB · 83 Pages',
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

  const CMS_CACHE_VERSION = '2026-12-31-b';

  /* ============================================================
     INIT — Seed default data if localStorage is empty
  ============================================================ */
  function init() {
    if (localStorage.getItem('sanna_cms_v') !== CMS_CACHE_VERSION) {
      save(KEYS.testimonials, SEED.testimonials);
      save(KEYS.caseStudies, SEED.caseStudies);
      save(KEYS.portfolio, SEED.portfolio);
      localStorage.setItem('sanna_cms_v', CMS_CACHE_VERSION);
    }
    if (!load(KEYS.seo)) save(KEYS.seo, SEED.seo);
    
    const existingBlogs = load(KEYS.blogs);
    if (!existingBlogs || !existingBlogs.length) {
      save(KEYS.blogs, SEED.blogs);
    } else if (Array.isArray(existingBlogs)) {
      const blogMap = new Map();
      SEED.blogs.forEach(b => { if (b && (b.slug || b.id)) blogMap.set(b.slug || b.id, b); });
      existingBlogs.forEach(b => {
        if (b && (b.slug || b.id) && !LEGACY_BLOG_SLUGS.includes(b.slug) && !DUMMY_TITLES.includes(b.title)) {
          blogMap.set(b.slug || b.id, b);
        }
      });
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

  const LEGACY_BLOG_SLUGS = [
    'what-is-ai-powered-social-media-automation',
    'how-does-algorithmic-trading-work',
    'astra-flow-vs-buffer-vs-hootsuite',
    'what-is-an-ai-powered-crm',
    'how-sanna-innovations-built-astra-ai-ecosystem'
  ];

  /* ============================================================
     BLOGS MODULE
  ============================================================ */
  const blogs = {
    list() {
      const items = load(KEYS.blogs) || [];
      return items.filter(b => b && b.title && !DUMMY_TITLES.includes(b.title) && !LEGACY_BLOG_SLUGS.includes(b.slug));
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
          data.blogs.forEach(b => {
            if (b && (b.slug || b.id) && !LEGACY_BLOG_SLUGS.includes(b.slug)) blogMap.set(b.slug || b.id, b);
          });
        }
        // 3. User's local blogs
        if (Array.isArray(localBlogs)) {
          localBlogs.forEach(b => {
            if (b && (b.slug || b.id) && !LEGACY_BLOG_SLUGS.includes(b.slug)) blogMap.set(b.slug || b.id, b);
          });
        }
        
        const cleanBlogs = Array.from(blogMap.values()).filter(b => !DUMMY_TITLES.includes(b.title) && !LEGACY_BLOG_SLUGS.includes(b.slug));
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
