const API = '/api';
const state = {
  token: localStorage.getItem('expenseProToken'),
  user: JSON.parse(localStorage.getItem('expenseProUser') || 'null'),
  theme: localStorage.getItem('expenseProTheme') || 'light',
  view: 'dashboard',
  charts: {},
  period: 'monthly',
  expenseFilters: {},
  editing: {}
};

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];
const money = (value = 0) => `Rs. ${Number(value).toLocaleString('en-IN')}`;
const esc = (value = '') => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[ch]));
const today = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(new Date());

document.documentElement.dataset.theme = state.theme;
qs('#today-label').textContent = today;

function toast(message, type = 'info') {
  const el = qs('#toast');
  el.textContent = message;
  el.style.background = type === 'error' ? '#b91c1c' : type === 'success' ? '#047857' : '#111827';
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}

function loading(show) {
  qs('#loader').classList.toggle('hidden', !show);
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  loading(true);
  try {
    const res = await fetch(`${API}${path}`, { ...options, headers });
    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.blob();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } finally {
    loading(false);
  }
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function renderIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function setSession(payload) {
  state.token = payload.token;
  state.user = payload.user;
  localStorage.setItem('expenseProToken', payload.token);
  localStorage.setItem('expenseProUser', JSON.stringify(payload.user));
  showApp();
}

function logout() {
  localStorage.removeItem('expenseProToken');
  localStorage.removeItem('expenseProUser');
  state.token = null;
  state.user = null;
  qs('#app').classList.add('hidden');
  qs('#auth-screen').classList.remove('hidden');
}

function showApp() {
  qs('#auth-screen').classList.add('hidden');
  qs('#app').classList.remove('hidden');
  renderAll();
}

function switchView(view) {
  state.view = view;
  qsa('.sidebar button').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
  qsa('.view').forEach((el) => el.classList.toggle('active', el.id === `${view}-view`));
  qs('#view-title').textContent = view.charAt(0).toUpperCase() + view.slice(1);
  if (innerWidth <= 1100) qs('.sidebar').classList.remove('open');
  renderView(view);
}

function stat(label, value, icon) {
  return `<article class="stat-card"><i data-lucide="${icon}"></i><small>${label}</small><strong>${value}</strong></article>`;
}

function destroyChart(id) {
  if (state.charts[id]) state.charts[id].destroy();
}

function lineChart(id, labels, income, expenses) {
  destroyChart(id);
  state.charts[id] = new Chart(qs(`#${id}`), {
    type: 'line',
    data: { labels, datasets: [
      { label: 'Income', data: income, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,.12)', tension: .35, fill: true },
      { label: 'Expenses', data: expenses, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,.12)', tension: .35, fill: true }
    ] },
    options: { responsive: true, plugins: { legend: { labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--text') } } } }
  });
}

function pieChart(id, categories) {
  destroyChart(id);
  state.charts[id] = new Chart(qs(`#${id}`), {
    type: 'doughnut',
    data: {
      labels: categories.map((x) => x.category),
      datasets: [{ data: categories.map((x) => x.total), backgroundColor: ['#2563eb', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#64748b', '#f97316', '#06b6d4'] }]
    },
    options: { responsive: true, cutout: '68%' }
  });
}

async function renderDashboard() {
  const { data } = await api('/dashboard');
  qs('#stats-grid').innerHTML = [
    stat('Total Income', money(data.totals.income), 'trending-up'),
    stat('Total Expenses', money(data.totals.expenses), 'trending-down'),
    stat('Current Balance', money(data.totals.balance), 'wallet'),
    stat('Monthly Savings', money(data.totals.savings), 'piggy-bank'),
    stat('Budget Usage', `${data.totals.budgetUsage}%`, 'gauge'),
    stat('Health Score', `${data.totals.healthScore}/100`, 'heart-pulse')
  ].join('');

  const labels = [...new Set([...data.charts.incomeTrend, ...data.charts.expenseTrend].map((x) => x.label))];
  const get = (rows, label) => rows.find((x) => x.label === label)?.total || 0;
  lineChart('trend-chart', labels, labels.map((l) => get(data.charts.incomeTrend, l)), labels.map((l) => get(data.charts.expenseTrend, l)));
  pieChart('category-chart', data.charts.categories.length ? data.charts.categories : [{ category: 'No Data', total: 1 }]);

  qs('#budget-progress').innerHTML = data.charts.budgetUsage.map((b) => `
    <div class="list-card">
      <h4>${b.category}</h4><p>${money(b.spent)} of ${money(b.limit)} used</p>
      <div class="progress"><span style="width:${Math.min(100, b.usage)}%"></span></div>
      <strong>${b.usage}%</strong>
    </div>`).join('') || '<p class="summary-text">Create budgets to unlock tracking indicators.</p>';
  qs('#insights').innerHTML = `<p class="summary-text">${data.summary}</p>` + data.insights.map((i) => `<div class="list-card">${i}</div>`).join('');
  renderIcons();
}

function transactionForm(type) {
  const cats = type === 'expense'
    ? ['Food', 'Travel', 'Shopping', 'Education', 'Medical', 'Entertainment', 'Bills', 'Investments', 'Other']
    : ['Salary', 'Freelancing', 'Business', 'Investments', 'Gifts', 'Other'];
  return `
    <div class="panel-head"><h3>Add ${type === 'expense' ? 'Expense' : 'Income'}</h3></div>
    <label>Amount<input name="amount" type="number" min="1" step="0.01" required /></label>
    <label>Category<select name="category"><option value="">Auto Categorize</option>${cats.map((c) => `<option>${c}</option>`).join('')}</select></label>
    <label>Date<input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}" required /></label>
    <label>Description<textarea name="description" required></textarea></label>
    <label>Payment Method<select name="paymentMethod">${['UPI','Card','Cash','Net Banking','Wallet','Cheque','Other'].map((m) => `<option>${m}</option>`).join('')}</select></label>
    <button class="primary" type="submit"><i data-lucide="plus"></i><span>${state.editing[type] ? 'Update' : 'Add'} ${type}</span></button>
    <button class="ghost ${state.editing[type] ? '' : 'hidden'}" type="button" data-cancel-edit="${type}">Cancel Edit</button>`;
}

function filtersHtml() {
  return `<div class="filters">
    <input data-filter="search" placeholder="Quick search" />
    <select data-filter="category"><option value="">All categories</option>${['Food','Travel','Shopping','Education','Medical','Entertainment','Bills','Investments','Other'].map((c) => `<option>${c}</option>`).join('')}</select>
    <input data-filter="minAmount" type="number" placeholder="Min amount" />
    <select data-filter="paymentMethod"><option value="">Any method</option>${['UPI','Card','Cash','Net Banking','Wallet','Cheque','Other'].map((m) => `<option>${m}</option>`).join('')}</select>
  </div>`;
}

async function renderTransactions(type) {
  const tableId = type === 'expense' ? '#expense-table' : '#income-table';
  const params = new URLSearchParams({ type, sort: '-date', limit: 50 });
  if (type === 'expense') {
    qs('#expense-filters').innerHTML = filtersHtml();
    qsa('[data-filter]').forEach((input) => {
      input.value = state.expenseFilters[input.dataset.filter] || '';
      input.oninput = () => {
        state.expenseFilters[input.dataset.filter] = input.value;
        renderTransactions('expense');
      };
      if (input.value) params.set(input.dataset.filter, input.value);
    });
  }
  const { items } = await api(`/transactions?${params}`);
  qs(tableId).innerHTML = `
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Method</th><th>Action</th></tr></thead>
    <tbody>${items.map((t) => `<tr>
      <td>${new Date(t.date).toLocaleDateString('en-IN')}</td><td>${esc(t.description)}</td><td>${esc(t.category)}</td><td>${money(t.amount)}</td><td>${esc(t.paymentMethod)}</td>
      <td><button class="ghost" data-edit-transaction='${esc(JSON.stringify(t))}' data-type="${type}"><i data-lucide="pencil"></i></button><button class="danger" data-delete-transaction="${t._id}" data-type="${type}"><i data-lucide="trash-2"></i></button></td>
    </tr>`).join('')}</tbody>`;
  renderIcons();
}

async function submitTransaction(event, type) {
  event.preventDefault();
  const payload = { ...formData(event.target), type, amount: Number(formData(event.target).amount) };
  if (!payload.category) delete payload.category;
  const id = state.editing[type]?._id;
  await api(id ? `/transactions/${id}` : '/transactions', { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
  state.editing[type] = null;
  event.target.reset();
  qs(`${type === 'expense' ? '#expense-form' : '#income-form'} input[name="date"]`).value = new Date().toISOString().slice(0, 10);
  event.target.innerHTML = transactionForm(type);
  toast(`${type === 'expense' ? 'Expense' : 'Income'} saved`, 'success');
  renderTransactions(type);
  renderDashboard();
  renderIcons();
}

function budgetForm() {
  const now = new Date();
  return `<div class="panel-head"><h3>Create Monthly Budget</h3></div>
    <label>Category<select name="category" required>${['Food','Travel','Shopping','Education','Medical','Entertainment','Bills','Investments','Other'].map((c) => `<option>${c}</option>`).join('')}</select></label>
    <label>Month<input name="month" type="number" min="1" max="12" value="${now.getMonth() + 1}" required /></label>
    <label>Year<input name="year" type="number" min="2000" value="${now.getFullYear()}" required /></label>
    <label>Limit<input name="limit" type="number" min="1" required /></label>
    <label>Alert At %<input name="alertAt" type="number" min="1" max="100" value="80" /></label>
    <button class="primary" type="submit"><i data-lucide="target"></i>Save Budget</button>`;
}

async function renderBudgets() {
  const { items } = await api('/budgets');
  qs('#budget-list').innerHTML = items.map((b) => `<div class="list-card">
    <h4>${b.category}</h4><p>${money(b.spent)} spent from ${money(b.limit)}</p>
    <div class="progress"><span style="width:${Math.min(100, b.usage)}%"></span></div>
    <div class="card-actions"><strong>${b.usage}% used</strong><button class="ghost" data-edit-budget='${esc(JSON.stringify(b))}'><i data-lucide="pencil"></i></button><button class="danger" data-delete-budget="${b._id}"><i data-lucide="trash-2"></i></button></div>
  </div>`).join('') || '<p class="summary-text">No budgets created for this month.</p>';
  renderIcons();
}

function goalForm() {
  return `<div class="panel-head"><h3>Create Savings Goal</h3></div>
    <label>Title<input name="title" required /></label>
    <label>Target Amount<input name="targetAmount" type="number" min="1" required /></label>
    <label>Current Amount<input name="currentAmount" type="number" min="0" value="0" /></label>
    <label>Target Date<input name="targetDate" type="date" required /></label>
    <button class="primary" type="submit"><i data-lucide="piggy-bank"></i>Save Goal</button>`;
}

async function renderGoals() {
  const { items } = await api('/goals');
  qs('#goal-list').innerHTML = items.map((g) => {
    const pct = Math.round((g.currentAmount / g.targetAmount) * 100);
    return `<div class="list-card"><h4>${g.title}</h4><p>${money(g.currentAmount)} saved from ${money(g.targetAmount)}</p>
      <div class="progress"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="card-actions"><strong>${pct}% ${g.status}</strong><button class="ghost" data-edit-goal='${esc(JSON.stringify(g))}'><i data-lucide="pencil"></i></button><button class="danger" data-delete-goal="${g._id}"><i data-lucide="trash-2"></i></button></div></div>`;
  }).join('') || '<p class="summary-text">No savings goals yet.</p>';
  renderIcons();
}

async function renderReport() {
  const { report } = await api(`/reports?period=${state.period}`);
  qs('#report-summary').textContent = report.summary;
  const labels = report.charts.categories.map((x) => x.category);
  destroyChart('report-bar-chart');
  state.charts['report-bar-chart'] = new Chart(qs('#report-bar-chart'), { type: 'bar', data: { labels, datasets: [{ label: 'Spending', data: report.charts.categories.map((x) => x.total), backgroundColor: '#2563eb' }] } });
  const trendLabels = [...new Set([...report.charts.incomeTrend, ...report.charts.expenseTrend].map((x) => x.label))];
  const get = (rows, label) => rows.find((x) => x.label === label)?.total || 0;
  lineChart('report-line-chart', trendLabels, trendLabels.map((l) => get(report.charts.incomeTrend, l)), trendLabels.map((l) => get(report.charts.expenseTrend, l)));
}

function profileForms() {
  qs('#profile-form').innerHTML = `<div class="panel-head"><h3>Account Information</h3></div>
    <label>Name<input name="name" value="${esc(state.user?.name || '')}" /></label>
    <label>Phone<input name="phone" value="${esc(state.user?.profile?.phone || '')}" /></label>
    <label>Occupation<input name="occupation" value="${esc(state.user?.profile?.occupation || '')}" /></label>
    <label>Monthly Income Target<input name="monthlyIncomeTarget" type="number" value="${state.user?.profile?.monthlyIncomeTarget || 0}" /></label>
    <label>Profile Picture<input name="avatar" type="file" accept="image/*" /></label>
    <button class="primary" type="submit"><i data-lucide="save"></i>Update Profile</button>`;
  qs('#password-form').innerHTML = `<div class="panel-head"><h3>Change Password</h3></div>
    <label>Current Password<input name="currentPassword" type="password" required /></label>
    <label>New Password<input name="newPassword" type="password" required /></label>
    <button class="primary" type="submit"><i data-lucide="lock"></i>Change Password</button>`;
}

async function renderNotifications() {
  const { items } = await api('/notifications');
  qs('#notification-dot').style.display = items.some((n) => !n.read) ? 'block' : 'none';
  qs('#notification-list').innerHTML = items.map((n) => `<div class="list-card"><h4>${n.title}</h4><p>${n.message}</p></div>`).join('') || '<p class="summary-text">No notifications.</p>';
}

function renderView(view) {
  if (view === 'dashboard') renderDashboard();
  if (view === 'expenses') renderTransactions('expense');
  if (view === 'income') renderTransactions('income');
  if (view === 'budgets') renderBudgets();
  if (view === 'goals') renderGoals();
  if (view === 'reports') renderReport();
  if (view === 'profile') profileForms();
}

function renderAll() {
  qs('#expense-form').innerHTML = transactionForm('expense');
  qs('#income-form').innerHTML = transactionForm('income');
  qs('#budget-form').innerHTML = budgetForm();
  qs('#goal-form').innerHTML = goalForm();
  profileForms();
  renderView(state.view);
  renderNotifications();
  renderIcons();
}

qsa('[data-auth-tab]').forEach((btn) => btn.addEventListener('click', () => {
  qsa('[data-auth-tab]').forEach((b) => b.classList.toggle('active', b === btn));
  ['login', 'register', 'forgot'].forEach((name) => qs(`#${name}-form`).classList.toggle('hidden', name !== btn.dataset.authTab));
}));

qs('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  try { setSession(await api('/auth/login', { method: 'POST', body: JSON.stringify(formData(event.target)) })); toast('Welcome back', 'success'); }
  catch (error) { toast(error.message, 'error'); }
});

qs('#register-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  try { setSession(await api('/auth/register', { method: 'POST', body: JSON.stringify(formData(event.target)) })); toast('Account created', 'success'); }
  catch (error) { toast(error.message, 'error'); }
});

qs('#forgot-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const data = await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: formData(event.target).email }) });
    if (data.resetToken) event.target.token.value = data.resetToken;
    toast('Reset flow ready', 'success');
  } catch (error) { toast(error.message, 'error'); }
});

qs('[data-action="reset-password"]').addEventListener('click', async () => {
  const data = formData(qs('#forgot-form'));
  try { setSession(await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: data.token, password: data.password }) })); toast('Password reset complete', 'success'); }
  catch (error) { toast(error.message, 'error'); }
});

qsa('.sidebar button').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
qs('#menu-toggle').addEventListener('click', () => qs('.sidebar').classList.toggle('open'));
qs('#logout-button').addEventListener('click', logout);
qs('#theme-toggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem('expenseProTheme', state.theme);
  renderView(state.view);
});

