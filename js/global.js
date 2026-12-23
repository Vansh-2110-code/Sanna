/**
 * Sanna Innovations - Enterprise Global Script
 */

document.addEventListener('DOMContentLoaded', () => {
  setupPreloader();
  setupStickyHeader();
  setupMobileNav();
  setupAccordions();
  setupPricingSwitch();
  setupHorizontalSlider();
  setupActiveNavLink();
  setupScrollAnimations();
  setupCounters();
  setupAstraAIAssistant();
});

/* =========================================================================
   1. PRELOADER FADE-OUT CONTROLLER
   ========================================================================= */
function setupPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  // Wait for page to fully load, with a max safety timeout of 3.5 seconds
  const fadeOut = () => {
    preloader.style.opacity = '0';
    preloader.style.visibility = 'hidden';
    setTimeout(() => {
      preloader.remove();
    }, 600); // Matches CSS transition duration
  };

  window.addEventListener('load', fadeOut);
  
  // Backup timeout
  setTimeout(fadeOut, 3500);
}

/* =========================================================================
   2. STICKY HEADER SCROLL CONTROL
   ========================================================================= */
function setupStickyHeader() {
  const nav = document.querySelector('.header-nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });
}

/* =========================================================================
   3. MOBILE NAVIGATION HAMBURGER DRAWER
   ========================================================================= */
function setupMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  
  if (!toggle || !menu) return;

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle.classList.toggle('active');
    menu.classList.toggle('active');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      toggle.classList.remove('active');
      menu.classList.remove('active');
      menu.querySelectorAll('.nav-item-dropdown.active').forEach(d => d.classList.remove('active'));
    }
  });

  // Mobile dropdown toggle (first tap expands submenu; second tap navigates)
  menu.querySelectorAll('.nav-item-dropdown > .nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 1180) {
        const parent = link.closest('.nav-item-dropdown');
        if (parent && !parent.classList.contains('active')) {
          e.preventDefault();
          menu.querySelectorAll('.nav-item-dropdown.active').forEach(d => {
            if (d !== parent) d.classList.remove('active');
          });
          parent.classList.add('active');
          return;
        }
      }
      toggle.classList.remove('active');
      menu.classList.remove('active');
    });
  });

  // Close menu when clicking regular links or dropdown items
  menu.querySelectorAll('.nav-link, .nav-dropdown-link').forEach(link => {
    if (link.closest('.nav-item-dropdown') && link.parentElement.classList.contains('nav-item-dropdown')) {
      return;
    }
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('active');
      menu.querySelectorAll('.nav-item-dropdown.active').forEach(d => d.classList.remove('active'));
    });
  });
}

/* =========================================================================
   4. HOMEPAGE ACCORDION COMPONENT
   ========================================================================= */
function setupAccordions() {
  const accordionItems = document.querySelectorAll('.accordion-item');
  if (accordionItems.length === 0) return;

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    const content = item.querySelector('.accordion-content');

    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other items
      accordionItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        const otherContent = otherItem.querySelector('.accordion-content');
        if (otherContent) otherContent.style.maxHeight = '0';
      });

      // Toggle current item
      if (!isActive) {
        item.classList.add('active');
        // Set dynamic height based on scrollHeight
        content.style.maxHeight = `${content.scrollHeight}px`;
      } else {
        item.classList.remove('active');
        content.style.maxHeight = '0';
      }
    });
  });

  // Open first item by default
  const firstItem = accordionItems[0];
  if (firstItem) {
    firstItem.classList.add('active');
    const firstContent = firstItem.querySelector('.accordion-content');
    if (firstContent) {
      firstContent.style.maxHeight = `${firstContent.scrollHeight}px`;
    }
  }
}

/* =========================================================================
   5. HI PAPA CLOUD PRICING MATRIX TOGGLE
   ========================================================================= */
