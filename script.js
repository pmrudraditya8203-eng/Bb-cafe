/* =====================================================
   BREW & BLOOM — interactive behavior
   ===================================================== */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    if (window.scrollY > 40) navbar.classList.add('is-scrolled');
    else navbar.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Off-canvas hamburger menu ---------- */
  const hamburger = document.getElementById('hamburgerBtn');
  const sideMenu = document.getElementById('sideMenu');
  const overlay = document.getElementById('menuOverlay');
  const sideCloseBtn = document.getElementById('sideCloseBtn');
  const sideLinks = document.querySelectorAll('.side-menu [data-link]');

  const openMenu = () => {
    sideMenu.classList.add('is-open');
    overlay.classList.add('is-visible');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    sideMenu.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    sideMenu.classList.remove('is-open');
    overlay.classList.remove('is-visible');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    sideMenu.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    if (!fullMenu.classList.contains('is-open') && !chatbot.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  };

  hamburger.addEventListener('click', () => {
    if (sideMenu.classList.contains('is-open')) closeMenu();
    else openMenu();
  });
  sideCloseBtn.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);
  sideLinks.forEach(link => link.addEventListener('click', closeMenu));

  // close on resize (desktop)
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      closeMenu();
    }
  });

  // close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeFullMenu();
    }
  });

  /* ---------- Hero slider ---------- */
  const slides = document.querySelectorAll('#heroSlider .slide');
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');
  let current = 0;
  let autoTimer = null;
  const SLIDE_INTERVAL = 5500;

  // build dots
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Go to slide ${i + 1}`);
    if (i === 0) b.classList.add('is-active');
    b.addEventListener('click', () => goToSlide(i));
    dotsWrap.appendChild(b);
  });
  const dots = dotsWrap.querySelectorAll('button');

  function goToSlide(i) {
    slides[current].classList.remove('is-active');
    dots[current].classList.remove('is-active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current].classList.add('is-active');
    restartAuto();
  }

  function startAuto() {
    autoTimer = setInterval(() => goToSlide(current + 1), SLIDE_INTERVAL);
  }
  function restartAuto() {
    if (autoTimer) clearInterval(autoTimer);
    startAuto();
  }
  prevBtn.addEventListener('click', () => goToSlide(current - 1));
  nextBtn.addEventListener('click', () => goToSlide(current + 1));
  startAuto();

  // pause on hover
  const heroEl = document.querySelector('.hero');
  heroEl.addEventListener('mouseenter', () => autoTimer && clearInterval(autoTimer));
  heroEl.addEventListener('mouseleave', startAuto);

  /* ---------- Reveal on scroll (Intersection Observer) ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Active nav highlight ---------- */
  const sections = ['home', 'about', 'bestsellers', 'gallery', 'reviews', 'faq', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);
  const navLinkMap = {};
  sideLinks.forEach(l => {
    const id = l.getAttribute('href');
    if (id && id.startsWith('#')) navLinkMap[id.slice(1)] = l;
  });

  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          Object.values(navLinkMap).forEach(l => l.classList.remove('is-active'));
          const link = navLinkMap[e.target.id];
          if (link) link.classList.add('is-active');
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(s => navIO.observe(s));
  }

  /* ---------- FAQ accordion ---------- */
  const accordItems = document.querySelectorAll('.accord-item');
  accordItems.forEach(item => {
    const q = item.querySelector('.accord-q');
    const a = item.querySelector('.accord-a');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      // close all
      accordItems.forEach(other => {
        other.classList.remove('is-open');
        const ans = other.querySelector('.accord-a');
        ans.style.maxHeight = '0px';
        other.querySelector('.accord-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        a.style.maxHeight = a.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- MENU DATA ---------- */
  const MENU = {
    hot: [
      { name: 'Espresso', desc: 'A short, intense shot of single-origin coffee.', price: 120 },
      { name: 'Cappuccino', desc: 'Espresso, steamed milk, and a thick foam cap.', price: 180 },
      { name: 'Brown Butter Latte', desc: 'Double espresso, steamed oat milk, brown butter syrup.', price: 240 },
      { name: 'Single-Origin Pour Over', desc: 'Hand-poured Yirgacheffe — bright, floral, citrus.', price: 220 },
      { name: 'Mocha', desc: 'Dark chocolate, espresso, steamed milk, soft cocoa dust.', price: 220 },
      { name: 'Masala Chai', desc: 'House-spiced Assam chai brewed with whole milk.', price: 140 },
      { name: 'Hot Chocolate', desc: '70% dark chocolate melted into warm milk.', price: 200 }
    ],
    cold: [
      { name: 'Iced Americano', desc: 'Double espresso, cold water, slow ice.', price: 160 },
      { name: 'Iced Spanish Latte', desc: 'Sweet condensed milk, double espresso, slow ice.', price: 260 },
      { name: 'Cold Brew', desc: '18-hour cold-steeped, smooth and chocolatey.', price: 220 },
      { name: 'Salted Caramel Frappé', desc: 'Blended espresso, milk, salted caramel.', price: 280 },
      { name: 'Iced Matcha Latte', desc: 'Ceremonial-grade matcha, oat milk, iced.', price: 260 },
      { name: 'Sparkling Lemonade', desc: 'House lemonade, fresh mint, sparkling water.', price: 180 }
    ],
    snacks: [
      { name: 'Avocado Sourdough', desc: 'Country sourdough, smashed avocado, chili crisp, lemon.', price: 320 },
      { name: 'Burger', desc: 'House-ground patty, aged cheddar, brioche bun, fries.', price: 180 },
      { name: 'Margherita Pizza', desc: 'San Marzano tomato, fresh mozzarella, basil.', price: 380 },
      { name: 'Pesto Panini', desc: 'Roasted vegetables, mozzarella, basil pesto, ciabatta.', price: 280 },
      { name: 'Garden Salad', desc: 'Seasonal greens, cherry tomato, lemon vinaigrette.', price: 240 },
      { name: 'Sandwich', desc: 'Grilled chicken, lettuce, tomato, sourdough.', price: 200 }
    ],
    desserts: [
      { name: 'Almond Croissant', desc: '72-hour laminated dough, toasted almond cream.', price: 180 },
      { name: 'Plain Croissant', desc: 'Buttery, flaky, baked at sunrise.', price: 140 },
      { name: 'Chocolate Brownie', desc: 'Fudgy brownie with sea salt and dark chocolate.', price: 160 },
      { name: 'Pistachio Cheesecake', desc: 'Sicilian pistachio, mascarpone cream, graham crust.', price: 280 },
      { name: 'Tiramisu', desc: 'Espresso-soaked ladyfingers, mascarpone, cocoa.', price: 260 },
      { name: 'Cookie (Choc Chip)', desc: 'Brown butter, dark chocolate, sea salt.', price: 100 }
    ],
    brunch: [
      { name: 'Eggs Benedict', desc: 'Poached eggs, ham, hollandaise on English muffin.', price: 380 },
      { name: 'Banana Pancakes', desc: 'Fluffy pancakes, caramelized banana, maple syrup.', price: 280 },
      { name: 'Acai Bowl', desc: 'Acai blend, granola, fresh berries, honey.', price: 320 },
      { name: 'Breakfast Burrito', desc: 'Scrambled egg, black beans, cheddar, salsa.', price: 300 },
      { name: 'French Toast', desc: 'Brioche, vanilla custard, berry compote.', price: 260 }
    ]
  };

  /* ---------- Full Menu Panel ---------- */
  const fullMenu = document.getElementById('fullMenu');
  const fullMenuOverlay = document.getElementById('fullMenuOverlay');
  const fullMenuCloseBtn = document.getElementById('fullMenuCloseBtn');
  const openFullMenuBtn = document.getElementById('openFullMenuBtn');
  const openFullMenuBtnInline = document.getElementById('openFullMenuBtnInline');
  const tabs = document.querySelectorAll('#menuTabs .tab');
  const menuList = document.getElementById('menuList');

  function renderMenu(category) {
    const items = MENU[category] || [];
    menuList.innerHTML = items.map((it, i) => `
      <div class="menu-item" style="animation-delay:${i * 40}ms">
        <div>
          <h4>${it.name}</h4>
          <p>${it.desc}</p>
        </div>
        <div class="menu-price">₹${it.price}</div>
      </div>
    `).join('');
  }

  tabs.forEach(t => {
    t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.remove('is-active'));
      t.classList.add('is-active');
      renderMenu(t.dataset.tab);
    });
  });
  renderMenu('hot');

  function openFullMenu() {
    closeMenu();
    fullMenu.classList.add('is-open');
    fullMenuOverlay.classList.add('is-visible');
    fullMenu.setAttribute('aria-hidden', 'false');
    fullMenuOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeFullMenu() {
    fullMenu.classList.remove('is-open');
    fullMenuOverlay.classList.remove('is-visible');
    fullMenu.setAttribute('aria-hidden', 'true');
    if (!sideMenu.classList.contains('is-open') && !chatbot.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }
  openFullMenuBtn.addEventListener('click', openFullMenu);
  openFullMenuBtnInline.addEventListener('click', openFullMenu);
  fullMenuCloseBtn.addEventListener('click', closeFullMenu);
  fullMenuOverlay.addEventListener('click', closeFullMenu);

  /* ---------- Chatbot ---------- */
  const chatToggleBtn = document.getElementById('chatToggleBtn');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatbot = document.getElementById('chatbot');
  const chatBody = document.getElementById('chatBody');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');

  function addMsg(text, who = 'bot') {
    const el = document.createElement('div');
    el.className = `msg msg-${who}`;
    el.innerHTML = text;
    chatBody.appendChild(el);
    chatBody.scrollTop = chatBody.scrollHeight;
    return el;
  }

  function addTyping() {
    const el = document.createElement('div');
    el.className = 'msg msg-bot';
    el.innerHTML = `<span class="typing"><span></span><span></span><span></span></span>`;
    chatBody.appendChild(el);
    chatBody.scrollTop = chatBody.scrollHeight;
    return el;
  }

  // flatten menu for searching
  const ALL_ITEMS = [];
  Object.keys(MENU).forEach(cat => MENU[cat].forEach(it => ALL_ITEMS.push({ ...it, category: cat })));

  // map of common keywords → menu names
  const KEYWORDS = {
    coffee: ['Espresso', 'Cappuccino', 'Brown Butter Latte', 'Single-Origin Pour Over'],
    latte: ['Brown Butter Latte', 'Iced Spanish Latte', 'Iced Matcha Latte'],
    chai: ['Masala Chai'],
    tea: ['Masala Chai'],
    matcha: ['Iced Matcha Latte'],
    burger: ['Burger'],
    pizza: ['Margherita Pizza'],
    sandwich: ['Sandwich', 'Pesto Panini'],
    croissant: ['Almond Croissant', 'Plain Croissant'],
    brownie: ['Chocolate Brownie'],
    cheesecake: ['Pistachio Cheesecake'],
    tiramisu: ['Tiramisu'],
    cookie: ['Cookie (Choc Chip)'],
    pancake: ['Banana Pancakes'],
    pancakes: ['Banana Pancakes'],
    eggs: ['Eggs Benedict'],
    benedict: ['Eggs Benedict'],
    salad: ['Garden Salad'],
    lemonade: ['Sparkling Lemonade'],
    mocha: ['Mocha'],
    chocolate: ['Hot Chocolate', 'Chocolate Brownie', 'Mocha'],
    cold: ['Iced Americano', 'Iced Spanish Latte', 'Cold Brew', 'Iced Matcha Latte'],
    iced: ['Iced Americano', 'Iced Spanish Latte', 'Cold Brew', 'Iced Matcha Latte'],
    espresso: ['Espresso']
  };

  function findItems(query) {
    const q = query.toLowerCase();
    const matched = new Set();

    // direct name match
    ALL_ITEMS.forEach(it => {
      if (q.includes(it.name.toLowerCase())) matched.add(it.name);
    });
    // keyword match
    Object.keys(KEYWORDS).forEach(k => {
      if (q.includes(k)) KEYWORDS[k].forEach(n => matched.add(n));
    });
    // partial token match
    if (matched.size === 0) {
      ALL_ITEMS.forEach(it => {
        const toks = it.name.toLowerCase().split(/\s+/);
        if (toks.some(t => t.length > 3 && q.includes(t))) matched.add(it.name);
      });
    }
    return ALL_ITEMS.filter(it => matched.has(it.name));
  }

  function botReply(userText) {
    const t = userText.toLowerCase().trim();

    // greetings
    if (/^(hi|hello|hey|namaste|hola)\b/.test(t)) {
      return "Hi there! 👋 I'm your Cafe Assistant. Ask me about our menu, prices, hours, or how to find us.";
    }
    if (/(thank|thanks|thx)/.test(t)) {
      return "Anytime — see you at the cafe soon!";
    }
    if (/(bye|goodbye|see ya)/.test(t)) {
      return "Take care! Come visit when you're nearby.";
    }

    // hours
    if (/(hour|open|close|timing)/.test(t)) {
      return "We're open <strong>Mon–Fri 7am–9pm</strong> and <strong>Sat–Sun 8am–10pm</strong>.";
    }

    // location / address
    if (/(address|location|where|find|map|reach)/.test(t)) {
      return "We're at <strong>42 Linden Lane, SoMa, San Francisco, CA 94103</strong>. Look for the amber light through the window.";
    }

    // phone
    if (/(phone|call|number|contact)/.test(t)) {
      return "Give us a ring at <strong>+1 (415) 555-0142</strong>.";
    }

    // wifi
    if (/wifi|wi-fi|internet|laptop|work/.test(t)) {
      return "Yes, free Wi-Fi and plenty of outlets. Heads up: laptops closed during peak weekend brunch (Sat–Sun, 10am–1pm).";
    }

    // reservations
    if (/(reserv|book|table)/.test(t)) {
      return "We hold a few tables for reservations on weekends and weekday evenings — call us to book.";
    }

    // delivery
    if (/(deliver|takeaway|takeout|parcel)/.test(t)) {
      return "Yes, takeaway is always available — we also do catering for parties of 15+. Email events@brewandbloom.cafe.";
    }

    // vegan / dairy
    if (/(vegan|dairy|oat|almond|soy|milk)/.test(t)) {
      return "Oat, almond, and coconut milk are house standards at no extra charge. Daily vegan pastry too.";
    }

    // menu — full
    if (/(full menu|whole menu|see menu|show menu)/.test(t)) {
      setTimeout(openFullMenu, 400);
      return "Opening the full menu for you now…";
    }

    // generic price/menu queries
    if (/(menu|order|eat|drink|have)/.test(t) && !/(price|cost|how much|₹|\$)/.test(t)) {
      const sample = ALL_ITEMS.slice(0, 5).map(i => `• ${i.name} — ₹${i.price}`).join('<br/>');
      return `A few favorites:<br/>${sample}<br/><br/>Type a name or category (drinks, snacks, desserts) for more.`;
    }

    // category browse
    const catMap = { drink: 'hot', drinks: 'hot', coffee: 'hot', cold: 'cold', snack: 'snacks', snacks: 'snacks', dessert: 'desserts', desserts: 'desserts', brunch: 'brunch', breakfast: 'brunch' };
    for (const k in catMap) {
      if (new RegExp(`\\b${k}\\b`).test(t) && !findItems(t).length) {
        const list = MENU[catMap[k]].slice(0, 6).map(i => `• ${i.name} — <strong>₹${i.price}</strong>`).join('<br/>');
        return `Here's our ${k} selection:<br/>${list}`;
      }
    }

    // item / price match
    const matched = findItems(t);
    if (matched.length === 1) {
      const it = matched[0];
      return `<strong>${it.name}</strong> — ₹${it.price}.<br/><span style="opacity:.75">${it.desc}</span>`;
    }
    if (matched.length > 1) {
      const list = matched.slice(0, 6).map(i => `• ${i.name} — <strong>₹${i.price}</strong>`).join('<br/>');
      return `Here's what I found:<br/>${list}`;
    }

    return "I can help with our menu, prices, hours, location, Wi-Fi, reservations, or catering. What would you like to know?";
  }

  function handleSend(text) {
    const value = text.trim();
    if (!value) return;
    addMsg(value, 'user');
    chatInput.value = '';
    const t = addTyping();
    setTimeout(() => {
      t.remove();
      addMsg(botReply(value), 'bot');
    }, 600 + Math.random() * 400);
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSend(chatInput.value);
  });

  function openChat() {
    chatbot.classList.add('is-open');
    chatbot.setAttribute('aria-hidden', 'false');
    if (!chatBody.children.length) {
      addMsg("Hi! I'm the <strong>Cafe Assistant</strong> 👋<br/>Ask me about our menu, prices, hours, or where to find us.", 'bot');
      setTimeout(() => addMsg('Try: <em>"how much is a latte?"</em> or <em>"what time do you open?"</em>', 'bot'), 600);
    }
    setTimeout(() => chatInput.focus(), 350);
  }
  function closeChat() {
    chatbot.classList.remove('is-open');
    chatbot.setAttribute('aria-hidden', 'true');
  }
  chatToggleBtn.addEventListener('click', () => {
    if (chatbot.classList.contains('is-open')) closeChat();
    else openChat();
  });
  chatCloseBtn.addEventListener('click', closeChat);

  /* ---------- Image fallback ---------- */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('broken');
      img.alt = img.alt || 'Image unavailable';
    });
  });

})();
