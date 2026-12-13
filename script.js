(function () {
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
    data.categories.forEach((cat, idx) => {
      const link = document.createElement('a');
      link.href = `#cat-${cat.id}`;
      link.className = idx === 0 ? 'cat-link is-active' : 'cat-link';
      link.dataset.catId = cat.id;

      const num = document.createElement('span');
      num.className = 'cat-link-num';
      num.textContent = cat.number;

      link.appendChild(num);
      link.appendChild(document.createTextNode(cat.name));
      categoryNav.appendChild(link);
    });

    const mealsLink = document.createElement('a');
    mealsLink.href = '#cat-meals';
    mealsLink.className = 'cat-link';
    mealsLink.dataset.catId = 'meals';
    const mealsNum = document.createElement('span');
    mealsNum.className = 'cat-link-num';
    mealsNum.textContent = '07';
    mealsLink.appendChild(mealsNum);
    mealsLink.appendChild(document.createTextNode('Meals'));
    categoryNav.appendChild(mealsLink);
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
      grid.className = 'product-grid';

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

        const stepNav = document.createElement('div');
        stepNav.className = 'product-step-nav';

        const stepCounter = document.createElement('span');
        stepCounter.className = 'step-counter';
        stepCounter.textContent = `${product.number} / ${String(data.products.length).padStart(2, '0')}`;

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'step-next-btn';
        const isLast = Number(product.number) === data.products.length;
        nextBtn.textContent = isLast ? 'To Ranchi Vibe ↓' : 'Next Item ↓';
        nextBtn.addEventListener('click', () => {
          if (isLast) {
            const spaceSec = document.getElementById('space');
            if (spaceSec) spaceSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
          const visibleCards = Array.from(document.querySelectorAll('.product-card:not([hidden])'));
          const idx = visibleCards.indexOf(card);
          if (idx >= 0 && idx + 1 < visibleCards.length) {
            visibleCards[idx + 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            const spaceSec = document.getElementById('space');
            if (spaceSec) spaceSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });

        stepNav.appendChild(stepCounter);
        stepNav.appendChild(nextBtn);

        body.appendChild(catKicker);
        body.appendChild(topRow);
        body.appendChild(desc);
        body.appendChild(ingLine);
        body.appendChild(metaRow);
        body.appendChild(stepNav);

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
      dietButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeDiet = btn.dataset.diet || 'all';
      applyDietFilter();
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      activeDiet = 'all';
      dietButtons.forEach((b) => {
        b.classList.toggle('is-active', b.dataset.diet === 'all');
      });
      applyDietFilter();
    });
  }

  function setupScrollSpy() {
    const links = document.querySelectorAll('.cat-link');
    const sections = document.querySelectorAll('.category-section, .meals-section');
    const cards = document.querySelectorAll('.product-card');

    if (!('IntersectionObserver' in window)) {
      cards.forEach((c) => c.classList.add('is-in-view'));
      return;
    }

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

    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
          }
        });
      },
      { threshold: 0.08 }
    );

    cards.forEach((card) => cardObserver.observe(card));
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