function setupPricingSwitch() {
  const switchInput = document.getElementById('billing-toggle') || document.getElementById('plan-toggle');
  if (!switchInput) return;

  // Handle plan-toggle (Monthly/Annual hidden toggle)
  if (switchInput.id === 'plan-toggle') {
    const monthlyLabel = document.getElementById('label-monthly');
    const annualLabel  = document.getElementById('label-annual');

    switchInput.addEventListener('change', () => {
      const isAnnual = switchInput.checked;
      document.querySelectorAll('.price-monthly').forEach((el) => {
        el.classList.toggle('hidden', isAnnual);
      });
      document.querySelectorAll('.price-annual').forEach((el) => {
        el.classList.toggle('hidden', !isAnnual);
      });
      if (monthlyLabel) monthlyLabel.classList.toggle('active', !isAnnual);
      if (annualLabel)  annualLabel.classList.toggle('active', isAnnual);
    });
    return;
  }

  // Handle billing-toggle (Object updates)
  const monthlyPrices = {
    'host': '$4.99 <span>/ mo</span>',
    'ssd': '$29.99 <span>/ mo</span>',
    'domain': '$9.99 <span>/ yr</span>',
    'ssl': 'FREE <span>w/ Hosting</span>',
    'backup': '$3.99 <span>/ mo</span>',
    'support': 'FREE <span>24/7 Priority</span>'
  };

  const annualPrices = {
    'host': '$3.99 <span>/ mo (billed annually)</span>',
    'ssd': '$24.99 <span>/ mo (billed annually)</span>',
    'domain': '$7.99 <span>/ yr</span>',
    'ssl': 'FREE <span>w/ Hosting</span>',
    'backup': '$2.99 <span>/ mo (billed annually)</span>',
    'support': 'FREE <span>24/7 Priority</span>'
  };

  const priceElements = {
    'host': document.getElementById('price-host'),
    'ssd': document.getElementById('price-ssd'),
    'domain': document.getElementById('price-domain'),
    'ssl': document.getElementById('price-ssl'),
    'backup': document.getElementById('price-backup'),
    'support': document.getElementById('price-support')
  };

  switchInput.addEventListener('change', () => {
    const prices = switchInput.checked ? annualPrices : monthlyPrices;
    
    for (const key in priceElements) {
      const el = priceElements[key];
      if (el) {
        el.style.opacity = '0';
        setTimeout(() => {
          el.innerHTML = prices[key];
          el.style.opacity = '1';
        }, 150);
      }
    }
  });
}

/* =========================================================================
   6. INDUSTRIES SERVED - HORIZONTAL CAROUSEL SLIDER
   ========================================================================= */
function setupHorizontalSlider() {
  // Generic h-slider-track mouse drag scrolling
  const scrollTracks = document.querySelectorAll('.h-slider-track');
  scrollTracks.forEach(track => {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      track.style.scrollBehavior = 'auto';
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });

    track.addEventListener('mouseleave', () => { isDown = false; });
    track.addEventListener('mouseup',    () => { isDown = false; });
    
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5;
      track.scrollLeft = scrollLeft - walk;
    });
  });

  const container = document.getElementById('slider-container');
  const track = document.getElementById('slider-track');
  const btnPrev = document.getElementById('slider-prev');
  const btnNext = document.getElementById('slider-next');

  if (!container || !track || !btnPrev || !btnNext) return;

  let isDragging = false;
  let startX;
  let scrollLeft;
  let currentTranslate = 0;
  let maxTranslate = 0;

  function updateLimits() {
    const containerWidth = container.offsetWidth;
    const trackWidth = track.scrollWidth;
    maxTranslate = Math.min(0, containerWidth - trackWidth);
  }
  updateLimits();
  window.addEventListener('resize', updateLimits);

  track.addEventListener('mousedown', (e) => {
    isDragging = true;
    track.style.transition = 'none';
    startX = e.pageX - track.offsetLeft;
    scrollLeft = currentTranslate;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    track.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    
    if (currentTranslate > 0) {
      currentTranslate = 0;
    } else if (currentTranslate < maxTranslate) {
      currentTranslate = maxTranslate;
    }
    track.style.transform = `translateX(${currentTranslate}px)`;
  });

  track.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = x - startX;
    currentTranslate = scrollLeft + walk;

    if (currentTranslate > 0) {
      currentTranslate = currentTranslate * 0.3;
    } else if (currentTranslate < maxTranslate) {
      currentTranslate = maxTranslate + (currentTranslate - maxTranslate) * 0.3;
    }
    
    track.style.transform = `translateX(${currentTranslate}px)`;
  });

  track.addEventListener('touchstart', (e) => {
    isDragging = true;
    track.style.transition = 'none';
    startX = e.touches[0].pageX - track.offsetLeft;
    scrollLeft = currentTranslate;
  }, { passive: true });

  track.addEventListener('touchend', () => {
    if (!isDragging) return;
    isDragging = false;
    track.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    if (currentTranslate > 0) {
      currentTranslate = 0;
    } else if (currentTranslate < maxTranslate) {
      currentTranslate = maxTranslate;
    }
    track.style.transform = `translateX(${currentTranslate}px)`;
  });

  track.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const x = e.touches[0].pageX - track.offsetLeft;
    const walk = x - startX;
    currentTranslate = scrollLeft + walk;
    if (currentTranslate > 0) {
      currentTranslate = currentTranslate * 0.3;
    } else if (currentTranslate < maxTranslate) {
      currentTranslate = maxTranslate + (currentTranslate - maxTranslate) * 0.3;
    }
    track.style.transform = `translateX(${currentTranslate}px)`;
  }, { passive: true });

  const slideWidth = 410;
  
  btnNext.addEventListener('click', () => {
    updateLimits();
    currentTranslate = Math.max(maxTranslate, currentTranslate - slideWidth);
    track.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    track.style.transform = `translateX(${currentTranslate}px)`;
  });

  btnPrev.addEventListener('click', () => {
    currentTranslate = Math.min(0, currentTranslate + slideWidth);
    track.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    track.style.transform = `translateX(${currentTranslate}px)`;
  });
}

