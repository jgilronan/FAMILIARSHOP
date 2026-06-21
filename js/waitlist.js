(function () {
  const form = document.getElementById('waitlist-form');
  const formWrapper = document.getElementById('form-wrapper');
  const successPanel = document.getElementById('form-success');

  function validateField(field) {
    const input = field.querySelector('input, textarea');
    if (!input || !input.required) return true;

    const valid = input.value.trim() !== '';
    field.classList.toggle('error', !valid);
    return valid;
  }

  function initValidation() {
    form.querySelectorAll('input, textarea').forEach(function (input) {
      input.addEventListener('blur', function () {
        const field = input.closest('.field');
        if (field && input.required) validateField(field);
      });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    let allValid = true;
    form.querySelectorAll('.field').forEach(function (field) {
      const input = field.querySelector('[required]');
      if (input && !validateField(field)) allValid = false;
    });

    if (!allValid) {
      const firstError = form.querySelector('.field.error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const entry = {
      id: Date.now(),
      submittedAt: new Date().toISOString(),
      name: form.name.value.trim(),
      number: form.number.value.trim(),
      describeSelf: form.describeSelf.value.trim(),
    };

    const existing = JSON.parse(localStorage.getItem('familiarShopWaitlist') || '[]');
    existing.push(entry);
    localStorage.setItem('familiarShopWaitlist', JSON.stringify(existing));

    formWrapper.style.display = 'none';
    successPanel.classList.add('visible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  initValidation();
})();
