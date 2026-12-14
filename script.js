(function () {
  // Subtle sticky header elevation on scroll
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const syncHeaderState = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', syncHeaderState, { passive: true });
    syncHeaderState();
  }
  // Mobile navigation toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Instant Hero -> Next Section on first scroll or touch swipe/tap on Hero
  const heroSection = document.querySelector('.hero');
  const nextAfterHero = document.getElementById('philosophy');
  if (heroSection && nextAfterHero) {
    let heroJumped = false;
    let touchStartY = 0;

    const jumpToNextSection = () => {
      if (heroJumped || window.scrollY > heroSection.offsetHeight * 0.4) return;
      heroJumped = true;
      nextAfterHero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY <= 10) heroJumped = false;
      },
      { passive: true }
    );

    heroSection.addEventListener(
      'wheel',
      (e) => {
        if (e.deltaY > 12 && window.scrollY < 40) {
          e.preventDefault();
          jumpToNextSection();
        }
      },
      { passive: false }
    );

    heroSection.addEventListener(
      'touchstart',
      (e) => {
        touchStartY = e.touches[0] ? e.touches[0].clientY : 0;
      },
      { passive: true }
    );

    heroSection.addEventListener(
      'touchend',
      (e) => {
        if (e.target.closest('a, button')) return;
        const endY = e.changedTouches[0] ? e.changedTouches[0].clientY : touchStartY;
        const delta = touchStartY - endY;
        if (delta > 18 || Math.abs(delta) < 8) {
          jumpToNextSection();
        }
      },
      { passive: true }
    );
  }

  // Opening List RSVP Dialog & Forms
  const rsvpDialog = document.getElementById('rsvp-dialog');
  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rsvpDialog && typeof rsvpDialog.showModal === 'function') {
        rsvpDialog.showModal();
      }
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rsvpDialog) rsvpDialog.close();
    });
  });

  if (rsvpDialog) {
    rsvpDialog.addEventListener('click', (event) => {
      if (event.target === rsvpDialog) rsvpDialog.close();
    });
  }

  document.querySelectorAll('.rsvp-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = form.querySelector('input[name="name"]');
      const contactInput = form.querySelector('input[name="contact"]');
      const feedback = form.querySelector('.form-feedback');

      const name = nameInput ? nameInput.value.trim() : '';
      const contact = contactInput ? contactInput.value.trim() : '';

      if (!name || !contact) {
        if (feedback) {
          feedback.textContent = 'Please enter your name and email or phone number.';
          feedback.className = 'form-feedback is-error';
        }
        return;
      }

      if (feedback) {
        feedback.textContent = `You're on the Ranchi opening list, ${name}! See you at SEVEN soon.`;
        feedback.className = 'form-feedback is-success';
      }
      form.reset();
    });
  });

  // Interactive Philosophy Infographic
  const spotlightCopy = {
    brews: {
      kicker: '01–02 · BREWS',
      text: 'Manual hot black coffee, chilled creamy cold coffee, classic milk coffee, Indian masala chai, and light black tea.',
    },
    mains: {
      kicker: '03–05 · BURGERS, SANDWICHES & HOTDOGS',
      text: 'Crispy aloo tikki veg burger, chicken & omelette-layered club specials, butter-grilled sandwiches, and classic chicken hotdog.',
    },
    sides: {
      kicker: '06 · GOLDEN SIDES',
      text: 'Crispy golden French fries and chunky seasoned potato wedges made for sharing.',
    },
    meals: {
      kicker: '3-PICK MEALS · 5% OFF',
      text: 'Pair any Coffee or Tea + Veg/Chicken Burger or Sandwich + Side to save 5% off combined prices.',
    },
  };

  const spotlightBox = document.getElementById('infographic-spotlight');
  const pillarTriggers = document.querySelectorAll('[data-pillar]');
  pillarTriggers.forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.dataset.pillar;
      const info = spotlightCopy[key];
      if (!info || !spotlightBox) return;

      pillarTriggers.forEach((btn) => {
        const active = btn.dataset.pillar === key;
        btn.classList.toggle('is-active', active);
        if (btn.hasAttribute('aria-pressed')) {
          btn.setAttribute('aria-pressed', String(active));
        }
      });

      const kickerEl = spotlightBox.querySelector('.spotlight-kicker');
      const textEl = spotlightBox.querySelector('p');
      if (kickerEl) kickerEl.textContent = info.kicker;
      if (textEl) textEl.textContent = info.text;
    });
  });

  // Live Meal Preview Triptych Updater
  const mealImageMap = {
    'BLACK COFFEE': 'assets/espresso-pour-over.jpg',
    'COLD COFFEE': 'assets/cold-coffee.jpg',
    'MILK COFFEE': 'assets/milk-coffee.jpg',
    'MILK TEA': 'assets/the-chai-route.jpg',
    'BLACK TEA': 'assets/jasmine-green-tea.jpg',
    'CLASSIC VEG BURGER': 'assets/the-pit-stop.jpg',
    'CLASSIC CHICKEN BURGER': 'assets/chicken-smash-burger.jpg',
    'CLUB CHICKEN BURGER': 'assets/club-chicken-burger.jpg',
    'CLASSIC VEG SANDWICH': 'assets/the-green-route.jpg',
    'CLASSIC CHICKEN SANDWICH': 'assets/classic-chicken-sandwich.jpg',
    'CLUB CHICKEN SANDWICH': 'assets/the-explorer.jpg',
    'CLASSIC FRENCH FRIES': 'assets/sea-salt-fries.jpg',
    'POTATO WEDGES': 'assets/the-trail-mix.jpg',
  };

  document.querySelectorAll('.meal-select').forEach((select) => {
    select.addEventListener('change', () => {
      const card = select.closest('.meal-card');
      const slot = select.dataset.slot;
      const img = card ? card.querySelector(`[data-slot-img="${slot}"]`) : null;
      const nextSrc = mealImageMap[select.value];
      if (img && nextSrc) {
        img.src = nextSrc;
        img.alt = select.value;
      }
    });
  });

  // Interactive Ranchi Vibe Time-Slot Switcher
  const vibeTabs = document.querySelectorAll('.vibe-tab');
  const vibeCards = document.querySelectorAll('[data-vibe-card]');
  vibeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.vibe;
      vibeTabs.forEach((t) => {
        const active = t.dataset.vibe === target;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      vibeCards.forEach((c) => {
        c.classList.toggle('is-highlighted', c.dataset.vibeCard === target);
      });
    });
  });

  // Render Circular Scroll-Driven Menu Gallery from window.SEVEN_MENU_DATA
  const data = window.SEVEN_MENU_DATA;
  if (!data) return;

  const categoryNav = document.getElementById('category-nav');
  const circularTrack = document.getElementById('menu-sections');
  const circularRing = document.getElementById('circular-ring');
  const circularCenterImg = document.getElementById('circular-center-img');
  const circularCenterNum = document.getElementById('circular-center-num');
  const circularCatKicker = document.getElementById('circular-cat-kicker');
  const circularCounter = document.getElementById('circular-counter');
  const circularItemName = document.getElementById('circular-item-name');
  const circularItemTitle = document.getElementById('circular-item-title');
  const circularItemDesc = document.getElementById('circular-item-desc');
  const circularItemIngredients = document.getElementById('circular-item-ingredients');
  const circularItemMeta = document.getElementById('circular-item-meta');
  const circularPrevBtn = document.getElementById('circular-prev-btn');
  const circularNextBtn = document.getElementById('circular-next-btn');
  const menuEmpty = document.getElementById('menu-empty');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const dietButtons = document.querySelectorAll('.diet-btn');

  // Product Detail Dialog
  const productDialog = document.getElementById('product-dialog');
  const dialogCloseBtn = document.getElementById('dialog-close-btn');
  const detailImage = document.getElementById('detail-image');
  const detailNumber = document.getElementById('detail-number');
  const detailBadges = document.getElementById('detail-badges');
  const detailName = document.getElementById('detail-name');
  const detailTitle = document.getElementById('detail-title');
  const detailPrice = document.getElementById('detail-price');
  const detailDescription = document.getElementById('detail-description');
  const detailIngredients = document.getElementById('detail-ingredients');
  const detailPreparation = document.getElementById('detail-preparation');

  let activeDiet = 'all';
  let filteredProducts = [];
  let activeIndex = 0;

  function createDietPill(product) {
    const span = document.createElement('span');
    span.className = `meta-pill ${product.isVeg ? 'is-veg' : 'is-nonveg'}`;
    const dot = document.createElement('span');
    dot.className = `diet-dot ${product.isVeg ? 'veg' : 'non-veg'}`;
    dot.setAttribute('aria-hidden', 'true');
    span.appendChild(dot);
    span.appendChild(document.createTextNode(product.dietary));
    return span;
  }

  function createBadge(text, extraClass) {
    const span = document.createElement('span');
    span.className = extraClass ? `meta-pill ${extraClass}` : 'meta-pill';
    span.textContent = text;
    return span;
  }

  function openProductDetail(product) {
    if (!productDialog) return;

    detailImage.src = product.image;
    detailImage.alt = product.imageAlt;
    detailNumber.textContent = `ITEM ${product.number}`;
    detailName.textContent = product.name;
    detailTitle.textContent = product.title;
    const priceText = product.price !== null ? `₹${product.price}` : product.priceLabel;
    if (priceText) {
      detailPrice.textContent = priceText;
      detailPrice.hidden = false;
    } else {
      detailPrice.textContent = '';
      detailPrice.hidden = true;
    }
    detailDescription.textContent = product.description;

    detailBadges.innerHTML = '';
    detailBadges.appendChild(createDietPill(product));
    if (product.temperature) {
      detailBadges.appendChild(createBadge(product.temperature, 'is-temp'));
    }

    detailIngredients.innerHTML = '';
    product.ingredients.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      detailIngredients.appendChild(li);
    });

    detailPreparation.innerHTML = '';
    product.preparation.forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      detailPreparation.appendChild(li);
    });

    if (typeof productDialog.showModal === 'function') {
      productDialog.showModal();
    }
  }

  function renderCategoryNav() {
    categoryNav.innerHTML = '';

    const mealsLink = document.createElement('a');
    mealsLink.href = '#cat-meals';
    mealsLink.className = 'cat-link is-active';
    mealsLink.dataset.catId = 'meals';
    const mealsNum = document.createElement('span');
    mealsNum.className = 'cat-link-num';
    mealsNum.textContent = '★';
    mealsLink.appendChild(mealsNum);
    mealsLink.appendChild(document.createTextNode('Meals'));
    categoryNav.appendChild(mealsLink);

    data.categories.forEach((cat) => {
      const link = document.createElement('a');
      link.href = `#cat-${cat.id}`;
      link.className = 'cat-link';
      link.dataset.catId = cat.id;

      const num = document.createElement('span');
      num.className = 'cat-link-num';
      num.textContent = cat.number;

      link.appendChild(num);
      link.appendChild(document.createTextNode(cat.name));

      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetIdx = filteredProducts.findIndex((p) => p.categoryId === cat.id);
        if (targetIdx >= 0) {
          scrollToItemIndex(targetIdx);
        } else if (circularTrack) {
          circularTrack.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      categoryNav.appendChild(link);
    });
  }

  function getOrbitRadius() {
    const wrap = circularRing ? circularRing.parentElement : null;
    const width = wrap ? wrap.clientWidth : 400;
    return Math.max(115, width / 2 - 4);
  }

  function buildCircularNodes() {
    if (!circularRing) return;
    circularRing.innerHTML = '';

    const total = filteredProducts.length;
    if (total === 0) return;

    const radius = getOrbitRadius();

    filteredProducts.forEach((product, idx) => {
      const angleDeg = (idx / total) * 360 - 90;
      const angleRad = (angleDeg * Math.PI) / 180;
      const x = Math.cos(angleRad) * radius;
      const y = Math.sin(angleRad) * radius;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === activeIndex ? 'circular-node is-active' : 'circular-node';
      btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${-getRingRotation()}deg)`;
      btn.setAttribute('aria-label', `${product.number}. ${product.name}`);
      btn.title = `${product.number}. ${product.name}`;

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.name;
      img.loading = 'lazy';
      btn.appendChild(img);

      btn.addEventListener('click', () => {
        scrollToItemIndex(idx);
      });

      circularRing.appendChild(btn);
    });
  }

  function getRingRotation() {
    const total = filteredProducts.length || 1;
    return -(activeIndex / total) * 360;
  }

  function setActiveProduct(idx) {
    if (filteredProducts.length === 0) return;
    const clamped = Math.max(0, Math.min(filteredProducts.length - 1, idx));
    activeIndex = clamped;

    const product = filteredProducts[activeIndex];
    const cat = data.categories.find((c) => c.id === product.categoryId);

    // Rotate ring so active node lands at the top (-90deg)
    const rot = getRingRotation();
    if (circularRing) {
      circularRing.style.transform = `rotate(${rot}deg)`;
      const nodes = circularRing.querySelectorAll('.circular-node');
      const total = filteredProducts.length;
      const radius = getOrbitRadius();
      nodes.forEach((node, i) => {
        const angleDeg = (i / total) * 360 - 90;
        const angleRad = (angleDeg * Math.PI) / 180;
        const x = Math.cos(angleRad) * radius;
        const y = Math.sin(angleRad) * radius;
        const scale = i === activeIndex ? 1.18 : 1;
        node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${-rot}deg) scale(${scale})`;
        node.classList.toggle('is-active', i === activeIndex);
      });
    }

    if (circularCenterImg) {
      circularCenterImg.src = product.image;
      circularCenterImg.alt = product.imageAlt;
    }
    if (circularCenterNum) circularCenterNum.textContent = product.number;
    if (circularCatKicker && cat) {
      circularCatKicker.textContent = `CATEGORY ${cat.number} — ${cat.name.toUpperCase()}`;
    }
    if (circularCounter) {
      circularCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
        filteredProducts.length
      ).padStart(2, '0')}`;
    }
    if (circularItemName) circularItemName.textContent = product.name;
    if (circularItemTitle) circularItemTitle.textContent = product.title;
    if (circularItemDesc) circularItemDesc.textContent = product.description;

    if (circularItemIngredients) {
      circularItemIngredients.innerHTML = '';
      const label = document.createElement('strong');
      label.textContent = 'Ingredients: ';
      circularItemIngredients.appendChild(label);
      circularItemIngredients.appendChild(document.createTextNode(product.ingredients.join(' · ')));
    }

    if (circularItemMeta) {
      circularItemMeta.innerHTML = '';
      circularItemMeta.appendChild(createDietPill(product));
      if (product.temperature) {
        circularItemMeta.appendChild(createBadge(product.temperature, 'is-temp'));
      }
      const detailBtn = document.createElement('button');
      detailBtn.type = 'button';
      detailBtn.className = 'detail-trigger';
      detailBtn.textContent = 'Recipe & Details';
      detailBtn.addEventListener('click', () => openProductDetail(product));
      circularItemMeta.appendChild(detailBtn);
    }

    // Highlight matching category in toolbar when inside gallery
    if (cat) {
      document.querySelectorAll('.cat-link').forEach((l) => {
        l.classList.toggle('is-active', l.dataset.catId === cat.id);
      });
    }
  }

  function scrollToItemIndex(idx) {
    if (!circularTrack || filteredProducts.length === 0) return;
    const clamped = Math.max(0, Math.min(filteredProducts.length - 1, idx));
    const trackTop = circularTrack.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, circularTrack.offsetHeight - window.innerHeight);
    const ratio = filteredProducts.length > 1 ? clamped / (filteredProducts.length - 1) : 0;
    const targetY = trackTop + ratio * scrollable - 150;
    window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    setActiveProduct(clamped);
  }

  function applyDietFilter() {
    filteredProducts = data.products.filter((p) => {
      if (!p.available) return false;
      if (activeDiet === 'veg') return p.isVeg;
      if (activeDiet === 'non-veg') return !p.isVeg;
      return true;
    });

    if (circularTrack) {
      circularTrack.hidden = filteredProducts.length === 0;
      const trackVh = Math.max(140, filteredProducts.length * 36);
      circularTrack.style.minHeight = `${trackVh}vh`;
    }
    if (menuEmpty) {
      menuEmpty.hidden = filteredProducts.length > 0;
    }

    activeIndex = 0;
    buildCircularNodes();
    if (filteredProducts.length > 0) {
      setActiveProduct(0);
    }
  }

  if (circularPrevBtn) {
    circularPrevBtn.addEventListener('click', () => {
      const prev = activeIndex > 0 ? activeIndex - 1 : filteredProducts.length - 1;
      scrollToItemIndex(prev);
    });
  }

  if (circularNextBtn) {
    circularNextBtn.addEventListener('click', () => {
      const next = activeIndex + 1 < filteredProducts.length ? activeIndex + 1 : 0;
      scrollToItemIndex(next);
    });
  }

  // Sync circular gallery index smoothly with page scroll
  let scrollRaf = null;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        if (!circularTrack || circularTrack.hidden || filteredProducts.length <= 1) return;
        const rect = circularTrack.getBoundingClientRect();
        const mealsEl = document.getElementById('cat-meals');
        const mealsRect = mealsEl ? mealsEl.getBoundingClientRect() : null;

        if (mealsRect && mealsRect.top > 120 && rect.top > 260) {
          document.querySelectorAll('.cat-link').forEach((l) => {
            l.classList.toggle('is-active', l.dataset.catId === 'meals');
          });
          return;
        }

        const totalScrollable = Math.max(1, circularTrack.offsetHeight - window.innerHeight * 0.75);
        const passed = Math.max(0, Math.min(totalScrollable, 160 - rect.top));
        const progress = passed / totalScrollable;
        const nextIdx = Math.min(
          filteredProducts.length - 1,
          Math.floor(progress * filteredProducts.length)
        );
        if (nextIdx !== activeIndex) {
          setActiveProduct(nextIdx);
        }
      });
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    if (filteredProducts.length > 0) {
      setActiveProduct(activeIndex);
    }
  });

  dietButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dietButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      activeDiet = btn.dataset.diet || 'all';
      applyDietFilter();
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      activeDiet = 'all';
      dietButtons.forEach((b) => {
        const isAll = b.dataset.diet === 'all';
        b.classList.toggle('is-active', isAll);
        b.setAttribute('aria-pressed', String(isAll));
      });
      applyDietFilter();
    });
  }

  if (dialogCloseBtn && productDialog) {
    dialogCloseBtn.addEventListener('click', () => productDialog.close());
    productDialog.addEventListener('click', (event) => {
      if (event.target === productDialog) productDialog.close();
    });
  }

  renderCategoryNav();
  applyDietFilter();
})();
