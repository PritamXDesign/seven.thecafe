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

  // Render Complete Digital Menu from window.SEVEN_MENU_DATA
  const data = window.SEVEN_MENU_DATA;
  if (!data) return;

  const categoryNav = document.getElementById('category-nav');
  const menuSections = document.getElementById('menu-sections');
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
      categoryNav.appendChild(link);
    });
  }

  function renderMenuSections() {
    menuSections.innerHTML = '';

    data.categories.forEach((cat) => {
      const catProducts = data.products.filter(
        (p) => p.categoryId === cat.id && p.available
      );

      const section = document.createElement('section');
      section.className = 'category-section';
      section.id = `cat-${cat.id}`;
      section.dataset.catId = cat.id;

      const head = document.createElement('div');
      head.className = 'category-head';

      const headLeft = document.createElement('div');
      headLeft.className = 'category-head-left';

      const num = document.createElement('span');
      num.className = 'category-num';
      num.textContent = `CATEGORY ${cat.number}`;

      const h2 = document.createElement('h3');
      h2.className = 'category-name';
      h2.textContent = cat.name;

      headLeft.appendChild(num);
      headLeft.appendChild(h2);

      const sub = document.createElement('p');
      sub.className = 'category-subtitle';
      sub.textContent = cat.subtitle;

      head.appendChild(headLeft);
      head.appendChild(sub);

      const grid = document.createElement('div');
      grid.className = catProducts.length === 1 ? 'product-grid is-single-item' : 'product-grid';

      catProducts.forEach((product) => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.dataset.diet = product.isVeg ? 'veg' : 'non-veg';
        card.dataset.productId = product.id;

        const media = document.createElement('div');
        media.className = 'product-media';

        const img = document.createElement('img');
        img.src = product.image;
        img.alt = product.imageAlt;
        img.width = 640;
        img.height = 400;
        img.loading = Number(product.number) <= 2 ? 'eager' : 'lazy';

        const numBadge = document.createElement('span');
        numBadge.className = 'product-number-badge';
        numBadge.textContent = product.number;

        media.appendChild(img);
        media.appendChild(numBadge);

        const body = document.createElement('div');
        body.className = 'product-body';

        const catKicker = document.createElement('p');
        catKicker.className = 'product-category-kicker';
        catKicker.textContent = `CATEGORY ${cat.number} — ${cat.name}`;

        const topRow = document.createElement('div');
        topRow.className = 'product-top-row';

        const titles = document.createElement('div');
        const h4 = document.createElement('h4');
        h4.className = 'product-name';
        h4.textContent = product.name;

        const titleP = document.createElement('p');
        titleP.className = 'product-title';
        titleP.textContent = product.title;

        titles.appendChild(h4);
        titles.appendChild(titleP);

        topRow.appendChild(titles);
        const priceText = product.price !== null ? `₹${product.price}` : product.priceLabel;
        if (priceText) {
          const price = document.createElement('span');
          price.className = 'product-price';
          price.textContent = priceText;
          topRow.appendChild(price);
        }

        const desc = document.createElement('p');
        desc.className = 'product-desc';
        desc.textContent = product.description;

        const ingLine = document.createElement('p');
        ingLine.className = 'product-ingredients-line';
        const ingLabel = document.createElement('strong');
        ingLabel.textContent = 'Ingredients: ';
        ingLine.appendChild(ingLabel);
        ingLine.appendChild(document.createTextNode(product.ingredients.join(' · ')));

        const metaRow = document.createElement('div');
        metaRow.className = 'product-meta-row';

        metaRow.appendChild(createDietPill(product));
        if (product.temperature) {
          metaRow.appendChild(createBadge(product.temperature, 'is-temp'));
        }

        const detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.className = 'detail-trigger';
        detailBtn.textContent = 'Recipe & Details';
        detailBtn.addEventListener('click', () => openProductDetail(product));

        metaRow.appendChild(detailBtn);

        body.appendChild(catKicker);
        body.appendChild(topRow);
        body.appendChild(desc);
        body.appendChild(ingLine);
        body.appendChild(metaRow);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });

      section.appendChild(head);
      section.appendChild(grid);
      menuSections.appendChild(section);
    });
  }

  function applyDietFilter() {
    let totalVisible = 0;

    document.querySelectorAll('.category-section').forEach((section) => {
      let sectionVisible = 0;
      section.querySelectorAll('.product-card').forEach((card) => {
        const matches = activeDiet === 'all' || card.dataset.diet === activeDiet;
        card.hidden = !matches;
        if (matches) {
          sectionVisible += 1;
          totalVisible += 1;
        }
      });
      section.hidden = sectionVisible === 0;
    });

    if (menuEmpty) {
      menuEmpty.hidden = totalVisible > 0;
    }
  }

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

  function setupScrollSpy() {
    const links = document.querySelectorAll('.cat-link');
    const sections = document.querySelectorAll('.category-section, .meals-section');

    if (!('IntersectionObserver' in window)) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.catId;
            links.forEach((l) => {
              l.classList.toggle('is-active', l.dataset.catId === id);
            });
          }
        });
      },
      { rootMargin: '-18% 0px -68% 0px' }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  if (dialogCloseBtn && productDialog) {
    dialogCloseBtn.addEventListener('click', () => productDialog.close());
    productDialog.addEventListener('click', (event) => {
      if (event.target === productDialog) productDialog.close();
    });
  }

  renderCategoryNav();
  renderMenuSections();
  setupScrollSpy();
})();
