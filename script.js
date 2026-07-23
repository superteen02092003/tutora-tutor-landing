(() => {
  const step1Form   = document.getElementById('registerStep1');
  const step2Form   = document.getElementById('registerStep2');
  const formSuccess = document.getElementById('formSuccess');
  const subjectGrid = document.getElementById('subjectGrid');
  const gradeGrid   = document.getElementById('gradeGrid');
  const backBtn     = document.getElementById('backToStep1');

  let step1Data = {};

  // ===== CHIP TOGGLE =====
  function setupChips(grid) {
    grid.querySelectorAll('[data-value]').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('selected');
        clearError(grid.closest('.field-group').querySelector('.field-error'));
      });
    });
  }
  setupChips(subjectGrid);
  setupChips(gradeGrid);

  function getSelectedChips(grid) {
    return [...grid.querySelectorAll('.selected')].map(c => c.dataset.value);
  }

  // ===== VALIDATION HELPERS =====
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function clearError(el) { if (el) el.textContent = ''; }
  function markError(inputId, msg) {
    const el = document.getElementById(inputId);
    if (el) el.classList.add('is-error');
    showError(inputId + '-error', msg);
  }
  function clearFieldError(inputId) {
    const el = document.getElementById(inputId);
    if (el) { el.classList.remove('is-error'); showError(inputId + '-error', ''); }
  }

  ['fullname', 'phone', 'area'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearFieldError(id));
  });

  function validateStep1() {
    let ok = true;

    const name = document.getElementById('fullname').value.trim();
    if (!name) { markError('fullname', 'Vui lòng nhập họ và tên.'); ok = false; }
    else clearFieldError('fullname');

    const phone = document.getElementById('phone').value.trim().replace(/\s/g, '');
    if (!phone) { markError('phone', 'Vui lòng nhập số điện thoại.'); ok = false; }
    else if (!/^(0|\+84)[3-9]\d{8}$/.test(phone)) { markError('phone', 'Số điện thoại không hợp lệ (VD: 0912345678).'); ok = false; }
    else clearFieldError('phone');

    const area = document.getElementById('area').value;
    if (!area) { markError('area', 'Vui lòng chọn khu vực.'); ok = false; }
    else clearFieldError('area');

    return ok;
  }

  function validateStep2() {
    let ok = true;
    if (getSelectedChips(subjectGrid).length === 0) { showError('subject-error', 'Chọn ít nhất một môn.'); ok = false; }
    else showError('subject-error', '');
    if (getSelectedChips(gradeGrid).length === 0) { showError('grade-error', 'Chọn ít nhất một cấp lớp.'); ok = false; }
    else showError('grade-error', '');
    return ok;
  }

  function setStepIndicator(active) {
    const i1 = document.getElementById('stepItem1');
    const i2 = document.getElementById('stepItem2');
    const n1 = document.getElementById('stepNum1');
    if (active === 2) {
      i1.classList.remove('is-active');
      i1.classList.add('is-done');
      if (n1) n1.textContent = '✓';
      i2.classList.add('is-active');
    } else {
      i1.classList.remove('is-done');
      i1.classList.add('is-active');
      if (n1) n1.textContent = '1';
      i2.classList.remove('is-active');
    }
  }

  function goToStep2() {
    setStepIndicator(2);
    if (typeof gsap !== 'undefined') {
      gsap.to(step1Form, {
        autoAlpha: 0, duration: 0.2, ease: 'power2.in',
        onComplete() {
          step1Form.hidden = true;
          step2Form.hidden = false;
          gsap.from(step2Form, { autoAlpha: 0, duration: 0.25, ease: 'power2.out' });
        },
      });
    } else {
      step1Form.hidden = true; step2Form.hidden = false;
    }
  }

  function goToStep1() {
    setStepIndicator(1);
    if (typeof gsap !== 'undefined') {
      gsap.to(step2Form, {
        autoAlpha: 0, duration: 0.2, ease: 'power2.in',
        onComplete() {
          step2Form.hidden = true;
          step1Form.hidden = false;
          gsap.from(step1Form, { autoAlpha: 0, duration: 0.25, ease: 'power2.out' });
        },
      });
    } else {
      step2Form.hidden = true; step1Form.hidden = false;
    }
  }

  step1Form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep1()) return;

    step1Data = {
      fullname: document.getElementById('fullname').value.trim(),
      phone:    document.getElementById('phone').value.trim(),
      area:     document.getElementById('area').value,
    };

    goToStep2();
  });

  if (backBtn) backBtn.addEventListener('click', goToStep1);

  step2Form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateStep2()) return;

    const submitBtn = document.getElementById('submitStep2');
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-submit-text').textContent = 'Đang gửi...';

    const payload = {
      ...step1Data,
      subjects:    getSelectedChips(subjectGrid),
      grades:      getSelectedChips(gradeGrid),
      note:        document.getElementById('note').value.trim(),
      submittedAt: new Date().toISOString(),
    };

    const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwuOTIHctSqAiiQtM_uExrxhGob8GqP6RDwbJZBrt9ldgTaKKBQG9hkOm083mU94WwaXw/exec';

    await fetch(WEBHOOK_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    step2Form.hidden = true;
    formSuccess.hidden = false;
    document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.querySelectorAll('a[href="#form"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById('form');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { const f = target.querySelector('input'); if (f) f.focus(); }, 500);
      }
    });
  });

  // ===== FAQ ACCORDION =====
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    answer.style.height = '0px';
    answer.style.overflow = 'hidden';
    answer.style.transition = 'height 0.3s ease';

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach(i => {
        if (!i.classList.contains('is-open')) return;
        i.classList.remove('is-open');
        const a = i.querySelector('.faq-answer');
        a.style.height = '0px';
      });

      if (!isOpen) {
        item.classList.add('is-open');
        answer.style.height = answer.scrollHeight + 'px';
        const onEnd = () => { answer.style.height = 'auto'; answer.removeEventListener('transitionend', onEnd); };
        answer.addEventListener('transitionend', onEnd);
      }
    });
  });

  // ===== FEATURE TABS (auto-advancing, paused while off-screen) =====
  const featureList = document.getElementById('featureList');
  const featureVisual = document.getElementById('featureVisual');
  if (featureList) {
    const items = [...featureList.querySelectorAll('.feature-item')];
    const panes = featureVisual ? [...featureVisual.querySelectorAll('.visual-pane')] : [];
    let current = 0;
    let inView = false;

    function pauseFills() {
      items.forEach(item => {
        const fill = item.querySelector('.feature-fill');
        fill.style.animationPlayState = 'paused';
      });
    }

    function resumeFills() {
      items.forEach(item => {
        const fill = item.querySelector('.feature-fill');
        fill.style.animationPlayState = item.classList.contains('is-active') ? 'running' : 'paused';
      });
    }

    function activate(index) {
      current = (index + items.length) % items.length;
      items.forEach((item, i) => {
        const fill = item.querySelector('.feature-fill');
        item.classList.toggle('is-active', i === current);
        fill.style.animation = 'none';
        // force reflow so the animation restarts cleanly
        void fill.offsetWidth;
        fill.style.animation = '';
        fill.style.animationPlayState = (i === current && inView) ? 'running' : 'paused';
      });
      panes.forEach((pane, i) => pane.classList.toggle('is-active', i === current));
    }

    items.forEach((item, i) => {
      const row = item.querySelector('.feature-row');
      row.addEventListener('click', () => activate(i));

      const fill = item.querySelector('.feature-fill');
      fill.addEventListener('animationend', () => {
        if (item.classList.contains('is-active') && inView) activate(current + 1);
      });
    });

    activate(0);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) resumeFills(); else pauseFills();
      }, { threshold: 0.4 });
      io.observe(featureList);
    } else {
      inView = true;
    }
  }
})();

