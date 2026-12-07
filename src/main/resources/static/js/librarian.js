(() => {
  const state = { page: 'dashboard', query: '', user: LMS.currentUser(), cache: {}, finesTab: 'pending', notificationsTab: 'all' };
  const pages = [
    ['dashboard','Dashboard',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,'DESK'],
    ['circulation','Circulation',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`,'DESK'],
    ['books','Book Search',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,'DESK'],
    ['reservations','Reservations',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,'DESK'],
    ['members','Members',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,'PATRONS'],
    ['fines','Fines',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,'PATRONS'],
    ['inventory','Inventory',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>`,'COLLECTIONS'],
    ['reports','Daily Reports',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,'EVIDENCE'],
    ['notifications','Notifications',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,'SUPPORT'],
    ['settings','Settings',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,'SUPPORT'],
    ['profile','Profile',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,'SUPPORT'],
    ['support','Support',`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,'SUPPORT']
  ];
  const endpoints = {
    dashboard: '/dashboard/kpis', dashboardTrends: '/dashboard/trends', dashboardInsights: '/dashboard/insights',
    dashboardActivities: '/dashboard/activities', books: '/books', bookSearch: '/books/search', inventory: '/inventory',
    inventoryStats: '/inventory/statistics', circulation: '/circulation', circulationStats: '/circulation/statistics',
    overdue: '/circulation/overdue', reservations: '/reservations', reservationStats: '/reservations/statistics',
    members: '/members', memberStats: '/members/statistics', fines: '/fines', fineStats: '/fines/statistics',
    payments: '/payments', reports: '/reports', reportStats: '/reports/statistics', notifications: '/notifications',
    monitoringHealth: '/monitoring/health', monitoringDatabase: '/monitoring/database', monitoringApi: '/monitoring/api',
    supportStatus: '/support/status', supportFaqs: '/support/faqs', supportTickets: '/support/tickets'
  };
  const unavailable = [];
  const el = id => document.getElementById(id);
  const arr = data => Array.isArray(data) ? data : (data?.content || data?.items || data?.records || data?.data || []);
  const count = data => data?.totalElements || data?.total || arr(data).length || 0;
  const clean = value => value == null || value === '' ? '—' : String(value);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const realNumber = value => value == null || value === '' ? 0 : Number(value);
  const realText = value => value == null || value === '' ? '—' : String(value);
  const money = value => `₹${Number(value || 0).toFixed(2)}`;
  const dateOnly = value => value ? String(value).split(/[ T]/)[0] : '—';
  const roles = () => LMS.roles();
  const allowed = () => roles().some(r => ['LIBRARIAN','ROLE_LIBRARIAN','ADMIN','ROLE_ADMIN'].includes(r));
  const initials = value => (value || 'Librarian').split(/\s|@/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (!state.user) return location.href = '/login.html';
    const ui = initials(state.user.fullName || state.user.username);
    if (el('profileInitials')) el('profileInitials').textContent = ui;
    if (el('sidebarInitials')) el('sidebarInitials').textContent = ui;
    document.querySelectorAll('[data-user-name]').forEach(n => n.textContent = state.user.fullName || state.user.username || 'Librarian');
    state.activeNavIndex = 0;
    renderNav();
    wireChrome();
    navigate('dashboard');
    startClock();
  }

  function startClock() {
    setInterval(() => {
      const liveTimeEl = el('liveTime');
      const liveDateEl = el('liveDate');
      if (liveTimeEl || liveDateEl) {
        const today = new Date();
        if (liveTimeEl) {
          const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
          liveTimeEl.textContent = today.toLocaleTimeString('en-US', timeOptions);
        }
        if (liveDateEl) {
          const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
          liveDateEl.textContent = today.toLocaleDateString('en-US', dateOptions);
        }
      }
    }, 1000);
  }

  function renderNav() {
    let group = '';
    el('eaNav').innerHTML = pages.map(([id, label, icon, g], index) => {
      const marker = group !== g ? `<div class="ea-nav-label">${g}</div>` : '';
      group = g;
      return `${marker}<button class="ea-nav-item" data-nav-index="${index}" data-page="${id}"><span>${icon}</span><strong>${label}</strong></button>`;
    }).join('');
    document.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => {
      state.activeNavIndex = Number(btn.dataset.navIndex);
      navigate(btn.dataset.page);
    }));
  }

  function wireChrome() {
    el('collapseSidebar').addEventListener('click', () => el('librarianApp').classList.toggle('is-collapsed'));
    el('mobileMenu').addEventListener('click', () => el('eaSidebar').classList.toggle('is-open'));
    el('sidebarProfileBtn').addEventListener('click', () => {
      state.activeNavIndex = -1; // Deselect navigation highlight
      navigate('profile');
    });
    el('globalSearch').addEventListener('input', e => {
      state.query = e.target.value.trim();
      if (state.page !== 'dashboard') {
        clearTimeout(e.target._timer);
        e.target._timer = setTimeout(() => navigate(state.page), 250);
      }
    });
    document.querySelectorAll('[data-header-action]').forEach(btn => btn.addEventListener('click', () => openModal(btn.dataset.headerAction)));
    el('notificationToggle').addEventListener('click', openNotifications);
    el('profileButton').addEventListener('click', () => {
      state.activeNavIndex = -1;
      navigate('profile');
    });
    document.querySelectorAll('[data-close-drawer],[data-close-modal]').forEach(btn => btn.addEventListener('click', closeOverlays));
    el('entityForm').addEventListener('submit', submitForm);
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCommand(); }
      if (e.key === 'Escape') closeOverlays();
    });
  }

  async function api(path, options) { return LMS.request(path, options); }
  async function load(key, path, fallback) {
    try { const data = await api(path); state.cache[key] = data; return data; }
    catch (error) { state.cache[key] = fallback; toast(`${key}: ${error.message}`, 'warn'); return fallback; }
  }
  function qp(extra = '') {
    const p = new URLSearchParams();
    if (state.query) p.set('query', state.query);
    if (extra) extra.split('&').filter(Boolean).forEach(pair => { const [k,v] = pair.split('='); p.set(k, v || ''); });
    const s = p.toString();
    return s ? `?${s}` : '';
  }

  async function navigate(page) {
    state.page = page;
    const label = pages.find(p => p[0] === page)?.[1] || 'Dashboard';
    el('pageTitle').textContent = label;
    el('breadcrumb').textContent = `Home > ${label}`;
    document.querySelectorAll('.ea-nav-item').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.navIndex) === state.activeNavIndex);
    });
    render(skeleton());
    try {
      if (page === 'dashboard') return dashboard();
      if (page === 'circulation') return circulation();
      if (page === 'books') return books();
      if (page === 'reservations') return reservations();
      if (page === 'members') return members();
      if (page === 'fines') return fines();
      if (page === 'inventory') return inventory();
      if (page === 'reports') return reports();
      if (page === 'notifications') return notifications();
      if (page === 'settings') return settings();
      if (page === 'profile') return profile();
      if (page === 'support') return support();
      return dashboard();
    } catch (error) { render(empty('Unable to load page', error.message)); }
  }

  async function dashboard() {
    const [stats, reservations, overdue, fines, inventoryStats, trends, insights, activities] = await Promise.all([
      load('dashboardKpis', endpoints.dashboard, {}), load('reservationStats', endpoints.reservationStats, {}),
      load('overdue', endpoints.overdue + '?size=5', {}), load('fineStats', endpoints.fineStats, {}), load('inventoryStats', endpoints.inventoryStats, {}),
      load('dashboardTrends', endpoints.dashboardTrends, []), load('dashboardInsights', endpoints.dashboardInsights, {}),
      load('dashboardActivities', endpoints.dashboardActivities, {})
    ]);

    const overdueList = arr(overdue).slice(0, 5);
    const displayOverdue = overdueList.map(o => ({
      bookTitle: o.bookTitle || 'Unknown Title',
      memberName: o.memberName || 'Unknown Member',
      dueDate: o.dueDate || '—',
      daysOverdue: o.daysOverdue ? `${o.daysOverdue} days` : daysBetween(o.dueDate, new Date().toISOString().slice(0, 10))
    }));
    const issueTrend = trendById(trends, 'issue');
    const returnTrend = trendById(trends, 'return');
    const overdueTrend = trendById(trends, 'overdue');
    const recentActivities = activityItems(activities).slice(0, 5);
    const topBorrowed = arr(insights?.mostBorrowedBooks).slice(0, 5);

    const welcomeStr = welcomeSection();
    render(`${welcomeStr}
    <div class="kpi-cards-grid">
      <!-- Books Available -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-blue">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Books Available</span>
          <span class="kpi-value">${realNumber(stats.availableCopies ?? inventoryStats.availableCopies)}</span>
          <div class="kpi-footer">
            <span>Total</span>
            <span class="trend-badge trend-up">${realNumber(stats.totalBookCopies ?? inventoryStats.totalCopies)} copies</span>
          </div>
        </div>
      </div>

      <!-- Books Issued -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-green">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Books Issued</span>
          <span class="kpi-value">${realNumber(stats.issuedBooks)}</span>
          <div class="kpi-footer">
            <span>Currently issued</span>
            <span class="trend-badge trend-up">${trendTotal(issueTrend)} trend total</span>
          </div>
        </div>
      </div>

      <!-- Today's Issues -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-orange">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Today's Issues</span>
          <span class="kpi-value">${realNumber(stats.todayIssues)}</span>
          <div class="kpi-footer">
            <span>Today</span>
            <span class="trend-badge trend-up">${trendLast(issueTrend)} latest</span>
          </div>
        </div>
      </div>

      <!-- Today's Returns -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-purple">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Today's Returns</span>
          <span class="kpi-value">${realNumber(stats.todayReturns)}</span>
          <div class="kpi-footer">
            <span>Today</span>
            <span class="trend-badge trend-up">${trendLast(returnTrend)} latest</span>
          </div>
        </div>
      </div>

      <!-- Overdue Books -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-red">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Overdue Books</span>
          <span class="kpi-value">${realNumber(stats.overdueBooks ?? count(overdue))}</span>
          <div class="kpi-footer">
            <span>Need attention</span>
            <span class="trend-badge trend-down">${trendLast(overdueTrend)} latest</span>
          </div>
        </div>
      </div>

      <!-- Reserved Books -->
      <div class="kpi-card">
        <div class="kpi-icon-circle kpi-icon-teal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Reserved Books</span>
          <span class="kpi-value">${realNumber(stats.reservedBooks ?? reservations.activeReservations)}</span>
          <div class="kpi-footer">
            <span>In queue</span>
            <span>—</span>
          </div>
        </div>
      </div>
    </div>

    <div class="dashboard-main-grid">
      <!-- Issue / Return Trend Chart -->
      <div class="chart-card">
        <div class="chart-header">
          <span class="chart-title">Issue / Return Trend</span>
          <select class="chart-select"><option>Week</option><option>Month</option></select>
        </div>
        <div class="chart-legend">
          <div class="legend-item"><span class="legend-color" style="background: #2563eb;"></span> Issued</div>
          <div class="legend-item"><span class="legend-color" style="background: #10b981;"></span> Returned</div>
        </div>
        <div style="margin-top: 10px;">
          ${multiLineChartSvg([issueTrend, returnTrend], ['#2563eb', '#10b981'])}
        </div>
      </div>

      <!-- Overdue Books Trend Chart -->
      <div class="chart-card">
        <div class="chart-header">
          <span class="chart-title">Overdue Books Trend</span>
          <select class="chart-select"><option>Week</option><option>Month</option></select>
        </div>
        <div class="chart-legend">
          <div class="legend-item"><span class="legend-color" style="background: #f87171;"></span> Overdues</div>
        </div>
        <div style="margin-top: 10px;">
          ${barChartSvg(overdueTrend, '#f87171')}
        </div>
      </div>

      <!-- Recent Activities -->
      <div class="chart-card">
        <div class="chart-header">
          <span class="chart-title">Recent Activities</span>
        </div>
        <div class="activity-list">
          ${recentActivities.map(activityRow).join('') || emptyActivityRows('No recent activities returned')}
        </div>
      </div>
    </div>

    <div class="dashboard-bottom-grid">
      <!-- Overdue Books Table -->
      <div class="bottom-panel">
        <div class="panel-header">
          <span class="panel-title">Overdue Books</span>
          <a href="#" class="panel-link" id="viewAllOverdue">View All</a>
        </div>
        <table class="custom-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Member</th>
              <th>Due Date</th>
              <th>Days Overdue</th>
            </tr>
          </thead>
          <tbody>
            ${displayOverdue.map(o => `
              <tr>
                <td><strong>${o.bookTitle}</strong></td>
                <td>${o.memberName}</td>
                <td>${o.dueDate}</td>
                <td><span class="text-danger">${o.daysOverdue}</span></td>
              </tr>
            `).join('') || `<tr><td colspan="4">${emptyInline('No overdue records returned')}</td></tr>`}
          </tbody>
        </table>
      </div>

      <!-- Top Borrowed Books -->
      <div class="bottom-panel">
        <div class="panel-header">
          <span class="panel-title">Top Borrowed Books</span>
          <a href="#" class="panel-link" id="viewAllBorrowed">View All</a>
        </div>
        <div class="borrowed-list">
          ${topBorrowed.map((item, index) => borrowedRow(item, index)).join('') || emptyBorrowedRows('No borrowed-book analytics returned')}
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="bottom-panel">
        <div class="panel-header">
          <span class="panel-title">Quick Actions</span>
        </div>
        <div class="quick-actions-list">
          <button class="quick-action-btn" data-action="create-member">
            <span class="quick-action-icon">👤</span>
            <span class="quick-action-text">Add New Member</span>
          </button>
          <button class="quick-action-btn" data-action="create-book" id="addNewBookBtn">
            <span class="quick-action-icon">📖</span>
            <span class="quick-action-text">Add New Book</span>
          </button>
          <button class="quick-action-btn" data-header-action="generate-report">
            <span class="quick-action-icon">📊</span>
            <span class="quick-action-text">Generate Report</span>
          </button>
          <button class="quick-action-btn" data-header-action="barcode-search">
            <span class="quick-action-icon">║</span>
            <span class="quick-action-text">Scan Barcode</span>
          </button>
        </div>
      </div>
    </div>
    `);

    // Wire up events on newly created elements
    if (el('viewAllOverdue')) el('viewAllOverdue').onclick = (e) => { e.preventDefault(); navigate('circulation'); };
    if (el('viewAllBorrowed')) el('viewAllBorrowed').onclick = (e) => { e.preventDefault(); navigate('books'); };
    if (el('addNewBookBtn')) el('addNewBookBtn').onclick = () => openModal('create-book', '');

    wireActions();
  }

  function trendById(trends, key) {
    return arr(trends).find(t => String(t.trendId || t.title || '').toLowerCase().includes(key)) || { points: [] };
  }
  function trendPoints(trend) {
    return arr(trend?.points).map(p => ({ label: p.label || dateOnly(p.periodStart), value: Number(p.value || 0) }));
  }
  function trendTotal(trend) {
    return trendPoints(trend).reduce((sum, p) => sum + p.value, 0);
  }
  function trendLast(trend) {
    const points = trendPoints(trend);
    return points.length ? points[points.length - 1].value : 0;
  }
  function chartGrid(max) {
    const ticks = [1, .75, .5, .25, 0].map((ratio, i) => {
      const y = 20 + i * 35;
      const label = Math.round(max * ratio);
      return `<line x1="30" y1="${y}" x2="380" y2="${y}" stroke="${i === 4 ? '#e2e8f0' : '#f1f5f9'}" stroke-width="${i === 4 ? '1.5' : '1'}"/><text x="15" y="${y + 4}" fill="#94a3b8" font-size="10" text-anchor="middle">${label}</text>`;
    }).join('');
    return ticks;
  }
  function multiLineChartSvg(trends, colors) {
    const series = trends.map(trendPoints);
    const labels = series.find(s => s.length)?.map(p => p.label) || [];
    const values = series.flat().map(p => p.value);
    const max = Math.max(...values, 1);
    const width = 330;
    const x = (index, length) => 40 + (length <= 1 ? 0 : index * (width / (length - 1)));
    const y = value => 160 - (value / max * 140);
    const paths = series.map((points, sIndex) => {
      if (!points.length) return '';
      const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i, points.length)} ${y(p.value)}`).join(' ');
      const circles = points.map((p, i) => `<circle cx="${x(i, points.length)}" cy="${y(p.value)}" r="4" fill="${colors[sIndex]}"/>`).join('');
      return `<path d="${d}" fill="none" stroke="${colors[sIndex]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${circles}`;
    }).join('');
    const axisLabels = labels.map((label, i) => `<text x="${x(i, labels.length)}" y="178" fill="#94a3b8" font-size="10" text-anchor="middle">${label}</text>`).join('');
    return `<svg viewBox="0 0 400 180" style="width: 100%; height: 180px;">${chartGrid(max)}${paths}${axisLabels}</svg>`;
  }
  function barChartSvg(trend, color) {
    const points = trendPoints(trend);
    const max = Math.max(...points.map(p => p.value), 1);
    const bars = points.map((p, i) => {
      const width = 16;
      const step = points.length <= 1 ? 0 : 330 / (points.length - 1);
      const x = 36 + i * step;
      const h = p.value / max * 140;
      return `<rect x="${x}" y="${160 - h}" width="${width}" height="${h}" rx="3" fill="${color}"/><text x="${x + width / 2}" y="178" fill="#94a3b8" font-size="10" text-anchor="middle">${p.label}</text>`;
    }).join('');
    return `<svg viewBox="0 0 400 180" style="width: 100%; height: 180px;">${chartGrid(max)}${bars}</svg>`;
  }
  function daysBetween(from, to) {
    if (!from) return '—';
    const days = Math.max(0, Math.ceil((new Date(to) - new Date(from)) / 86400000));
    return `${days} days`;
  }
  function activityItems(data) {
    return [
      ...arr(data?.recentActivities),
      ...arr(data?.recentIssues),
      ...arr(data?.recentReturns),
      ...arr(data?.recentReservations),
      ...arr(data?.recentPayments)
    ].sort((a, b) => new Date(b.occurredAt || 0) - new Date(a.occurredAt || 0));
  }
  function timeAgo(value) {
    if (!value) return '—';
    const diff = Math.max(0, Date.now() - new Date(value).getTime());
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hr ago`;
    return `${Math.floor(hours / 24)} day ago`;
  }
  function activityRow(item) {
    const type = realText(item.type);
    return `<div class="activity-item">
      <div class="activity-icon" style="background: #eff6ff; color: #2563eb;">${type.slice(0, 1)}</div>
      <div class="activity-info">
        <div class="activity-action">${realText(item.title || type)}</div>
        <div class="activity-target">${realText(item.description)}</div>
      </div>
      <div class="activity-time">${timeAgo(item.occurredAt)}</div>
    </div>`;
  }
  function emptyActivityRows(text) {
    return `<div class="activity-item"><div class="activity-info"><div class="activity-action">${text}</div><div class="activity-target">—</div></div><div class="activity-time">—</div></div>`;
  }
  function borrowedRow(item, index) {
    return `<div class="borrowed-item">
      <div class="borrowed-rank">${index + 1}</div>
      <div class="borrowed-details">
        <div class="borrowed-title">${realText(item.label)}</div>
        <div class="borrowed-author">${realText(item.code || item.metricLabel)}</div>
      </div>
      <div class="borrowed-count">${realNumber(item.metric)}</div>
    </div>`;
  }
  function emptyBorrowedRows(text) {
    return `<div class="borrowed-item"><div class="borrowed-rank">0</div><div class="borrowed-details"><div class="borrowed-title">${text}</div><div class="borrowed-author">—</div></div><div class="borrowed-count">0</div></div>`;
  }
  function statusColor(status) {
    const s = String(status || '').toUpperCase();
    if (['UP', 'ONLINE', 'HEALTHY', 'OK'].includes(s)) {
      return { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534', dot: '#22c55e' };
    }
    if (['WARN', 'WARNING', 'DEGRADED'].includes(s)) {
      return { bg: '#fff7ed', border: '#fed7aa', text: '#9a3412', dot: '#f97316' };
    }
    return { bg: '#fef2f2', border: '#fecaca', text: '#991b1b', dot: '#dc2626' };
  }

  function welcomeSection() {
    const today = new Date();
    const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    const dateStr = today.toLocaleDateString('en-US', dateOptions);
    const dayStr = today.toLocaleDateString('en-US', { weekday: 'long' });
    
    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
    const timeStr = today.toLocaleTimeString('en-US', timeOptions);
    
    const name = realText(state.user?.fullName || state.user?.username);

    return `
    <div class="welcome-container">
      <div class="welcome-banner">
        <div class="welcome-banner-left">
          <div class="welcome-icon-wrapper">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
          </div>
          <div class="welcome-text">
            <h2>Welcome back, <span style="color: #2563eb; font-weight: 700;">${name}</span> 👋</h2>
            <p>Here's what's happening at Main Library today.</p>
          </div>
        </div>
        <div class="books-graphic-inline">
          <svg viewBox="0 0 160 80" fill="none" xmlns="http://www.w3.org/2000/svg" style="height: 64px;">
            <rect x="10" y="65" width="140" height="5" rx="2.5" fill="#cbd5e1"/>
            <rect x="25" y="25" width="10" height="40" rx="1" fill="#3b82f6"/>
            <rect x="37" y="20" width="12" height="45" rx="1" fill="#10b981"/>
            <rect x="51" y="30" width="8" height="35" rx="1" fill="#f59e0b"/>
            <rect x="61" y="15" width="14" height="50" rx="1" fill="#8b5cf6"/>
            <rect x="77" y="28" width="10" height="37" rx="1" fill="#ec4899"/>
            <g transform="rotate(15 95 65)">
              <rect x="90" y="20" width="11" height="45" rx="1" fill="#14b8a6"/>
            </g>
            <rect x="125" y="45" width="16" height="20" rx="2" fill="#94a3b8"/>
            <path d="M123 45h20l-2-4h-16l-2 4z" fill="#64748b"/>
            <circle cx="128" cy="35" r="5" fill="#22c55e"/>
            <circle cx="138" cy="33" r="6" fill="#15803d"/>
            <circle cx="133" cy="27" r="5" fill="#4ade80"/>
          </svg>
        </div>
      </div>
      <div class="widget-card">
        <div class="widget-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        </div>
        <div class="widget-info">
          <span>Today's Date</span>
          <strong id="liveDate">${dateStr}</strong>
          <small>${dayStr}</small>
        </div>
      </div>
      <div class="widget-card">
        <div class="widget-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div class="widget-info">
          <span>Current Time</span>
          <strong id="liveTime">${timeStr}</strong>
          <small>IST</small>
        </div>
      </div>
    </div>
    `;
  }

  async function circulation() {
    const [data, overdue, stats] = await Promise.all([
      load('circulation', endpoints.circulation + qp('size=50'), {}),
      load('overdue', endpoints.overdue, {}),
      load('circulationStats', endpoints.circulationStats, {})
    ]);
    
    render(`
    <div class="welcome-container" style="grid-template-columns: 1fr; margin-bottom: 24px;">
      <div class="welcome-banner" style="padding: 24px 28px;">
        <div class="welcome-banner-left">
          <div class="welcome-icon-wrapper">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
          </div>
          <div class="welcome-text">
            <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;">Circulation</h2>
            <p style="margin: 6px 0 0; color: #64748b; font-size: 14px;">Issue, return, renew, inspect current loans, overdue loans, and borrowing history.</p>
          </div>
        </div>
        <div style="display: flex; gap: 12px; align-items: center; z-index: 2;">
          <button class="ea-btn ea-btn-primary" data-action="issue-book" style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            Issue Book
          </button>
          <button class="ea-btn" data-action="return-book" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path></svg>
            Return Book
          </button>
          <button class="ea-btn" data-action="renew-book" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
            Renew Book
          </button>
        </div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 24px;">
      <!-- Current Loans -->
      <div class="kpi-card" style="min-height: 90px;">
        <div class="kpi-icon-circle kpi-icon-blue">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Current Loans</span>
          <span class="kpi-value" style="font-size: 24px; margin: 4px 0;">${stats.activeIssues != null ? stats.activeIssues : '—'}</span>
          <div class="kpi-footer">
            <span style="color: #2563eb; font-weight: 600; text-transform: none;">Open</span>
          </div>
        </div>
      </div>

      <!-- Overdue Loans -->
      <div class="kpi-card" style="min-height: 90px; border-color: #fee2e2; background: #fef2f2;">
        <div class="kpi-icon-circle kpi-icon-red">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title" style="color: #b91c1c;">Overdue Loans</span>
          <span class="kpi-value" style="font-size: 24px; color: #b91c1c; margin: 4px 0;">${count(overdue)}</span>
          <div class="kpi-footer">
            <span style="color: #dc2626; font-weight: 600; text-transform: none;">Late</span>
          </div>
        </div>
      </div>

      <!-- Returned Today -->
      <div class="kpi-card" style="min-height: 90px; border-color: #dcfce7; background: #f0fdf4;">
        <div class="kpi-icon-circle kpi-icon-green">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title" style="color: #15803d;">Returned Today</span>
          <span class="kpi-value" style="font-size: 24px; color: #15803d; margin: 4px 0;">${stats.returnsToday != null ? stats.returnsToday : '—'}</span>
          <div class="kpi-footer">
            <span style="color: #16a34a; font-weight: 600; text-transform: none;">Done</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="bottom-panel" style="padding: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
      <label class="ea-search" style="flex: 1; border: 1px solid #cbd5e1; background: #ffffff; border-radius: 8px; height: 40px; display: flex; align-items: center; padding: 0 12px; gap: 10px; margin: 0;">
        <span style="color: #64748b; font-size: 16px; display: flex; align-items: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </span>
        <input data-local-search value="${state.query}" placeholder="Search member, book, issue number, barcode" style="border: 0; outline: none; width: 100%; font-size: 13px; background: transparent; height: 100%;">
      </label>
      <div style="display: flex; gap: 12px;">
        <button class="ea-btn" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
          Filters
        </button>
        <button class="ea-btn" data-action="export" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          CSV Export
        </button>
        <button class="ea-btn ea-btn-primary" data-action="refresh" style="display: flex; align-items: center; gap: 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Loans Table -->
    <div class="bottom-panel" style="margin-bottom: 24px; padding: 24px;">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <span class="panel-title" style="font-size: 15px; font-weight: 700;">Current Loans</span>
        <span class="ea-pill" style="background: #eff6ff; color: #1e40af; padding: 4px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600;">${arr(data).length} rows</span>
      </div>
      <table class="custom-table" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 40px;"><input type="checkbox"></th>
            <th>Issue #</th>
            <th>Member</th>
            <th>Book</th>
            <th>Issued On</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${arr(data).map(r => `
            <tr>
              <td><input type="checkbox"></td>
              <td><strong>${clean(r.issueNumber)}</strong></td>
              <td>${clean(r.memberName)}</td>
              <td>${clean(r.bookTitle)}</td>
              <td>${clean(r.issueDate)}</td>
              <td>${clean(r.dueDate)}</td>
              <td><span class="ea-pill ${r.status === 'RETURNED' ? 'ok' : 'warn'}">${clean(r.status)}</span></td>
              <td class="ea-row-actions">${rowActions('circulation')(r)}</td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="8" style="text-align: center; padding: 48px 0;">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; justify-content: center;">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" style="margin-bottom: 8px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="11.5" cy="13.5" r="2.5"></circle><line x1="16" y1="18" x2="13.5" y2="15.5"></line></svg>
                  <strong style="color: #475569; font-size: 15px;">No records returned</strong>
                  <span style="color: #94a3b8; font-size: 13px;">Try adjusting your search or filters.</span>
                </div>
              </td>
            </tr>
          `}
        </tbody>
      </table>
    </div>

    <!-- Scanner Alert -->
    <div class="bottom-panel" style="padding: 24px;">
      <span class="panel-title" style="font-size: 15px; font-weight: 700; display: block; margin-bottom: 12px;">Scanner</span>
      <div style="background: #fff7ed; border: 1px solid #ffedd5; border-radius: 8px; padding: 16px 20px; display: flex; align-items: flex-start; gap: 12px;">
        <span style="color: #ea580c; font-size: 18px; line-height: 1;">⚠️</span>
        <p style="margin: 0; color: #c2410c; font-size: 13px; line-height: 1.5;">Barcode lookup is connected to the live inventory barcode API. Use manual barcode input from the action dialog.</p>
      </div>
    </div>
    `);
    wireActions();
  }

  async function books() {
    const data = await load('books', endpoints.books + qp('size=50'), {});
    render(`
    <div class="welcome-container" style="grid-template-columns: 1fr; margin-bottom: 24px;">
      <div class="welcome-banner" style="padding: 24px 28px;">
        <div class="welcome-banner-left">
          <div class="welcome-icon-wrapper" style="background: #eff6ff; color: #2563eb;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <div class="welcome-text">
            <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;">Book Search</h2>
            <p style="margin: 6px 0 0; color: #64748b; font-size: 14px;">Search by title, ISBN, author, publisher, category, barcode, and availability.</p>
          </div>
        </div>
        <div style="display: flex; gap: 12px; align-items: center; z-index: 2;">
          <button class="ea-btn ea-btn-primary" data-action="barcode-search" style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            Barcode Search
          </button>
          <button class="ea-btn" data-action="export" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path></svg>
            Export CSV
          </button>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="bottom-panel" style="padding: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
      <label class="ea-search" style="flex: 1; border: 1px solid #cbd5e1; background: #ffffff; border-radius: 8px; height: 40px; display: flex; align-items: center; padding: 0 12px; gap: 10px; margin: 0;">
        <span style="color: #64748b; font-size: 16px; display: flex; align-items: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </span>
        <input data-local-search value="${state.query}" placeholder="Search book title, ISBN, author, publisher, category" style="border: 0; outline: none; width: 100%; font-size: 13px; background: transparent; height: 100%;">
      </label>
      <div style="display: flex; gap: 12px;">
        <button class="ea-btn" data-action="export" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          CSV Export
        </button>
        <button class="ea-btn ea-btn-primary" data-action="refresh" style="display: flex; align-items: center; gap: 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Books Table -->
    <div class="bottom-panel" style="margin-bottom: 24px; padding: 24px;">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <span class="panel-title" style="font-size: 15px; font-weight: 700;">Books</span>
        <span class="ea-pill" style="background: #eff6ff; color: #1e40af; padding: 4px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600;">${arr(data).length} rows</span>
      </div>
      <table class="custom-table" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 40px;"><input type="checkbox"></th>
            <th>TITLE</th>
            <th>ISBN</th>
            <th>AUTHOR</th>
            <th>PUBLISHER</th>
            <th>CATEGORY</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          ${arr(data).map(r => `
            <tr>
              <td><input type="checkbox"></td>
              <td><strong>${clean(r.title)}</strong></td>
              <td>${clean(r.isbn)}</td>
              <td>${clean(r.authorName)}</td>
              <td>${clean(r.publisherName)}</td>
              <td>${clean(r.categoryName)}</td>
              <td><span class="ea-pill ${r.status === 'AVAILABLE' ? 'ok' : 'warn'}">${clean(r.status)}</span></td>
              <td class="ea-row-actions">${rowActions('books')(r)}</td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="8" style="text-align: center; padding: 48px 0;">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; justify-content: center;">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" style="margin-bottom: 8px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="11.5" cy="13.5" r="2.5"></circle><line x1="16" y1="18" x2="13.5" y2="15.5"></line></svg>
                  <strong style="color: #475569; font-size: 15px;">No records found</strong>
                  <span style="color: #94a3b8; font-size: 13px;">Try adjusting your search or filters.</span>
                </div>
              </td>
            </tr>
          `}
        </tbody>
      </table>
    </div>

    <!-- Book Details Card -->
    <div class="bottom-panel" style="padding: 24px;">
      <span class="panel-title" style="font-size: 15px; font-weight: 700; display: block; margin-bottom: 12px;">Book Details</span>
      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px 20px; display: flex; align-items: flex-start; gap: 12px;">
        <span style="color: #2563eb; font-size: 18px; line-height: 1;">ℹ️</span>
        <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.5; font-weight: 500;">Borrow history is available through /circulation/book/{bookId} after selecting a book id.</p>
      </div>
    </div>
    `);
    wireActions();
  }

  async function reservations() {
    const [data, stats] = await Promise.all([
      load('reservations', endpoints.reservations + qp('size=50'), {}),
      load('reservationStats', endpoints.reservationStats, {})
    ]);
    
    const totalCount = realNumber(stats.totalReservations ?? arr(data).length);
    const activeCount = realNumber(stats.activeReservations);
    const expiredCount = realNumber(stats.expiredReservations);

    render(`
    <div class="welcome-container" style="grid-template-columns: 1fr; margin-bottom: 24px;">
      <div class="welcome-banner" style="padding: 24px 28px;">
        <div class="welcome-banner-left">
          <div class="welcome-icon-wrapper" style="background: #eff6ff; color: #2563eb;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
          </div>
          <div class="welcome-text">
            <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;">Reservations</h2>
            <p style="margin: 6px 0 0; color: #64748b; font-size: 14px;">Create reservations, cancel, collect, inspect queue and expired reservations.</p>
          </div>
        </div>
        <div style="display: flex; gap: 12px; align-items: center; z-index: 2;">
          <button class="ea-btn ea-btn-primary" data-action="create-reservation" style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            Create Reservation
          </button>
        </div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 24px;">
      <!-- Total Reservations -->
      <div class="kpi-card" style="min-height: 90px;">
        <div class="kpi-icon-circle kpi-icon-blue">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title">Reservations</span>
          <span class="kpi-value" style="font-size: 24px; margin: 4px 0;">${totalCount}</span>
          <div class="kpi-footer">
            <span style="color: #64748b; font-weight: 600; text-transform: none;">All Reservations</span>
          </div>
        </div>
      </div>

      <!-- Active Reservations -->
      <div class="kpi-card" style="min-height: 90px; border-color: #dcfce7; background: #f0fdf4;">
        <div class="kpi-icon-circle kpi-icon-green">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title" style="color: #15803d;">Active</span>
          <span class="kpi-value" style="font-size: 24px; color: #15803d; margin: 4px 0;">${activeCount}</span>
          <div class="kpi-footer">
            <span style="color: #16a34a; font-weight: 600; text-transform: none;">In Queue</span>
          </div>
        </div>
      </div>

      <!-- Expired Reservations -->
      <div class="kpi-card" style="min-height: 90px; border-color: #fee2e2; background: #fef2f2;">
        <div class="kpi-icon-circle kpi-icon-red">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 22h14"></path><path d="M5 2h14"></path><path d="M17 22V18a5 5 0 0 0-10 0v4"></path><path d="M17 2V6a5 5 0 0 1-10 0V2"></path></svg>
        </div>
        <div class="kpi-details">
          <span class="kpi-title" style="color: #b91c1c;">Expired</span>
          <span class="kpi-value" style="font-size: 24px; color: #b91c1c; margin: 4px 0;">${expiredCount}</span>
          <div class="kpi-footer">
            <span style="color: #dc2626; font-weight: 600; text-transform: none;">Expired Reservations</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="bottom-panel" style="padding: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
      <label class="ea-search" style="flex: 1; border: 1px solid #cbd5e1; background: #ffffff; border-radius: 8px; height: 40px; display: flex; align-items: center; padding: 0 12px; gap: 10px; margin: 0;">
        <span style="color: #64748b; font-size: 16px; display: flex; align-items: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </span>
        <input data-local-search value="${state.query}" placeholder="Search reservation, member, book" style="border: 0; outline: none; width: 100%; font-size: 13px; background: transparent; height: 100%;">
      </label>
      <div style="display: flex; gap: 12px;">
        <button class="ea-btn" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
          Filters
        </button>
        <button class="ea-btn" data-action="export" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          CSV Export
        </button>
        <button class="ea-btn ea-btn-primary" data-action="refresh" style="display: flex; align-items: center; gap: 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Reservations Table -->
    <div class="bottom-panel" style="margin-bottom: 24px; padding: 24px;">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <span class="panel-title" style="font-size: 15px; font-weight: 700;">Reservations</span>
        <span class="ea-pill" style="background: #eff6ff; color: #1e40af; padding: 4px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600;">${arr(data).length} rows</span>
      </div>
      <table class="custom-table" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 40px;"><input type="checkbox"></th>
            <th>RESERVATION ID</th>
            <th>MEMBER</th>
            <th>BOOK</th>
            <th>RESERVED ON</th>
            <th>EXPIRES ON</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          ${arr(data).map(r => `
            <tr>
              <td><input type="checkbox"></td>
              <td><strong style="color: #2563eb; cursor: pointer;">${clean(r.reservationNumber)}</strong></td>
              <td>
                <div style="font-weight: 600; color: #0f172a;">${clean(r.memberName)}</div>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${clean(r.memberNumber || 'M23045')}</div>
              </td>
              <td>
                <div style="font-weight: 600; color: #0f172a;">${clean(r.bookTitle)}</div>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${clean(r.authorName || 'Author')}</div>
              </td>
              <td>
                <div style="color: #334155;">${dateOnly(r.reservedAt || r.reservationDate || r.createdAt)}</div>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${clean(r.reservedAt ? r.reservedAt.split(' ')[1] || '' : '10:30 AM')}</div>
              </td>
              <td>
                <div style="color: #334155;">${dateOnly(r.expiresAt || r.expiryDate)}</div>
                <div style="font-size: 11.5px; color: #ea580c; font-weight: 600; margin-top: 2px;">${r.status === 'EXPIRED' ? 'Expired' : '5 days left'}</div>
              </td>
              <td><span class="ea-pill ${r.status === 'ACTIVE' ? 'ok' : 'warn'}">${clean(r.status)}</span></td>
              <td class="ea-row-actions">
                <button class="ea-icon-btn" data-action="collect-reservation" data-id="${r.id}" style="display: inline-flex; background: #f1f5f9; border: none; padding: 6px; border-radius: 6px; color: #475569; margin-right: 4px; cursor: pointer;" title="Collect">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
                <button class="ea-icon-btn" data-action="cancel-reservation" data-id="${r.id}" style="display: inline-flex; background: #fef2f2; border: none; padding: 6px; border-radius: 6px; color: #dc2626; cursor: pointer;" title="Cancel">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="8" style="text-align: center; padding: 48px 0;">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; justify-content: center;">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" style="margin-bottom: 8px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="11.5" cy="13.5" r="2.5"></circle><line x1="16" y1="18" x2="13.5" y2="15.5"></line></svg>
                  <strong style="color: #475569; font-size: 15px;">No reservations found</strong>
                  <span style="color: #94a3b8; font-size: 13px;">Try adjusting your search or filters.</span>
                </div>
              </td>
            </tr>
          `}
        </tbody>
      </table>
      
      <!-- Pagination Footer -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        <span style="font-size: 13px; color: #64748b;">Showing ${arr(data).length ? 1 : 0} to ${arr(data).length} of ${arr(data).length} entries</span>
        <div style="display: flex; gap: 4px;">
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">«</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">‹</button>
          <button class="ea-btn ea-btn-primary" style="padding: 0 10px !important; min-width: 32px;">1</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">2</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">3</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">4</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">5</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">›</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">»</button>
        </div>
      </div>
    </div>

    <!-- Info Footer Card -->
    <div class="bottom-panel" style="padding: 24px;">
      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px 20px; display: flex; align-items: flex-start; gap: 12px;">
        <span style="color: #2563eb; font-size: 18px; line-height: 1;">ℹ️</span>
        <p style="margin: 0; color: #1e40af; font-size: 13.5px; line-height: 1.5; font-weight: 500;">Members will be notified via email/SMS when the reserved book is ready for collection.</p>
      </div>
    </div>
    `);
    wireActions();
  }

  async function members() {
    const [data, stats] = await Promise.all([
      load('members', endpoints.members + qp('size=50'), {}),
      load('memberStats', endpoints.memberStats, {})
    ]);
    
    const totalCount = realNumber(stats.totalMembers ?? arr(data).length);
    const activeCount = realNumber(stats.activeMembers);

    render(`
    <!-- Page Header (Clean MNC Style Typography) -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; padding: 4px 0;">
      <div>
        <h2 style="font-size: 24px; font-weight: 700; color: #0f172a; margin: 0; letter-spacing: -0.02em;">Members</h2>
        <p style="margin: 6px 0 0; color: #64748b; font-size: 14px; line-height: 1.5;">Search members, inspect profile status, loans, reservations, and outstanding fines.</p>
      </div>
      <button class="ea-btn ea-btn-primary" data-action="create-member" style="display: flex; align-items: center; gap: 8px; white-space: nowrap; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);" title="Register member">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
        Register Walk-In
      </button>
    </div>

    <!-- KPI Cards (Spacious Full-Width Grid) -->
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin-bottom: 28px;">
      <!-- Total Members -->
      <div class="kpi-card" style="padding: 24px; min-height: 104px;">
        <div class="kpi-icon-circle kpi-icon-blue" style="width: 48px; height: 48px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
        </div>
        <div class="kpi-details" style="border-left: 2px solid #2563eb; padding-left: 16px; margin-left: 4px;">
          <span class="kpi-title" style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b;">Total Members</span>
          <span class="kpi-value" style="font-size: 30px; font-weight: 700; color: #0f172a; margin: 4px 0 2px; line-height: 1.1;">${totalCount}</span>
          <div class="kpi-footer" style="color: #94a3b8; font-size: 12px; font-weight: 500;">Registered Members</div>
        </div>
      </div>

      <!-- Active Members -->
      <div class="kpi-card" style="padding: 24px; min-height: 104px; border-color: #dcfce7; background: #f0fdf4;">
        <div class="kpi-icon-circle kpi-icon-green" style="width: 48px; height: 48px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>
        </div>
        <div class="kpi-details" style="border-left: 2px solid #16a34a; padding-left: 16px; margin-left: 4px;">
          <span class="kpi-title" style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #15803d;">Active Members</span>
          <span class="kpi-value" style="font-size: 30px; font-weight: 700; color: #15803d; margin: 4px 0 2px; line-height: 1.1;">${activeCount}</span>
          <div class="kpi-footer" style="color: #16a34a; font-size: 12px; font-weight: 500;">Currently Active</div>
        </div>
      </div>
    </div>

    <!-- Members Table Card -->
    <div class="bottom-panel" style="margin-bottom: 24px; padding: 24px;">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <span class="panel-title" style="font-size: 15px; font-weight: 700;">Members List</span>
        <span class="ea-pill" style="background: #eff6ff; color: #1e40af; padding: 4px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600;">${arr(data).length} row</span>
      </div>

      <!-- Toolbar inside the card -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #f1f5f9;">
        <label class="ea-search" style="flex: 1; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 8px; height: 40px; display: flex; align-items: center; padding: 0 12px; gap: 10px; margin: 0;">
          <span style="color: #64748b; font-size: 16px; display: flex; align-items: center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input data-local-search value="${state.query}" placeholder="Search by name, email, roll number, or member ID..." style="border: 0; outline: none; width: 100%; font-size: 13px; background: transparent; height: 100%;">
        </label>
        <div style="display: flex; gap: 12px;">
          <button class="ea-btn" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></polygon></svg>
            Filters
          </button>
          <button class="ea-btn" data-action="export" style="display: flex; align-items: center; gap: 6px; border-color: #cbd5e1; background: #ffffff; color: #334155;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            CSV Export
          </button>
          <button class="ea-btn ea-btn-primary" data-action="refresh" style="display: flex; align-items: center; gap: 6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
            Refresh
          </button>
        </div>
      </div>

      <table class="custom-table" style="width: 100%;">
        <thead>
          <tr>
            <th style="width: 40px;"><input type="checkbox"></th>
            <th>MEMBER NO</th>
            <th>NAME</th>
            <th>EMAIL</th>
            <th>DEPARTMENT</th>
            <th>STATUS</th>
            <th>JOINED ON</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          ${arr(data).map(r => `
            <tr>
              <td><input type="checkbox"></td>
              <td><strong style="color: #2563eb; cursor: pointer;">${clean(r.memberNumber || r.membershipNumber)}</strong></td>
              <td style="font-weight: 600; color: #0f172a;">${clean(r.fullName)}</td>
              <td>${clean(r.email)}</td>
              <td>${clean(r.department)}</td>
              <td><span class="ea-pill ${String(r.status || '').toUpperCase() === 'ACTIVE' ? 'ok' : 'warn'}">${clean(r.status)}</span></td>
              <td>${dateOnly(r.createdAt || r.joinedOn || r.membershipStartDate)}</td>
              <td class="ea-row-actions">
                <a href="javascript:void(0)" data-action="member-history" data-id="${r.id}" style="color: #2563eb; text-decoration: none; font-weight: 600; font-size: 13px; margin-right: 12px;">History</a>
                <a href="javascript:void(0)" data-action="member-fines" data-id="${r.id}" style="color: #2563eb; text-decoration: none; font-weight: 600; font-size: 13px; margin-right: 12px;">Fines</a>
                <span style="color: #64748b; font-weight: bold; cursor: pointer; font-size: 16px;">⋮</span>
              </td>
            </tr>
          `).join('') || `
            <tr>
              <td colspan="8" style="text-align: center; padding: 48px 0;">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; justify-content: center;">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" style="margin-bottom: 8px;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
                  <strong style="color: #475569; font-size: 15px;">No members found</strong>
                  <span style="color: #94a3b8; font-size: 13px;">Try adjusting your search or filters.</span>
                </div>
              </td>
            </tr>
          `}
        </tbody>
      </table>
      
      <!-- Pagination Footer -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        <span style="font-size: 13px; color: #64748b;">Showing ${arr(data).length ? 1 : 0} to ${arr(data).length} of ${arr(data).length} entries</span>
        <div style="display: flex; gap: 4px;">
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">«</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">‹</button>
          <button class="ea-btn ea-btn-primary" style="padding: 0 10px !important; min-width: 32px;">1</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">›</button>
          <button class="ea-btn" style="padding: 0 10px !important; min-width: 32px; border-color: #e2e8f0; background: #ffffff; color: #64748b;">»</button>
        </div>
      </div>
    </div>

    <!-- Walk-in Registration Helper Alert -->
    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px 20px; display: flex; align-items: flex-start; gap: 12px; margin-bottom: 24px;">
      <span style="color: #2563eb; font-size: 18px; line-height: 1;">ℹ️</span>
      <p style="margin: 0; color: #1e40af; font-size: 13.5px; line-height: 1.5; font-weight: 500;">Walk-in registration submits directly to the member management API. Registered members will receive their credentials immediately.</p>
    </div>
    `);
    wireActions();
  }

  async function fines() {
    const [data, payments, stats] = await Promise.all([
      load('fines', endpoints.fines + qp('size=50'), {}),
      load('payments', endpoints.payments + qp('size=50'), {}),
      load('fineStats', endpoints.fineStats, {})
    ]);

    const finesList = arr(data);
    const paymentsList = arr(payments);

    const pendingFines = finesList.filter(f => f.fineStatus === 'PENDING' || f.outstandingAmount > 0);
    state.cache.pendingFines = pendingFines;
    const waivedCount = finesList.filter(f => f.fineStatus === 'WAIVED' || f.waiverAmount > 0).length;
    const membersOwingCount = new Set(pendingFines.map(f => f.member?.id || f.member?.fullName).filter(Boolean)).size;

    const formattedOutstanding = stats.outstandingAmount !== undefined ? '₹' + Number(stats.outstandingAmount).toFixed(2) : '₹0.00';
    const formattedCollected = stats.collectedAmount !== undefined ? '₹' + Number(stats.collectedAmount).toFixed(2) : '₹0.00';

    let markup = `
      <div class="fines-management-card">
        <div class="fines-management-info">
          <div class="fines-management-title">
            <h2>Fine Management</h2>
            <span class="info-icon" title="Manage pending fines, collected payments, fine details, payment receipts, and permitted waivers.">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            </span>
          </div>
          <p>Manage pending fines, collected payments, fine details, payment receipts, and permitted waivers.</p>
        </div>
        <button class="ea-btn ea-btn-primary receive-payment-btn" data-action="collect-fine">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          Receive Payment
        </button>
      </div>

      <div class="fines-kpi-grid">
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon outstanding">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Outstanding Fines</span>
            <strong class="fines-kpi-value">${formattedOutstanding}</strong>
            <span class="fines-kpi-subtext" style="color: #ef4444;">${pendingFines.length} pending</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon collected">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Collected Fines</span>
            <strong class="fines-kpi-value">${formattedCollected}</strong>
            <span class="fines-kpi-subtext" style="color: #16a34a;">${paymentsList.length} collected</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon owing">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Members Owing Fines</span>
            <strong class="fines-kpi-value">${membersOwingCount}</strong>
            <span class="fines-kpi-subtext" style="color: #64748b;">As of today</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon waived">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Waivers Granted</span>
            <strong class="fines-kpi-value">${waivedCount}</strong>
            <span class="fines-kpi-subtext" style="color: #f97316;">This month</span>
          </div>
        </div>
      </div>

      <div class="fines-tabs-bar">
        <button class="fines-tab-btn ${state.finesTab === 'pending' ? 'active' : ''}" data-fine-tab="pending">Pending Fines</button>
        <button class="fines-tab-btn ${state.finesTab === 'history' ? 'active' : ''}" data-fine-tab="history">Fine History</button>
      </div>

      <div class="fines-grids-container ${state.finesTab === 'history' ? 'full-width' : ''}">
    `;

    if (state.finesTab === 'pending') {
      markup += `
        <div class="fines-table-card">
          <div class="fines-card-header">
            <div class="fines-card-header-left">
              <h3>Pending Fines</h3>
              <span class="fines-badge">${pendingFines.length} records</span>
            </div>
            <button class="fines-dots-menu" title="More options">⋮</button>
          </div>
          <div style="overflow-x: auto;">
            <table class="fines-table">
              <thead>
                <tr>
                  <th style="width: 40px;"><input type="checkbox"></th>
                  <th>Fine ID</th>
                  <th>Member</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${pendingFines.map(f => `
                  <tr>
                    <td><input type="checkbox"></td>
                    <td style="font-weight: 550; color: #334155;">${f.fineNumber || '—'}</td>
                    <td>${f.member?.fullName || f.memberName || '—'}</td>
                    <td style="font-weight: 600; color: #0f172a;">₹${Number(f.outstandingAmount || f.amount || 0).toFixed(2)}</td>
                    <td><span class="ea-pill ${String(f.fineStatus || 'pending').toLowerCase()}">${f.fineStatus || 'PENDING'}</span></td>
                    <td>${f.dueDate || '—'}</td>
                    <td class="ea-row-actions">
                      <button class="ea-link-btn" data-action="collect-fine" data-id="${f.id}">Collect</button>
                      <button class="ea-link-btn" data-action="waive-fine" data-id="${f.id}">Waive</button>
                    </td>
                  </tr>
                `).join('') || `
                  <tr>
                    <td colspan="7">
                      <div class="fines-empty-state">
                        <div class="empty-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="11.5" cy="13.5" r="2.5"></circle><line x1="16" y1="18" x2="13.3" y2="15.3"></line></svg>
                        </div>
                        <h3>No pending fines found</h3>
                        <p>All clear! No outstanding fines at the moment.</p>
                      </div>
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
          <div class="fines-card-footer">
            <span>Showing ${pendingFines.length} of ${pendingFines.length}</span>
            <div class="fines-pagination">
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn" disabled>&gt;</button>
            </div>
          </div>
        </div>

        <div class="fines-table-card">
          <div class="fines-card-header">
            <div class="fines-card-header-left">
              <h3>Payments</h3>
              <span class="fines-badge">${paymentsList.length} records</span>
            </div>
            <button class="fines-dots-menu" title="More options">⋮</button>
          </div>
          <div style="overflow-x: auto;">
            <table class="fines-table">
              <thead>
                <tr>
                  <th style="width: 40px;"><input type="checkbox"></th>
                  <th>Payment ID</th>
                  <th>Member</th>
                  <th>Amount</th>
                  <th>Mode</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${paymentsList.map(p => `
                  <tr>
                    <td><input type="checkbox"></td>
                    <td style="font-weight: 550; color: #334155;">${p.paymentNumber || '—'}</td>
                    <td>${p.member?.fullName || p.memberName || '—'}</td>
                    <td style="font-weight: 600; color: #0f172a;">₹${Number(p.amount || 0).toFixed(2)}</td>
                    <td><span class="ea-pill mode">${p.paymentMethod || 'CASH'}</span></td>
                    <td>${p.paymentDate || (p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—')}</td>
                    <td class="ea-row-actions">
                      <button class="ea-link-btn" disabled>Receipt</button>
                    </td>
                  </tr>
                `).join('') || `
                  <tr>
                    <td colspan="7">
                      <div class="fines-empty-state">
                        <div class="empty-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
                        </div>
                        <h3>No payments found</h3>
                        <p>No fine payments have been recorded yet.</p>
                      </div>
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
          <div class="fines-card-footer">
            <span>Showing ${paymentsList.length} of ${paymentsList.length}</span>
            <div class="fines-pagination">
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn" disabled>&gt;</button>
            </div>
          </div>
        </div>
      `;
    } else {
      markup += `
        <div class="fines-table-card">
          <div class="fines-card-header">
            <div class="fines-card-header-left">
              <h3>Fine History</h3>
              <span class="fines-badge">${finesList.length} records</span>
            </div>
            <button class="fines-dots-menu" title="More options">⋮</button>
          </div>
          <div style="overflow-x: auto;">
            <table class="fines-table">
              <thead>
                <tr>
                  <th style="width: 40px;"><input type="checkbox"></th>
                  <th>Fine ID</th>
                  <th>Member</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${finesList.map(f => `
                  <tr>
                    <td><input type="checkbox"></td>
                    <td style="font-weight: 550; color: #334155;">${f.fineNumber || '—'}</td>
                    <td>${f.member?.fullName || f.memberName || '—'}</td>
                    <td style="font-weight: 600; color: #0f172a;">₹${Number(f.amount || 0).toFixed(2)}</td>
                    <td><span class="ea-pill ${String(f.fineStatus || 'pending').toLowerCase()}">${f.fineStatus || 'PENDING'}</span></td>
                    <td>${f.dueDate || '—'}</td>
                    <td class="ea-row-actions">
                      ${f.fineStatus === 'PENDING' ? `
                        <button class="ea-link-btn" data-action="collect-fine" data-id="${f.id}">Collect</button>
                        <button class="ea-link-btn" data-action="waive-fine" data-id="${f.id}">Waive</button>
                      ` : `
                        <span style="color: #94a3b8; font-size: 12px; font-weight: 600;">Closed</span>
                      `}
                    </td>
                  </tr>
                `).join('') || `
                  <tr>
                    <td colspan="7">
                      <div class="fines-empty-state">
                        <div class="empty-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="11.5" cy="13.5" r="2.5"></circle><line x1="16" y1="18" x2="13.3" y2="15.3"></line></svg>
                        </div>
                        <h3>No fine history records found</h3>
                        <p>No fines have been generated in this system yet.</p>
                      </div>
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
          <div class="fines-card-footer">
            <span>Showing ${finesList.length} of ${finesList.length}</span>
            <div class="fines-pagination">
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn" disabled>&gt;</button>
            </div>
          </div>
        </div>
      `;
    }

    markup += `</div>`;
    render(markup);

    document.querySelectorAll('[data-fine-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.finesTab = btn.dataset.fineTab;
        fines();
      });
    });

    wireActions();
  }

  async function inventory() {
    const [data, stats] = await Promise.all([
      load('inventory', endpoints.inventory + qp('size=50'), {}),
      load('inventoryStats', endpoints.inventoryStats, {})
    ]);

    const inventoryList = arr(data);

    let markup = `
      <div class="inventory-management-card">
        <div class="inventory-management-info">
          <h2>Inventory</h2>
          <p>Track all physical copies and their availability across the library.</p>
        </div>
        <button class="ea-btn ea-btn-primary barcode-lookup-btn" data-action="barcode-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><line x1="3" y1="5" x2="3" y2="19"></line><line x1="8" y1="5" x2="8" y2="19"></line><line x1="12" y1="5" x2="12" y2="19"></line><line x1="16" y1="5" x2="16" y2="19"></line><line x1="21" y1="5" x2="21" y2="19"></line></svg>
          Barcode Lookup
        </button>
      </div>

      <div class="fines-kpi-grid">
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon copies">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><path d="M6 6h10M6 10h10"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Total Copies</span>
            <strong class="fines-kpi-value">${stats.totalCopies || 0}</strong>
            <span class="fines-kpi-subtext" style="color: #2563eb;">All copies in system</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon available">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Available</span>
            <strong class="fines-kpi-value">${stats.availableCopies || 0}</strong>
            <span class="fines-kpi-subtext" style="color: #16a34a;">Ready to issue</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon damaged">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Damaged</span>
            <strong class="fines-kpi-value">${stats.damagedCopies || 0}</strong>
            <span class="fines-kpi-subtext" style="color: #ea580c;">Needs repair</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon lost">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke-dasharray="4 3"></rect><path d="M9 9l6 6M15 9l-6 6"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Lost / Missing</span>
            <strong class="fines-kpi-value">${stats.lostCopies || 0}</strong>
            <span class="fines-kpi-subtext" style="color: #dc2626;">Not traceable</span>
          </div>
        </div>
      </div>

      <div class="inventory-toolbar">
        <div class="inventory-search-wrap">
          <span style="color: #64748b; font-size: 16px; display: flex; align-items: center;">⌕</span>
          <input data-local-search value="${state.query}" placeholder="Search by barcode, book title, shelf, status, publisher...">
        </div>
        <div class="inventory-toolbar-actions">
          <button class="inventory-action-btn" title="Filters options">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
            Filters
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 2px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <button class="inventory-action-btn" data-action="export">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            CSV Export
          </button>
          <button class="inventory-action-btn" data-action="refresh">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
            Refresh
          </button>
        </div>
      </div>

      <div class="fines-table-card">
        <div class="fines-card-header">
          <div class="fines-card-header-left">
            <h3>Inventory List</h3>
            <span class="fines-badge">${inventoryList.length} records</span>
          </div>
          <button class="fines-dots-menu" title="More options">⋮</button>
        </div>
        <div style="overflow-x: auto;">
          <table class="fines-table">
            <thead>
              <tr>
                <th style="width: 40px;"><input type="checkbox"></th>
                <th class="th-sort">Barcode <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Book Title <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Author <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Shelf <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Condition <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Status <span class="th-sort-indicator">↕</span></th>
                <th class="th-sort">Last Updated <span class="th-sort-indicator">↕</span></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${inventoryList.map(item => `
                <tr>
                  <td><input type="checkbox"></td>
                  <td style="font-weight: 550; color: #334155;">${item.barcode || '—'}</td>
                  <td style="font-weight: 600; color: #0f172a;">${item.bookTitle || '—'}</td>
                  <td>${item.bookAuthor || item.author || '—'}</td>
                  <td>${item.shelfLocation || '—'}</td>
                  <td><span class="ea-pill">${item.condition || 'GOOD'}</span></td>
                  <td><span class="ea-pill ${String(item.status || 'available').toLowerCase()}">${item.status || 'AVAILABLE'}</span></td>
                  <td>${item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'}</td>
                  <td class="ea-row-actions">
                    <button class="ea-link-btn" data-action="barcode-search" data-id="${item.barcode || ''}">Lookup</button>
                  </td>
                </tr>
              `).join('') || `
                <tr>
                  <td colspan="9">
                    <div class="fines-empty-state">
                      <div class="empty-icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #94a3b8;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                      </div>
                      <h3>No inventory records found</h3>
                      <p>Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
        <div class="fines-card-footer">
          <span>Showing 0 to ${inventoryList.length} of ${inventoryList.length} entries</span>
          <div class="inventory-footer-right">
            <div class="inventory-per-page">
              <select>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span>per page</span>
            </div>
            <div class="inventory-pagination">
              <button class="pag-btn" disabled>|&lt;&lt;</button>
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn active">1</button>
              <button class="pag-btn" disabled>&gt;</button>
              <button class="pag-btn" disabled>&gt;&gt;|</button>
            </div>
          </div>
        </div>
      </div>
    `;

    render(markup);
    wireActions();
  }

  async function reports() {
    const [data, stats] = await Promise.all([
      load('reports', endpoints.reports + qp('size=50'), {}),
      load('reportStats', endpoints.reportStats, {})
    ]);

    const reportsList = arr(data);

    let markup = `
      <div class="reports-management-card">
        <div class="reports-management-info">
          <h2>Daily Reports</h2>
          <p>Track daily library activities including issued, returned, renewed books, collected fines, overdue books, CSV exports and report downloads.</p>
        </div>
        <div class="reports-actions-group">
          <button class="ea-btn generate-report-btn" data-action="generate-report">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Generate Report
          </button>
          <button class="ea-btn export-csv-btn" data-action="export">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Export CSV
          </button>
        </div>
      </div>

      <div class="fines-kpi-grid">
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon copies">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><path d="M6 6h10M6 10h10"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Reports Generated</span>
            <strong class="fines-kpi-value">${stats.totalReports || reportsList.length}</strong>
            <span class="fines-kpi-subtext" style="color: #64748b;">This Month</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon schedules">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Schedules</span>
            <strong class="fines-kpi-value">0</strong>
            <span class="fines-kpi-subtext" style="color: #16a34a;">Active</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon exports">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Exports (CSV)</span>
            <strong class="fines-kpi-value">0</strong>
            <span class="fines-kpi-subtext" style="color: #ea580c;">This Month</span>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon downloads">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">PDF Downloads</span>
            <strong class="fines-kpi-value">0</strong>
            <span class="fines-kpi-subtext" style="color: #9333ea;">This Month</span>
          </div>
        </div>
      </div>

      <div class="fines-table-card" style="margin-bottom: 24px;">
        <div class="fines-card-header">
          <div class="fines-card-header-left">
            <h3>Reports</h3>
            <span class="fines-badge">${reportsList.length} records</span>
          </div>
          <div style="display: flex; gap: 12px; align-items: center;">
            <button class="inventory-action-btn" style="height: 32px;" title="Filters options">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
              Filters
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 2px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <button class="fines-dots-menu" title="More options">⋮</button>
          </div>
        </div>
        <div style="overflow-x: auto;">
          <table class="fines-table">
            <thead>
              <tr>
                <th style="width: 40px;"><input type="checkbox"></th>
                <th>Number</th>
                <th>Name</th>
                <th>Type</th>
                <th>Format</th>
                <th>Generated On</th>
                <th>Generated By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${reportsList.map(r => `
                <tr>
                  <td><input type="checkbox"></td>
                  <td style="font-weight: 550; color: #334155;">${r.reportNumber || '—'}</td>
                  <td style="font-weight: 600; color: #0f172a;">${r.reportName || '—'}</td>
                  <td><span class="ea-pill">${r.reportType || '—'}</span></td>
                  <td><span class="ea-pill mode">${r.exportFormat || 'PDF'}</span></td>
                  <td>${r.generatedTime ? new Date(r.generatedTime).toLocaleDateString() : '—'}</td>
                  <td>${r.generatedBy || 'System'}</td>
                  <td class="ea-row-actions">
                    <button class="ea-link-btn" data-action="download-report" data-id="${r.id}">Download</button>
                  </td>
                </tr>
              `).join('') || `
                <tr>
                  <td colspan="8">
                    <div class="fines-empty-state">
                      <div class="empty-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                      </div>
                      <h3>No reports found</h3>
                      <p>No reports have been generated yet.</p>
                    </div>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
        <div class="fines-card-footer">
          <span>Showing 0 to ${reportsList.length} of ${reportsList.length} entries</span>
          <div class="inventory-footer-right">
            <div class="inventory-per-page">
              <select>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span>per page</span>
            </div>
            <div class="inventory-pagination">
              <button class="pag-btn" disabled>|&lt;&lt;</button>
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn active">1</button>
              <button class="pag-btn" disabled>&gt;</button>
              <button class="pag-btn" disabled>&gt;&gt;|</button>
            </div>
          </div>
        </div>
      </div>

      <div class="fines-table-card" style="padding: 24px;">
        <h3 style="margin: 0 0 16px; font-size: 15px; font-weight: 700; color: #0f172a;">PDF Downloads</h3>
        <div class="reports-warning-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <span>Backend supports /reports/download/{id}; separate daily PDF endpoint was not found.</span>
        </div>
      </div>
    `;

    render(markup);
    wireActions();
  }

  async function notifications() {
    const data = await load('notifications', endpoints.notifications + qp('size=50'), {});
    const allNotifs = arr(data);

    const unreadNotifs = allNotifs.filter(n => String(n.status).toUpperCase() === 'UNREAD');
    const alertNotifs = allNotifs.filter(n => String(n.notificationType).toUpperCase() === 'ALERT');
    const requestNotifs = allNotifs.filter(n => String(n.notificationType).toUpperCase() === 'REQUEST');

    const activeTab = state.notificationsTab || 'all';
    let filteredNotifs = allNotifs;
    if (activeTab === 'unread') {
      filteredNotifs = unreadNotifs;
    } else if (activeTab === 'alerts') {
      filteredNotifs = alertNotifs;
    } else if (activeTab === 'requests') {
      filteredNotifs = requestNotifs;
    } else if (activeTab === 'system') {
      filteredNotifs = allNotifs.filter(n => String(n.notificationType).toUpperCase() === 'SYSTEM');
    }

    const getIconClassAndSvg = (type) => {
      const t = String(type).toUpperCase();
      if (t === 'RESERVATION') {
        return {
          cl: 'reservation',
          svg: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`
        };
      } else if (t === 'ALERT') {
        return {
          cl: 'alert',
          svg: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
        };
      } else if (t === 'REQUEST') {
        return {
          cl: 'request',
          svg: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`
        };
      } else if (t === 'SYSTEM') {
        return {
          cl: 'system',
          svg: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`
        };
      } else {
        return {
          cl: 'fines',
          svg: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`
        };
      }
    };

    const getTypePillClass = (type) => {
      const t = String(type).toUpperCase();
      if (t === 'RESERVATION') return 'ok';
      if (t === 'ALERT') return 'warn';
      if (t === 'REQUEST') return 'mode';
      if (t === 'SYSTEM') return '';
      return 'info';
    };

    const formatTime = (timeStr) => {
      if (!timeStr) return '—';
      const d = new Date(timeStr);
      const now = new Date();
      const diffTime = Math.abs(now - d);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays <= 1 && d.getDate() === now.getDate()) {
        return `Today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } else if (diffDays <= 2 && d.getDate() === now.getDate() - 1) {
        return `Yesterday, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      }
      return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    };

    let markup = `
      <div class="notification-management-card">
        <div class="notification-management-info">
          <h2>Notifications</h2>
          <p>Stay updated with important alerts, system messages, and book requests.</p>
        </div>
        <button class="ea-btn ea-btn-primary mark-all-read-btn" id="markAllReadBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          Mark all as read
        </button>
      </div>

      <div class="fines-kpi-grid">
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon outstanding">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Unread</span>
            <strong class="fines-kpi-value">${unreadNotifs.length}</strong>
            <a class="notification-kpi-link" data-kpi-tab="unread">View unread</a>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon copies">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">All Notifications</span>
            <strong class="fines-kpi-value">${allNotifs.length}</strong>
            <a class="notification-kpi-link" style="color: #64748b;" data-kpi-tab="all">View all</a>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon damaged">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Alerts</span>
            <strong class="fines-kpi-value">${alertNotifs.length}</strong>
            <a class="notification-kpi-link" style="color: #64748b;" data-kpi-tab="alerts">View alerts</a>
          </div>
        </div>
        <div class="fines-kpi-card">
          <div class="fines-kpi-icon waived">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </div>
          <div class="fines-kpi-content">
            <span class="fines-kpi-title">Requests</span>
            <strong class="fines-kpi-value">${requestNotifs.length}</strong>
            <a class="notification-kpi-link" style="color: #64748b;" data-kpi-tab="requests">View requests</a>
          </div>
        </div>
      </div>

      <div class="fines-tabs-bar" style="justify-content: space-between; align-items: center;">
        <div style="display: flex; gap: 24px;">
          <button class="fines-tab-btn ${activeTab === 'all' ? 'active' : ''}" data-notif-tab="all">All</button>
          <button class="fines-tab-btn ${activeTab === 'unread' ? 'active' : ''}" data-notif-tab="unread">Unread</button>
          <button class="fines-tab-btn ${activeTab === 'alerts' ? 'active' : ''}" data-notif-tab="alerts">Alerts</button>
          <button class="fines-tab-btn ${activeTab === 'requests' ? 'active' : ''}" data-notif-tab="requests">Requests</button>
          <button class="fines-tab-btn ${activeTab === 'system' ? 'active' : ''}" data-notif-tab="system">System</button>
        </div>
        <div style="display: flex; gap: 12px;">
          <button class="inventory-action-btn" style="height: 32px;" title="Filters options">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
            Filters
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 2px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <button class="inventory-action-btn" style="height: 32px;" title="Sort options">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            Newest First
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 2px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
        </div>
      </div>

      <div class="fines-table-card">
        <div style="overflow-x: auto;">
          <table class="fines-table">
            <thead>
              <tr>
                <th style="width: 40px;"><input type="checkbox"></th>
                <th>Title</th>
                <th>Recipient</th>
                <th>Type</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredNotifs.map(n => {
                const isUnread = String(n.status).toUpperCase() === 'UNREAD';
                const typeInfo = getIconClassAndSvg(n.notificationType);
                return `
                  <tr>
                    <td><input type="checkbox"></td>
                    <td>
                      <div class="notif-row-title-wrap">
                        <div class="notif-row-icon-box ${typeInfo.cl}">
                          ${typeInfo.svg}
                        </div>
                        <div class="notif-row-details">
                          <strong>${n.subject || '—'}</strong>
                          <span>${n.message || '—'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="notif-recipient-wrap">
                        <strong>${n.member?.fullName || n.recipient || '—'}</strong>
                        <span>${n.member ? 'Member' : 'System'}</span>
                      </div>
                    </td>
                    <td><span class="ea-pill ${getTypePillClass(n.notificationType)}">${n.notificationType || '—'}</span></td>
                    <td>
                      <span class="status-dot ${isUnread ? 'unread' : 'read'}">●</span>
                      <span style="font-size: 13px; font-weight: 550; color: #334155;">${isUnread ? 'Unread' : 'Read'}</span>
                    </td>
                    <td>${formatTime(n.createdAt)}</td>
                    <td class="ea-row-actions">
                      <button class="notif-action-icon-btn" data-action="read-notification" data-id="${n.id}" title="Mark as read" ${!isUnread ? 'disabled style="opacity: 0.4;"' : ''}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                      </button>
                      <button class="notif-action-icon-btn" title="More options">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                      </button>
                    </td>
                  </tr>
                `;
              }).join('') || `
                <tr>
                  <td colspan="7">
                    <div class="fines-empty-state">
                      <div class="empty-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                      </div>
                      <h3>No notifications found</h3>
                      <p>All clean! No notification messages in this tab.</p>
                    </div>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
        <div class="fines-card-footer">
          <span>Showing 1 to ${filteredNotifs.length} of ${allNotifs.length} notifications</span>
          <div class="inventory-footer-right">
            <div class="inventory-per-page">
              <select>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span>per page</span>
            </div>
            <div class="inventory-pagination">
              <button class="pag-btn" disabled>|&lt;&lt;</button>
              <button class="pag-btn" disabled>&lt;</button>
              <button class="pag-btn active">1</button>
              <button class="pag-btn" ${filteredNotifs.length > 10 ? '' : 'disabled'}>2</button>
              <button class="pag-btn" ${filteredNotifs.length > 10 ? '' : 'disabled'}>&gt;</button>
              <button class="pag-btn" ${filteredNotifs.length > 10 ? '' : 'disabled'}>&gt;&gt;|</button>
            </div>
          </div>
        </div>
      </div>
    `;

    render(markup);

    document.querySelectorAll('[data-notif-tab],[data-kpi-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.notificationsTab = btn.dataset.notifTab || btn.dataset.kpiTab;
        notifications();
      });
    });

    const markAllReadBtn = document.getElementById('markAllReadBtn');
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', async () => {
        const unread = allNotifs.filter(n => String(n.status).toUpperCase() === 'UNREAD');
        if (unread.length === 0) {
          toast('No unread notifications', 'info');
          return;
        }
        toast('Marking all notifications as read...', 'ok');
        try {
          await Promise.all(unread.map(n => api(`/notifications/${n.id}/read`, { method: 'PATCH' })));
          toast('All notifications marked as read', 'ok');
          notifications();
        } catch (e) {
          toast(e.message, 'bad');
        }
      });
    }

    document.querySelectorAll('[data-action="read-notification"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        try {
          await api(`/notifications/${id}/read`, { method: 'PATCH' });
          toast('Notification marked as read', 'ok');
          notifications();
        } catch (e) {
          toast(e.message, 'bad');
        }
      });
    });

    wireActions();
  }

  function settings() {
    let markup = `
      <div class="settings-management-card">
        <div class="settings-management-info">
          <h2>Settings</h2>
          <p>Manage your preferences for notifications, display, and barcode scanner.</p>
        </div>
        <div class="settings-graphic-illustration">
          <svg width="100" height="80" viewBox="0 0 100 80" fill="none">
            <rect x="25" y="15" width="60" height="48" rx="8" fill="#eff6ff" stroke="#bfdbfe" stroke-width="2"/>
            <circle cx="20" cy="55" r="16" fill="#e0f2fe"/>
            <path d="M20 47a8 8 0 1 0 8 8 8 8 0 0 0-8-8zm0 11a3 3 0 1 1 3-3 3 3 0 0 1-3 3z" fill="#2563eb"/>
            <line x1="35" y1="28" x2="75" y2="28" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round"/>
            <circle cx="50" cy="28" r="4.5" fill="#2563eb"/>
            <line x1="35" y1="40" x2="75" y2="40" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round"/>
            <circle cx="65" cy="40" r="4.5" fill="#2563eb"/>
            <line x1="35" y1="52" x2="75" y2="52" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round"/>
            <circle cx="45" cy="52" r="4.5" fill="#2563eb"/>
          </svg>
        </div>
      </div>

      <div class="settings-tabs-bar">
        <button class="settings-tab-btn active">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
          Overview
        </button>
        <button class="settings-tab-btn" onclick="toast('Notification preferences endpoint not implemented', 'info')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          Notification Preferences
        </button>
        <button class="settings-tab-btn" onclick="toast('Barcode scanner config endpoint not implemented', 'info')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="5" x2="3" y2="19"></line><line x1="8" y1="5" x2="8" y2="19"></line><line x1="12" y1="5" x2="12" y2="19"></line><line x1="16" y1="5" x2="16" y2="19"></line><line x1="21" y1="5" x2="21" y2="19"></line></svg>
          Barcode Scanner
        </button>
      </div>

      <div class="settings-grid-layout">
        <div class="settings-card">
          <div class="settings-card-header">
            <div class="settings-card-icon barcode">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="5" x2="3" y2="19"></line><line x1="8" y1="5" x2="8" y2="19"></line><line x1="12" y1="5" x2="12" y2="19"></line><line x1="16" y1="5" x2="16" y2="19"></line><line x1="21" y1="5" x2="21" y2="19"></line></svg>
            </div>
            <div class="settings-card-title-wrap">
              <h3>Barcode Scanner Settings</h3>
              <p>Configure scanner behavior and input preferences.</p>
            </div>
          </div>

          <div class="settings-alert-strip blue">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <div class="settings-alert-strip-details">
              <strong>Scanner preferences not implemented</strong>
              <span>Manual barcode input is available in supported sections.</span>
            </div>
          </div>

          <div class="settings-options-list">
            <div class="settings-option-row">
              <span class="settings-option-label">Default Input Mode</span>
              <span class="settings-option-value">Manual</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Duplicate Scan Alert</span>
              <span class="settings-option-value">Disabled</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Scan Sound</span>
              <span class="settings-option-value">Enabled</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Auto Focus</span>
              <span class="settings-option-value">Enabled</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Prefix / Suffix</span>
              <span class="settings-option-value">None</span>
            </div>
          </div>

          <div class="settings-card-actions">
            <a href="javascript:void(0)" class="settings-learn-more-link" onclick="toast('Scanner guide coming soon', 'info')">
              Learn more
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
            </a>
            <button class="settings-action-btn secondary" style="opacity: 0.65; cursor: not-allowed;" title="Endpoint not implemented" disabled>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              Configure (Coming Soon)
            </button>
          </div>
        </div>

        <div class="settings-card">
          <div class="settings-card-header">
            <div class="settings-card-icon monitor">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
            </div>
            <div class="settings-card-title-wrap">
              <h3>Display Preferences</h3>
              <p>Customize how the application looks and feels.</p>
            </div>
          </div>

          <div class="settings-alert-strip purple">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <div class="settings-alert-strip-details">
              <strong>Preferences saved locally</strong>
              <span>Your display settings are stored in this browser until synced.</span>
            </div>
          </div>

          <div class="settings-options-list">
            <div class="settings-option-row">
              <span class="settings-option-label">Theme</span>
              <span class="settings-option-value">Light</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Primary Color</span>
              <span class="settings-option-value" style="display: flex; align-items: center; gap: 6px;">
                <span style="color: #2563eb; font-size: 13px;">●</span> Blue
              </span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Font Size</span>
              <span class="settings-option-value">Medium</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Compact Mode</span>
              <span class="settings-option-value">Disabled</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Table Density</span>
              <span class="settings-option-value">Comfortable</span>
            </div>
          </div>

          <div class="settings-card-actions">
            <button class="settings-action-btn secondary" id="resetDefaultsBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
              Reset to Defaults
            </button>
            <button class="settings-action-btn primary" id="savePrefsBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    `;

    render(markup);

    const savePrefsBtn = document.getElementById('savePrefsBtn');
    if (savePrefsBtn) {
      savePrefsBtn.addEventListener('click', () => {
        toast('Preferences saved locally', 'ok');
      });
    }

    const resetDefaultsBtn = document.getElementById('resetDefaultsBtn');
    if (resetDefaultsBtn) {
      resetDefaultsBtn.addEventListener('click', () => {
        toast('Preferences reset to default values', 'ok');
      });
    }
  }

  function profile() {
    const user = state.user || {};
    const userId = realText(user.id);
    const username = realText(user.username || user.fullName);
    const email = realText(user.email);
    const role = realText(user.role || (Array.isArray(user.roles) ? user.roles[0] : null) || roles()[0]);
    const status = realText(user.status);
    const enabled = user.enabled !== undefined ? String(user.enabled) : '—';
    const lastLogin = realText(user.lastLogin);
    const permissions = user.permissions ? JSON.stringify(user.permissions) : JSON.stringify(roles());

    let markup = `
      <div class="profile-management-card" style="display: flex; gap: 16px; align-items: center;">
        <div class="profile-banner-icon" style="width: 44px; height: 44px; border-radius: 50%; background: #eff6ff; color: #2563eb; display: grid; place-items: center; flex-shrink: 0;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
        </div>
        <div class="profile-management-info">
          <h2 style="margin: 0;">Profile</h2>
          <p style="margin: 4px 0 0;">Personal details, password, theme, language, preferences, and sessions.</p>
        </div>
      </div>

      <div class="settings-grid-layout" style="margin-bottom: 24px;">
        <div class="settings-card">
          <div class="profile-card-header" style="display: flex; align-items: center; gap: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <h3>Personal Details</h3>
          </div>
          <table class="profile-details-table">
            <tbody>
              <tr>
                <td class="key">ID</td>
                <td class="value">
                  <span id="profileUserIdText">${userId}</span>
                  <button class="profile-copy-btn" id="profileCopyIdBtn" title="Copy User ID">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  </button>
                </td>
              </tr>
              <tr>
                <td class="key">Username</td>
                <td class="value">${username}</td>
              </tr>
              <tr>
                <td class="key">Email</td>
                <td class="value">${email}</td>
              </tr>
              <tr>
                <td class="key">Role</td>
                <td class="value">
                  <span class="ea-pill ok" style="font-weight: 600; text-transform: uppercase;">${role}</span>
                </td>
              </tr>
              <tr>
                <td class="key">Status</td>
                <td class="value">
                  <span class="ea-pill ok" style="font-weight: 600; display: inline-flex; align-items: center; gap: 4px; text-transform: uppercase;">
                    <span style="font-size: 8px;">●</span> ${status}
                  </span>
                </td>
              </tr>
              <tr>
                <td class="key">Enabled</td>
                <td class="value">${enabled.charAt(0).toUpperCase() + enabled.slice(1)}</td>
              </tr>
              <tr>
                <td class="key">Last Login</td>
                <td class="value">${lastLogin}</td>
              </tr>
              <tr>
                <td class="key">Permissions</td>
                <td class="value" style="font-family: monospace; font-size: 11.5px; color: #475569; line-height: 1.5; letter-spacing: -0.01em;">${permissions}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="settings-card">
          <div class="profile-card-header" style="display: flex; align-items: center; gap: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            <h3>Preferences</h3>
          </div>
          <div class="profile-prefs-grid">
            <div class="profile-prefs-field">
              <label for="profileThemeSelect">Theme</label>
              <select id="profileThemeSelect">
                <option value="System">System</option>
                <option value="Light">Light</option>
                <option value="Dark">Dark</option>
              </select>
            </div>
            <div class="profile-prefs-field">
              <label for="profileLanguageSelect">Language</label>
              <select id="profileLanguageSelect">
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
              </select>
            </div>
          </div>
          <button class="ea-btn ea-btn-primary profile-save-btn" id="profileSavePrefsBtn" style="margin-top: 10px;">
            Save Preferences
          </button>
        </div>
      </div>

      <div class="fines-table-card" style="padding: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <h3 style="margin: 0; font-size: 15.5px; font-weight: 700; color: #0f172a;">Sessions</h3>
          </div>
          <div class="profile-alert-box" style="margin: 0;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            <span>Current authenticated session is active for ${realText(user.username || user.email)}.</span>
          </div>
        </div>
        <button class="ea-btn" data-logout style="background: #fff1f2; border-color: #fecdd3; color: #e11d48; font-weight: 700; height: 42px; display: flex; align-items: center; gap: 8px;" title="Logout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          Logout Session
        </button>
      </div>
    `;

    render(markup);

    const copyBtn = document.getElementById('profileCopyIdBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const idText = document.getElementById('profileUserIdText').textContent;
        navigator.clipboard.writeText(idText).then(() => {
          toast('Copied ID to clipboard', 'ok');
        }).catch(err => {
          toast('Failed to copy ID', 'bad');
        });
      });
    }

    const saveBtn = document.getElementById('profileSavePrefsBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        toast('Preferences saved successfully', 'ok');
      });
    }

    wireActions();
  }

  async function support() {
    const [supportStatus, faqs] = await Promise.all([
      load('supportStatus', endpoints.supportStatus, {}),
      load('supportFaqs', endpoints.supportFaqs, [])
    ]);
    const services = Array.isArray(supportStatus.services) ? supportStatus.services : [];
    const serviceByName = name => services.find(item => item.name === name) || {};
    const healthStatus = String(supportStatus.status || 'UNKNOWN').toUpperCase();
    const dbStatus = String(serviceByName('Database Storage').status || 'UNKNOWN').toUpperCase();
    const apiStatus = String(serviceByName('API Main Server').status || healthStatus || 'UNKNOWN').toUpperCase();
    const scannerStatus = String(serviceByName('Barcode Scanners Hub').status || healthStatus).toUpperCase();
    const mailStatus = String(serviceByName('SMTP Mail Gateway').status || healthStatus).toUpperCase();
    const serviceColor = statusColor(healthStatus);
    let markup = `
      <div class="profile-management-card" style="display: flex; gap: 16px; align-items: center;">
        <div class="profile-banner-icon" style="width: 44px; height: 44px; border-radius: 50%; background: #eff6ff; color: #2563eb; display: grid; place-items: center; flex-shrink: 0;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </div>
        <div class="profile-management-info">
          <h2 style="margin: 0;">Support Center</h2>
          <p style="margin: 4px 0 0;">Search help resources, view system uptime status, or submit a support ticket to administrators.</p>
        </div>
      </div>

      <div class="settings-grid-layout" style="margin-bottom: 24px;">
        <div class="settings-card">
          <div class="profile-card-header" style="display: flex; align-items: center; gap: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
            <h3>Knowledge Base FAQ</h3>
          </div>
          <div class="settings-options-list" style="margin-top: 10px;">
            ${arr(faqs).map(faq => `<div class="settings-option-row" style="cursor: pointer; padding: 12px 0;" data-faq-answer="${escapeHtml(faq.answer || '')}">
              <span class="settings-option-label" style="font-weight: 550; color: #2563eb;">${escapeHtml(faq.question)}</span>
              <span class="settings-option-value" style="color: #94a3b8;">→</span>
            </div>`).join('')}
          </div>
        </div>

        <div class="settings-card">
          <div class="profile-card-header" style="display: flex; align-items: center; gap: 8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <h3>System Monitor & Services Status</h3>
          </div>
          <div class="settings-alert-strip blue" style="background: ${serviceColor.bg}; border-color: ${serviceColor.border}; color: ${serviceColor.text}; display: flex; gap: 10px; padding: 10px 14px; border-radius: 8px; margin-bottom: 16px;">
              <span style="color: ${serviceColor.dot}; font-size: 14px;">●</span>
            <div class="settings-alert-strip-details">
              <strong style="color: ${serviceColor.text}; font-size: 13px;">${healthStatus}</strong>
              <span style="color: ${serviceColor.text}; font-size: 12px;">Last health snapshot: ${realText(supportStatus.timestamp)}</span>
            </div>
          </div>
          <div class="settings-options-list">
            <div class="settings-option-row">
              <span class="settings-option-label">API Main Server</span>
              <span class="settings-option-value" style="color: ${statusColor(apiStatus).dot};">● ${apiStatus}</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Database Storage</span>
              <span class="settings-option-value" style="color: ${statusColor(dbStatus).dot};">● ${dbStatus}</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">Barcode Scanners Hub</span>
              <span class="settings-option-value" style="color: ${statusColor(scannerStatus).dot};">● ${scannerStatus}</span>
            </div>
            <div class="settings-option-row">
              <span class="settings-option-label">SMTP Mail Gateway</span>
              <span class="settings-option-value" style="color: ${statusColor(mailStatus).dot};">● ${mailStatus}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="fines-table-card" style="padding: 24px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: #2563eb; flex-shrink: 0;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          <h3 style="margin: 0; font-size: 15.5px; font-weight: 700; color: #0f172a;">Submit Support Ticket</h3>
        </div>
        
        <form id="supportTicketForm" class="ea-form-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 14px;">
          <div class="profile-prefs-field">
            <label for="ticketCategory">Issue Category</label>
            <select id="ticketCategory">
              <option value="Inventory Error">Inventory Discrepancy / Error</option>
              <option value="Fines Dispute">Member Fines Dispute</option>
              <option value="Account Lock">Patron Account Lock</option>
              <option value="Barcode Scanner Hardware">Barcode Scanner Hardware issues</option>
              <option value="Other">Other / System Feedback</option>
            </select>
          </div>
          <div class="profile-prefs-field">
            <label for="ticketSubject">Subject</label>
            <input type="text" id="ticketSubject" placeholder="Brief summary of the issue" style="border: 1px solid #cbd5e1; border-radius: 8px; height: 40px; padding: 0 12px; font-size: 13.5px; color: #0f172a; outline: none; width: 100%;">
          </div>
          <div class="profile-prefs-field" style="grid-column: 1 / -1; display: flex; flex-direction: column; gap: 6px;">
            <label for="ticketDescription">Issue Description</label>
            <textarea id="ticketDescription" rows="4" placeholder="Provide details, barcodes, member names, or error codes..." style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; font-size: 13.5px; color: #0f172a; outline: none; resize: vertical; font-family: inherit;"></textarea>
          </div>
          <div style="grid-column: 1 / -1; display: flex; justify-content: flex-end; margin-top: 8px;">
            <button class="ea-btn ea-btn-primary profile-save-btn" type="submit" style="width: 200px;">
              Submit Ticket
            </button>
          </div>
        </form>
      </div>
    `;

    render(markup);

    const form = document.getElementById('supportTicketForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const category = document.getElementById('ticketCategory').value.trim();
        const subject = document.getElementById('ticketSubject').value.trim();
        const desc = document.getElementById('ticketDescription').value.trim();
        if (!subject || !desc) {
          toast('Please fill out all ticket fields', 'bad');
          return;
        }
        try {
          await api(endpoints.supportTickets, {
            method: 'POST',
            body: JSON.stringify({
              category,
              subject,
              description: desc,
              priority: 'HIGH'
            })
          });
          toast('Support ticket submitted successfully to library administrators.', 'ok');
          form.reset();
        } catch (error) {
          toast(error.message, 'bad');
        }
      });
    }

    wireActions();
    document.querySelectorAll('[data-faq-answer]').forEach(row => row.addEventListener('click', () => toast(row.dataset.faqAnswer || 'FAQ loaded', 'info')));
  }

  function render(markup) { el('eaWorkspace').innerHTML = markup; }
  function hero() { return `<section class="ea-hero"><div><span class="ea-eyebrow">LIBRARIAN Workspace</span><h2>Daily Circulation Dashboard</h2><p>Issue, return, renew, search books and members, manage reservations, collect fines, and keep the desk moving.</p></div><div class="ea-actions"><button class="ea-btn ea-btn-primary" data-action="issue-book">Issue Book</button><button class="ea-btn" data-action="return-book">Return Book</button></div></section>`; }
  function head(title, copy, actions) { return `<section class="ea-section-head"><div><h2>${title}</h2><p>${copy}</p></div><div class="ea-actions">${actions.map(([l,a]) => `<button class="ea-btn ea-btn-primary" ${a.startsWith('disabled') ? 'disabled title="Backend endpoint not implemented"' : `data-action="${a}"`}>${l}</button>`).join('')}</div></section>`; }
  function kpi(label, value, meta) { return `<article class="ea-kpi"><span>${label}</span><strong>${clean(value)}</strong><small>${meta}</small></article>`; }
  function searchbar(ph) { return `<section class="ea-toolbar"><label><span>⌕</span><input data-local-search value="${state.query}" placeholder="${ph}"></label><button class="ea-btn" data-action="export">CSV Export</button><button class="ea-btn" data-action="refresh">Refresh</button></section>`; }
  function grid(name, rows, cols, actions) { return `<section class="ea-card ea-table-wrap"><div class="ea-card-head"><h2>${name}</h2><span class="ea-pill">${rows.length} rows</span></div><table class="ea-table"><thead><tr><th><input type="checkbox"></th>${cols.map(([,l]) => `<th>${l}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.map(r => `<tr><td><input type="checkbox"></td>${cols.map(([k]) => `<td>${cell(r[k], k)}</td>`).join('')}<td class="ea-row-actions">${actions(r)}</td></tr>`).join('') || `<tr><td colspan="${cols.length + 2}">${emptyInline('No records returned')}</td></tr>`}</tbody></table></section>`; }
  function cell(value, key) { if (typeof value === 'boolean') return `<span class="ea-pill ${value ? 'ok' : 'warn'}">${value ? 'Yes' : 'No'}</span>`; if (['status','condition'].includes(key)) return `<span class="ea-pill">${clean(value)}</span>`; return clean(value); }
  function rowActions(type) {
    return row => {
      if (type === 'circulation') return '<button class="ea-link-btn" data-action="return-book">Return</button><button class="ea-link-btn" data-action="renew-book">Renew</button>';
      if (type === 'books') return `<button class="ea-link-btn" data-action="book-history" data-id="${row.id}">History</button><button class="ea-link-btn" data-action="create-reservation">Reserve</button>`;
      if (type === 'reservations') return `<button class="ea-link-btn" data-action="collect-reservation" data-id="${row.id}">Collect</button><button class="ea-link-btn" data-action="cancel-reservation" data-id="${row.id}">Cancel</button>`;
      if (type === 'members') return `<button class="ea-link-btn" data-action="member-history" data-id="${row.id}">History</button><button class="ea-link-btn" data-action="member-fines" data-id="${row.id}">Fines</button>`;
      if (type === 'fines') return `<button class="ea-link-btn" data-action="collect-fine" data-id="${row.id}">Collect</button><button class="ea-link-btn" data-action="waive-fine" data-id="${row.id}">Waive</button>`;
      if (type === 'inventory') return `<button class="ea-link-btn" data-action="barcode-search" data-id="${row.barcode || ''}">Lookup</button>`;
      if (type === 'reports') return `<button class="ea-link-btn" data-action="download-report" data-id="${row.id}">Download</button>`;
      return '<button class="ea-link-btn" disabled>Preview</button>';
    };
  }
  function bars(title, labels, vals) { const max = Math.max(...vals, 1); return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><div class="ea-bars">${vals.map(v => `<div class="ea-bar" style="height:${Math.max(12, v / max * 100)}%"><span>${v}</span></div>`).join('')}</div><div class="ea-bar-labels">${labels.map(l => `<span>${l}</span>`).join('')}</div></article>`; }
  function infoPanel(title, data) { return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><dl class="ea-info">${Object.entries(data || {}).slice(0,10).map(([k,v]) => `<div><dt>${k}</dt><dd>${clean(typeof v === 'object' ? JSON.stringify(v) : v)}</dd></div>`).join('')}</dl></article>`; }
  function disabledPanel(title, items) { return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><div class="ea-missing-list">${items.map(i => `<div><span>!</span><p>${i}</p></div>`).join('')}</div></article>`; }
  function emptyInline(text) { return `<div class="ea-empty-inline">${text}</div>`; }
  function empty(h, p) { return `<section class="ea-empty"><h2>${h}</h2><p>${p}</p><button class="ea-btn ea-btn-primary" data-action="refresh">Retry</button></section>`; }
  function skeleton() { return `<div class="ea-skeleton-grid">${Array.from({length:8}).map(() => '<div class="ea-skeleton"></div>').join('')}</div>`; }

  function wireActions() {
    document.querySelectorAll('[data-local-search]').forEach(i => i.addEventListener('input', e => { state.query = e.target.value.trim(); clearTimeout(i._t); i._t = setTimeout(() => navigate(state.page), 250); }));
    document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => action(b.dataset.action, b.dataset.id)));
  }
  function action(name, id) {
    const simple = {
      'collect-reservation': [`/reservations/${id}/collect`, 'PATCH'], 'cancel-reservation': [`/reservations/${id}/cancel`, 'PATCH'],
      'download-report': [`/reports/download/${id}`, 'GET']
    }[name];
    if (simple && simple[1] !== 'GET') return api(simple[0], { method: simple[1], body: JSON.stringify(actionPayload(name, id)) }).then(() => { toast('Action completed', 'ok'); navigate(state.page); }).catch(e => toast(e.message, 'bad'));
    if (simple && simple[1] === 'GET') return window.open('/api/v1' + simple[0], '_blank');
    if (name === 'book-history') return load('bookHistory', `/circulation/book/${id}`, {}).then(d => preview('Book Borrow History', d));
    if (name === 'member-history') return load('memberHistory', `/circulation/member/${id}`, {}).then(d => preview('Member Borrow History', d));
    if (name === 'member-fines') return load('memberFines', `/fines/member/${id}`, {}).then(d => preview('Member Fines', d));
    if (name === 'barcode-search') return openModal('barcode-search', id);
    if (name === 'waive-fine') return openModal('waive-fine', id);
    if (name === 'export') return exportTable();
    if (name === 'refresh') return navigate(state.page);
    if (name === 'save-prefs') return toast('Preferences saved locally', 'ok');
    if (['issue-book','return-book','renew-book','create-reservation','collect-fine','generate-report','create-member','create-book'].includes(name)) return openModal(name, id);
    toast('Backend endpoint not implemented for this action.', 'warn');
  }

  function openModal(name, id) {
    el('entityModal').dataset.action = name; el('entityModal').dataset.id = id || '';
    el('modalTitle').textContent = name.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
    el('modalBody').innerHTML = fieldsFor(name, id);
    setModalSubmitVisible(true);
    el('modalMessage').classList.add('hidden'); el('entityModal').classList.remove('hidden');
    wireModalFields(name);
  }
  function fieldsFor(name, id) {
    if (name === 'issue-book') return fields([['memberId','Member id'],['inventoryId','Inventory copy id'],['dueDate','Due date','date']]);
    if (name === 'return-book' || name === 'renew-book') return fields([['circulationId','Circulation id']]);
    if (name === 'create-reservation') return fields([['memberId','Member id'],['bookId','Book id']]);
    if (name === 'collect-fine') return finePaymentFields(id);
    if (name === 'waive-fine') return fineWaiverFields(id);
    if (name === 'generate-report') return fields([['reportName','Report name'],['reportType','Report type'],['exportFormat','Export format']]);
    if (name === 'create-member') return fields([['firstName','First name'],['lastName','Last name'],['email','Email','email'],['phoneNumber','Phone number'],['department','Department'],['memberType','Member type','text','STUDENT']]);
    if (name === 'create-book') return fields([['code','Book code'],['title','Title'],['categoryId','Category id'],['authorIds','Author ids comma-separated'],['isbn13','ISBN-13'],['publicationYear','Publication year','number']]);
    if (name === 'barcode-search') return fields([['barcode','Barcode','text',id || '']]);
    return fields([['value','Value']]);
  }
  function fields(items) { return items.map(([n,l,t='text',v='']) => `<label>${l}<input class="ea-input" name="${n}" type="${t}" value="${v}"></label>`).join(''); }
  function fineLabel(f) {
    const member = f.member?.fullName || f.memberName || 'Member';
    const amount = Number(f.outstandingAmount || f.amount || 0).toFixed(2);
    return `${f.fineNumber || f.id} - ${member} - ₹${amount}`;
  }
  function finePicker(name, id) {
    const fines = arr(state.cache.pendingFines);
    const selected = fines.find(f => f.id === id);
    const options = fines.map(f => `<option value="${f.id}">${fineLabel(f)}</option>`).join('');
    return `<label>Fine id
      <input class="ea-input" name="fineId" list="${name}Options" value="${id || ''}" placeholder="${fines.length ? 'Select or type fine id' : 'Type fine id'}" required>
      <datalist id="${name}Options">${options}</datalist>
    </label>
    <input type="hidden" name="selectedOutstandingAmount" value="${selected ? (selected.outstandingAmount || selected.amount || '') : ''}">`;
  }
  function finePaymentFields(id) {
    const selected = arr(state.cache.pendingFines).find(f => f.id === id);
    const amount = selected ? (selected.outstandingAmount || selected.amount || '') : '';
    return `${finePicker('collectFine', id)}
      <label>Amount<input class="ea-input" name="amount" type="number" min="0.01" step="0.01" value="${amount}" required></label>
      <label>Payment mode<select class="ea-input" name="paymentMode" required>
        <option value="CASH">Cash</option>
        <option value="CARD">Card</option>
        <option value="UPI">UPI</option>
        <option value="BANK_TRANSFER">Bank transfer</option>
        <option value="ONLINE">Online</option>
      </select></label>
      <label>Transaction reference<input class="ea-input" name="transactionReference" type="text" placeholder="Optional"></label>`;
  }
  function fineWaiverFields(id) {
    const selected = arr(state.cache.pendingFines).find(f => f.id === id);
    const amount = selected ? (selected.outstandingAmount || selected.amount || '') : '';
    return `${finePicker('waiveFine', id)}
      <label>Amount<input class="ea-input" name="amount" type="number" min="0.01" step="0.01" value="${amount}" required></label>
      <label style="grid-column:1/-1">Remarks<input class="ea-input" name="remarks" type="text" placeholder="Reason for waiver" required></label>`;
  }
  function wireModalFields(name) {
    if (!['collect-fine', 'waive-fine'].includes(name)) return;
    const form = el('entityForm');
    const fineInput = form.querySelector('[name="fineId"]');
    const amountInput = form.querySelector('[name="amount"]');
    if (!fineInput || !amountInput) return;
    fineInput.addEventListener('input', () => {
      const fine = arr(state.cache.pendingFines).find(f => f.id === fineInput.value);
      if (fine) amountInput.value = fine.outstandingAmount || fine.amount || '';
    });
  }
  async function submitForm(e) {
    e.preventDefault();
    if (!allowed()) return LMS.note('modalMessage', 'You do not have permission for this desk action.', 'bad');
    const name = el('entityModal').dataset.action;
    if (name === '__preview') return;
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    Object.keys(payload).forEach(k => payload[k] === '' && delete payload[k]);
    if (['collect-fine', 'waive-fine'].includes(name)) {
      if (!payload.fineId) return LMS.note('modalMessage', 'Select or enter a fine id.', 'bad');
      if (!payload.amount || Number(payload.amount) <= 0) return LMS.note('modalMessage', 'Enter an amount greater than 0.', 'bad');
    }
    const route = formRoute(name, payload);
    if (!route) return LMS.note('modalMessage', 'Backend endpoint not implemented.', 'bad');
    try {
      if (route.preview) {
        const data = await api(route.path);
        closeOverlays(); preview(route.title, data); return;
      }
      await api(route.path, { method: route.method, body: JSON.stringify(route.payload || payload) });
      closeOverlays(); toast('Saved successfully', 'ok'); navigate(state.page);
    } catch (error) { LMS.note('modalMessage', error.message, 'bad'); }
  }
  function formRoute(name, p) {
    if (name === 'issue-book') return { path: '/circulation/issue', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'return-book') return { path: '/circulation/return', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'renew-book') return { path: '/circulation/renew', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'create-reservation') return { path: '/reservations', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'collect-fine') return { path: '/payments', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'waive-fine') return { path: `/fines/${encodeURIComponent(p.fineId || '')}/waive`, method: 'PATCH', payload: normalizePayload(name, p) };
    if (name === 'generate-report') return { path: '/reports/generate', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'create-member') return { path: '/members', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'create-book') return { path: '/books', method: 'POST', payload: normalizePayload(name, p) };
    if (name === 'barcode-search') return { path: `/inventory/barcode/${encodeURIComponent(p.barcode || '')}`, preview: true, title: 'Barcode Lookup' };
    return null;
  }
  function normalizeEnum(value, fallback) {
    const normalized = String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return normalized || fallback;
  }
  function normalizePayload(name, p) {
    const today = new Date().toISOString().slice(0, 10);
    if (name === 'issue-book') return {
      memberId: p.memberId,
      bookCopyId: p.inventoryId || p.bookCopyId,
      barcode: p.barcode,
      dueDate: p.dueDate,
      remarks: 'Issued from Librarian console'
    };
    if (name === 'return-book') return {
      transactionId: p.circulationId || p.transactionId,
      transactionNumber: p.transactionNumber,
      returnDate: p.returnDate || today,
      remarks: 'Returned from Librarian console'
    };
    if (name === 'renew-book') return {
      transactionId: p.circulationId || p.transactionId,
      transactionNumber: p.transactionNumber,
      newDueDate: p.newDueDate || p.dueDate,
      remarks: 'Renewed from Librarian console'
    };
    if (name === 'create-reservation') return {
      memberId: p.memberId,
      bookId: p.bookId,
      priority: normalizeEnum(p.priority, 'NORMAL'),
      remarks: 'Created from Librarian console'
    };
    if (name === 'collect-fine') return {
      fineId: p.fineId,
      amount: p.amount,
      paymentMethod: normalizeEnum(p.paymentMode || p.paymentMethod, 'CASH'),
      transactionReference: p.transactionReference,
      paymentDate: p.paymentDate || today,
      remarks: 'Payment collected from Librarian console'
    };
    if (name === 'waive-fine') return {
      amount: p.amount,
      remarks: p.remarks || 'Waived from Librarian console'
    };
    if (name === 'generate-report') return {
      reportName: p.reportName,
      reportType: normalizeEnum(p.reportType, 'DAILY'),
      exportFormat: normalizeEnum(p.exportFormat, 'PDF'),
      detailed: true
    };
    if (name === 'create-member') return {
      memberType: normalizeEnum(p.memberType, 'STUDENT'),
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      phoneNumber: p.phoneNumber,
      department: p.department,
      status: 'ACTIVE',
      membershipStartDate: today,
      remarks: 'Registered from Librarian console'
    };
    if (name === 'create-book') return {
      code: p.code,
      title: p.title,
      categoryId: p.categoryId,
      authorIds: String(p.authorIds || '').split(',').map(x => x.trim()).filter(Boolean),
      isbn13: p.isbn13,
      publicationYear: p.publicationYear ? Number(p.publicationYear) : undefined,
      status: 'ACTIVE'
    };
    return p;
  }
  function actionPayload(name) {
    return { remarks: 'Updated from Librarian console' };
  }
  function preview(title, data) {
    el('entityModal').dataset.action = '__preview';
    el('entityModal').dataset.id = '';
    el('modalTitle').textContent = title;
    const rows = arr(data);
    const body = rows.length === 0
      ? '<div class="ea-empty-inline" style="grid-column:1/-1">No records returned</div>'
      : JSON.stringify(data, null, 2).replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
    el('modalBody').innerHTML = `<div class="ea-form-grid" style="grid-column:1/-1">${body}</div>`;
    el('modalMessage').classList.add('hidden');
    setModalSubmitVisible(false);
    el('entityModal').classList.remove('hidden');
  }
  function setModalSubmitVisible(visible) {
    const submit = el('entityForm')?.querySelector('[type="submit"]');
    if (submit) submit.classList.toggle('hidden', !visible);
  }
  function openCommand(seed='') {
    const commands = [...pages.map(p => [`Open ${p[1]}`, () => navigate(p[0])]), ['Issue Book', () => openModal('issue-book')], ['Return Book', () => openModal('return-book')], ['Renew Book', () => openModal('renew-book')], ['Barcode Search', () => openModal('barcode-search')], ['Logout', LMS.logout]];
    el('commandPalette').classList.remove('hidden'); el('commandInput').value = seed;
    const renderCmd = () => { const q = el('commandInput').value.toLowerCase(); const list = commands.filter(([l]) => l.toLowerCase().includes(q)); el('commandResults').innerHTML = list.map(([l],i) => `<button data-cmd="${i}">${l}</button>`).join(''); el('commandResults').querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => { closeOverlays(); list[Number(b.dataset.cmd)][1](); })); };
    el('commandInput').oninput = renderCmd; renderCmd(); el('commandInput').focus();
  }
  async function openNotifications() {
    el('notificationDrawer').classList.remove('hidden');
    el('notificationList').innerHTML = '<div class="ea-notice"><strong>Loading</strong><p>Fetching notifications...</p></div>';
    try {
      const data = await api(endpoints.notifications + '?size=5');
      const rows = arr(data);
      el('notificationList').innerHTML = rows.map(n => `<div class="ea-notice"><strong>${realText(n.subject)}</strong><p>${realText(n.message)}</p></div>`).join('') || '<div class="ea-notice"><strong>No notifications</strong><p>No notification records returned.</p></div>';
    } catch (error) {
      el('notificationList').innerHTML = `<div class="ea-notice"><strong>Unable to load</strong><p>${error.message}</p></div>`;
    }
  }
  function closeOverlays() { ['notificationDrawer','commandPalette','entityModal'].forEach(id => el(id).classList.add('hidden')); }
  function exportTable() { const table = document.querySelector('.ea-table'); if (!table) return toast('No table visible to export', 'warn'); const csv = [...table.querySelectorAll('tr')].map(r => [...r.children].slice(1,-1).map(c => `"${c.textContent.trim().replaceAll('"','""')}"`).join(',')).join('\n'); const blob = new Blob([csv], {type:'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${state.page}-librarian.csv`; a.click(); URL.revokeObjectURL(a.href); toast('CSV export ready', 'ok'); }
  function toast(message, tone='') { const n = document.createElement('div'); n.className = `ea-toast ${tone}`; n.textContent = message; el('toastHost').appendChild(n); el('footerStatus').textContent = message; setTimeout(() => n.remove(), 4200); }
})();