qs('#expense-form').addEventListener('submit', (e) => submitTransaction(e, 'expense'));
qs('#income-form').addEventListener('submit', (e) => submitTransaction(e, 'income'));
qs('#budget-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = formData(event.target);
  try {
    const id = state.editing.budget?._id;
    await api(id ? `/budgets/${id}` : '/budgets', { method: id ? 'PUT' : 'POST', body: JSON.stringify({ ...data, month: Number(data.month), year: Number(data.year), limit: Number(data.limit), alertAt: Number(data.alertAt) }) });
    state.editing.budget = null;
    event.target.reset();
    event.target.innerHTML = budgetForm();
    toast('Budget saved', 'success'); renderBudgets(); renderDashboard(); renderIcons();
  } catch (error) { toast(error.message, 'error'); }
});
qs('#goal-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = formData(event.target);
  try {
    const id = state.editing.goal?._id;
    await api(id ? `/goals/${id}` : '/goals', { method: id ? 'PUT' : 'POST', body: JSON.stringify({ ...data, targetAmount: Number(data.targetAmount), currentAmount: Number(data.currentAmount || 0) }) });
    state.editing.goal = null;
    event.target.reset();
    event.target.innerHTML = goalForm();
    toast('Savings goal saved', 'success'); renderGoals(); renderIcons();
  } catch (error) { toast(error.message, 'error'); }
});

