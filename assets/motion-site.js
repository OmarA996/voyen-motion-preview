(function () {
  'use strict';

  var reduceQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = Boolean(reduceQuery && reduceQuery.matches);

  var CATALOG = {
    'wb-156-burgundy': {
      nameEn: 'Work Bag 15.6" — Burgundy',
      nameAr: 'شنطة العمل 15.6 بوصة — برغندي',
      price: 1700,
      img: './assets/media/voyen-hero-desktop.jpg'
    },
    'wb-14-burgundy': {
      nameEn: 'Work Bag 14" — Burgundy',
      nameAr: 'شنطة العمل 14 بوصة — برغندي',
      price: 1700,
      img: './assets/media/voyen-workday.jpg'
    },
    'wb-14-brown': {
      nameEn: 'Work Bag 14" — Dark Brown',
      nameAr: 'شنطة العمل 14 بوصة — بني غامق',
      price: 1700,
      img: './assets/media/voyen-brown-lifestyle.jpg'
    },
    'wb-14-black': {
      nameEn: 'Work Bag 14" — Black',
      nameAr: 'شنطة العمل 14 بوصة — أسود',
      price: 1700,
      img: './assets/media/voyen-black-banner.jpg'
    }
  };

  var SIZE_SPECS = {
    '14': {
      dims: '35 × 25 × 12',
      laptopEn: 'Up to 14" laptops',
      laptopAr: 'تستوعب لابتوب حتى 14 بوصة',
      shadesEn: 'Burgundy · Black · Brown · Olive',
      shadesAr: 'برغندي · أسود · بني · زيتوني',
      sku: 'wb-14-burgundy'
    },
    '156': {
      dims: '40 × 30 × 12',
      laptopEn: 'Up to 15.6" laptops',
      laptopAr: 'تستوعب لابتوب حتى 15.6 بوصة',
      shadesEn: 'Burgundy (In Stock) · Cloud Dancer, Black, Brown (Waitlist)',
      shadesAr: 'برغندي (متوفر) · كلاود دانسر، أسود، بني (قائمة انتظار)',
      sku: 'wb-156-burgundy'
    }
  };

  var isAr = false;
  var activeSize = '14';
  var activeChapter = 0;
  var cinemaPaused = false;
  var bag = [];

  function formatEgp(amount) {
    return isAr ? amount.toLocaleString('en-US') + ' ج.م' : 'EGP ' + amount.toLocaleString('en-US');
  }

  // Hero load choreography + still settle
  window.requestAnimationFrame(function () {
    document.documentElement.classList.add('hero-ready');
    var stills = document.querySelectorAll('.hero-still');
    for (var s = 0; s < stills.length; s++) {
      stills[s].classList.add('is-settled');
    }
  });

  // Safe video autoplay handling (reduced motion pauses autoplay)
  var autoVideos = document.querySelectorAll('video[data-ms-autoplay]');
  for (var v = 0; v < autoVideos.length; v++) {
    autoVideos[v].muted = true;
    autoVideos[v].playsInline = true;
    if (reduced) {
      autoVideos[v].removeAttribute('autoplay');
      try { autoVideos[v].pause(); } catch (err) {}
    } else if (!autoVideos[v].hasAttribute('data-chapter-vid') || autoVideos[v].getAttribute('data-chapter-vid') === '0') {
      autoVideos[v].play().catch(function () {});
    }
  }

  // Word-by-word scroll-fill manifesto builder (orvante-agency technique)
  var manifestoEl = document.getElementById('manifesto-text');
  var wordSpans = [];

  function buildManifestoWords() {
    if (!manifestoEl) {
      return;
    }
    var raw = isAr ? manifestoEl.getAttribute('data-ar') : manifestoEl.getAttribute('data-en');
    var tokens = (raw || '').trim().split(/\s+/);
    manifestoEl.innerHTML = '';
    wordSpans = tokens.map(function (tok, idx) {
      var sp = document.createElement('span');
      sp.className = 'm-word' + (reduced ? ' is-lit' : '');
      sp.textContent = tok + (idx < tokens.length - 1 ? ' ' : '');
      manifestoEl.appendChild(sp);
      return sp;
    });
    updateManifestoFill();
  }

  function updateManifestoFill() {
    if (!manifestoEl || !wordSpans.length) {
      return;
    }
    if (reduced) {
      for (var r = 0; r < wordSpans.length; r++) {
        wordSpans[r].classList.add('is-lit');
      }
      return;
    }
    var rect = manifestoEl.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    var start = vh * 0.86;
    var end = vh * 0.22;
    var progress = (start - rect.top) / Math.max(1, start - end + rect.height * 0.45);
    progress = Math.max(0, Math.min(1, progress));
    var litCount = Math.round(progress * wordSpans.length);
    for (var i = 0; i < wordSpans.length; i++) {
      wordSpans[i].classList.toggle('is-lit', i < litCount);
    }
  }

  // Sticky 3-Chapter Vertical Cinema Controller
  var chapters = document.querySelectorAll('.chapter');
  var chapterVids = document.querySelectorAll('[data-chapter-vid]');
  var chapterTabs = document.querySelectorAll('.cinema-tab');
  var progressBar = document.getElementById('cinema-progress-bar');
  var pauseBtn = document.getElementById('cinema-pause-btn');

  function setChapter(idx) {
    activeChapter = idx;
    for (var i = 0; i < chapters.length; i++) {
      chapters[i].classList.toggle('is-active', i === idx);
    }
    for (var t = 0; t < chapterTabs.length; t++) {
      var on = t === idx;
      chapterTabs[t].classList.toggle('is-active', on);
      chapterTabs[t].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (var k = 0; k < chapterVids.length; k++) {
      var vid = chapterVids[k];
      var match = k === idx;
      vid.classList.toggle('is-active', match);
      if (match && !reduced && !cinemaPaused) {
        vid.play().catch(function () {});
      } else {
        try { vid.pause(); } catch (err) {}
      }
    }
  }

  document.addEventListener('click', function (e) {
    var sel = e.target.closest('[data-select-chapter]');
    if (sel) {
      setChapter(parseInt(sel.getAttribute('data-select-chapter') || '0', 10));
      return;
    }
    var chap = e.target.closest('.chapter');
    if (chap) {
      setChapter(parseInt(chap.getAttribute('data-chapter') || '0', 10));
    }
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      cinemaPaused = !cinemaPaused;
      pauseBtn.textContent = cinemaPaused ? (isAr ? 'تشغيل' : 'PLAY') : (isAr ? 'إيقاف' : 'PAUSE');
      var curVid = chapterVids[activeChapter];
      if (curVid) {
        if (cinemaPaused) {
          curVid.pause();
        } else {
          curVid.play().catch(function () {});
        }
      }
    });
  }

  function tickCinemaProgress() {
    var curVid = chapterVids[activeChapter];
    if (curVid && progressBar && curVid.duration > 0) {
      var pct = (curVid.currentTime / curVid.duration) * 100;
      progressBar.style.width = pct.toFixed(1) + '%';
    }
    window.requestAnimationFrame(tickCinemaProgress);
  }
  window.requestAnimationFrame(tickCinemaProgress);

  // Scroll-sync nav theme (dark over cinema -> light over travertine sheet) + chapter auto-switch
  var navEl = document.getElementById('site-nav');
  var sheetEl = document.querySelector('.travertine-sheet');
  var scrollPending = false;

  function onScrollFrame() {
    scrollPending = false;
    updateManifestoFill();

    if (navEl) {
      navEl.classList.toggle('is-scrolled', window.scrollY > 36);
      if (sheetEl) {
        var sheetTop = sheetEl.getBoundingClientRect().top;
        navEl.classList.toggle('is-light', sheetTop <= 72);
      }
    }

    if (window.innerWidth > 860 && chapters.length) {
      var mid = (window.innerHeight || 900) * 0.48;
      var bestIdx = activeChapter;
      var bestDist = Infinity;
      for (var i = 0; i < chapters.length; i++) {
        var r = chapters[i].getBoundingClientRect();
        var center = (r.top + r.bottom) / 2;
        var d = Math.abs(center - mid);
        if (r.top < window.innerHeight * 0.72 && r.bottom > window.innerHeight * 0.2 && d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx !== activeChapter) {
        setChapter(bestIdx);
      }
    }
  }

  window.addEventListener('scroll', function () {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });

  // IntersectionObserver section reveals
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    for (var ri = 0; ri < revealEls.length; ri++) {
      revealEls[ri].classList.add('is-in');
    }
  } else {
    var io = new IntersectionObserver(function (entries, observer) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          entries[e].target.classList.add('is-in');
          observer.unobserve(entries[e].target);
        }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    for (var ri2 = 0; ri2 < revealEls.length; ri2++) {
      io.observe(revealEls[ri2]);
    }
  }

  // Size switcher (14" vs 15.6")
  function renderSpecs() {
    var s = SIZE_SPECS[activeSize] || SIZE_SPECS['14'];
    var dimsEl = document.getElementById('spec-dims');
    var lapEl = document.getElementById('spec-laptop');
    var shEl = document.getElementById('spec-shades');
    if (dimsEl) dimsEl.textContent = s.dims;
    if (lapEl) lapEl.textContent = isAr ? s.laptopAr : s.laptopEn;
    if (shEl) shEl.textContent = isAr ? s.shadesAr : s.shadesEn;
  }

  var sizeBtns = document.querySelectorAll('.size-btn');
  for (var sb = 0; sb < sizeBtns.length; sb++) {
    sizeBtns[sb].addEventListener('click', function () {
      activeSize = this.getAttribute('data-size') || '14';
      for (var j = 0; j < sizeBtns.length; j++) {
        var on = sizeBtns[j] === this;
        sizeBtns[j].classList.toggle('is-active', on);
        sizeBtns[j].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      renderSpecs();
    });
  }

  // Film Lightbox
  var filmModal = document.getElementById('film-modal');
  var lbVid = document.getElementById('lightbox-video');
  function openFilm() {
    if (!filmModal) return;
    filmModal.hidden = false;
    if (lbVid) {
      lbVid.currentTime = 0;
      lbVid.muted = false;
      lbVid.play().catch(function () {});
    }
  }
  function closeFilm() {
    if (!filmModal) return;
    filmModal.hidden = true;
    if (lbVid) lbVid.pause();
  }
  var openFilmBtn = document.getElementById('open-film');
  var heroReelBtn = document.getElementById('hero-reel-trigger');
  if (openFilmBtn) openFilmBtn.addEventListener('click', openFilm);
  if (heroReelBtn) heroReelBtn.addEventListener('click', openFilm);
  if (filmModal) {
    filmModal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-film')) closeFilm();
    });
  }

  // Restock Notify Modal
  var notifyModal = document.getElementById('notify-modal');
  var notifySkuEl = document.getElementById('notify-sku');
  var notifyForm = document.getElementById('notify-form');
  var notifyStatus = document.getElementById('notify-status');

  function openNotify(skuName) {
    if (!notifyModal) return;
    if (notifySkuEl) notifySkuEl.textContent = skuName;
    if (notifyStatus) notifyStatus.textContent = '';
    notifyModal.hidden = false;
  }
  if (notifyModal) {
    notifyModal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-notify')) notifyModal.hidden = true;
    });
  }
  if (notifyForm) {
    notifyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (notifyStatus) {
        notifyStatus.textContent = isAr
          ? 'تم تسجيل طلبك في المعاينة بنجاح — سيصلك تنبيه فور توفر الدفعة القادمة.'
          : 'Restock alert recorded for preview — you will hear first when the next Cairo batch lands.';
      }
      notifyForm.reset();
    });
  }

  // Slide-Over Bag Drawer
  var bagDrawer = document.getElementById('bag-drawer');
  var bagCountEl = document.getElementById('bag-count');
  var drawerItems = document.getElementById('drawer-items');
  var bagSub = document.getElementById('bag-sub');
  var bagShip = document.getElementById('bag-ship');
  var bagGrand = document.getElementById('bag-grand');

  function renderBag() {
    if (bagCountEl) bagCountEl.textContent = String(bag.length);
    if (!drawerItems) return;
    if (!bag.length) {
      drawerItems.innerHTML = '<p style="color:rgba(20,19,17,0.62);font-size:14px;">' +
        (isAr ? 'سلتك فارغة حالياً. أضيفي شنطة العمل 14 أو 15.6 بوصة.' : 'Your bag is empty. Add Work Bag 14" or 15.6" to see your total COD cost.') +
        '</p>';
      if (bagSub) bagSub.textContent = formatEgp(0);
      if (bagShip) bagShip.textContent = formatEgp(0);
      if (bagGrand) bagGrand.textContent = formatEgp(0);
      return;
    }
    var sub = 0;
    drawerItems.innerHTML = bag.map(function (item, idx) {
      sub += item.price;
      return '<div class="bag-row">' +
        '<img src="' + item.img + '" alt="">' +
        '<div><strong style="display:block;font-size:14px;font-weight:500;">' + (isAr ? item.nameAr : item.nameEn) + '</strong>' +
        '<span style="font-size:13px;color:rgba(20,19,17,0.62);">' + formatEgp(item.price) + '</span></div>' +
        '<button type="button" class="bag-remove" data-remove-idx="' + idx + '">' + (isAr ? 'حذف' : 'Remove') + '</button>' +
      '</div>';
    }).join('');
    if (bagSub) bagSub.textContent = formatEgp(sub);
    if (bagShip) bagShip.textContent = formatEgp(100);
    if (bagGrand) bagGrand.textContent = formatEgp(sub + 100);
  }

  function addSku(skuKey) {
    var item = CATALOG[skuKey];
    if (!item) return;
    bag.push(item);
    renderBag();
    if (bagDrawer) bagDrawer.hidden = false;
  }

  var bagOpenBtn = document.getElementById('bag-open');
  if (bagOpenBtn && bagDrawer) {
    bagOpenBtn.addEventListener('click', function () {
      renderBag();
      bagDrawer.hidden = false;
    });
    bagDrawer.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-bag')) bagDrawer.hidden = true;
      var rem = e.target.getAttribute('data-remove-idx');
      if (rem !== null) {
        bag.splice(parseInt(rem, 10), 1);
        renderBag();
      }
    });
  }

  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add-sku]');
    if (addBtn) {
      addSku(addBtn.getAttribute('data-add-sku'));
      return;
    }
    var notBtn = e.target.closest('[data-notify-sku]');
    if (notBtn) {
      openNotify(notBtn.getAttribute('data-notify-sku') || 'Voyen Restock');
    }
  });

  var specAdd = document.getElementById('spec-add-btn');
  if (specAdd) {
    specAdd.addEventListener('click', function () {
      var s = SIZE_SPECS[activeSize] || SIZE_SPECS['14'];
      addSku(s.sku);
    });
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeFilm();
      if (notifyModal) notifyModal.hidden = true;
      if (bagDrawer) bagDrawer.hidden = true;
    }
  });

  // Bilingual EN / AR RTL Switcher
  function applyLang() {
    document.documentElement.setAttribute('lang', isAr ? 'ar' : 'en');
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    var textNodes = document.querySelectorAll('[data-en][data-ar]');
    for (var i = 0; i < textNodes.length; i++) {
      if (textNodes[i].id === 'manifesto-text') continue;
      textNodes[i].textContent = isAr ? textNodes[i].getAttribute('data-ar') : textNodes[i].getAttribute('data-en');
    }
    var htmlNodes = document.querySelectorAll('[data-en-html][data-ar-html]');
    for (var j = 0; j < htmlNodes.length; j++) {
      htmlNodes[j].innerHTML = isAr ? htmlNodes[j].getAttribute('data-ar-html') : htmlNodes[j].getAttribute('data-en-html');
    }
    if (pauseBtn) {
      pauseBtn.textContent = cinemaPaused ? (isAr ? 'تشغيل' : 'PLAY') : (isAr ? 'إيقاف' : 'PAUSE');
    }
    buildManifestoWords();
    renderSpecs();
    renderBag();
  }

  var langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      isAr = !isAr;
      applyLang();
    });
  }

  buildManifestoWords();
  renderSpecs();
  renderBag();
  onScrollFrame();
}());
