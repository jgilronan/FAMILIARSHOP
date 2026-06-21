(function () {
  const form = document.getElementById('waitlist-form');
  const formWrapper = document.getElementById('form-wrapper');
  const successPanel = document.getElementById('form-success');
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitBtnDefault = submitBtn.innerHTML;

  const config = window.SUPABASE_CONFIG || {};
  const TABLE = config.table || 'waitlistform';
  const COL = config.columns || { name: 'Name', number: 'Number', description: 'Description' };

  function friendlyError(error) {
    const msg = (error && error.message) || '';
    if (msg.includes('row-level security')) {
      return 'The database security rules are blocking submissions. In Supabase, run the SQL policies we set up for public insert.';
    }
    if (msg.includes('Could not find') && msg.includes('column')) {
      return 'A column name does not match your Supabase table. Open js/supabase-config.js and set describeColumn to the exact name in Table Editor (often description or describe_self).';
    }
    if (msg.includes('Invalid API key') || msg.includes('JWT')) {
      return 'The API key may be wrong or incomplete. In Supabase go to API Keys, copy the full publishable or anon key again, and update js/supabase-config.js.';
    }
    if (msg.includes('relation') && msg.includes('does not exist')) {
      return 'The table waitlistform was not found. Check the table name in Supabase Table Editor matches waitlistform.';
    }
    if (msg) return msg;
    return 'Something went wrong saving your profile. Please try again in a moment.';
  }

  function getSupabaseClient() {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      throw new Error('Supabase config is missing. Check js/supabase-config.js');
    }
    if (config.anonKey === 'PASTE_YOUR_ANON_KEY_HERE') {
      throw new Error('Paste your anon key into js/supabase-config.js');
    }
    if (!window.supabase) {
      throw new Error('Supabase library failed to load');
    }
    return window.supabase.createClient(config.url, config.anonKey);
  }

  function showFormError(message) {
    let banner = document.getElementById('form-submit-error');
    if (!banner) {
      banner = document.createElement('p');
      banner.id = 'form-submit-error';
      banner.className = 'form-submit-error';
      form.insertBefore(banner, form.querySelector('.form-actions'));
    }
    banner.textContent = message;
    banner.hidden = false;
  }

  function hideFormError() {
    const banner = document.getElementById('form-submit-error');
    if (banner) banner.hidden = true;
  }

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

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideFormError();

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

    const payload = {
      [COL.name]: form.name.value.trim(),
      [COL.number]: form.number.value.trim(),
      [COL.description]: form.describeSelf.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from(TABLE).insert(payload);

      if (error) {
        console.error('Supabase error:', error);
        showFormError(friendlyError(error));
        return;
      }

      formWrapper.style.display = 'none';
      successPanel.classList.add('visible');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      showFormError(err.message || 'Could not connect to the server. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitBtnDefault;
    }
  });

  initValidation();
})();