qs('#profile-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = formData(event.target);
  const file = event.target.avatar.files[0];
  const send = async (avatar = state.user?.profile?.avatar || '') => {
    const res = await api('/profile', { method: 'PUT', body: JSON.stringify({ name: data.name, phone: data.phone, occupation: data.occupation, monthlyIncomeTarget: Number(data.monthlyIncomeTarget || 0), avatar }) });
    state.user = res.user; localStorage.setItem('expenseProUser', JSON.stringify(res.user)); toast('Profile updated', 'success');
  };
  if (file) {
    const reader = new FileReader();
    reader.onload = () => send(reader.result);
    reader.readAsDataURL(file);
  } else {
    send();
  }
});
qs('#password-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  try { await api('/profile/password', { method: 'PUT', body: JSON.stringify(formData(event.target)) }); event.target.reset(); toast('Password changed', 'success'); }
  catch (error) { toast(error.message, 'error'); }
});

document.addEventListener('click', async (event) => {
  const editTransaction = event.target.closest('[data-edit-transaction]');
  const editBudget = event.target.closest('[data-edit-budget]');
  const editGoal = event.target.closest('[data-edit-goal]');
  const deleteTransaction = event.target.closest('[data-delete-transaction]');
  const deleteBudget = event.target.closest('[data-delete-budget]');
  const deleteGoal = event.target.closest('[data-delete-goal]');
  const cancelEdit = event.target.closest('[data-cancel-edit]');
  try {
    if (cancelEdit) { state.editing[cancelEdit.dataset.cancelEdit] = null; qs(`#${cancelEdit.dataset.cancelEdit}-form`).innerHTML = transactionForm(cancelEdit.dataset.cancelEdit); renderIcons(); }
    if (editTransaction) {
      const type = editTransaction.dataset.type;
      const item = JSON.parse(editTransaction.dataset.editTransaction);
      state.editing[type] = item;
      const form = qs(type === 'expense' ? '#expense-form' : '#income-form');
      form.innerHTML = transactionForm(type);
      ['amount', 'category', 'description', 'paymentMethod'].forEach((key) => form.elements[key].value = item[key] || '');
      form.elements.date.value = item.date.slice(0, 10);
      renderIcons();
    }
    if (editBudget) {
      const b = JSON.parse(editBudget.dataset.editBudget);
      state.editing.budget = b;
      const form = qs('#budget-form');
      ['category', 'month', 'year', 'limit', 'alertAt'].forEach((key) => form.elements[key].value = b[key] || '');
      toast('Budget loaded for editing');
    }
    if (editGoal) {
      const g = JSON.parse(editGoal.dataset.editGoal);
      state.editing.goal = g;
      const form = qs('#goal-form');
      ['title', 'targetAmount', 'currentAmount'].forEach((key) => form.elements[key].value = g[key] || '');
      form.elements.targetDate.value = g.targetDate.slice(0, 10);
      toast('Goal loaded for editing');
    }
    if (deleteTransaction) { await api(`/transactions/${deleteTransaction.dataset.deleteTransaction}`, { method: 'DELETE' }); renderTransactions(deleteTransaction.dataset.type); renderDashboard(); toast('Transaction deleted', 'success'); }
    if (deleteBudget) { await api(`/budgets/${deleteBudget.dataset.deleteBudget}`, { method: 'DELETE' }); renderBudgets(); renderDashboard(); toast('Budget deleted', 'success'); }
    if (deleteGoal) { await api(`/goals/${deleteGoal.dataset.deleteGoal}`, { method: 'DELETE' }); renderGoals(); toast('Goal deleted', 'success'); }
  } catch (error) { toast(error.message, 'error'); }
});

qsa('[data-period]').forEach((btn) => btn.addEventListener('click', () => {
  qsa('[data-period]').forEach((b) => b.classList.toggle('active', b === btn));
  state.period = btn.dataset.period;
  renderReport();
}));
qsa('[data-export]').forEach((btn) => btn.addEventListener('click', () => {
  window.open(`/api/reports/export/${btn.dataset.export}?period=${state.period}&token=${state.token}`, '_blank');
  toast(`${btn.dataset.export.toUpperCase()} export requested`, 'success');
}));
qs('#notification-button').addEventListener('click', async () => {
  await renderNotifications();
  qs('#notification-dialog').showModal();
  await api('/notifications/read', { method: 'PUT' });
  qs('#notification-dot').style.display = 'none';
});
qs('[data-close-dialog]').addEventListener('click', () => qs('#notification-dialog').close());

if (state.token) showApp();
else renderIcons();