// ===== GSAP ANIMATIONS =====
(() => {
  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  // ---- Scroll-scrubbed pain narrative reveal ----
  gsap.utils.toArray('.pain-line').forEach(line => {
    gsap.to(line, {
      opacity: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: line,
        start: 'top 85%',
        end: 'top 50%',
        scrub: 0.3,
      },
    });
  });

  // ---- Gentle entrance & scroll reveals (tôn trọng prefers-reduced-motion) ----
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    function reveal(targets, trigger, vars = {}) {
      gsap.from(targets, {
        scrollTrigger: { trigger, start: 'top 82%' },
        y: 20, autoAlpha: 0, duration: 0.6,
        ...vars,
      });
    }

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 });
    heroTl
      .from('.logo-mark-lg', { y: 16, autoAlpha: 0, duration: 0.5 })
      .from('.hero .eyebrow', { y: 14, autoAlpha: 0, duration: 0.45 }, '-=0.25')
      .from('.hero-title', { y: 22, autoAlpha: 0, duration: 0.6 }, '-=0.25')
      .from('.hero-sub', { y: 16, autoAlpha: 0, duration: 0.5 }, '-=0.35')
      .from('.hero-actions, .hero-meta', { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, '-=0.25')
      .from('.hero-visual', { y: 24, autoAlpha: 0, duration: 0.6 }, '-=0.15');

    document.querySelectorAll('.section-head').forEach(h => reveal(h, h));
    reveal('.step', '.steps-grid', { stagger: 0.1 });
    reveal('.tier', '.progression-grid', { stagger: 0.1 });
    reveal('.terms-card', '.terms-card');
    reveal('.faq-item', '.faq-list', { stagger: 0.05, y: 12 });
    reveal('.final-cta-head', '.final-cta');
    reveal('.form-card', '.final-cta', { y: 24 });
  });
})();
