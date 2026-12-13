(function () {
  /**
   * SEVEN Café — Location / Dedicated Wi-Fi Order-Taking & Live Kitchen Tracker
   * Normal website by default; switches to In-Cafe Order Mode when:
   *  1) Connected to dedicated cafe Wi-Fi / local host (e.g., sevencafe.local, ?cafe=1)
   *  2) Within the Ranchi cafe geofence via browser Geolocation
   *  3) Toggled manually via "Simulate Cafe Wi-Fi / Location" for preview/testing
   */
  const SEVEN_CAFE_CONFIG = {
    cafeName: 'SEVEN Café — Ranchi',
    wifiName: 'SEVEN_CAFE_GUEST',
    localHosts: ['sevencafe.local', 'order.sevencafe.local', '192.168.7.1'],
    // Ranchi reference coordinates (update to exact street coordinates at launch)
    location: {
      lat: 23.3441,
      lng: 85.3096,
      radiusMeters: 300,
    },
    stages: [
      { id: 'queued', label: 'On the List', note: 'Order received by SEVEN kitchen' },
      { id: 'preparation', label: 'Preparation', note: 'Prepping fresh ingredients' },
      { id: 'cooking', label: 'Cooking', note: 'Brewing, grilling & frying to order' },
      { id: 'plating', label: 'Plating', note: 'Final garnish & quality check' },
      { id: 'ready', label: 'Ready to Go', note: 'Ready for pickup at the counter' },
    ],
    autoAdvanceMs: 6000, // Real-time stage progression interval (6s per stage for live demo)
  };

  const STORAGE_KEY_ORDERS = 'seven_cafe_orders_v1';
  const STORAGE_KEY_MODE = 'seven_cafe_order_mode_v1';
  const STORAGE_KEY_EMAILS = 'seven_cafe_registered_emails_v1';
  const STORAGE_KEY_VERIFIED_EMAIL = 'seven_cafe_verified_email_v1';
  const channel =
    typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel('seven_cafe_orders')
      : null;

  let isCafeMode = false;
  let detectionReason = '';
  let cart = []; // [{ id, name, title, isVeg, qty }]
  let orders = loadOrders();
  let autoTimers = new Map();
  let pendingOtp = '';
  let pendingEmail = '';
  let verifiedEmail = sessionStorage.getItem(STORAGE_KEY_VERIFIED_EMAIL) || '';

  // DOM refs
  const modeBanner = document.getElementById('cafe-mode-banner');
  const modeStatusText = document.getElementById('cafe-mode-status');
  const detectLocationBtn = document.getElementById('detect-location-btn');
  const toggleDemoBtn = document.getElementById('toggle-cafe-mode-btn');
  const orderBar = document.getElementById('order-bar');
  const orderBarCount = document.getElementById('order-bar-count');
  const orderBarItems = document.getElementById('order-bar-items');
  const openOrderModalBtn = document.getElementById('open-order-modal-btn');
  const openTrackerBtn = document.getElementById('open-tracker-btn');

  const orderDialog = document.getElementById('order-dialog');
  const orderDialogClose = document.getElementById('order-dialog-close');
  const orderCartList = document.getElementById('order-cart-list');
  const orderCartEmpty = document.getElementById('order-cart-empty');
  const orderForm = document.getElementById('place-order-form');
  const orderTableInput = document.getElementById('order-table-input');
  const orderNoteInput = document.getElementById('order-note-input');
  const orderFeedback = document.getElementById('order-form-feedback');
  const heroOrderBtn = document.getElementById('hero-order-btn');
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
  const paymentUpiHint = document.getElementById('payment-upi-hint');
  const orderEmailInput = document.getElementById('order-email-input');
  const sendOtpBtn = document.getElementById('send-email-otp-btn');
  const emailVerifyHint = document.getElementById('email-verify-hint');
  const emailOtpRow = document.getElementById('email-otp-row');
  const orderOtpInput = document.getElementById('order-otp-input');
  const confirmOtpBtn = document.getElementById('confirm-email-otp-btn');
  const emailOtpPreview = document.getElementById('email-otp-preview');
  const submitOrderBtn = document.getElementById('submit-order-btn');

  const trackerSection = document.getElementById('live-order-tracker');
  const trackerList = document.getElementById('live-orders-list');

  function loadOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveOrders() {
    try {
      localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
    if (channel) {
      channel.postMessage({ type: 'orders-updated', orders });
    }
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function generateOrderCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const suffix = letters[Math.floor(Math.random() * letters.length)];
    return `SVN-${num}${suffix}`;
  }

  function checkInitialCafePresence() {
    const params = new URLSearchParams(window.location.search);
    const host = window.location.hostname;

    if (params.get('cafe') === '1' || params.get('wifi') === 'seven-cafe') {
      enableCafeMode(`Connected via ${SEVEN_CAFE_CONFIG.wifiName} QR / Wi-Fi`);
      return;
    }

    if (SEVEN_CAFE_CONFIG.localHosts.includes(host) || /^192\.168\./.test(host)) {
      enableCafeMode(`Connected to dedicated Wi-Fi (${SEVEN_CAFE_CONFIG.wifiName})`);
      return;
    }

    if (localStorage.getItem(STORAGE_KEY_MODE) === '1') {
      enableCafeMode(`In-Cafe Order Mode (${SEVEN_CAFE_CONFIG.wifiName})`);
      return;
    }

    updateModeUI();
  }

  function enableCafeMode(reason) {
    isCafeMode = true;
    detectionReason = reason;
    localStorage.setItem(STORAGE_KEY_MODE, '1');
    updateModeUI();
  }

  function disableCafeMode() {
    isCafeMode = false;
    detectionReason = '';
    localStorage.removeItem(STORAGE_KEY_MODE);
    updateModeUI();
  }

  function updateModeUI() {
    document.body.classList.toggle('is-cafe-mode', isCafeMode);

    if (modeBanner && modeStatusText) {
      if (isCafeMode) {
        modeBanner.classList.add('is-active');
        modeStatusText.textContent = `${detectionReason} — Table ordering & live kitchen tracker active`;
      } else {
        modeBanner.classList.remove('is-active');
        modeStatusText.textContent =
          'Browsing standard menu · Connect to SEVEN_CAFE_GUEST Wi-Fi or verify cafe location to order';
      }
    }

    if (toggleDemoBtn) {
      toggleDemoBtn.textContent = isCafeMode
        ? 'Exit Cafe Order Mode'
        : 'Simulate Cafe Wi-Fi / Location';
    }

    syncCardOrderButtons();
    renderOrderBar();
    renderTracker();
  }

  function detectGeolocation() {
    if (!navigator.geolocation) {
      if (modeStatusText) {
        modeStatusText.textContent =
          'Geolocation unavailable in this browser. Use Cafe Wi-Fi or Simulate mode.';
      }
      return;
    }

    if (detectLocationBtn) {
      detectLocationBtn.disabled = true;
      detectLocationBtn.textContent = 'Checking location...';
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          SEVEN_CAFE_CONFIG.location.lat,
          SEVEN_CAFE_CONFIG.location.lng
        );
        if (detectLocationBtn) {
          detectLocationBtn.disabled = false;
          detectLocationBtn.textContent = 'Verify Cafe Location';
        }
        if (dist <= SEVEN_CAFE_CONFIG.location.radiusMeters) {
          enableCafeMode(`Verified at ${SEVEN_CAFE_CONFIG.cafeName} (${Math.round(dist)}m)`);
        } else {
          if (modeStatusText) {
            modeStatusText.textContent = `You are ~${(dist / 1000).toFixed(
              1
            )} km away from Ranchi cafe. Use "Simulate Cafe Wi-Fi" to preview ordering.`;
          }
        }
      },
      () => {
        if (detectLocationBtn) {
          detectLocationBtn.disabled = false;
          detectLocationBtn.textContent = 'Verify Cafe Location';
        }
        if (modeStatusText) {
          modeStatusText.textContent =
            'Location permission declined. Connect to SEVEN_CAFE_GUEST Wi-Fi or click Simulate.';
        }
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }

  function addToCart(item) {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    syncCardOrderButtons();
    renderOrderBar();
    renderOrderCart();
  }

  function changeCartQty(id, delta) {
    const existing = cart.find((c) => c.id === id);
    if (!existing) return;
    existing.qty += delta;
    if (existing.qty <= 0) {
      cart = cart.filter((c) => c.id !== id);
    }
    syncCardOrderButtons();
    renderOrderBar();
    renderOrderCart();
  }

  function getCartQty(id) {
    const found = cart.find((c) => c.id === id);
    return found ? found.qty : 0;
  }

  function syncCardOrderButtons() {
    const data = window.SEVEN_MENU_DATA;
    if (!data) return;

    // 14 Menu Product Cards
    document.querySelectorAll('.product-card').forEach((card) => {
      const id = card.dataset.productId;
      const product = data.products.find((p) => p.id === id);
      if (!product) return;

      const metaRow = card.querySelector('.product-meta-row');
      if (!metaRow) return;

      let ctrl = metaRow.querySelector('.order-btn-wrap');
      if (!isCafeMode) {
        if (ctrl) ctrl.remove();
        return;
      }

      if (!ctrl) {
        ctrl = document.createElement('div');
        ctrl.className = 'order-btn-wrap';
        metaRow.appendChild(ctrl);
      }

      renderOrderControl(ctrl, {
        id: product.id,
        name: product.name,
        title: product.title,
        isVeg: product.isVeg,
      });
    });

    // Meal Cards (Veg Meal & Non-Veg Meal) with live selected picks
    const mealDefs = [
      {
        selector: '.meal-card-veg',
        baseId: 'veg-meal',
        name: 'VEG MEAL (5% OFF)',
        isVeg: true,
      },
      {
        selector: '.meal-card-nonveg',
        baseId: 'nonveg-meal',
        name: 'NON-VEG MEAL (5% OFF)',
        isVeg: false,
      },
    ];

    mealDefs.forEach((meal) => {
      const card = document.querySelector(meal.selector);
      if (!card) return;
      const footer = card.querySelector('.meal-footer');
      if (!footer) return;

      const getMealItem = () => {
        const drink = card.querySelector('[data-slot="drink"]')?.value || '';
        const main = card.querySelector('[data-slot="main"]')?.value || '';
        const side = card.querySelector('[data-slot="side"]')?.value || '';
        const comboKey = `${drink}|${main}|${side}`.toLowerCase().replace(/\s+/g, '-');
        return {
          id: `${meal.baseId}:${comboKey}`,
          name: meal.name,
          title: `${drink} + ${main} + ${side}`,
          isVeg: meal.isVeg,
        };
      };

      card.querySelectorAll('.meal-select').forEach((sel) => {
        if (!sel.dataset.boundMealSync) {
          sel.dataset.boundMealSync = '1';
          sel.addEventListener('change', () => syncCardOrderButtons());
        }
      });

      let ctrl = footer.querySelector('.order-btn-wrap');
      if (!isCafeMode) {
        if (ctrl) ctrl.remove();
        return;
      }

      if (!ctrl) {
        ctrl = document.createElement('div');
        ctrl.className = 'order-btn-wrap meal-order-wrap';
        footer.appendChild(ctrl);
      }

      renderOrderControl(ctrl, getMealItem());
    });
  }

  function renderOrderControl(container, item) {
    const qty = getCartQty(item.id);
    container.innerHTML = '';

    if (qty === 0) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'add-order-btn';
      btn.textContent = '+ Add to Order';
      btn.addEventListener('click', () => addToCart(item));
      container.appendChild(btn);
    } else {
      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.setAttribute('aria-label', `Remove one ${item.name}`);
      minus.textContent = '−';
      minus.addEventListener('click', () => changeCartQty(item.id, -1));

      const count = document.createElement('span');
      count.textContent = String(qty);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.setAttribute('aria-label', `Add one more ${item.name}`);
      plus.textContent = '+';
      plus.addEventListener('click', () => changeCartQty(item.id, 1));

      stepper.appendChild(minus);
      stepper.appendChild(count);
      stepper.appendChild(plus);
      container.appendChild(stepper);
    }
  }

  function renderOrderBar() {
    if (!orderBar) return;
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const showBar = isCafeMode && (totalCount > 0 || orders.length > 0);
    orderBar.hidden = !showBar;

    if (orderBarCount) {
      orderBarCount.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'items'} selected`;
    }

    if (orderBarItems) {
      orderBarItems.textContent =
        totalCount > 0
          ? cart.map((i) => `${i.qty}× ${i.name}`).join(' · ')
          : `${orders.length} active kitchen ${orders.length === 1 ? 'order' : 'orders'}`;
    }

    if (openOrderModalBtn) {
      openOrderModalBtn.hidden = totalCount === 0;
    }

    if (openTrackerBtn) {
      openTrackerBtn.hidden = orders.length === 0;
    }
  }

  function renderOrderCart() {
    if (!orderCartList || !orderCartEmpty) return;
    orderCartList.innerHTML = '';

    if (cart.length === 0) {
      orderCartEmpty.hidden = false;
      if (orderForm) orderForm.hidden = true;
      return;
    }

    orderCartEmpty.hidden = true;
    if (orderForm) orderForm.hidden = false;

    cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'order-cart-row';

      const info = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = item.name;
      const sub = document.createElement('span');
      sub.textContent = item.title;
      info.appendChild(name);
      info.appendChild(sub);

      const ctrl = document.createElement('div');
      ctrl.className = 'order-btn-wrap';
      renderOrderControl(ctrl, item);

      li.appendChild(info);
      li.appendChild(ctrl);
      orderCartList.appendChild(li);
    });
  }

  function normalizeContact(value) {
    const raw = (value || '').trim();
    if (!raw) return '';
    if (raw.includes('@')) return raw.toLowerCase();
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : '';
  }

  function isValidContact(value) {
    const raw = (value || '').trim();
    if (raw.includes('@')) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
    }
    return raw.replace(/\D/g, '').length >= 10;
  }

  function getRegisteredEmails() {
    const defaults = ['demo@seventhecafe.in', 'hello@seventhecafe.in', '9876543210'];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EMAILS);
      const saved = raw ? JSON.parse(raw) : [];
      return Array.from(new Set([...defaults, ...saved.map(normalizeContact).filter(Boolean)]));
    } catch {
      return defaults;
    }
  }

  function registerEmail(contact) {
    const clean = normalizeContact(contact);
    if (!clean) return;
    const list = getRegisteredEmails();
    if (!list.includes(clean)) {
      list.push(clean);
      try {
        localStorage.setItem(STORAGE_KEY_EMAILS, JSON.stringify(list));
      } catch {
        // Ignore storage errors
      }
    }
  }

  function syncVerificationUI() {
    if (!submitOrderBtn) return;
    if (verifiedEmail) {
      if (orderEmailInput && !orderEmailInput.value) {
        orderEmailInput.value = verifiedEmail;
      }
      if (emailVerifyHint) {
        emailVerifyHint.textContent = `Verified: ${verifiedEmail}`;
        emailVerifyHint.className = 'verify-hint is-ok';
      }
      if (emailOtpRow) emailOtpRow.hidden = true;
      submitOrderBtn.disabled = false;
      submitOrderBtn.textContent = 'Place Order & Get Code';
    } else {
      submitOrderBtn.disabled = true;
      submitOrderBtn.textContent = 'Verify Email / Phone to Book Order';
    }
  }

  function placeOrder(tableOrName, note, email, paymentMethod) {
    const now = Date.now();
    const newOrder = {
      code: generateOrderCode(),
      table: tableOrName,
      note: note,
      email: email,
      paymentMethod: paymentMethod || 'Cash',
      items: cart.map((c) => ({ ...c })),
      stageIndex: 0,
      createdAt: now,
      stageUpdatedAt: now,
    };

    orders.unshift(newOrder);
    cart = [];
    saveOrders();
    syncCardOrderButtons();
    renderOrderBar();
    renderOrderCart();
    renderTracker();
    startAutoProgression(newOrder.code);

    if (orderDialog) orderDialog.close();
    if (trackerSection) {
      trackerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function advanceOrderStage(code) {
    const order = orders.find((o) => o.code === code);
    if (!order) return;
    if (order.stageIndex < SEVEN_CAFE_CONFIG.stages.length - 1) {
      order.stageIndex += 1;
      order.stageUpdatedAt = Date.now();
      saveOrders();
      renderTracker();
    } else {
      stopAutoProgression(code);
    }
  }

  function removeOrder(code) {
    stopAutoProgression(code);
    orders = orders.filter((o) => o.code !== code);
    saveOrders();
    renderOrderBar();
    renderTracker();
  }

  function startAutoProgression(code) {
    stopAutoProgression(code);
    const timer = setInterval(() => {
      const order = orders.find((o) => o.code === code);
      if (!order || order.stageIndex >= SEVEN_CAFE_CONFIG.stages.length - 1) {
        stopAutoProgression(code);
        return;
      }
      advanceOrderStage(code);
    }, SEVEN_CAFE_CONFIG.autoAdvanceMs);
    autoTimers.set(code, timer);
  }

  function stopAutoProgression(code) {
    const existing = autoTimers.get(code);
    if (existing) {
      clearInterval(existing);
      autoTimers.delete(code);
    }
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderTracker() {
    if (!trackerSection || !trackerList) return;

    if (!isCafeMode || orders.length === 0) {
      trackerSection.hidden = true;
      trackerList.innerHTML = '';
      return;
    }

    trackerSection.hidden = false;
    trackerList.innerHTML = '';

    orders.forEach((order) => {
      const currentStage = SEVEN_CAFE_CONFIG.stages[order.stageIndex] || SEVEN_CAFE_CONFIG.stages[0];
      const isReady = order.stageIndex === SEVEN_CAFE_CONFIG.stages.length - 1;

      const card = document.createElement('article');
      card.className = isReady ? 'tracker-card is-ready' : 'tracker-card';

      const head = document.createElement('div');
      head.className = 'tracker-head';

      const codeBox = document.createElement('div');
      const codeLabel = document.createElement('span');
      codeLabel.className = 'tracker-kicker';
      codeLabel.textContent = `ORDER CODE · ${order.table} · ${formatTime(order.createdAt)}${
        order.paymentMethod ? ` · ${order.paymentMethod}` : ''
      }${order.email ? ` · ${order.email}` : ''}`;
      const codeVal = document.createElement('h4');
      codeVal.className = 'tracker-code';
      codeVal.textContent = order.code;
      codeBox.appendChild(codeLabel);
      codeBox.appendChild(codeVal);

      const statusBadge = document.createElement('span');
      statusBadge.className = isReady ? 'tracker-status-pill is-ready' : 'tracker-status-pill';
      statusBadge.textContent = currentStage.label;

      head.appendChild(codeBox);
      head.appendChild(statusBadge);

      const itemSummary = document.createElement('p');
      itemSummary.className = 'tracker-items';
      itemSummary.textContent =
        order.items
          .map((i) => {
            const isMeal = i.id && (i.id.startsWith('veg-meal:') || i.id.startsWith('nonveg-meal:'));
            return isMeal && i.title ? `${i.qty}× ${i.name} (${i.title})` : `${i.qty}× ${i.name}`;
          })
          .join(' · ') + (order.note ? ` — Note: ${order.note}` : '');

      // 5-Stage Real-Time Stepper
      const stepper = document.createElement('ol');
      stepper.className = 'stage-stepper';
      SEVEN_CAFE_CONFIG.stages.forEach((st, idx) => {
        const li = document.createElement('li');
        if (idx < order.stageIndex) li.className = 'is-done';
        else if (idx === order.stageIndex) li.className = 'is-current';

        const dot = document.createElement('span');
        dot.className = 'stage-dot';
        dot.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'stage-label';
        label.textContent = st.label;

        li.appendChild(dot);
        li.appendChild(label);
        stepper.appendChild(li);
      });

      const liveNote = document.createElement('p');
      liveNote.className = 'tracker-live-note';
      liveNote.textContent = `Live update (${formatTime(order.stageUpdatedAt)}): ${currentStage.note}`;

      const actions = document.createElement('div');
      actions.className = 'tracker-actions';

      if (!isReady) {
        const nextStageBtn = document.createElement('button');
        nextStageBtn.type = 'button';
        nextStageBtn.className = 'tracker-btn';
        nextStageBtn.textContent = 'Kitchen: Next Stage →';
        nextStageBtn.addEventListener('click', () => advanceOrderStage(order.code));
        actions.appendChild(nextStageBtn);
      }

      const dismissBtn = document.createElement('button');
      dismissBtn.type = 'button';
      dismissBtn.className = 'tracker-btn is-muted';
      dismissBtn.textContent = isReady ? 'Collected / Clear' : 'Cancel';
      dismissBtn.addEventListener('click', () => removeOrder(order.code));
      actions.appendChild(dismissBtn);

      card.appendChild(head);
      card.appendChild(itemSummary);
      card.appendChild(stepper);
      card.appendChild(liveNote);
      card.appendChild(actions);
      trackerList.appendChild(card);
    });
  }

  // Event wiring
  if (detectLocationBtn) {
    detectLocationBtn.addEventListener('click', detectGeolocation);
  }

  if (toggleDemoBtn) {
    toggleDemoBtn.addEventListener('click', () => {
      if (isCafeMode) {
        disableCafeMode();
      } else {
        enableCafeMode(`Connected to ${SEVEN_CAFE_CONFIG.wifiName} (Cafe Order Mode)`);
      }
    });
  }

  if (openOrderModalBtn && orderDialog) {
    openOrderModalBtn.addEventListener('click', () => {
      renderOrderCart();
      syncVerificationUI();
      if (orderFeedback) orderFeedback.textContent = '';
      if (typeof orderDialog.showModal === 'function') orderDialog.showModal();
    });
  }

  if (orderEmailInput) {
    orderEmailInput.addEventListener('input', () => {
      const val = normalizeContact(orderEmailInput.value);
      if (verifiedEmail && val !== verifiedEmail) {
        verifiedEmail = '';
        sessionStorage.removeItem(STORAGE_KEY_VERIFIED_EMAIL);
        if (emailVerifyHint) {
          emailVerifyHint.textContent =
            'Must be registered on SEVEN Opening List (sample: demo@seventhecafe.in or 9876543210).';
          emailVerifyHint.className = 'verify-hint';
        }
        syncVerificationUI();
      }
    });
  }

  if (sendOtpBtn && orderEmailInput) {
    sendOtpBtn.addEventListener('click', () => {
      const rawInput = orderEmailInput.value.trim();
      if (!isValidContact(rawInput)) {
        if (emailVerifyHint) {
          emailVerifyHint.textContent = 'Enter a valid email address or 10-digit phone number.';
          emailVerifyHint.className = 'verify-hint is-err';
        }
        return;
      }

      const normalized = normalizeContact(rawInput);
      const registered = getRegisteredEmails();
      if (!registered.includes(normalized)) {
        if (emailVerifyHint) {
          emailVerifyHint.textContent =
            'Email or phone not found in registered list. Register via the Opening List form first (or try demo@seventhecafe.in / 9876543210).';
          emailVerifyHint.className = 'verify-hint is-err';
        }
        if (emailOtpRow) emailOtpRow.hidden = true;
        return;
      }

      pendingEmail = normalized;
      pendingOtp = String(Math.floor(100000 + Math.random() * 900000));
      if (emailVerifyHint) {
        emailVerifyHint.textContent = `Verification code sent to ${rawInput}.`;
        emailVerifyHint.className = 'verify-hint is-ok';
      }
      if (emailOtpRow) emailOtpRow.hidden = false;
      if (emailOtpPreview) {
        emailOtpPreview.textContent = `Verification code preview: ${pendingOtp}`;
        emailOtpPreview.className = 'verify-hint';
      }
      if (orderOtpInput) {
        orderOtpInput.value = '';
        orderOtpInput.focus();
      }
    });
  }

  if (confirmOtpBtn && orderOtpInput) {
    confirmOtpBtn.addEventListener('click', () => {
      const entered = orderOtpInput.value.trim();
      if (!pendingOtp || entered !== pendingOtp) {
        if (emailOtpPreview) {
          emailOtpPreview.textContent = `Invalid code. Expected ${pendingOtp}.`;
          emailOtpPreview.className = 'verify-hint is-err';
        }
        return;
      }

      verifiedEmail = pendingEmail;
      sessionStorage.setItem(STORAGE_KEY_VERIFIED_EMAIL, verifiedEmail);
      pendingOtp = '';
      syncVerificationUI();
    });
  }

  if (openTrackerBtn && trackerSection) {
    openTrackerBtn.addEventListener('click', () => {
      trackerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (orderDialogClose && orderDialog) {
    orderDialogClose.addEventListener('click', () => orderDialog.close());
    orderDialog.addEventListener('click', (e) => {
      if (e.target === orderDialog) orderDialog.close();
    });
  }

  if (heroOrderBtn) {
    heroOrderBtn.addEventListener('click', () => {
      if (!isCafeMode) {
        enableCafeMode(`Connected to ${SEVEN_CAFE_CONFIG.wifiName} (Cafe Order Mode)`);
      }
      const menuSection = document.getElementById('menu');
      if (menuSection) {
        menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  paymentRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (paymentUpiHint) {
        paymentUpiHint.hidden = radio.value !== 'UPI';
      }
    });
  });

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!verifiedEmail) {
        if (orderFeedback) {
          orderFeedback.textContent = 'Please verify your registered email or phone before booking.';
          orderFeedback.className = 'form-feedback is-error';
        }
        return;
      }
      const table = orderTableInput ? orderTableInput.value.trim() : '';
      const note = orderNoteInput ? orderNoteInput.value.trim() : '';
      const selectedPayment =
        document.querySelector('input[name="paymentMethod"]:checked')?.value || 'Cash';
      if (!table) {
        if (orderFeedback) {
          orderFeedback.textContent = 'Please enter your table number or pickup name.';
          orderFeedback.className = 'form-feedback is-error';
        }
        return;
      }
      placeOrder(table, note, verifiedEmail, selectedPayment);
      orderForm.reset();
      if (paymentUpiHint) paymentUpiHint.hidden = true;
      syncVerificationUI();
    });
  }

  document.addEventListener('seven:contact-registered', (e) => {
    if (e.detail && e.detail.contact) {
      registerEmail(e.detail.contact);
    }
  });

  if (channel) {
    channel.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'orders-updated') {
        orders = e.data.orders || [];
        renderOrderBar();
        renderTracker();
      }
    });
  }

  document.addEventListener('seven:menu-rendered', () => {
    syncCardOrderButtons();
  });

  // Resume auto-progression for any unfinished persisted orders
  orders.forEach((o) => {
    if (o.stageIndex < SEVEN_CAFE_CONFIG.stages.length - 1) {
      startAutoProgression(o.code);
    }
  });

  checkInitialCafePresence();
})();