/* =========================================================================
   7. AUTO HIGHLIGHT CURRENT NAV LINK BASED ON ACTIVE PAGE
   ========================================================================= */
function setupActiveNavLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* =========================================================================
   8. SCROLL INTERSECTION OBSERVER ANIMATIONS
   ========================================================================= */
function setupScrollAnimations(root) {
  const container = root && root.querySelectorAll ? root : document;
  const animEls = container.querySelectorAll('.animate-in, .animate-left, .animate-right, .animate-scale');
  if (animEls.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  animEls.forEach(el => observer.observe(el));
}
window.setupScrollAnimations = setupScrollAnimations;

/* =========================================================================
   9. STATS COUNTER ANIMATION
   ========================================================================= */
function setupCounters() {
  const counterEls = document.querySelectorAll('[data-counter]');
  if (counterEls.length === 0) return;

  counterEls.forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    if (Number.isNaN(target)) return;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    el.textContent = prefix + target.toLocaleString() + suffix;
    el.dataset.done = 'true';
  });
}

/* =========================================================================
   10. ASTRA AI ASSISTANT CHAT WIDGET
   ========================================================================= */
function setupAstraAIAssistant() {
  const sphereBtn = document.getElementById('ai-sphere-btn');
  if (!sphereBtn) return;

  // Create chat window if not exists
  let chatWin = document.getElementById('astra-chat-window');
  if (!chatWin) {
    chatWin = document.createElement('div');
    chatWin.id = 'astra-chat-window';
    chatWin.className = 'astra-chat-window';
    chatWin.innerHTML = `
      <div class="astra-chat-header">
        <div class="astra-chat-title-box">
          <div class="astra-chat-avatar"><i class="fa-solid fa-brain"></i></div>
          <div>
            <div class="astra-chat-name">Astra AI Assistant</div>
            <div class="astra-chat-status"><i class="fa-solid fa-circle" style="font-size:0.45rem;"></i> Online • Sanna Deep-Tech</div>
          </div>
        </div>
        <button class="astra-chat-close" id="astra-chat-close"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="astra-chat-messages" id="astra-chat-messages">
        <div class="astra-msg bot">
          👋 Hello! I am <strong>Astra AI Assistant</strong>. How can I help you explore Sanna Innovations' deep-tech products, cloud hosting, or AI solutions today?
        </div>
      </div>
      <div class="astra-chat-suggestions">
        <button class="suggestion-chip" onclick="sendAstraSuggestion('Tell me about Astra Quant')">🤖 Astra Quant</button>
        <button class="suggestion-chip" onclick="sendAstraSuggestion('How does Astra Flow work?')">⚡ Astra Flow</button>
        <button class="suggestion-chip" onclick="sendAstraSuggestion('What is Astra CRM?')">💼 Astra CRM</button>
        <button class="suggestion-chip" onclick="sendAstraSuggestion('Book an AI consultation')">📞 Book Consultation</button>
      </div>
      <div class="astra-chat-input-area">
        <input type="text" class="astra-chat-input" id="astra-chat-input" placeholder="Ask Astra AI anything...">
        <button class="astra-chat-send" id="astra-chat-send"><i class="fa-solid fa-paper-plane"></i></button>
      </div>
    `;
    document.body.appendChild(chatWin);
  }

  // Toggle open
  const toggleChat = () => {
    chatWin.classList.toggle('open');
    if (chatWin.classList.contains('open')) {
      const input = document.getElementById('astra-chat-input');
      if (input) input.focus();
    }
  };

  sphereBtn.addEventListener('click', toggleChat);
  const closeBtn = document.getElementById('astra-chat-close');
  if (closeBtn) closeBtn.addEventListener('click', () => chatWin.classList.remove('open'));

  // AI Knowledgebase Response Logic
  const responses = [
    { keywords: ['quant', 'trading', 'algorithm', 'backtest'], text: "<strong>Astra Quant</strong> is our deep-learning quantitative intelligence system. It processes multi-asset market signals, performs 10+ year backtesting, and delivers explainable AI (XAI) dashboards for enterprise decision-making." },
    { keywords: ['flow', 'content', 'gpt', 'social', 'generate'], text: "<strong>Astra Flow</strong> is a 24/7 AI content engine. It auto-generates, optimizes, and schedules brand-aligned content across social channels, blogs, and marketing platforms with trained brand voice consistency." },
    { keywords: ['crm', 'sales', 'churn', 'lead', 'conversational'], text: "<strong>Astra CRM</strong> combines conversational sales AI, 93%+ accurate revenue forecasting, and predictive churn alerts to guide your sales team with real-time deal coaching." },
    { keywords: ['ads', 'advertising', 'budget', 'bidding', 'meta', 'google'], text: "<strong>Astra Ads</strong> automates campaign spend optimization, lookalike audience discovery, and cross-channel budget synchronization to maximize ROI." },
    { keywords: ['contact', 'demo', 'book', 'consultation', 'pricing', 'cost'], text: "You can request a live product demo or speak directly with our Senior Technology Architects at <a href='solutions.html#contact' style='color:var(--color-accent);text-decoration:underline;'>solutions.html#contact</a> or email <strong>connect@sannainnovations.com</strong>!" },
    { keywords: ['hipapa', 'cloud', 'hosting', 'server', 'ssl'], text: "<strong>Hi Papa Cloud</strong> provides enterprise-grade SSD cloud hosting, 99.99% uptime SLAs, daily automated backups, and 24/7 priority technical support." }
  ];

  window.sendAstraMessage = function(userMsgText) {
    const inputEl = document.getElementById('astra-chat-input');
    const text = userMsgText || (inputEl ? inputEl.value.trim() : '');
    if (!text) return;

    const msgsContainer = document.getElementById('astra-chat-messages');
    
    // Append User Message
    const userDiv = document.createElement('div');
    userDiv.className = 'astra-msg user';
    userDiv.textContent = text;
    msgsContainer.appendChild(userDiv);

    if (inputEl) inputEl.value = '';
    msgsContainer.scrollTop = msgsContainer.scrollHeight;

    // Simulate Bot Response
    setTimeout(() => {
      const lower = text.toLowerCase();
      let matchedText = "Thank you for reaching out! Sanna Innovations builds deep-tech AI platforms (Astra Quant, Flow, CRM, Ads) and cloud solutions. Would you like to schedule a call with our technology architects?";

      for (const r of responses) {
        if (r.keywords.some(k => lower.includes(k))) {
          matchedText = r.text;
          break;
        }
      }

      const botDiv = document.createElement('div');
      botDiv.className = 'astra-msg bot';
      botDiv.innerHTML = matchedText;
      msgsContainer.appendChild(botDiv);
      msgsContainer.scrollTop = msgsContainer.scrollHeight;
    }, 500);
  };

  window.sendAstraSuggestion = function(text) {
    window.sendAstraMessage(text);
  };

  const sendBtn = document.getElementById('astra-chat-send');
  if (sendBtn) sendBtn.addEventListener('click', () => window.sendAstraMessage());
  const chatInput = document.getElementById('astra-chat-input');
  if (chatInput) chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') window.sendAstraMessage();
  });
}

