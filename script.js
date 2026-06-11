(() => {
  const form = document.getElementById('registerForm');
  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');
  const subjectGrid = document.getElementById('subjectGrid');
  const gradeGrid = document.getElementById('gradeGrid');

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

  // ===== VALIDATION =====
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function clearError(el) {
    if (el) el.textContent = '';
  }
  function clearFieldError(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
      input.classList.remove('is-error');
      showError(inputId + '-error', '');
    }
  }

  function markError(inputId, msg) {
    const input = document.getElementById(inputId);
    if (input) input.classList.add('is-error');
    showError(inputId + '-error', msg);
  }

  // Clear errors on input
  ['fullname', 'email', 'phone', 'area'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearFieldError(id));
  });

  function validate() {
    let valid = true;

    const fullname = document.getElementById('fullname').value.trim();
    if (!fullname) {
      markError('fullname', 'Vui lòng nhập họ và tên.');
      valid = false;
    } else {
      clearFieldError('fullname');
    }

    const email = document.getElementById('email').value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      markError('email', 'Vui lòng nhập email.');
      valid = false;
    } else if (!emailRe.test(email)) {
      markError('email', 'Email không hợp lệ.');
      valid = false;
    } else {
      clearFieldError('email');
    }

    const phone = document.getElementById('phone').value.trim().replace(/\s/g, '');
    const phoneRe = /^(0|\+84)[3-9]\d{8}$/;
    if (!phone) {
      markError('phone', 'Vui lòng nhập số điện thoại.');
      valid = false;
    } else if (!phoneRe.test(phone)) {
      markError('phone', 'Số điện thoại không hợp lệ (VD: 0912345678).');
      valid = false;
    } else {
      clearFieldError('phone');
    }

    const subjects = getSelectedChips(subjectGrid);
    if (subjects.length === 0) {
      showError('subject-error', 'Chọn ít nhất một môn.');
      valid = false;
    } else {
      showError('subject-error', '');
    }

    const grades = getSelectedChips(gradeGrid);
    if (grades.length === 0) {
      showError('grade-error', 'Chọn ít nhất một cấp lớp.');
      valid = false;
    } else {
      showError('grade-error', '');
    }

    const area = document.getElementById('area').value;
    if (!area) {
      markError('area', 'Vui lòng chọn khu vực.');
      valid = false;
    } else {
      clearFieldError('area');
    }

    return valid;
  }

  // ===== SUBMIT =====
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validate()) return;

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-submit-text').textContent = 'Đang gửi...';

    const payload = {
      fullname: document.getElementById('fullname').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      subjects: getSelectedChips(subjectGrid),
      grades: getSelectedChips(gradeGrid),
      area: document.getElementById('area').value,
      note: document.getElementById('note').value.trim(),
      submittedAt: new Date().toISOString(),
    };

    const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxgfD5ksNux-9-NTc0DBAsfDogZbai_cK-hEFw6YVyBXAfOalNt1Nq_Fgtc7FMGLA8POQ/exec';

    await fetch(WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    // Show success
    form.hidden = true;
    formSuccess.hidden = false;

    // Scroll form card into view
    document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ===== SMOOTH SCROLL for anchor links =====
  document.querySelectorAll('a[href="#form"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById('form');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Focus first input after scroll
        setTimeout(() => {
          const first = target.querySelector('input');
          if (first) first.focus();
        }, 500);
      }
    });
  });
})();
