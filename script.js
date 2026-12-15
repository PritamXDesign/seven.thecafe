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
        feedback.textContent = `Thanks, ${name}! We've received your visit request and look forward to welcoming you at SEVEN.`;
        feedback.className = 'form-feedback is-success';
      }
      form.reset();
    });
  });

  // Live Meal Preview Triptych Updater
  const mealImageMap = {
    'BLACK COFFEE': 'assets/espresso-pour-over.jpg',
    'COLD COFFEE': 'assets/cold-coffee.jpg',
    'MILK COFFEE': 'assets/milk-coffee.jpg',
    'MILK TEA': 'assets/the-chai-route.jpg',
    'BLACK TEA': 'assets/black-tea.jpg',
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

  // Interactive Ranchi Vibe Time-Slot Switcher (with 20s Clock Ring Timer)
  const vibeTabs = Array.from(document.querySelectorAll('.vibe-tab'));
  const vibeCards = document.querySelectorAll('[data-vibe-card]');
  const vibeOrder = vibeTabs.map((t) => t.dataset.vibe);
  const VIBE_INTERVAL_MS = 20000;
  let vibeTimerId = null;

  const scheduleNextVibe = (currentTarget) => {
    if (vibeTimerId) {
      window.clearTimeout(vibeTimerId);
    }
    if (!vibeOrder.length) return;
    vibeTimerId = window.setTimeout(() => {
      const idx = vibeOrder.indexOf(currentTarget);
      const nextTarget = vibeOrder[(idx + 1) % vibeOrder.length];
      setActiveVibe(nextTarget);
    }, VIBE_INTERVAL_MS);
  };

  const setActiveVibe = (target) => {
    vibeTabs.forEach((t) => {
      const active = t.dataset.vibe === target;
      t.classList.remove('is-active');
      if (active) {
        // Restart the 20s SVG clock ring animation cleanly
        void t.offsetWidth;
        t.classList.add('is-active');
      }
      t.setAttribute('aria-selected', String(active));
    });
    vibeCards.forEach((c) => {
      c.classList.toggle('is-highlighted', c.dataset.vibeCard === target);
    });
    scheduleNextVibe(target);
  };

  vibeTabs.forEach((tab) => {
    tab.addEventListener('click', () => setActiveVibe(tab.dataset.vibe));
  });
  vibeCards.forEach((card) => {
    card.addEventListener('click', () => setActiveVibe(card.dataset.vibeCard));
  });

  if (vibeOrder.length) {
    scheduleNextVibe(vibeOrder[0]);
  }

  // Render Grouped Modern Menu (Beverages / Food / Sides) + Shortlist Retention UX
  const data = window.SEVEN_MENU_DATA;
  if (!data) return;

  const menuSections = document.getElementById('menu-sections');
  const menuEmpty = document.getElementById('menu-empty');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const groupPills = document.querySelectorAll('.group-pill');
  const dietBtns = document.querySelectorAll('.diet-btn');
  const savedCountPill = document.getElementById('saved-count-pill');
  const savedCountNum = document.getElementById('saved-count-num');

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

  const STORAGE_SAVED_KEY = 'seven_cafe_saved_picks_v1';
  let activeGroup = 'all';
  let activeDiet = 'all';
  let savedOnly = false;
  let savedIds = [];
  try {
    savedIds = JSON.parse(localStorage.getItem(STORAGE_SAVED_KEY) || '[]');
  } catch {
    savedIds = [];
  }

  const MENU_GROUPS = [
    {
      id: 'bev',
      tag: 'BEV',
      title: 'Beverages',
      subtitle: 'Handcrafted hot & cold brews to start or slow down.',
      categories: ['coffee', 'tea'],
    },
    {
      id: 'food',
      tag: 'FOOD',
      title: 'Food',
      subtitle: 'Freshly grilled, toasted & stacked to order.',
      categories: ['burgers', 'sandwiches', 'hotdogs'],
    },
    {
      id: 'sides',
      tag: 'SIDES',
      title: 'Sides',
      subtitle: 'Crisp golden companions made for sharing.',
      categories: ['sides'],
    },
  ];

  function getGroupForCategory(catId) {
    if (catId === 'coffee' || catId === 'tea') return 'bev';
    if (catId === 'sides') return 'sides';
    return 'food';
  }

  function syncSavedCounter() {
    if (!savedCountPill || !savedCountNum) return;
    const isEmpty = savedIds.length === 0;
    savedCountPill.hidden = isEmpty;
    savedCountNum.textContent = String(savedIds.length);
    if (isEmpty && savedOnly) {
      savedOnly = false;
      savedCountPill.setAttribute('aria-pressed', 'false');
    }
  }

  function toggleSavedItem(id, btn) {
    const wasSavedOnly = savedOnly;
    if (savedIds.includes(id)) {
      savedIds = savedIds.filter((x) => x !== id);
    } else {
      savedIds.push(id);
    }
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
    const isSaved = savedIds.includes(id);
    btn.classList.toggle('is-saved', isSaved);
    btn.setAttribute('aria-pressed', String(isSaved));
    btn.textContent = isSaved ? '★ Saved' : '☆ Save';
    syncSavedCounter();
    if (wasSavedOnly) {
      applyMenuFilters();
    }
  }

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
    detailNumber.textContent = `${getGroupForCategory(product.categoryId).toUpperCase()}`;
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

  function renderMenuSections() {
    menuSections.innerHTML = '';

    MENU_GROUPS.forEach((group) => {
      const groupProducts = data.products.filter(
        (p) => p.available && group.categories.includes(p.categoryId)
      );

      const chapter = document.createElement('section');
      chapter.className = 'menu-group-chapter';
      chapter.dataset.groupId = group.id;

      const head = document.createElement('div');
      head.className = 'group-chapter-head';

      const headLeft = document.createElement('div');
      headLeft.className = 'group-chapter-left';

      const tagPill = document.createElement('span');
      tagPill.className = `group-tag-pill is-${group.id}`;
      tagPill.textContent = group.tag;

      const h3 = document.createElement('h3');
      h3.className = 'group-chapter-title';
      h3.textContent = group.title;

      headLeft.appendChild(tagPill);
      headLeft.appendChild(h3);

      const sub = document.createElement('p');
      sub.className = 'group-chapter-sub';
      sub.textContent = group.subtitle;

      head.appendChild(headLeft);
      head.appendChild(sub);

      const grid = document.createElement('div');
      grid.className = 'modern-menu-grid';

      groupProducts.forEach((product) => {
        const card = document.createElement('article');
        card.className = 'modern-menu-card';
        card.dataset.diet = product.isVeg ? 'veg' : 'non-veg';
        card.dataset.productId = product.id;
        card.dataset.groupId = group.id;

        const media = document.createElement('div');
        media.className = 'modern-card-media';

        const img = document.createElement('img');
        img.src = `${product.image}?v=35`;
        img.alt = product.imageAlt;
        img.width = 640;
        img.height = 480;
        img.loading = Number(product.number) <= 4 ? 'eager' : 'lazy';

        const typeBadge = document.createElement('span');
        typeBadge.className = `modern-card-type is-${group.id}`;
        typeBadge.textContent = group.tag;

        media.appendChild(img);
        media.appendChild(typeBadge);

        const body = document.createElement('div');
        body.className = 'modern-card-body';

        const headRow = document.createElement('div');
        headRow.className = 'modern-card-head';

        const titles = document.createElement('div');
        const h4 = document.createElement('h4');
        h4.className = 'modern-card-name';
        h4.textContent = product.name;

        const titleP = document.createElement('p');
        titleP.className = 'modern-card-title';
        titleP.textContent = product.title;

        titles.appendChild(h4);
        titles.appendChild(titleP);

        const dietDot = document.createElement('span');
        dietDot.className = `diet-dot ${product.isVeg ? 'veg' : 'non-veg'}`;
        dietDot.title = product.dietary;
        dietDot.setAttribute('aria-label', product.dietary);

        headRow.appendChild(titles);
        headRow.appendChild(dietDot);

        const desc = document.createElement('p');
        desc.className = 'modern-card-desc';
        desc.textContent = product.description;

        const ing = document.createElement('p');
        ing.className = 'modern-card-ing';
        const ingLabel = document.createElement('strong');
        ingLabel.textContent = 'Ingredients: ';
        ing.appendChild(ingLabel);
        ing.appendChild(document.createTextNode(product.ingredients.join(' · ')));

        const foot = document.createElement('div');
        foot.className = 'modern-card-foot';

        if (product.temperature) {
          foot.appendChild(createBadge(product.temperature, 'is-temp'));
        }

        const isSaved = savedIds.includes(product.id);
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = isSaved ? 'save-item-btn is-saved' : 'save-item-btn';
        saveBtn.setAttribute('aria-pressed', String(isSaved));
        saveBtn.textContent = isSaved ? '★ Saved' : '☆ Save';
        saveBtn.addEventListener('click', () => toggleSavedItem(product.id, saveBtn));

        const detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.className = 'detail-trigger';
        detailBtn.textContent = 'Recipe →';
        detailBtn.addEventListener('click', () => openProductDetail(product));

        foot.appendChild(saveBtn);
        foot.appendChild(detailBtn);

        body.appendChild(headRow);
        body.appendChild(desc);
        body.appendChild(ing);
        body.appendChild(foot);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });

      chapter.appendChild(head);
      chapter.appendChild(grid);
      menuSections.appendChild(chapter);
    });
  }

  function applyMenuFilters() {
    let totalVisible = 0;

    document.querySelectorAll('.menu-group-chapter').forEach((chapter) => {
      const groupMatches = activeGroup === 'all' || chapter.dataset.groupId === activeGroup;
      let chapterVisible = 0;

      chapter.querySelectorAll('.modern-menu-card').forEach((card) => {
        const dietMatches = activeDiet === 'all' || card.dataset.diet === activeDiet;
        const savedMatches = !savedOnly || savedIds.includes(card.dataset.productId);
        const show = groupMatches && dietMatches && savedMatches;
        card.hidden = !show;
        if (show) {
          chapterVisible += 1;
          totalVisible += 1;
        }
      });

      chapter.hidden = chapterVisible === 0;
    });

    if (menuEmpty) {
      menuEmpty.hidden = totalVisible > 0;
    }
  }

  groupPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      groupPills.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');
      activeGroup = pill.dataset.group || 'all';
      applyMenuFilters();
    });
  });

  dietBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDiet = btn.dataset.diet || 'all';
      dietBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      applyMenuFilters();
    });
  });

  if (savedCountPill) {
    savedCountPill.addEventListener('click', () => {
      savedOnly = !savedOnly;
      savedCountPill.setAttribute('aria-pressed', String(savedOnly));
      applyMenuFilters();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      activeGroup = 'all';
      activeDiet = 'all';
      savedOnly = false;
      groupPills.forEach((p) => {
        const isAll = p.dataset.group === 'all';
        p.classList.toggle('is-active', isAll);
        p.setAttribute('aria-selected', String(isAll));
      });
      dietBtns.forEach((b) => {
        const isAll = b.dataset.diet === 'all';
        b.classList.toggle('is-active', isAll);
        b.setAttribute('aria-pressed', String(isAll));
      });
      if (savedCountPill) savedCountPill.setAttribute('aria-pressed', 'false');
      applyMenuFilters();
    });
  }

  if (dialogCloseBtn && productDialog) {
    dialogCloseBtn.addEventListener('click', () => productDialog.close());
    productDialog.addEventListener('click', (event) => {
      if (event.target === productDialog) productDialog.close();
    });
  }

  // Sticky Menu Heading & Para (hides softly when Meals or next section enters)
  const menuStage = document.getElementById('menu-items-stage');
  const menuStickyHead = document.getElementById('menu-sticky-head');
  const mealsSection = document.getElementById('cat-meals');

  if (menuStage && menuStickyHead && mealsSection) {
    let menuScrollTicking = false;
    const updateMenuStickyState = () => {
      menuScrollTicking = false;
      const stageRect = menuStage.getBoundingClientRect();
      const mealsRect = mealsSection.getBoundingClientRect();
      const headerHeight = 76;
      const isStuck = stageRect.top <= headerHeight && stageRect.bottom > headerHeight + 120;
      const mealsEntering = mealsRect.top <= headerHeight + menuStickyHead.offsetHeight + 48;

      menuStickyHead.classList.toggle('is-stuck', isStuck);
      menuStickyHead.classList.toggle('is-hidden', isStuck && mealsEntering);
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!menuScrollTicking) {
          menuScrollTicking = true;
          window.requestAnimationFrame(updateMenuStickyState);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateMenuStickyState, { passive: true });
    updateMenuStickyState();
  }

  renderMenuSections();
  applyMenuFilters();
  syncSavedCounter();
})();
