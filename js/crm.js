(function () {
  const loginScreen = document.getElementById('login-screen');
  const crmApp = document.getElementById('crm-app');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');
  const crmError = document.getElementById('crm-error');
  const crmLoading = document.getElementById('crm-loading');
  const crmEmpty = document.getElementById('crm-empty');
  const tableWrap = document.getElementById('crm-table-wrap');
  const tableBody = document.getElementById('crm-table-body');
  const statTotal = document.getElementById('stat-total');
  const crmDetail = document.getElementById('crm-detail');
  const detailClose = document.getElementById('detail-close');

  const config = window.SUPABASE_CONFIG || {};
  const TABLE = config.table || 'waitlistform';
  const COL = config.columns || { name: 'Name', number: 'Number', description: 'Description' };

  let rows = [];

  function getClient() {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      throw new Error('Supabase config missing in js/supabase-config.js');
    }
    return window.supabase.createClient(config.url, config.anonKey);
  }

  function showLogin() {
    loginScreen.hidden = false;
    crmApp.hidden = true;
  }

  function showCrm() {
    loginScreen.hidden = true;
    crmApp.hidden = false;
  }

  function getDescribeText(row) {
    return row[COL.description] || '—';
  }

  function getName(row) {
    return row[COL.name] || '—';
  }

  function getNumber(row) {
    return row[COL.number] || '—';
  }

  function formatDate(value) {
    if (!value) return '—';
    return new Date(value).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  function showError(el, message) {
    el.textContent = message;
    el.hidden = false;
  }

  function hideError(el) {
    el.hidden = true;
  }

  function renderTable() {
    tableBody.innerHTML = '';
    statTotal.textContent = String(rows.length);

    if (rows.length === 0) {
      crmEmpty.hidden = false;
      tableWrap.hidden = true;
      crmDetail.hidden = true;
      return;
    }

    crmEmpty.hidden = true;
    tableWrap.hidden = false;

    rows.forEach(function (row, index) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + escapeHtml(getName(row)) + '</td>' +
        '<td>' + escapeHtml(getNumber(row)) + '</td>' +
        '<td>' + escapeHtml(formatDate(row.created_at)) + '</td>';
      tr.addEventListener('click', function () {
        showDetail(index);
      });
      tableBody.appendChild(tr);
    });
  }

  function showDetail(index) {
    const row = rows[index];
    document.getElementById('detail-name').textContent = getName(row);
    document.getElementById('detail-number').textContent = getNumber(row);
    document.getElementById('detail-date').textContent = formatDate(row.created_at);
    document.getElementById('detail-describe').textContent = getDescribeText(row);
    tableWrap.hidden = true;
    crmDetail.hidden = false;
  }

  function hideDetail() {
    crmDetail.hidden = true;
    tableWrap.hidden = rows.length > 0;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async function loadSubmissions() {
    hideError(crmError);
    crmLoading.hidden = false;
    crmEmpty.hidden = true;
    tableWrap.hidden = true;
    crmDetail.hidden = true;

    try {
      const supabase = getClient();
      const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      rows = data || [];
      renderTable();
    } catch (err) {
      console.error(err);
      showError(crmError, 'Could not load submissions. Check you are signed in and RLS allows admin read.');
    } finally {
      crmLoading.hidden = true;
    }
  }

  async function initSession() {
    try {
      const supabase = getClient();
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        showCrm();
        await loadSubmissions();
      } else {
        showLogin();
      }
    } catch (err) {
      console.error(err);
      showLogin();
    }
  }

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideError(loginError);

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const supabase = getClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;

      showCrm();
      await loadSubmissions();
    } catch (err) {
      console.error(err);
      showError(loginError, 'Sign in failed. Check your email and password.');
    } finally {
      submitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener('click', async function () {
    const supabase = getClient();
    await supabase.auth.signOut();
    rows = [];
    showLogin();
  });

  detailClose.addEventListener('click', hideDetail);

  initSession();
})();
