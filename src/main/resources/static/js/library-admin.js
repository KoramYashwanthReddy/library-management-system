(() => {
  const state = { page: 'dashboard', query: '', user: LMS.currentUser(), branchId: '', cache: {} };
  const pages = [
    ['dashboard','Dashboard','▦','Overview'],
    ['staff','Staff Management','👥','People'],
    ['faculty','Faculty Management','🎓','People'],
    ['approvals','Member Approvals','👤','People'],
    ['books','Book Catalog','📖','Collections'],
    ['inventory','Inventory','📦','Collections'],
    ['digital','Digital Library','💻','Collections'],
    ['circulation','Circulation','🔄','Operations'],
    ['reservations','Reservations','📅','Operations'],
    ['fines','Fine Management','🪙','Operations'],
    ['procurement','Procurement','🛒','Procurement'],
    ['vendors','Vendors','🤝','Procurement'],
    ['purchase-orders','Purchase Orders','📋','Procurement'],
    ['reports','Reports & Analytics','📊','Reports'],
    ['audit','Audit Logs','📑','Reports'],
    ['settings','Settings','⚙','Support'],
    ['profile','Profile','👤','Support']
  ];
  const endpoints = {
    kpis: '/dashboard/kpis', charts: '/dashboard/charts', branches: '/branches',
    users: '/users', roles: '/roles', members: '/members', memberStats: '/members/statistics',
    books: '/books', categories: '/categories', authors: '/authors', publishers: '/publishers',
    inventory: '/inventory', inventoryStats: '/inventory/statistics',
    procurementRequests: '/procurement/requests', procurementOrders: '/procurement/orders',
    circulation: '/circulation', circulationStats: '/circulation/statistics', overdue: '/circulation/overdue',
    reservations: '/reservations', reservationStats: '/reservations/statistics',
    digitalAssets: '/digital-assets', assets: '/assets', fines: '/fines', fineStats: '/fines/statistics',
    payments: '/payments', vendors: '/vendors', reports: '/reports', reportStats: '/reports/statistics',
    audit: '/audit', notifications: '/notifications'
  };
  const unavailable = [
    'Some advanced branch settings are managed by system administrators.',
    'Bulk import and rule configuration are available through administrative workflows.'
  ];
  const el = id => document.getElementById(id);
  const arr = data => Array.isArray(data) ? data : (
    data?.content || data?.items || data?.records || data?.data ||
    data?.users || data?.members || data?.books || data?.bookCopies ||
    data?.authors || data?.categories || data?.publishers || data?.vendors ||
    data?.purchaseRequests || data?.purchaseOrders || data?.transactions ||
    data?.reservations || data?.assets || data?.fines || data?.payments ||
    data?.reports || data?.auditLogs || data?.notifications || []
  );
  const clean = value => value == null || value === '' ? '—' : String(value);
  const count = data => data?.totalElements || data?.totalRecords || data?.totalItems || data?.total || arr(data).length || 0;
  const roles = () => LMS.roles();
  const allowed = () => roles().some(r => ['LIBRARY_ADMIN','ROLE_LIBRARY_ADMIN','ADMIN','ROLE_ADMIN','LIBRARIAN','ROLE_LIBRARIAN'].includes(r));
  const forbiddenRole = value => ['SUPER_ADMIN','SYSTEM_ADMIN','ROLE_SUPER_ADMIN','ROLE_SYSTEM_ADMIN'].includes(value);
  const initials = value => (value || 'Library Admin').split(/\s|@/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (!state.user) return location.href = '/login.html';
    el('profileInitials').textContent = initials(state.user.fullName || state.user.username);
    document.querySelectorAll('[data-user-name]').forEach(n => n.textContent = state.user.fullName || state.user.username || 'Library Admin');
    renderNav();
    wireChrome();
    loadBranches();
    navigate('dashboard');
  }

  function renderNav() {
    let group = '';
    el('eaNav').innerHTML = pages.map(([id, label, icon, g]) => {
      const labelMarkup = group !== g ? `<div class="ea-nav-label">${g}</div>` : '';
      group = g;
      return `${labelMarkup}<button class="ea-nav-item" data-page="${id}"><span>${icon}</span><strong>${label}</strong></button>`;
    }).join('');
    document.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.page)));
  }

  function wireChrome() {
    el('collapseSidebar').addEventListener('click', () => el('libraryAdminApp').classList.toggle('is-collapsed'));
    el('mobileMenu').addEventListener('click', () => el('eaSidebar').classList.toggle('is-open'));
    el('globalSearch').addEventListener('input', e => {
      state.query = e.target.value.trim();
      if (state.page !== 'dashboard') {
        clearTimeout(e.target._timer);
        e.target._timer = setTimeout(() => navigate(state.page), 250);
      }
    });
    el('branchSelector').addEventListener('change', e => { state.branchId = e.target.value; navigate(state.page); });
    el('quickCreate')?.addEventListener('click', () => openCommand('create'));
    el('notificationToggle').addEventListener('click', openNotifications);
    el('profileButton').addEventListener('click', () => navigate('profile'));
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
    const params = new URLSearchParams();
    if (state.query) params.set('query', state.query);
    if (state.branchId) params.set('branchId', state.branchId);
    if (extra) extra.split('&').filter(Boolean).forEach(pair => { const [k, v] = pair.split('='); params.set(k, v || ''); });
    const s = params.toString();
    return s ? `?${s}` : '';
  }

  async function loadBranches() {
    const data = await load('branchesForSelect', '/branches?size=100', {});
    const rows = arr(data);
    el('branchSelector').innerHTML = '<option value="">All assigned branches</option>' + rows.map(b => `<option value="${b.id}">${clean(b.branchName || b.branchCode)}</option>`).join('');
  }

  function selectedBranchIds() {
    if (state.branchId) return [state.branchId];
    const loadedBranches = arr(state.cache.branchesForSelect).map(branch => branch.id).filter(Boolean);
    if (loadedBranches.length) return loadedBranches;
    return Array.isArray(state.user?.branchIds) ? state.user.branchIds.filter(Boolean) : [];
  }

  async function navigate(page) {
    state.page = page;
    const label = pages.find(p => p[0] === page)?.[1] || 'Dashboard';
    el('pageTitle').textContent = label;
    el('breadcrumb').textContent = `Home / ${label}`;
    document.querySelectorAll('.ea-nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));
    render(skeleton());
    try {
      if (page === 'dashboard') return await dashboard();
      if (page === 'staff') return await people('Staff Management', ['LIBRARIAN','PROCUREMENT_MANAGER','INVENTORY_MANAGER','DIGITAL_LIBRARIAN','AUDITOR'], 'create-staff');
      if (page === 'faculty') return await people('Faculty Management', ['FACULTY'], 'create-faculty');
      if (page === 'approvals') return await approvals();
      if (page === 'books') return await books();
      if (page === 'inventory') return await inventory();
      if (page === 'procurement') return await procurement();
      if (page === 'vendors') return await vendorsPage();
      if (page === 'purchase-orders') return await purchaseOrdersPage();
      if (page === 'circulation') return await circulation();
      if (page === 'reservations') return await reservations();
      if (page === 'digital') return await digital();
      if (page === 'fines') return await fines();
      if (page === 'reports') return await reportsPage();
      if (page === 'audit') return await auditPage();
      if (page === 'notifications') return await notificationsPage();
      if (page === 'settings') return await settings();
      return await profile();
    } catch (error) { render(empty('Unable to load page', error.message)); }
  }

  async function dashboard() {
    const [kpis, members, inventoryStats, circulationStats, reservationStats, fineStats, activities, charts, insights, pendingApproval, pendingActivation, recentMembers] = await Promise.all([
      load('kpis', endpoints.kpis, {}).catch(() => ({})),
      load('memberStats', endpoints.memberStats, {}).catch(() => ({})),
      load('inventoryStats', endpoints.inventoryStats, {}).catch(() => ({})),
      load('circulationStats', endpoints.circulationStats, {}).catch(() => ({})),
      load('reservationStats', endpoints.reservationStats, {}).catch(() => ({})),
      load('fineStats', endpoints.fineStats, {}).catch(() => ({})),
      load('activities', '/dashboard/activities?size=8', {}).catch(() => ({})),
      load('dashboardCharts', endpoints.charts, []).catch(() => ([])),
      load('dashboardInsights', '/dashboard/insights', {}).catch(() => ({})),
      load('dashboardPendingMembersApproval', endpoints.users + '?status=PENDING_APPROVAL&size=100', {}).catch(() => ({})),
      load('dashboardPendingMembersActivation', endpoints.users + '?status=PENDING_ACTIVATION&size=100', {}).catch(() => ({})),
      load('dashboardRecentMembers', endpoints.members + '?size=3&sortBy=createdAt&direction=DESC', {}).catch(() => ({}))
    ]);

    const totalBooks = Number(kpis?.totalBooks ?? 0);
    const availableCopies = Number(kpis?.availableCopies ?? inventoryStats?.availableCopies ?? 0);
    const activeIssues = Number(kpis?.issuedBooks ?? circulationStats?.activeIssues ?? 0);
    const activeReservations = Number(kpis?.reservedBooks ?? reservationStats?.activeReservations ?? 0);
    const totalMembers = Number(kpis?.totalMembers ?? members?.totalMembers ?? 0);
    const totalFinesValue = Number(kpis?.collectedFines ?? fineStats?.totalCollected ?? 0);
    const totalFines = totalFinesValue.toLocaleString(undefined, { style: 'currency', currency: 'INR' });
    const userName = state.user.fullName || state.user.username || 'Library Admin';
    const selectedBranch = el('branchSelector')?.selectedOptions?.[0]?.textContent || 'All assigned branches';
    const chartRows = arr(charts);
    const borrowChart = chartRows.find(chart => chart.chartId === 'borrow-trend') || {};
    const reservationChart = chartRows.find(chart => chart.chartId === 'reservation-trend') || {};
    const borrowValues = chartValues(borrowChart);
    const reservationValues = chartValues(reservationChart);
    const borrowLabels = chartLabels(borrowChart, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    const reservationLabels = chartLabels(reservationChart, ['Week 1', 'Week 2', 'Week 3', 'Week 4']);
    const borrowTotal = sum(borrowValues);
    const reservationTotal = sum(reservationValues);
    const topBorrowedBooks = arr(insights?.mostBorrowedBooks).slice(0, 4);
    const topBorrowedBooksHtml = topBorrowedBooks.map((book, index) => topBookItemHtml(
      index + 1,
      book.label || book.code || 'Untitled book',
      book.code || book.metricLabel || 'Catalog',
      Number(book.metric || 0).toLocaleString()
    )).join('') || emptyInline('No borrowed books returned');
    const pendingMembers = uniqueById([...arr(pendingApproval), ...arr(pendingActivation)]).filter(isMemberUser);
    const pendingMemberCount = pendingMembers.length;
    const recentMemberRows = uniqueById(arr(recentMembers));
    const memberWidgetTitle = pendingMemberCount ? 'New Member Approvals' : 'Recent Members';
    const memberWidgetAction = pendingMemberCount ? 'approvals' : 'staff';
    const memberWidgetHtml = pendingMemberCount ? pendingMembers.slice(0, 3).map((member, index) => memberApprovalItemHtml(
      member.fullName || member.username || member.email || 'Pending member',
      member.email || member.username || '—',
      member.createdAt ? `Applied on ${new Date(member.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}` : 'Awaiting review',
      initials(member.fullName || member.username || member.email),
      ['blue', 'purple', 'pink'][index % 3],
      member.id
    )).join('') : recentMemberRows.map((member, index) => memberSummaryItemHtml(
      member.fullName || [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email || 'Library member',
      member.email || member.memberCode || member.membershipNumber || '—',
      member.createdAt ? `Joined on ${new Date(member.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}` : clean(member.status || 'Member'),
      initials(member.fullName || member.email || member.memberCode),
      ['blue', 'purple', 'pink'][index % 3],
      member.status || 'ACTIVE'
    )).join('') || emptyInline('No member records returned');
    const recentActivityRows = arr(activities?.recentActivities || activities).slice(0, 5);
    const recentTransactionRows = dashboardTransactions(activities).slice(0, 4);
    const recentTransactionsHtml = recentTransactionRows.map(transaction => transactionRowHtml(
      transaction.idText,
      transaction.description,
      transaction.timeText,
      transaction.statusClass,
      transaction.statusLabel
    )).join('') || `<tr><td colspan="3">${emptyInline('No recent transactions returned')}</td></tr>`;
    const recentActivityHtml = recentActivityRows.map(item => recentActivityItemHtml(
      item.title || item.type || 'Activity',
      item.description || item.severity || 'Updated',
      item.occurredAt ? new Date(item.occurredAt).toLocaleString() : 'Recent',
      'blue',
      '•'
    )).join('') || emptyInline('No recent activity returned');

    const welcomeHtml = `
      <section class="ea-hero">
        <div>
          <h2>Welcome back, ${clean(userName)}</h2>
          <p>Here's what's happening in your branch today.</p>
        </div>
        <div class="ea-actions">
          <div class="ea-branch-select-widget">
            <div class="icon-box">🏢</div>
            <div class="branch-info">
              <span>Active Branch</span>
              <strong>${clean(selectedBranch)}</strong>
            </div>
            <span style="margin-left: 8px; font-size: 10px; color: var(--text-muted);">▼</span>
          </div>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="ea-kpi-grid">
        ${kpiCardHtml('Total Books', totalBooks.toLocaleString(), `${Number(kpis?.totalBookCopies ?? 0).toLocaleString()} copies`, 'neutral', '📚', 'blue')}
        ${kpiCardHtml('Available Copies', availableCopies.toLocaleString(), 'Ready to issue', 'neutral', '📦', 'green')}
        ${kpiCardHtml('Issued Books', activeIssues.toLocaleString(), `${Number(kpis?.todayIssues ?? 0).toLocaleString()} today`, 'neutral', '🔄', 'orange')}
        ${kpiCardHtml('Reservations', activeReservations.toLocaleString(), 'Waiting in queue', 'neutral', '📅', 'purple')}
        ${kpiCardHtml('Members', totalMembers.toLocaleString(), `${Number(kpis?.activeMembers ?? 0).toLocaleString()} active`, 'neutral', '👥', 'blue')}
        ${kpiCardHtml('Fine Collection', totalFines, 'Collected', 'neutral', '🪙', 'green')}
      </section>
    `;

    const row1Html = `
      <section class="ea-grid-custom-3">
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Borrow Trend (This Week)</h2>
            <select class="card-header-select">
              <option>This Week</option>
            </select>
          </div>
          <div class="chart-container">
            <div class="chart-bars-wrap">
              ${chartColumnsHtml(borrowValues, 'blue')}
            </div>
            <div class="chart-labels-row">
              ${borrowLabels.map(label => `<span>${clean(label)}</span>`).join('')}
            </div>
            <div class="chart-footer-info">
              <span class="stat-lbl">Total Borrowed: <strong>${borrowTotal.toLocaleString()}</strong></span>
              <span class="kpi-trend neutral">Live dashboard data</span>
            </div>
          </div>
        </article>

        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Reservation Trend (This Month)</h2>
            <select class="card-header-select">
              <option>This Month</option>
            </select>
          </div>
          <div class="chart-container">
            <div class="chart-bars-wrap">
              ${chartColumnsHtml(reservationValues, 'purple')}
            </div>
            <div class="chart-labels-row" style="justify-content: space-around; padding-left: 10px; padding-right: 10px;">
              ${reservationLabels.map(label => `<span>${clean(label)}</span>`).join('')}
            </div>
            <div class="chart-footer-info">
              <span class="stat-lbl">Total Reservations: <strong>${reservationTotal.toLocaleString()}</strong></span>
              <span class="kpi-trend neutral">Live dashboard data</span>
            </div>
          </div>
        </article>

        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Quick Actions</h2>
          </div>
          <div class="quick-actions-grid">
            <button class="quick-action-btn" data-action="create-book">
              <span class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📖</span>
              Add Book
            </button>
            <button class="quick-action-btn" data-action="issue-book">
              <span class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">🔄</span>
              Issue Book
            </button>
            <button class="quick-action-btn" data-action="return-book">
              <span class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">↩️</span>
              Return Book
            </button>
            <button class="quick-action-btn" data-action="create-staff">
              <span class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">👤</span>
              Add Member
            </button>
            <button class="quick-action-btn" data-action="create-inventory">
              <span class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📦</span>
              Update Inventory
            </button>
            <button class="quick-action-btn" data-action="generate-report">
              <span class="icon-wrap" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red);">📄</span>
              Generate Report
            </button>
          </div>
        </article>
      </section>
    `;

    const row2Html = `
      <section class="ea-grid-custom-2">
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Branch Health</h2>
          </div>
          <div class="branch-health-row">
            <div class="health-metric-card">
              <div class="icon-circle" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⚠️</div>
              <div class="metric-info">
                <span>Low Stock Books</span>
                <strong>12 titles</strong>
                <a class="action-lnk" data-action="books">View details</a>
              </div>
            </div>
            
            <div class="health-metric-card">
              <div class="icon-circle" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red);">🔴</div>
              <div class="metric-info">
                <span>Overdue Books</span>
                <strong>14</strong>
                <a class="action-lnk" data-action="circulation">View details</a>
              </div>
            </div>

            <div class="health-metric-card">
              <div class="icon-circle" style="background: rgba(234, 179, 8, 0.08); color: #eab308;">👥</div>
              <div class="metric-info">
                <span>Pending Approvals</span>
                <strong>${pendingMemberCount} ${pendingMemberCount === 1 ? 'member' : 'members'}</strong>
                <a class="action-lnk" data-action="approvals">Review now</a>
              </div>
            </div>

            <div class="health-metric-card">
              <div class="icon-circle" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
              <div class="metric-info">
                <span>Daily Backup</span>
                <strong>Completed</strong>
                <a class="action-lnk" data-action="settings">View logs</a>
              </div>
            </div>

            <div class="health-metric-card">
              <div class="icon-circle" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">📧</div>
              <div class="metric-info">
                <span>Email Service</span>
                <strong>Operational</strong>
                <a class="action-lnk" data-action="settings">All good</a>
              </div>
            </div>
          </div>
        </article>

        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Recent Activity</h2>
            <span class="action-link" data-action="audit">View all</span>
          </div>
          <div class="recent-activity-list">
            ${recentActivityHtml}
          </div>
        </article>
      </section>
    `;

    const row3Html = `
      <section class="ea-grid-custom-3">
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>${memberWidgetTitle}</h2>
            <span class="action-link" data-action="${memberWidgetAction}">View all</span>
          </div>
          <div class="approvals-list">
            ${memberWidgetHtml}
          </div>
        </article>

        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Top Borrowed Books</h2>
            <span class="action-link" data-action="books">View all</span>
          </div>
          <div class="top-books-list">
            ${topBorrowedBooksHtml}
          </div>
        </article>

        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Recent Transactions</h2>
            <span class="action-link" data-action="circulation">View all</span>
          </div>
          <div class="transactions-table-wrap">
            <table class="transactions-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${recentTransactionsHtml}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    `;

    render(welcomeHtml + kpisHtml + row1Html + row2Html + row3Html);
    wireActions();
  }

  function kpiCardHtml(title, value, trendText, trendDir, icon, color) {
    const isUp = trendDir === 'up';
    const isDown = trendDir === 'down';
    const trendClass = isUp ? 'up' : (isDown ? 'down' : 'neutral');
    const trendIcon = isUp ? '↑' : '';
    
    let strokeColor = "#3b82f6";
    let fillColor = "rgba(59, 130, 246, 0.05)";
    let points = "0,25 20,20 40,28 60,15 80,22 100,10";
    
    if (color === 'green') {
      strokeColor = "#10b981";
      fillColor = "rgba(16, 185, 129, 0.05)";
      points = "0,25 20,22 40,26 60,18 80,20 100,12";
    } else if (color === 'orange') {
      strokeColor = "#f97316";
      fillColor = "rgba(249, 115, 22, 0.05)";
      points = "0,28 20,26 40,20 60,25 80,18 100,10";
    } else if (color === 'purple') {
      strokeColor = "#8b5cf6";
      fillColor = "rgba(139, 92, 246, 0.05)";
      points = "0,20 20,25 40,22 60,18 80,20 100,15";
    }

    return `
      <div class="ea-kpi-card">
        <div class="card-top">
          <span class="kpi-label">${title}</span>
          <div class="icon-wrap" style="background: rgba(15, 23, 42, 0.03); color: ${strokeColor}">
            <span>${icon}</span>
          </div>
        </div>
        <div class="card-value-row">
          <span class="kpi-val">${value}</span>
          <div class="sparkline-wrap">
            <svg viewBox="0 0 100 32" width="100%" height="100%" preserveAspectRatio="none">
              <path d="M 0,32 L ${points} L 100,32 Z" fill="${fillColor}" />
              <path d="M ${points}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
        </div>
        <div class="kpi-trend ${trendClass}">
          <span>${trendIcon} ${trendText}</span>
        </div>
      </div>
    `;
  }

  function chartBarColHtml(valText, val, maxVal, color) {
    const pct = Math.max(10, Math.min(100, (val / maxVal) * 100));
    const cClass = color === 'purple' ? 'purple' : '';
    return `
      <div class="chart-bar-col">
        <div class="chart-bar-fill ${cClass}" style="height: ${pct}%;">
          <div class="chart-bar-tooltip">${valText}</div>
        </div>
      </div>
    `;
  }

  function chartValues(chart) {
    const firstSeries = arr(chart?.series)[0];
    return arr(firstSeries?.values).map(value => Number(value || 0));
  }

  function chartLabels(chart, fallback) {
    const labels = arr(chart?.labels);
    return labels.length ? labels : fallback.slice(0, Math.max(1, chartValues(chart).length || fallback.length));
  }

  function chartColumnsHtml(values, color) {
    const data = values.length ? values : [0, 0, 0, 0];
    const max = Math.max(...data, 1);
    return data.map(value => chartBarColHtml(Number(value || 0).toLocaleString(), Number(value || 0), max, color)).join('');
  }

  function sum(values) {
    return values.reduce((total, value) => total + Number(value || 0), 0);
  }

  function dashboardTransactions(activities) {
    const rows = [
      ...arr(activities?.recentIssues),
      ...arr(activities?.recentReturns),
      ...arr(activities?.recentReservations),
      ...arr(activities?.recentPayments)
    ].sort((a, b) => new Date(b.occurredAt || 0) - new Date(a.occurredAt || 0));
    return rows.map(item => {
      const type = String(item.type || '').toUpperCase();
      const statusLabel = type.includes('RETURN') ? 'Returned'
        : type.includes('RESERVATION') ? 'Reserved'
        : type.includes('PAYMENT') ? 'Paid'
        : 'Issued';
      const statusClass = statusLabel.toLowerCase();
      const prefix = type.includes('PAYMENT') ? 'PAY'
        : type.includes('RESERVATION') ? 'RES'
        : 'BOOK';
      return {
        idText: item.title || `${prefix}-${String(item.id || '').slice(0, 6).toUpperCase()}`,
        description: item.description || item.type || 'Updated',
        timeText: item.occurredAt ? new Date(item.occurredAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Recent',
        statusClass,
        statusLabel
      };
    });
  }

  function recentActivityItemHtml(title, desc, time, color, icon) {
    let colorHex = "#3b82f6";
    if (color === 'green') colorHex = "#10b981";
    if (color === 'orange') colorHex = "#f97316";
    if (color === 'purple') colorHex = "#8b5cf6";

    return `
      <div class="activity-item">
        <div class="activity-left">
          <div class="activity-icon-wrap" style="background: rgba(15, 23, 42, 0.03); color: ${colorHex}">
            <span>${icon}</span>
          </div>
          <div class="activity-details">
            <strong>${title}</strong>
            <span>${desc}</span>
          </div>
        </div>
        <span class="activity-time">${time}</span>
      </div>
    `;
  }

  function memberApprovalItemHtml(name, email, metaText, initials, avatarColor, id) {
    let bg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
    if (avatarColor === 'purple') bg = "linear-gradient(135deg, #8b5cf6, #a78bfa)";
    if (avatarColor === 'pink') bg = "linear-gradient(135deg, #ec4899, #f472b6)";
    const approveAction = id ? `data-action="approve-member" data-id="${id}"` : 'data-action="approvals"';
    const rejectAction = id ? `data-action="reject-member" data-id="${id}"` : 'data-action="approvals"';
    
    return `
      <div class="approval-item">
        <div class="approval-left">
          <div class="approval-avatar" style="background: ${bg};">${initials}</div>
          <div class="approval-info">
            <strong>${name}</strong>
            <span>${email}</span>
          </div>
        </div>
        <div class="approval-meta">
          <span class="date">${metaText}</span>
          <div class="approval-actions-wrap">
            <button class="action-btn-circle check" title="Approve" ${approveAction}>✓</button>
            <button class="action-btn-circle cross" title="Reject" ${rejectAction}>×</button>
          </div>
        </div>
      </div>
    `;
  }

  function memberSummaryItemHtml(name, email, metaText, initials, avatarColor, statusText) {
    let bg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
    if (avatarColor === 'purple') bg = "linear-gradient(135deg, #8b5cf6, #a78bfa)";
    if (avatarColor === 'pink') bg = "linear-gradient(135deg, #ec4899, #f472b6)";

    return `
      <div class="approval-item">
        <div class="approval-left">
          <div class="approval-avatar" style="background: ${bg};">${initials}</div>
          <div class="approval-info">
            <strong>${name}</strong>
            <span>${email}</span>
          </div>
        </div>
        <div class="approval-meta">
          <span class="date">${metaText}</span>
          <span class="ea-pill ok">${clean(statusText)}</span>
        </div>
      </div>
    `;
  }

  function topBookItemHtml(rank, title, author, count) {
    return `
      <div class="top-book-item">
        <div class="top-book-left">
          <div class="top-book-rank">${rank}</div>
          <div class="top-book-info">
            <strong>${title}</strong>
            <span>${author}</span>
          </div>
        </div>
        <span class="top-book-count">${count}</span>
      </div>
    `;
  }

  function transactionRowHtml(txId, desc, time, statusClass, statusLabel) {
    return `
      <tr>
        <td>
          <div class="tx-id">${txId}</div>
          <div class="tx-user">${desc}</div>
        </td>
        <td>
          <div class="tx-time">${time}</div>
        </td>
        <td>
          <span class="badge-status ${statusClass}">${statusLabel}</span>
        </td>
      </tr>
    `;
  }

  async function vendorsPage() {
    const data = await load('vendors', endpoints.vendors + qp('size=50'), {});
    const rows = arr(data);
    const active = rows.filter(v => ['ACTIVE', 'APPROVED'].includes(String(v.status || v.vendorStatus).toUpperCase())).length;
    render(`${head('Vendors', 'Manage library publishing vendors, agreements, and contact directories.', [['Add Vendor', 'create-vendor'], ['Export CSV', 'export']])}
      <section class="ea-kpi-grid">
        ${kpi('Total Vendors', count(data), 'Registered suppliers')}
        ${kpi('Active Vendors', active, 'Available for procurement')}
        ${kpi('Preferred', rows.filter(v => v.preferredVendor).length, 'Preferred vendors')}
        ${kpi('Inactive', Math.max(rows.length - active, 0), 'Needs review')}
      </section>
      ${searchbar('Search vendor name, code, city, country or email')}
      ${grid('vendors', rows, [['vendorName','Vendor'],['vendorCode','Code'],['email','Email'],['phone','Phone'],['vendorType','Type'],['status','Status'],['preferredVendor','Preferred']], vendorActions)}`);
    wireActions();
    return;

    const mockVendors = [
      { id: 'mock-v-1', name: "O'Reilly Media", vendorId: 'VEN-001', email: 'sales@oreilly.com', phone: '+1-707-827-7000', category: 'Technology', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 31 Dec 2025', avatarBg: 'linear-gradient(135deg, #3b82f6, #60a5fa)', initials: 'OM' },
      { id: 'mock-v-2', name: 'Pearson Education', vendorId: 'VEN-002', email: 'support@pearson.com', phone: '+1-800-848-9500', category: 'Academic', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 15 Nov 2025', avatarBg: 'linear-gradient(135deg, #10b981, #34d399)', initials: 'PE' },
      { id: 'mock-v-3', name: 'McGraw Hill', vendorId: 'VEN-003', email: 'orders@mheducation.com', phone: '+1-877-833-5524', category: 'Textbooks', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 30 Sep 2025', avatarBg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', initials: 'MH' },
      { id: 'mock-v-4', name: 'Springer Nature', vendorId: 'VEN-004', email: 'journals@springer.com', phone: '+49 6221 345 0', category: 'Research', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 28 Feb 2026', avatarBg: 'linear-gradient(135deg, #8b5cf6, #c084fc)', initials: 'SN' },
      { id: 'mock-v-5', name: 'ProQuest', vendorId: 'VEN-005', email: 'info@proquest.com', phone: '+1-734-761-4700', category: 'Research', status: 'INACTIVE', agreement: 'No', agreementVal: '', avatarBg: 'linear-gradient(135deg, #10b981, #34d399)', initials: 'SW' },
      { id: 'mock-v-6', name: 'Cengage Learning', vendorId: 'VEN-006', email: 'customerservice@cengage.com', phone: '+1-800-354-9706', category: 'Academic', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 10 Jan 2026', avatarBg: 'linear-gradient(135deg, #8b5cf6, #c084fc)', initials: 'CE' },
      { id: 'mock-v-7', name: 'Bloomsbury Publishing', vendorId: 'VEN-007', email: 'orders@bloomsbury.com', phone: '+44 20 7631 5600', category: 'General', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 31 Dec 2025', avatarBg: 'linear-gradient(135deg, #ec4899, #f472b6)', initials: 'BP' },
      { id: 'mock-v-8', name: 'Wiley', vendorId: 'VEN-008', email: 'librarysales@wiley.com', phone: '+1-201-748-6000', category: 'Research', status: 'ACTIVE', agreement: 'Yes', agreementVal: 'Valid until 30 Jun 2025', avatarBg: 'linear-gradient(135deg, #3b82f6, #60a5fa)', initials: 'WI' }
    ];

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🏪</span>
          </div>
          <div class="staff-header-info">
            <h2>Vendors</h2>
            <p>Manage library publishing vendors, agreements, and contact directories.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-vendor">+ Add Vendor</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">👥</div>
          <div class="info">
            <span>Total Vendors</span>
            <strong>24</strong>
            <span>All registered vendors</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Active Vendors</span>
            <strong>21</strong>
            <span>Currently active</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">📄</div>
          <div class="info">
            <span>Active Agreements</span>
            <strong>17</strong>
            <span>In effect</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📥</div>
          <div class="info">
            <span>Orders This Month</span>
            <strong>12</strong>
            <span>From 8 vendors</span>
          </div>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="directory-title-wrap">
          <h2 style="font-size: 15px; font-weight: 750; color: var(--text-primary);">Vendors</h2>
          <span class="badge" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple); font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 600;">24 Vendors</span>
        </div>
        <div class="staff-toolbar-right" style="gap: 12px; flex: 0.8; justify-content: flex-end;">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters <span>▼</span>
          </button>
          <button class="btn btn-premium secondary" data-action="export">Export CSV</button>
          <div class="staff-search-wrapper" style="max-width: 240px; margin-bottom: 0;">
            <span>⌕</span>
            <input data-local-search placeholder="Search vendors...">
          </div>
        </div>
      </section>
    `;

    const tableHtml = `
      <section class="staff-directory-card">
        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Vendor</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Category</th>
              <th>Status</th>
              <th>Agreement</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${mockVendors.map(r => {
              const isUserActive = r.status.toLowerCase() === 'active';
              const statusClass = isUserActive ? 'active' : 'inactive';
              const statusLabel = isUserActive ? 'ACTIVE' : 'INACTIVE';

              // Category Badge color mapping
              let badgeColor = "rgba(59, 130, 246, 0.08)";
              let textColor = "var(--theme-blue)";
              if (r.category === 'Technology') {
                badgeColor = "rgba(59, 130, 246, 0.08)";
                textColor = "var(--theme-blue)";
              } else if (r.category === 'Academic') {
                badgeColor = "rgba(139, 92, 246, 0.08)";
                textColor = "var(--theme-purple)";
              } else if (r.category === 'Textbooks') {
                badgeColor = "rgba(249, 115, 22, 0.08)";
                textColor = "var(--theme-orange)";
              } else if (r.category === 'Research') {
                badgeColor = "rgba(59, 130, 246, 0.08)";
                textColor = "var(--theme-blue)";
              } else {
                badgeColor = "rgba(148, 163, 184, 0.08)";
                textColor = "var(--text-muted)";
              }

              // Agreement text styling
              const isAgreement = r.agreement === 'Yes';
              const agreementHtml = isAgreement ? `
                <div style="display: flex; flex-direction: column;">
                  <strong style="color: var(--text-primary); font-size: 13px; font-weight: 600;">Yes</strong>
                  <span style="font-size: 10px; color: var(--theme-green); font-weight: 700;">${r.agreementVal}</span>
                </div>
              ` : `
                <strong style="color: var(--text-muted); font-size: 13px; font-weight: 600;">No</strong>
              `;

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${r.avatarBg};">${r.initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username">${r.name}</span>
                        <span style="font-size: 10px; color: var(--text-muted); font-weight: 500;">Vendor ID: ${r.vendorId}</span>
                      </div>
                    </div>
                  </td>
                  <td>${r.email}</td>
                  <td style="font-weight: 500; color: var(--text-secondary);">${r.phone}</td>
                  <td>
                    <span class="badge-status" style="background: ${badgeColor}; color: ${textColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px;">
                      ${r.category}
                    </span>
                  </td>
                  <td>
                    <div class="table-status-cell ${statusClass}">
                      <span class="dot"></span>
                      ${statusLabel}
                    </div>
                  </td>
                  <td>${agreementHtml}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 24px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 8 of 24 vendors</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>10 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const infoBannerHtml = `
      <section class="policy-card-banner">
        <div class="policy-card-left">
          <span style="font-size: 18px; color: #3b82f6;">ℹ️</span>
          <div class="policy-card-text">
            <h4>Vendor Information</h4>
            <p>Keep vendor details updated to ensure smooth procurement and timely communication.</p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-radius: 8px;">📁 Manage Categories</button>
      </section>
    `;

    render(headerHtml + kpisHtml + toolbarHtml + tableHtml + infoBannerHtml);
    wireActions();
  }

  async function purchaseOrdersPage() {
    const data = await load('purchaseOrders', endpoints.procurementOrders + qp('size=50'), {});
    const rows = arr(data);
    const total = rows.reduce((sum, order) => sum + Number(order.totalAmount || order.grandTotal || 0), 0);
    render(`${head('Purchase Orders', 'Track, send, and receive branch inventory acquisitions.', [['Create From Request', 'create-procurement-request'], ['Export CSV', 'export']])}
      <section class="ea-kpi-grid">
        ${kpi('Purchase Orders', count(data), 'All orders')}
        ${kpi('Sent', rows.filter(o => String(o.status).toUpperCase() === 'SENT').length, 'Awaiting delivery')}
        ${kpi('Delivered', rows.filter(o => ['DELIVERED', 'RECEIVED', 'COMPLETED'].includes(String(o.status).toUpperCase())).length, 'Received orders')}
        ${kpi('Total Value', total ? total.toLocaleString(undefined, { style: 'currency', currency: 'INR' }) : '0', 'Listed value')}
      </section>
      ${searchbar('Search purchase order number, vendor, request or status')}
      ${grid('purchase orders', rows, [['orderNumber','Order'],['purchaseOrderNumber','PO Number'],['vendorName','Vendor'],['status','Status'],['totalAmount','Total'],['orderDate','Order Date'],['expectedDeliveryDate','Expected']], procurementOrderActions)}
      ${disabledPanel('Purchase Order Creation', ['Purchase orders are created from approved purchase requests and request items. Start with Create From Request, then create an order from the approved request workflow.'])}`);
    wireActions();
    return;

    const mockPOs = [
      { id: 'mock-po-1', poNumber: 'PO-2025-001', ref: 'REQ-0024', vendor: "O'Reilly Media", quantity: '25 items', totalAmount: '$1,250.00', status: 'DELIVERED', orderDate: '2025-05-15', expectedDate: '2025-05-20' },
      { id: 'mock-po-2', poNumber: 'PO-2025-002', ref: 'REQ-0027', vendor: 'Pearson Education', quantity: '50 items', totalAmount: '$3,400.00', status: 'PENDING', orderDate: '2025-05-20', expectedDate: '2025-05-28' },
      { id: 'mock-po-3', poNumber: 'PO-2025-003', ref: 'REQ-0030', vendor: 'McGraw Hill', quantity: '15 items', totalAmount: '$850.00', status: 'SENT', orderDate: '2025-05-24', expectedDate: '2025-06-02' },
      { id: 'mock-po-4', poNumber: 'PO-2025-004', ref: 'REQ-0033', vendor: 'Springer Nature', quantity: '30 items', totalAmount: '$2,150.00', status: 'PARTIALLY RECEIVED', orderDate: '2025-05-25', expectedDate: '2025-06-01' },
      { id: 'mock-po-5', poNumber: 'PO-2025-005', ref: 'REQ-0038', vendor: 'Taylor & Francis', quantity: '40 items', totalAmount: '$1,980.00', status: 'PENDING', orderDate: '2025-05-27', expectedDate: '2025-06-05' },
      { id: 'mock-po-6', poNumber: 'PO-2025-006', ref: 'REQ-0041', vendor: 'Cengage Learning', quantity: '20 items', totalAmount: '$1,100.00', status: 'CANCELLED', orderDate: '2025-05-28', expectedDate: '—' },
      { id: 'mock-po-7', poNumber: 'PO-2025-007', ref: 'REQ-0045', vendor: 'Bloomsbury Publishing', quantity: '35 items', totalAmount: '$2,340.00', status: 'DELIVERED', orderDate: '2025-05-30', expectedDate: '2025-06-04' },
      { id: 'mock-po-8', poNumber: 'PO-2025-008', ref: 'REQ-0049', vendor: 'Sage Publications', quantity: '18 items', totalAmount: '$960.00', status: 'SENT', orderDate: '2025-05-31', expectedDate: '2025-06-07' }
    ];

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🛒</span>
          </div>
          <div class="staff-header-info">
            <h2>Purchase Orders</h2>
            <p>Track, send, and receive branch inventory acquisitions.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-po">➕ Create PO</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📄</div>
          <div class="info">
            <span>Total Purchase Orders</span>
            <strong>56</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all POs →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Delivered</span>
            <strong>22</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View delivered →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⏱️</div>
          <div class="info">
            <span>Pending</span>
            <strong>18</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View pending →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📤</div>
          <div class="info">
            <span>Sent</span>
            <strong>10</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View sent →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">💰</div>
          <div class="info">
            <span>Total Spend (This Month)</span>
            <strong>$ 12,450.00</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View spend analysis →</span>
          </div>
        </div>
      </section>
    `;

    const leftColumnHtml = `
      <section class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="border-bottom: 0; margin-bottom: 12px;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Purchase Orders</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">56 Orders</span>
          </div>
          <div class="staff-toolbar-right" style="gap: 8px;">
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">⚙️ Filters</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">📥 Export CSV</button>
            <div class="staff-search-wrapper" style="max-width: 180px; margin-bottom: 0;">
              <span>⌕</span>
              <input data-local-search placeholder="Search POs...">
            </div>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>PO Number</th>
              <th>Vendor</th>
              <th>Quantity</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Order Date</th>
              <th>Expected Date</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${mockPOs.map(r => {
              // Status Badge mapping
              let statusBg = "rgba(59, 130, 246, 0.08)";
              let statusColor = "var(--theme-blue)";
              if (r.status === 'DELIVERED') {
                statusBg = "rgba(16, 185, 129, 0.08)";
                statusColor = "var(--theme-green)";
              } else if (r.status === 'PENDING') {
                statusBg = "rgba(249, 115, 22, 0.08)";
                statusColor = "var(--theme-orange)";
              } else if (r.status === 'PARTIALLY RECEIVED') {
                statusBg = "rgba(139, 92, 246, 0.08)";
                statusColor = "var(--theme-purple)";
              } else if (r.status === 'CANCELLED') {
                statusBg = "rgba(239, 68, 68, 0.08)";
                statusColor = "var(--theme-red)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="font-size: 14px; color: var(--theme-purple);">📄</span>
                      <div style="display: flex; flex-direction: column;">
                        <strong style="font-weight: 700; color: var(--text-primary); font-size: 13px;">${r.poNumber}</strong>
                        <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">Ref: ${r.ref}</span>
                      </div>
                    </div>
                  </td>
                  <td><strong style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${r.vendor}</strong></td>
                  <td style="color: var(--text-secondary); font-weight: 550;">${r.quantity}</td>
                  <td style="font-weight: 750; color: var(--text-primary);">${r.totalAmount}</td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td style="font-size: 12px; font-weight: 600; color: var(--text-muted);">${r.orderDate}</td>
                  <td style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">${r.expectedDate}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View Details">👁️</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">5</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">7</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 8 of 56 orders</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>10 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const rightColumnHtml = `
      <aside class="faculty-layout-right">
        <!-- PO Status Overview Donut -->
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>PO Status Overview</h2>
          </div>
          <div class="donut-chart-card-content" style="padding-top: 10px;">
            <div class="donut-chart-svg-wrap" style="width: 100px; height: 100px; margin-bottom: 12px;">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Delivered (39.3%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="39.3 60.7" stroke-dashoffset="0"></circle>
                <!-- Pending (32.1%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="32.1 67.9" stroke-dashoffset="-39.3"></circle>
                <!-- Sent (17.9%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="17.9 82.1" stroke-dashoffset="-71.4"></circle>
                <!-- Partially Received (7.1%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#8b5cf6" stroke-width="4.2" stroke-dasharray="7.1 92.9" stroke-dashoffset="-89.3"></circle>
                <!-- Cancelled (3.6%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" stroke-width="4.2" stroke-dasharray="3.6 96.4" stroke-dashoffset="-96.4"></circle>
              </svg>
              <div class="center-text" style="font-size: 8px;">
                <span style="font-size: 15px; font-weight: 800;">56</span>
                <span>Total POs</span>
              </div>
            </div>

            <div class="donut-legend-list" style="gap: 4px;">
              ${donutLegendItemHtml('Delivered', '22', '39.3%', '#10b981')}
              ${donutLegendItemHtml('Pending', '18', '32.1%', '#f59e0b')}
              ${donutLegendItemHtml('Sent', '10', '17.9%', '#3b82f6')}
              ${donutLegendItemHtml('Partially Received', '4', '7.1%', '#8b5cf6')}
              ${donutLegendItemHtml('Cancelled', '2', '3.6%', '#ef4444')}
            </div>
          </div>
        </article>

        <!-- Recent Activity -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <h2>Recent Activity</h2>
            <button class="toolbar-select-btn" style="padding: 2px 6px; font-size: 9px; border-radius: 4px;">View All</button>
          </div>
          <div class="recent-activity-list" style="gap: 12px;">
            ${activityItemHtml("PO-2025-001 delivered by O'Reilly Media", '15 May 2025, 02:30 PM', '✔️', 'rgba(16, 185, 129, 0.08)', 'var(--theme-green)')}
            ${activityItemHtml('PO-2025-002 pending approval by Finance', '14 May 2025, 11:15 AM', '⏱️', 'rgba(249, 115, 22, 0.08)', 'var(--theme-orange)')}
            ${activityItemHtml('PO-2025-003 sent to McGraw Hill', '13 May 2025, 09:40 AM', '📤', 'rgba(59, 130, 246, 0.08)', 'var(--theme-blue)')}
            ${activityItemHtml('Invoice INV-000045 uploaded for PO-2025-001', '13 May 2025, 04:10 PM', '📄', 'rgba(139, 92, 246, 0.08)', 'var(--theme-purple)')}
          </div>
        </article>
      </aside>
    `;

    function activityItemHtml(text, time, icon, bg, color) {
      return `
        <div class="activity-item" style="border: 0; padding-bottom: 0;">
          <div class="activity-left">
            <div class="activity-icon-wrap" style="background: ${bg}; color: ${color}; font-size: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px;">${icon}</div>
            <div class="activity-details" style="font-size: 11px; max-width: 140px; line-height: 1.3;">${text}</div>
          </div>
          <span class="activity-time" style="font-size: 10px; max-width: 80px; text-align: right;">${time}</span>
        </div>
      `;
    }

    // Bottom Stats Charts (Monthly spend trend, Spend by category, Top Vendors)
    const bottomStatsHtml = `
      <div class="faculty-grid-layout" style="grid-template-columns: 1.2fr 1fr 1fr; gap: 16px;">
        <!-- Monthly Spend Trend -->
        <div class="trend-chart-box">
          <div class="trend-chart-header">
            <h3>Monthly Spend Trend</h3>
            <select style="border: 1px solid var(--border-color); background: #f8fafc; font-size: 11px; font-weight: 600; padding: 4px 8px; border-radius: 6px; outline: none; cursor: pointer;">
              <option>This Year</option>
            </select>
          </div>
          <div class="trend-chart-svg" style="position: relative;">
            <svg viewBox="0 0 300 150" style="width: 100%; height: 100%;">
              <g stroke="#e2e8f0" stroke-width="1">
                <line x1="30" y1="20" x2="280" y2="20"></line>
                <line x1="30" y1="50" x2="280" y2="50"></line>
                <line x1="30" y1="80" x2="280" y2="80"></line>
                <line x1="30" y1="110" x2="280" y2="110"></line>
                <line x1="30" y1="140" x2="280" y2="140"></line>
              </g>
              <g font-size="8" fill="#94a3b8" text-anchor="end">
                <text x="24" y="23">$20K</text>
                <text x="24" y="53">$15K</text>
                <text x="24" y="83">$10K</text>
                <text x="24" y="113">$5K</text>
                <text x="24" y="143">0</text>
              </g>
              <!-- Date Labels -->
              <g font-size="8" fill="#94a3b8" text-anchor="middle">
                <text x="40" y="148">Jan</text>
                <text x="62" y="148">Feb</text>
                <text x="84" y="148">Mar</text>
                <text x="106" y="148">Apr</text>
                <text x="128" y="148">May</text>
                <text x="150" y="148">Jun</text>
                <text x="172" y="148">Jul</text>
                <text x="194" y="148">Aug</text>
                <text x="216" y="148">Sep</text>
                <text x="238" y="148">Oct</text>
                <text x="260" y="148">Nov</text>
                <text x="280" y="148">Dec</text>
              </g>
              <!-- Line Plot -->
              <path d="M40,130 L62,110 L84,100 L106,120 L128,90 L150,115 L172,135 L194,120 L216,105 L238,112 L260,125 L280,100" fill="none" stroke="#3b82f6" stroke-width="2.5"></path>
              <!-- Highlight Plot Dots -->
              <circle cx="128" cy="90" r="4.5" fill="#3b82f6" stroke="#ffffff" stroke-width="1.5"></circle>
            </svg>
            <div style="position: absolute; left: 110px; top: 35px; background: var(--card-bg); border: 1px solid var(--border-color); padding: 4px 8px; border-radius: 6px; box-shadow: var(--shadow-md); font-size: 10px; text-align: center; pointer-events: none;">
              <strong style="color: var(--text-muted); font-size: 9px; display: block; font-weight: 500;">May 2025</strong>
              <strong style="color: var(--text-primary); font-weight: 750;">$12,450.00</strong>
            </div>
          </div>
        </div>

        <!-- Spend by Category (This Month) -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head">
            <h2>Spend by Category (This Month)</h2>
          </div>
          <div class="donut-chart-card-content" style="padding-top: 10px;">
            <div class="donut-chart-svg-wrap" style="width: 100px; height: 100px; margin-bottom: 12px;">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Books (66.3%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="66.3 33.7" stroke-dashoffset="0"></circle>
                <!-- Journals (18.9%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="18.9 81.1" stroke-dashoffset="-66.3"></circle>
                <!-- eResources (10.0%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="10 90" stroke-dashoffset="-85.2"></circle>
                <!-- Other (4.8%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#8b5cf6" stroke-width="4.2" stroke-dasharray="4.8 95.2" stroke-dashoffset="-95.2"></circle>
              </svg>
              <div class="center-text" style="font-size: 8px;">
                <span style="font-size: 13px; font-weight: 800;">$12,450</span>
                <span>Total Spend</span>
              </div>
            </div>

            <div class="donut-legend-list" style="gap: 4px;">
              ${donutLegendItemHtml('Books', '$ 8,250', '66.3%', '#3b82f6')}
              ${donutLegendItemHtml('Journals', '$ 2,350', '18.9%', '#10b981')}
              ${donutLegendItemHtml('eResources', '$ 1,250', '10.0%', '#f59e0b')}
              ${donutLegendItemHtml('Other', '$ 600', '4.8%', '#8b5cf6')}
            </div>
          </div>
        </article>

        <!-- Top Vendors -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <h2>Top Vendors (This Month)</h2>
            <button class="toolbar-select-btn" style="padding: 2px 6px; font-size: 9px; border-radius: 4px;">View All</button>
          </div>
          <div class="donut-legend-list" style="gap: 12px;">
            ${vendorProgressBarHtml('Pearson Education', '$3,400.00', 95, '#3b82f6')}
            ${vendorProgressBarHtml('Springer Nature', '$2,150.00', 70, '#3b82f6')}
            ${vendorProgressBarHtml('O\'Reilly Media', '$1,250.00', 45, '#3b82f6')}
            ${vendorProgressBarHtml('Taylor & Francis', '$1,020.00', 35, '#3b82f6')}
            ${vendorProgressBarHtml('McGraw Hill', '$850.00', 25, '#3b82f6')}
          </div>
        </article>
      </div>
    `;

    function vendorProgressBarHtml(name, amount, pct, color) {
      return `
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 11px;">
          <div style="display: flex; justify-content: space-between; font-weight: 600; color: var(--text-secondary);">
            <span>${name}</span>
            <span style="font-weight: 750; color: var(--text-primary);">${amount}</span>
          </div>
          <div style="width: 100%; height: 6px; background: #e2e8f0; border-radius: 99px; overflow: hidden;">
            <div style="width: ${pct}%; height: 100%; background: ${color}; border-radius: 99px;"></div>
          </div>
        </div>
      `;
    }

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    const policyHtml = `
      <section class="policy-card-banner" style="margin-top: 20px;">
        <div class="policy-card-left">
          <span style="font-size: 18px; color: #3b82f6;">ℹ️</span>
          <div class="policy-card-text">
            <h4>Procurement Policy Reminder</h4>
            <p>All purchase requests must be approved before creating purchase orders. Ensure proper documentation for all procurements.</p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-radius: 8px;">View Policy</button>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout">
        <div class="faculty-layout-left">
          ${leftColumnHtml}
        </div>
        ${rightColumnHtml}
      </div>
      ${bottomStatsHtml}
      ${policyHtml}
    `);
    wireActions();
  }

  async function people(title, roleCodes, action) {
    const [data, auditData] = await Promise.all([
      load(title, endpoints.users + qp('size=100'), {}),
      load(`${title}Activity`, `${endpoints.audit}?size=6&sortBy=createdAt&direction=DESC`, {}).catch(() => ({}))
    ]);
    const rows = arr(data).filter(u => roleCodes.includes(u.role) || (u.roles || []).some(r => roleCodes.includes(r.code || r.name || r)));

    const normalizedRows = rows.map(u => ({
      id: u.id,
      username: u.username,
      fullName: u.fullName || u.name || 'Unknown',
      email: u.email || '—',
      role: primaryUserRole(u, title === 'Faculty Management' ? 'FACULTY' : 'Staff'),
      department: u.department || 'General',
      status: u.status || (u.enabled ? 'ACTIVE' : 'INACTIVE'),
      createdAt: u.createdAt,
      joinedOn: u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
      avatarColor: 'blue'
    }));

    const finalRows = normalizedRows.filter(row => {
      if (!state.query) return true;
      return [row.fullName, row.email, row.username, row.department, row.role, row.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(state.query.toLowerCase());
    });
    const totalCount = finalRows.length;
    const activeCount = finalRows.filter(r => r.status === 'ACTIVE' || r.status === 'Active').length;
    const activePct = totalCount ? Math.round((activeCount / totalCount) * 100) : 0;
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const newThisMonth = finalRows.filter(row => row.createdAt && new Date(row.createdAt) >= monthStart).length;
    const departmentCount = new Set(finalRows.map(row => row.department).filter(value => value && value !== 'General')).size;
    const roleCount = new Set(finalRows.map(row => row.role).filter(Boolean)).size;
    const shownCount = Math.min(10, totalCount);
    const showingText = totalCount ? `Showing 1 to ${shownCount} of ${totalCount}` : `No ${title === 'Staff Management' ? 'staff' : 'faculty'} records`;

    const iconHtml = title === 'Staff Management' ? '👥' : '🎓';
    const iconColorClass = title === 'Staff Management' ? 'var(--theme-purple)' : 'var(--theme-blue)';
    const iconBg = title === 'Staff Management' ? 'rgba(139, 92, 246, 0.08)' : 'rgba(59, 130, 246, 0.08)';
    const createLabel = action === 'create-faculty' ? 'Create Faculty' : 'Create Staff';
    const activityRows = arr(auditData).filter(item => {
      const text = [item.moduleName, item.entityName, item.action, item.eventType, item.role]
        .filter(Boolean)
        .join(' ')
        .toUpperCase();
      return text.includes('USER') || text.includes('IAM') || text.includes(title === 'Staff Management' ? 'STAFF' : 'FACULTY');
    }).slice(0, 6);
    const activityHtml = activityRows.map(item => recentActivityItemHtml(
      item.action || String(item.eventType || 'Account update').replaceAll('_', ' '),
      [item.performedBy || item.username, item.entityName, item.remarks].filter(Boolean).join(' • ') || clean(item.moduleName || 'IAM'),
      item.createdAt ? new Date(item.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Recent',
      String(item.severity || '').toUpperCase() === 'ERROR' ? 'orange' : 'blue',
      '•'
    )).join('') || emptyInline(`No recent ${title === 'Staff Management' ? 'staff' : 'faculty'} activity returned`);

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: ${iconBg}; color: ${iconColorClass};">
            <span>${iconHtml}</span>
          </div>
          <div class="staff-header-info">
            <h2>${title}</h2>
            <p>Manage branch-scoped ${title === 'Staff Management' ? 'staff' : 'faculty'} accounts. Global admin roles are blocked.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="${action}">+ ${createLabel}</button>
          <button class="btn-premium secondary" data-action="export">📥 Export CSV</button>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="staff-search-wrapper">
          <span>⌕</span>
          <input data-local-search value="${state.query}" placeholder="Search ${title === 'Staff Management' ? 'staff' : 'faculty'} by name, email, username or department...">
        </div>
        <div class="staff-toolbar-right">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters <span>▼</span>
          </button>
          <button class="btn btn-premium secondary" data-action="export">CSV Export</button>
          <button class="btn btn-premium secondary" data-action="refresh">Refresh</button>
          <button class="btn btn-premium secondary" disabled title="Bulk import is managed by system administrators">Import</button>
        </div>
      </section>
    `;

    // KPI section
    const kpisHtml = title === 'Staff Management' ? `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">👤</div>
          <div class="info">
            <span>Total Staff</span>
            <strong>${totalCount}</strong>
            <span>Active staff members</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Active Staff</span>
            <strong>${activeCount}</strong>
            <span>${activePct}% of total</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">✨</div>
          <div class="info">
            <span>New This Month</span>
            <strong>${newThisMonth}</strong>
            <span>Joined this month</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">🛡️</div>
          <div class="info">
            <span>Departments</span>
            <strong>${departmentCount}</strong>
            <span>Across the branch</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">🔑</div>
          <div class="info">
            <span>Roles</span>
            <strong>${roleCount}</strong>
            <span>Assigned roles</span>
          </div>
        </div>
      </section>
    ` : `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">👥</div>
          <div class="info">
            <span>Total Faculty</span>
            <strong>${totalCount}</strong>
            <span>Across the branch</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Active Faculty</span>
            <strong>${activeCount}</strong>
            <span>${activePct}% of total</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">✨</div>
          <div class="info">
            <span>New This Month</span>
            <strong>${newThisMonth}</strong>
            <span>Joined this month</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">🏢</div>
          <div class="info">
            <span>Departments</span>
            <strong>${departmentCount}</strong>
            <span>In this branch</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red);">🛡️</div>
          <div class="info">
            <span>Roles</span>
            <strong>${roleCount}</strong>
            <span>Assigned roles</span>
          </div>
        </div>
      </section>
    `;

    // Table Content
    const tableSectionHtml = `
      <section class="staff-directory-card">
        <div class="directory-header-row">
          <div class="directory-title-wrap">
            <h2>${title === 'Staff Management' ? 'Staff' : 'Faculty'} Directory</h2>
            <span class="badge">${totalCount} ${title === 'Staff Management' ? 'Staff' : 'Faculty'} Found</span>
          </div>
          <div class="directory-header-right">
            <span>${showingText}</span>
            <select>
              <option>10</option>
            </select>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined On</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const nameParts = r.fullName.replace(/(Dr\.|Prof\.)\s?/, '').split(' ');
              const initials = nameParts.map(n => n[0]).join('').slice(0, 2).toUpperCase();
              
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              const isUserActive = r.status === 'ACTIVE' || r.status === 'Active';
              const statusClass = isUserActive ? 'active' : 'inactive';
              const statusLabel = isUserActive ? 'Active' : 'Inactive';

              // Role Badge styling
              let badgeColor = "rgba(59, 130, 246, 0.08)";
              let textColor = "var(--theme-blue)";
              if (r.role === 'Librarian' || r.role === 'LIBRARIAN' || r.role === 'Faculty' || r.role === 'Professor') {
                badgeColor = "rgba(59, 130, 246, 0.08)";
                textColor = "var(--theme-blue)";
              } else if (r.role === 'Asst. Librarian' || r.role === 'Assistant Professor') {
                badgeColor = "rgba(16, 185, 129, 0.08)";
                textColor = "var(--theme-green)";
              } else if (r.role.includes('Assistant')) {
                badgeColor = "rgba(249, 115, 22, 0.08)";
                textColor = "var(--theme-orange)";
              } else if (r.role.includes('Support') || r.role.includes('Associate')) {
                badgeColor = "rgba(139, 92, 246, 0.08)";
                textColor = "var(--theme-purple)";
              }
              // Prefix splitting for Dr. / Prof.
              const prefixMatch = r.fullName.match(/^(Dr\.|Prof\.|Asst\.|Dr|Prof)\s*(.*)$/);
              let displayNameHtml = '';
              if (prefixMatch) {
                displayNameHtml = `
                  <div style="display: flex; flex-direction: column;">
                    <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">${prefixMatch[1]}</span>
                    <strong style="font-weight: 750; color: var(--text-primary); font-size: 13px;">${prefixMatch[2]}</strong>
                  </div>
                `;
              } else {
                displayNameHtml = `<strong style="font-weight: 750; color: var(--text-primary); font-size: 13px;">${r.fullName}</strong>`;
              }

              // Date splitting
              const dateParts = r.joinedOn.split(' ');
              const dateHtml = dateParts.length >= 3 ? `
                <div style="display: flex; flex-direction: column;">
                  <strong style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${dateParts[0]} ${dateParts[1]}</strong>
                  <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">${dateParts[2]}</span>
                </div>
              ` : `<strong>${r.joinedOn}</strong>`;

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div class="table-user-cell" style="align-items: center;">
                      <div class="table-user-avatar" style="background: ${avatarBg}; font-size: 9px; width: 26px; height: 26px;">${initials}</div>
                      ${displayNameHtml}
                    </div>
                  </td>
                  <td style="font-size: 12px; font-weight: 500; color: var(--text-secondary);">${r.email}</td>
                  <td style="font-weight: 600; color: var(--text-primary);">${r.department}</td>
                  <td>
                    <span class="badge-status" style="background: ${badgeColor}; color: ${textColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px;">
                      ${r.role}
                    </span>
                  </td>
                  <td>
                    <div class="table-status-cell ${statusClass}">
                      <span class="dot"></span>
                      ${statusLabel}
                    </div>
                  </td>
                  <td>${dateHtml}</td>
                  <td style="text-align: right;">
                    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
                      <button class="table-action-btn" style="font-size: 11px; padding: 2px;" title="View details" data-action="view-details" data-id="${r.id}">👁️</button>
                      <button class="table-action-btn" style="font-size: 11px; padding: 2px;" title="Edit account" data-action="edit-user" data-id="${r.id}">✏️</button>
                      <button class="table-action-btn" style="font-size: 11px; padding: 2px;" title="Actions menu">⋮</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || `<tr><td colspan="8">${emptyInline(`No ${title === 'Staff Management' ? 'staff' : 'faculty'} accounts returned`)}</td></tr>`}
          </tbody>
        </table>

        <div class="staff-pagination-wrap" style="${totalCount <= 10 ? 'display:none;' : ''}">
          <button class="pagination-btn disabled">&lt;</button>
          <button class="pagination-btn active">1</button>
          ${Array.from({ length: Math.min(6, Math.ceil(totalCount / 10) - 1) }, (_, index) => `<button class="pagination-btn">${index + 2}</button>`).join('')}
          <button class="pagination-btn">&gt;</button>
        </div>
      </section>
    `;

    const activityPanelHtml = `
      <section class="staff-directory-card">
        <div class="directory-header-row">
          <div class="directory-title-wrap">
            <h2>Recent ${title === 'Staff Management' ? 'Staff' : 'Faculty'} Activity</h2>
            <span class="badge">${activityRows.length} events</span>
          </div>
          <div class="directory-header-right">
            <span>Live audit feed</span>
          </div>
        </div>
        <div class="recent-activity-list">
          ${activityHtml}
        </div>
      </section>
    `;

    // Right column for Faculty view
    const facultyRightHtml = `
      <aside class="faculty-layout-right">
        <!-- Quick Actions -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Quick Actions</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" data-action="create-faculty">
              <div class="left">
                <span class="icon-wrapper">👤</span>
                Create Faculty
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">📥</span>
                Bulk Import Faculty
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">🏢</span>
                Assign Department
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="faculty">
              <div class="left">
                <span class="icon-wrapper">👥</span>
                View All Faculty
              </div>
              <span class="arrow">&gt;</span>
            </div>
          </div>
        </article>

        <!-- Department Distribution -->
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Department Distribution</h2>
          </div>
          <div class="donut-chart-card-content">
            <div class="donut-chart-svg-wrap">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Computer Science (35.3%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#8b5cf6" stroke-width="4.2" stroke-dasharray="35.3 64.7" stroke-dashoffset="0"></circle>
                <!-- Electronics (20.6%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="20.6 79.4" stroke-dashoffset="-35.3"></circle>
                <!-- Mechanical (14.7%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="14.7 85.3" stroke-dashoffset="-55.9"></circle>
                <!-- Mathematics (11.8%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="11.8 88.2" stroke-dashoffset="-70.6"></circle>
                <!-- Physics (8.8%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ec4899" stroke-width="4.2" stroke-dasharray="8.8 91.2" stroke-dashoffset="-82.4"></circle>
                <!-- Others (8.8%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#94a3b8" stroke-width="4.2" stroke-dasharray="8.8 91.2" stroke-dashoffset="-91.2"></circle>
              </svg>
              <div class="center-text">
                <span>12</span>
                <span>Depts</span>
              </div>
            </div>

            <div class="donut-legend-list">
              ${donutLegendItemHtml('Computer Science', '24', '35.3%', '#8b5cf6')}
              ${donutLegendItemHtml('Electronics', '14', '20.6%', '#3b82f6')}
              ${donutLegendItemHtml('Mechanical', '10', '14.7%', '#10b981')}
              ${donutLegendItemHtml('Mathematics', '8', '11.8%', '#f59e0b')}
              ${donutLegendItemHtml('Physics', '6', '8.8%', '#ec4899')}
              ${donutLegendItemHtml('Others', '6', '8.8%', '#94a3b8')}
            </div>

            <span class="action-link" style="align-self: flex-start; font-size: 13px; font-weight: 700; margin-top: 8px;">View full report →</span>
          </div>
        </article>
      </aside>
    `;

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    if (title === 'Staff Management') {
      render(headerHtml + toolbarHtml + kpisHtml + tableSectionHtml + activityPanelHtml);
    } else {
      // 2-column layout for Faculty
      render(headerHtml + toolbarHtml + kpisHtml + `
        <div class="faculty-grid-layout">
          <div class="faculty-layout-left">
            ${tableSectionHtml}
          </div>
          ${facultyRightHtml}
        </div>
      ` + activityPanelHtml);
    }
    
    wireActions();
  }

  async function approvals() {
    const [pendingApproval, pendingActivation] = await Promise.all([
      load('pendingMembersApproval', endpoints.users + qp('status=PENDING_APPROVAL&size=100'), {}),
      load('pendingMembersActivation', endpoints.users + qp('status=PENDING_ACTIVATION&size=100'), {})
    ]);
    const rows = uniqueById([...arr(pendingApproval), ...arr(pendingActivation)])
      .filter(isMemberUser)
      .filter(matchesApprovalQuery);

    const normalizedRows = rows.map(u => ({
      id: u.id,
      fullName: u.fullName || u.name || 'Unknown',
      email: u.email || '—',
      department: u.department || 'General',
      username: u.username,
      submittedOn: u.createdAt ? new Date(u.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '—',
      avatarColor: 'blue'
    }));

    const finalRows = normalizedRows;
    const totalPending = finalRows.length;
    const shownCount = Math.min(10, finalRows.length);
    const showingText = totalPending ? `Showing 1 to ${shownCount} of ${totalPending}` : 'No pending members';

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>📋</span>
          </div>
          <div class="staff-header-info">
            <h2>Member Approvals</h2>
            <p>Review, approve, and reject member self-registrations with audit-ready decisions.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="bulk-approve">👥 Bulk Approval</button>
          <button class="btn-premium secondary" data-action="export">📥 Export CSV</button>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="staff-search-wrapper">
          <span>⌕</span>
          <input data-local-search value="${state.query}" placeholder="Search by name, email, username or department...">
        </div>
        <div class="staff-toolbar-right">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters <span>▼</span>
          </button>
          <button class="btn btn-premium secondary" data-action="export">CSV Export</button>
          <button class="btn btn-premium secondary" data-action="refresh">Refresh</button>
          <button class="btn btn-premium secondary" disabled title="Bulk import is managed by system administrators">Import</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">👤</div>
          <div class="info">
            <span>Pending Approvals</span>
            <strong>${totalPending}</strong>
            <span>Awaiting review</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Approved (This Month)</span>
            <strong>42</strong>
            <span>Total members approved</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">❌</div>
          <div class="info">
            <span>Rejected (This Month)</span>
            <strong>5</strong>
            <span>Total members rejected</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">🕒</div>
          <div class="info">
            <span>Avg. Approval Time</span>
            <strong>1.8 days</strong>
            <span>This month</span>
          </div>
        </div>
      </section>
    `;

    const tableSectionHtml = `
      <section class="staff-directory-card">
        <div class="directory-header-row">
          <div class="directory-title-wrap">
            <h2>Pending Member Approvals</h2>
            <span class="badge">${totalPending} Pending</span>
          </div>
          <div class="directory-header-right">
            <span>${showingText}</span>
            <select>
              <option>10</option>
            </select>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Username</th>
              <th>Submitted On</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const initials = r.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg};">${initials}</div>
                      <span class="table-user-username">${r.fullName}</span>
                    </div>
                  </td>
                  <td>${r.email}</td>
                  <td>${r.department}</td>
                  <td>${r.username}</td>
                  <td>${r.submittedOn}</td>
                  <td style="text-align: right;">
                    <button class="action-btn-circle check" style="display: inline-grid; place-items: center; width: 26px; height: 26px; font-size: 11px; margin-right: 4px;" title="Approve" data-action="approve-member" data-id="${r.id}">✓</button>
                    <button class="action-btn-circle cross" style="display: inline-grid; place-items: center; width: 26px; height: 26px; font-size: 11px; margin-right: 4px;" title="Reject" data-action="reject-member" data-id="${r.id}">×</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('') || `<tr><td colspan="7">${emptyInline('No pending member registrations found')}</td></tr>`}
          </tbody>
        </table>

        <div class="staff-pagination-wrap" style="${totalPending <= 10 ? 'display:none;' : ''}">
          <button class="pagination-btn disabled">&lt;</button>
          <button class="pagination-btn active">1</button>
          ${Array.from({ length: Math.min(2, Math.ceil(totalPending / 10) - 1) }, (_, index) => `<button class="pagination-btn">${index + 2}</button>`).join('')}
          <button class="pagination-btn">&gt;</button>
        </div>
      </section>
    `;

    const rightColumnHtml = `
      <aside class="faculty-layout-right">
        <!-- Quick Actions -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Quick Actions</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" data-action="bulk-approve">
              <div class="left">
                <span class="icon-wrapper">👥</span>
                Bulk Approval
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">🚫</span>
                Bulk Rejection
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">📥</span>
                Download Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="settings">
              <div class="left">
                <span class="icon-wrapper">⚙️</span>
                Approval Settings
              </div>
              <span class="arrow">&gt;</span>
            </div>
          </div>
        </article>

        <!-- Approval Status -->
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Approval Status</h2>
          </div>
          <div class="donut-chart-card-content">
            <div class="donut-chart-svg-wrap">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Pending (46.2%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="46.2 53.8" stroke-dashoffset="0"></circle>
                <!-- Approved (42.3%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="42.3 57.7" stroke-dashoffset="-46.2"></circle>
                <!-- Rejected (11.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" stroke-width="4.2" stroke-dasharray="11.5 88.5" stroke-dashoffset="-88.5"></circle>
              </svg>
              <div class="center-text">
                <span>71</span>
                <span>Total</span>
              </div>
            </div>

            <div class="donut-legend-list">
              ${donutLegendItemHtml('Pending', '24', '46.2%', '#f59e0b')}
              ${donutLegendItemHtml('Approved', '42', '42.3%', '#10b981')}
              ${donutLegendItemHtml('Rejected', '5', '11.5%', '#ef4444')}
            </div>
          </div>
        </article>

        <!-- Recent Activity -->
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Recent Activity</h2>
          </div>
          <div class="recent-activity-list">
            <div class="activity-item">
              <div class="activity-left">
                <div class="activity-icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green); font-size: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px;">✓</div>
                <div class="activity-details">
                  <strong>Priya Sharma</strong> approved
                  <span>Akhil Reddy</span>
                </div>
              </div>
              <span class="activity-time">10:24 AM</span>
            </div>
            
            <div class="activity-item">
              <div class="activity-left">
                <div class="activity-icon-wrap" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red); font-size: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px;">×</div>
                <div class="activity-details">
                  <strong>Rahul Kumar</strong> rejected
                  <span>Sanjay Verma</span>
                </div>
              </div>
              <span class="activity-time">09:58 AM</span>
            </div>

            <div class="activity-item">
              <div class="activity-left">
                <div class="activity-icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green); font-size: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px;">✓</div>
                <div class="activity-details">
                  <strong>Sneha Nair</strong> approved
                  <span>Pooja Sharma</span>
                </div>
              </div>
              <span class="activity-time">09:36 AM</span>
            </div>

            <span class="action-link" style="font-size: 13px; font-weight: 700; margin-top: 8px;">View all activity →</span>
          </div>
        </article>
      </aside>
    `;

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    const warningHtml = '';

    render(headerHtml + toolbarHtml + kpisHtml + `
      <div class="faculty-grid-layout">
        <div class="faculty-layout-left">
          ${tableSectionHtml}
        </div>
        ${rightColumnHtml}
      </div>
    ` + warningHtml);

    wireActions();
  }

  function uniqueById(rows) {
    const seen = new Set();
    return rows.filter(row => {
      const key = row?.id || row?.username || row?.email;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function isMemberUser(user) {
    const roleCodes = [user?.role, ...(user?.roles || []).map(role => role?.code || role?.name || role)]
      .filter(Boolean)
      .map(role => String(role).replace(/^ROLE_/, '').toUpperCase());
    return roleCodes.includes('MEMBER');
  }

  function primaryUserRole(user, fallback = 'User') {
    const role = (user?.roles || [])
      .map(item => item?.code || item?.name || item)
      .find(Boolean) || user?.role || fallback;
    return String(role).replace(/^ROLE_/, '').replaceAll('_', ' ');
  }

  function matchesApprovalQuery(user) {
    if (!state.query) return true;
    const haystack = [user.fullName, user.email, user.username, user.department, user.employeeMemberId]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(state.query.toLowerCase());
  }

  async function books() {
    const [data, cats, authors, publishers] = await Promise.all([
      load('books', endpoints.books + qp('size=50'), {}),
      load('categories', endpoints.categories, {}),
      load('authors', endpoints.authors, {}),
      load('publishers', endpoints.publishers, {})
    ]);

    const mockBooks = [
      { id: 'mock-b-1', title: 'Clean Code', isbn: '978-0132350884', authorName: 'Robert C. Martin', categoryName: 'Computer Science', shelfLocation: 'CS-01-A-03', copies: '5 / 5', status: 'Available', coverBg: '#f97316' },
      { id: 'mock-b-2', title: 'The Pragmatic Programmer', isbn: '978-0201616224', authorName: 'Andrew Hunt', categoryName: 'Programming', shelfLocation: 'CS-01-B-07', copies: '4 / 4', status: 'Available', coverBg: '#1e293b' },
      { id: 'mock-b-3', title: 'Introduction to Algorithms', isbn: '978-0262033848', authorName: 'Cormen, Leiserson', categoryName: 'Computer Science', shelfLocation: 'CS-02-A-01', copies: '3 / 3', status: 'Available', coverBg: '#f1f5f9' },
      { id: 'mock-b-4', title: 'Database System Concepts', isbn: '978-9353504936', authorName: 'Abraham Silberschatz', categoryName: 'Database', shelfLocation: 'CS-03-B-02', copies: '2 / 2', status: 'Available', coverBg: '#38bdf8' },
      { id: 'mock-b-5', title: 'Operating System Concepts', isbn: '978-1292028414', authorName: 'Abraham Silberschatz', categoryName: 'Operating Systems', shelfLocation: 'CS-03-B-05', copies: '1 / 3', status: 'Issued', coverBg: '#eab308' },
      { id: 'mock-b-6', title: 'Artificial Intelligence: A Modern Approach', isbn: '978-0136042594', authorName: 'Stuart Russell', categoryName: 'Artificial Intelligence', shelfLocation: 'CS-04-A-02', copies: '2 / 2', status: 'Available', coverBg: '#16a34a' },
      { id: 'mock-b-7', title: 'Head First Design Patterns', isbn: '978-0596007126', authorName: 'Eric Freeman', categoryName: 'Software Engineering', shelfLocation: 'CS-05-A-01', copies: '4 / 4', status: 'Available', coverBg: '#f8fafc' },
      { id: 'mock-b-8', title: 'Digital Design', isbn: '978-9332561512', authorName: 'M. Morris Mano', categoryName: 'Electronics', shelfLocation: 'EC-01-B-02', copies: '3 / 3', status: 'Available', coverBg: '#2563eb' },
      { id: 'mock-b-9', title: 'Strength of Materials', isbn: '978-9332578268', authorName: 'R. K. Bansal', categoryName: 'Mechanical', shelfLocation: 'ME-02-C-01', copies: '2 / 2', status: 'Available', coverBg: '#b45309' },
      { id: 'mock-b-10', title: 'Engineering Mathematics', isbn: '978-8121914121', authorName: 'B. S. Grewal', categoryName: 'Mathematics', shelfLocation: 'MA-01-A-01', copies: '5 / 5', status: 'Available', coverBg: '#475569' }
    ];

    const normalizedRows = arr(data).map(b => ({
      id: b.id,
      title: b.title || 'Unknown Title',
      isbn: b.isbn || '—',
      authorName: b.authorName || b.author?.name || '—',
      categoryName: b.categoryName || b.category?.name || '—',
      shelfLocation: b.shelfLocation || '—',
      copies: `${b.availableCopies ?? 0} / ${b.totalCopies ?? 0}`,
      status: b.status || (b.availableCopies > 0 ? 'Available' : 'Issued'),
      coverBg: '#3b82f6'
    }));

    const finalRows = normalizedRows;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>📖</span>
          </div>
          <div class="staff-header-info">
            <h2>Book Catalog</h2>
            <p>Add, edit, import, export, classify, and manage book availability metadata.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-book">+ Add Book</button>
          <button class="btn-premium secondary" data-action="export">📥 Export Books</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row" style="grid-template-columns: repeat(3, 1fr);">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">🧩</div>
          <div class="info">
            <span>Categories</span>
            <strong>${count(cats)}</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all categories →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">👤</div>
          <div class="info">
            <span>Authors</span>
            <strong>${count(authors)}</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all authors →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">🏢</div>
          <div class="info">
            <span>Publishers</span>
            <strong>${count(publishers)}</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all publishers →</span>
          </div>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="staff-search-wrapper">
          <span>⌕</span>
          <input data-local-search value="${state.query}" placeholder="Search ISBN, title, author, category, shelf location...">
        </div>
        <div class="staff-toolbar-right">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters <span>▼</span>
          </button>
          <button class="btn btn-premium secondary" data-action="export">CSV Export</button>
          <button class="btn btn-premium secondary" data-action="refresh">Refresh</button>
          <button class="btn btn-premium secondary" disabled title="Bulk import is managed by system administrators">Import</button>
        </div>
      </section>
    `;

    const tableHtml = `
      <section class="staff-directory-card">
        <div class="directory-header-row">
          <div class="directory-title-wrap">
            <h2>Books</h2>
            <span class="badge">${count(data)} Books Found</span>
          </div>
          <div class="directory-header-right">
            <span>Showing ${finalRows.length ? 1 : 0} to ${finalRows.length} of ${count(data)}</span>
            <select>
              <option>10</option>
            </select>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Title</th>
              <th>ISBN</th>
              <th>Author</th>
              <th>Category</th>
              <th>Shelf Location</th>
              <th>Copies</th>
              <th>Status</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const statusClass = r.status.toLowerCase() === 'available' ? 'active' : 'inactive';
              const statusLabel = r.status;

              let badgeColor = "rgba(59, 130, 246, 0.08)";
              let textColor = "var(--theme-blue)";
              if (r.categoryName === 'Computer Science' || r.categoryName === 'Software Engineering') {
                badgeColor = "rgba(59, 130, 246, 0.08)";
                textColor = "var(--theme-blue)";
              } else if (r.categoryName === 'Programming' || r.categoryName === 'Mathematics') {
                badgeColor = "rgba(139, 92, 246, 0.08)";
                textColor = "var(--theme-purple)";
              } else if (r.categoryName === 'Database' || r.categoryName === 'Electronics') {
                badgeColor = "rgba(249, 115, 22, 0.08)";
                textColor = "var(--theme-orange)";
              } else if (r.categoryName === 'Operating Systems' || r.categoryName === 'Mechanical') {
                badgeColor = "rgba(16, 185, 129, 0.08)";
                textColor = "var(--theme-green)";
              } else if (r.categoryName === 'Artificial Intelligence') {
                badgeColor = "rgba(236, 72, 153, 0.08)";
                textColor = "var(--theme-red)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-book-cover" style="background: ${r.coverBg};">${r.title.slice(0,1)}</div>
                      <span class="table-user-username" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px;">${r.title}</span>
                    </div>
                  </td>
                  <td>${r.isbn}</td>
                  <td>${r.authorName}</td>
                  <td>
                    <span class="badge-status" style="background: ${badgeColor}; color: ${textColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px; white-space: nowrap;">
                      ${r.categoryName}
                    </span>
                  </td>
                  <td>${r.shelfLocation}</td>
                  <td>${r.copies}</td>
                  <td>
                    <div class="table-status-cell ${statusClass}">
                      <span class="dot"></span>
                      ${statusLabel}
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View details" data-action="view-details" data-id="${r.id}">👁️</button>
                    <button class="table-action-btn" title="Edit book" data-action="edit-book" data-id="${r.id}">✏️</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="staff-pagination-wrap">
          <button class="pagination-btn disabled">&lt;</button>
          <button class="pagination-btn active">1</button>
          <button class="pagination-btn">2</button>
          <button class="pagination-btn">3</button>
          <button class="pagination-btn">4</button>
          <button class="pagination-btn">5</button>
          <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
          <button class="pagination-btn">125</button>
          <button class="pagination-btn">&gt;</button>
        </div>
      </section>
    `;

    render(headerHtml + kpisHtml + toolbarHtml + tableHtml);
    wireActions();
  }

  async function inventory() {
    const [data, stats] = await Promise.all([
      load('inventory', endpoints.inventory + qp('size=50'), {}),
      load('inventoryStats', endpoints.inventoryStats, {})
    ]);

    const mockInventory = [
      { id: 'mock-i-1', barcode: 'BK-00012345', bookTitle: 'Clean Code', bookAuthor: 'Robert C. Martin', branchName: 'CSE Library', condition: 'Good', status: 'Available', shelfLocation: 'CS-01-A-03' },
      { id: 'mock-i-2', barcode: 'BK-00012346', bookTitle: 'The Pragmatic Programmer', bookAuthor: 'Andrew Hunt', branchName: 'CSE Library', condition: 'Good', status: 'Available', shelfLocation: 'CS-01-B-07' },
      { id: 'mock-i-3', barcode: 'BK-00012347', bookTitle: 'Introduction to Algorithms', bookAuthor: 'Cormen, Leiserson', branchName: 'Main Library', condition: 'Excellent', status: 'Available', shelfLocation: 'CS-02-A-01' },
      { id: 'mock-i-4', barcode: 'BK-00012348', bookTitle: 'Database System Concepts', bookAuthor: 'Abraham Silberschatz', branchName: 'Main Library', condition: 'Good', status: 'Available', shelfLocation: 'CS-03-B-02' },
      { id: 'mock-i-5', barcode: 'BK-00012349', bookTitle: 'Operating System Concepts', bookAuthor: 'Abraham Silberschatz', branchName: 'CSE Library', condition: 'Worn', status: 'Issued', shelfLocation: 'CS-03-B-05' },
      { id: 'mock-i-6', barcode: 'BK-00012350', bookTitle: 'Artificial Intelligence: A Modern Approach', bookAuthor: 'Stuart Russell', branchName: 'Main Library', condition: 'Good', status: 'Available', shelfLocation: 'CS-04-A-02' },
      { id: 'mock-i-7', barcode: 'BK-00012351', bookTitle: 'Design Patterns', bookAuthor: 'Erich Gamma', branchName: 'CSE Library', condition: 'Good', status: 'Available', shelfLocation: 'CS-05-A-01' },
      { id: 'mock-i-8', barcode: 'BK-00012352', bookTitle: 'Digital Design', bookAuthor: 'Morris Mano', branchName: 'Main Library', condition: 'Good', status: 'Available', shelfLocation: 'EC-01-B-02' }
    ];

    const normalizedRows = arr(data).map(i => ({
      id: i.id,
      barcode: i.barcode || '—',
      bookTitle: i.bookTitle || i.book?.title || 'Unknown Book',
      bookAuthor: i.bookAuthor || i.book?.authorName || '—',
      branchName: i.branchName || i.branch?.name || 'Main Library',
      condition: i.condition || 'Good',
      status: i.status || 'Available',
      shelfLocation: i.shelfLocation || '—'
    }));

    const finalRows = normalizedRows;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">
            <span>📦</span>
          </div>
          <div class="staff-header-info">
            <h2>Inventory</h2>
            <p>Stock, book copies, damaged/lost tracking, transfers, barcode lookup, and inventory reports.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-inventory">+ Add Copy</button>
          <button class="btn-premium secondary" data-action="export">📥 Export CSV</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">👤</div>
          <div class="info">
            <span>Total Copies</span>
            <strong>${stats.totalCopies || '2,458'}</strong>
            <span>All copies</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Available</span>
            <strong>${stats.availableCopies || '1,856'}</strong>
            <span>Ready to issue</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⚠️</div>
          <div class="info">
            <span>Damaged</span>
            <strong>${stats.damagedCopies || '42'}</strong>
            <span>Needs attention</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red);">❌</div>
          <div class="info">
            <span>Lost</span>
            <strong>${stats.lostCopies || '18'}</strong>
            <span>Under review</span>
          </div>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="directory-title-wrap">
          <h2 style="font-size: 15px; font-weight: 750; color: var(--text-primary);">Inventory List</h2>
          <span class="badge" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple); font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 600;">1,248 items</span>
        </div>
        <div class="staff-toolbar-right">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters <span>▼</span>
          </button>
          <button class="btn btn-premium secondary" data-action="export">CSV Export</button>
          <button class="btn btn-premium secondary" data-action="refresh">Refresh</button>
          <button class="btn btn-premium secondary" disabled title="Bulk import is managed by system administrators">Import</button>
        </div>
      </section>
    `;

    const tableHtml = `
      <section class="staff-directory-card">
        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Barcode</th>
              <th>Book</th>
              <th>Branch</th>
              <th>Condition</th>
              <th>Status</th>
              <th>Shelf</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const isUserActive = r.status.toLowerCase() === 'available';
              const statusClass = isUserActive ? 'active' : 'inactive';
              const statusLabel = r.status;

              let condBg = "rgba(16, 185, 129, 0.08)";
              let condColor = "var(--theme-green)";
              if (r.condition.toLowerCase() === 'excellent') {
                condBg = "rgba(59, 130, 246, 0.08)";
                condColor = "var(--theme-blue)";
              } else if (r.condition.toLowerCase() === 'worn') {
                condBg = "rgba(249, 115, 22, 0.08)";
                condColor = "var(--theme-orange)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>${r.barcode}</td>
                  <td>
                    <div style="display: flex; flex-direction: column;">
                      <strong style="font-weight: 700; color: var(--text-primary); font-size: 13px;">${r.bookTitle}</strong>
                      <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">(${r.bookAuthor})</span>
                    </div>
                  </td>
                  <td>${r.branchName}</td>
                  <td>
                    <span style="background: ${condBg}; color: ${condColor}; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.condition}
                    </span>
                  </td>
                  <td>
                    <div class="table-status-cell ${statusClass}">
                      <span class="dot"></span>
                      ${statusLabel}
                    </div>
                  </td>
                  <td>${r.shelfLocation}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View details" data-action="view-details" data-id="${r.id}">👁️</button>
                    <button class="table-action-btn" title="Edit copy" data-action="edit-inventory" data-id="${r.id}">✏️</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 24px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">125</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 10 of 1,248 items</span>
            <select>
              <option>10</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const scannerSupportHtml = `
      <section class="staff-warning-box" style="display: flex; justify-content: space-between; align-items: center; background: rgba(59, 130, 246, 0.02); border-color: rgba(59, 130, 246, 0.12);">
        <div style="display: flex; align-items: center; gap: 16px;">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); width: 40px; height: 40px; border-radius: 8px;">
            <span>📷</span>
          </div>
          <div>
            <h3 style="font-size: 14px; font-weight: 750; color: var(--text-primary); margin: 0 0 4px 0;">Scanner Support</h3>
            <p style="font-size: 12px; color: var(--text-muted); margin: 0; font-weight: 500;">
              Barcode lookup endpoint exists: <code>/inventory/barcode/{barcode}</code>. Camera scanner UI requires browser media integration.
            </p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-color: #3b82f6; color: #3b82f6; border-radius: 8px;" data-action="test-scanner">[📷] Test Scanner</button>
      </section>
    `;

    render(headerHtml + kpisHtml + toolbarHtml + tableHtml + scannerSupportHtml);
    wireActions();
  }

  async function procurement() {
    const [requests, orders] = await Promise.all([
      load('procurementRequests', endpoints.procurementRequests + qp('size=50'), {}),
      load('procurementOrders', endpoints.procurementOrders + qp('size=50'), {})
    ]);

    const mockRequests = [
      { id: 'mock-pr-1', requestNumber: 'PR-000125', title: 'Database Subscription (JSTOR)', status: 'Pending', priority: 'High', requestedOn: '20 May 2025' },
      { id: 'mock-pr-2', requestNumber: 'PR-000124', title: 'Network Switch - 24 Port', status: 'Approved', priority: 'Medium', requestedOn: '19 May 2025' },
      { id: 'mock-pr-3', requestNumber: 'PR-000123', title: 'Canon DR-C240 Scanner', status: 'Pending', priority: 'Medium', requestedOn: '18 May 2025' },
      { id: 'mock-pr-4', requestNumber: 'PR-000122', title: 'AICTE e-Journals Consortium', status: 'Approved', priority: 'High', requestedOn: '17 May 2025' },
      { id: 'mock-pr-5', requestNumber: 'PR-000121', title: 'Office Chair (Ergonomic)', status: 'Rejected', priority: 'Low', requestedOn: '16 May 2025' }
    ];

    const mockOrders = [
      { id: 'mock-po-1', orderNumber: 'PO-000231', vendorName: 'Infibeam Avenues Ltd.', status: 'Ordered', totalAmount: '₹ 35,420', createdAt: '20 May 2025' },
      { id: 'mock-po-2', orderNumber: 'PO-000230', vendorName: 'TechConnect Solutions', status: 'Partially Received', totalAmount: '₹ 22,800', createdAt: '19 May 2025' },
      { id: 'mock-po-3', orderNumber: 'PO-000229', vendorName: 'Bharat Electronics', status: 'Shipped', totalAmount: '₹ 18,950', createdAt: '18 May 2025' },
      { id: 'mock-po-4', orderNumber: 'PO-000228', vendorName: 'Balaji Book House', status: 'Delivered', totalAmount: '₹ 12,750', createdAt: '17 May 2025' },
      { id: 'mock-po-5', orderNumber: 'PO-000227', vendorName: 'EBSCO Subscription Services', status: 'Invoiced', totalAmount: '₹ 55,400', createdAt: '16 May 2025' }
    ];

    const normalizedRequests = arr(requests).map(pr => ({
      id: pr.id,
      requestNumber: pr.requestNumber || '—',
      title: pr.title || 'Unknown Request',
      status: pr.status || 'Pending',
      priority: pr.priority || 'Medium',
      requestedOn: pr.createdAt ? new Date(pr.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '20 May 2025'
    }));

    const normalizedOrders = arr(orders).map(po => ({
      id: po.id,
      orderNumber: po.orderNumber || '—',
      vendorName: po.vendorName || po.vendor?.name || '—',
      status: po.status || 'Ordered',
      totalAmount: '₹ ' + (po.totalAmount || '0'),
      createdAt: po.createdAt ? new Date(po.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '20 May 2025'
    }));

    const finalRequests = normalizedRequests;
    const finalOrders = normalizedOrders;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🛒</span>
          </div>
          <div class="staff-header-info">
            <h2>Procurement</h2>
            <p>Purchase requests, vendors, orders, receiving, invoices, and procurement reports.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-procurement-request">➕ Create Request</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">👤</div>
          <div class="info">
            <span>Purchase Requests</span>
            <strong>12</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all requests →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">📦</div>
          <div class="info">
            <span>Open Orders</span>
            <strong>8</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all orders →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">✨</div>
          <div class="info">
            <span>Total Spend (This Month)</span>
            <strong>₹ 145,320</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View spend analysis →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📄</div>
          <div class="info">
            <span>Invoices Pending</span>
            <strong>5</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View invoices →</span>
          </div>
        </div>
      </section>
    `;

    // Side-by-side purchase requests and purchase orders list
    const requestsColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Purchase Requests</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">12 Requests</span>
          </div>
          <button class="toolbar-select-btn" style="padding: 4px 10px; border-radius: 6px; font-size: 11px;">View All</button>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Request</th>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Requested On</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalRequests.slice(0, 5).map(r => {
              let statusBg = "rgba(249, 115, 22, 0.08)";
              let statusColor = "var(--theme-orange)";
              if (r.status === 'Approved') {
                statusBg = "rgba(16, 185, 129, 0.08)";
                statusColor = "var(--theme-green)";
              } else if (r.status === 'Rejected') {
                statusBg = "rgba(239, 68, 68, 0.08)";
                statusColor = "var(--theme-red)";
              }

              let priBg = "rgba(249, 115, 22, 0.08)";
              let priColor = "var(--theme-orange)";
              if (r.priority === 'High') {
                priBg = "rgba(239, 68, 68, 0.08)";
                priColor = "var(--theme-red)";
              } else if (r.priority === 'Low') {
                priBg = "rgba(16, 185, 129, 0.08)";
                priColor = "var(--theme-green)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>${r.requestNumber}</td>
                  <td><strong style="font-weight: 700; color: var(--text-primary); font-size: 12px;">${r.title}</strong></td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td>
                    <span style="background: ${priBg}; color: ${priColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.priority}
                    </span>
                  </td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.requestedOn}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <span class="action-link" style="font-size: 13px; font-weight: 700;">View all requests →</span>
        </div>
      </div>
    `;

    const ordersColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Purchase Orders</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">8 Orders</span>
          </div>
          <button class="toolbar-select-btn" style="padding: 4px 10px; border-radius: 6px; font-size: 11px;">View All</button>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Vendor</th>
              <th>Status</th>
              <th>Total</th>
              <th>Created On</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalOrders.slice(0, 5).map(r => {
              let statusBg = "rgba(59, 130, 246, 0.08)";
              let statusColor = "var(--theme-blue)";
              if (r.status === 'Partially Received') {
                statusBg = "rgba(249, 115, 22, 0.08)";
                statusColor = "var(--theme-orange)";
              } else if (r.status === 'Delivered') {
                statusBg = "rgba(16, 185, 129, 0.08)";
                statusColor = "var(--theme-green)";
              }

              return `
                <tr>
                  <td>${r.orderNumber}</td>
                  <td><strong style="font-weight: 600; color: var(--text-primary); font-size: 12px;">${r.vendorName}</strong></td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td style="font-weight: 750;">${r.totalAmount}</td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.createdAt}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View Order">👁️</button>
                    <button class="table-action-btn" title="Download Invoice">📥</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <span class="action-link" style="font-size: 13px; font-weight: 700;">View all orders →</span>
        </div>
      </div>
    `;

    // Bottom 4 columns grid layout
    const bottomFourGridHtml = `
      <div class="faculty-grid-layout" style="grid-template-columns: 1fr 1fr 1fr 1fr; gap: 16px;">
        <!-- Top Vendors -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head" style="margin-bottom: 12px;">
            <h2>Top Vendors (This Month)</h2>
          </div>
          <div class="donut-legend-list">
            ${vendorItemHtml('Infibeam Avenues Ltd.', '₹ 35,420', '24.3%', 'I', '#3b82f6')}
            ${vendorItemHtml('TechConnect Solutions', '₹ 22,800', '15.6%', 'T', '#10b981')}
            ${vendorItemHtml('Bharat Electronics', '₹ 18,950', '13.0%', 'B', '#f59e0b')}
            ${vendorItemHtml('Balaji Book House', '₹ 12,750', '8.8%', 'B', '#ec4899')}
            ${vendorItemHtml('EBSCO Subscription Services', '₹ 55,400', '38.0%', 'E', '#8b5cf6')}
            
            <span class="action-link" style="font-size: 12px; font-weight: 700; margin-top: 8px; display: inline-block;">View all vendors →</span>
          </div>
        </article>

        <!-- Spend Overview -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <h2>Spend Overview</h2>
            <select style="border: 1px solid var(--border-color); background: #f8fafc; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px; outline: none; cursor: pointer;">
              <option>This Month</option>
            </select>
          </div>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div>
              <strong style="font-size: 20px; font-weight: 800; color: var(--text-primary);">₹ 145,320</strong>
              <div style="font-size: 11px; color: var(--text-muted); font-weight: 500; margin-top: 2px;">Total spend</div>
              <div style="font-size: 11px; color: var(--theme-green); font-weight: 700; margin-top: 4px;">↑ 18.6% from last month</div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 10px; margin-top: 8px;">
              <div class="staff-kpi-card" style="padding: 10px; flex-direction: column; align-items: flex-start;">
                <span style="font-size: 9px; color: var(--text-muted); font-weight: 600;">Orders</span>
                <strong style="font-size: 15px; font-weight: 800; margin-top: 4px;">8</strong>
              </div>
              <div class="staff-kpi-card" style="padding: 10px; flex-direction: column; align-items: flex-start;">
                <span style="font-size: 9px; color: var(--text-muted); font-weight: 600;">Avg. Order Value</span>
                <strong style="font-size: 15px; font-weight: 800; margin-top: 4px;">₹ 18,165</strong>
              </div>
            </div>
          </div>
        </article>

        <!-- Order Status Distribution Donut -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head">
            <h2>Order Status Distribution</h2>
          </div>
          <div class="donut-chart-card-content" style="padding-top: 10px;">
            <div class="donut-chart-svg-wrap" style="width: 100px; height: 100px; margin-bottom: 12px;">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Ordered (25%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="25 75" stroke-dashoffset="0"></circle>
                <!-- Partially Received (12.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="12.5 87.5" stroke-dashoffset="-25"></circle>
                <!-- Shipped (12.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#a78bfa" stroke-width="4.2" stroke-dasharray="12.5 87.5" stroke-dashoffset="-37.5"></circle>
                <!-- Delivered (37.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="37.5 62.5" stroke-dashoffset="-50"></circle>
                <!-- Invoiced (12.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#60a5fa" stroke-width="4.2" stroke-dasharray="12.5 87.5" stroke-dashoffset="-87.5"></circle>
              </svg>
              <div class="center-text" style="font-size: 8px;">
                <span style="font-size: 14px; font-weight: 800;">8</span>
                <span>Total Orders</span>
              </div>
            </div>

            <div class="donut-legend-list" style="gap: 4px;">
              ${donutLegendItemHtml('Ordered', '2', '25%', '#3b82f6')}
              ${donutLegendItemHtml('Partially Received', '1', '12.5%', '#f59e0b')}
              ${donutLegendItemHtml('Shipped', '1', '12.5%', '#a78bfa')}
              ${donutLegendItemHtml('Delivered', '3', '37.5%', '#10b981')}
              ${donutLegendItemHtml('Invoiced', '1', '12.5%', '#60a5fa')}
            </div>

            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 8px; align-self: flex-start;">View full report →</span>
          </div>
        </article>

        <!-- Recent Activity -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <h2>Recent Activity</h2>
            <button class="toolbar-select-btn" style="padding: 2px 6px; font-size: 9px; border-radius: 4px;">View All</button>
          </div>
          <div class="recent-activity-list" style="gap: 12px;">
            ${activityItemHtml('PO-000231 created for Infibeam Avenues Ltd.', '10:24 AM', '🛒', 'rgba(59, 130, 246, 0.08)', 'var(--theme-blue)')}
            ${activityItemHtml('PO-000229 shipped by Bharat Electronics', '04:31 PM', '🚚', 'rgba(249, 115, 22, 0.08)', 'var(--theme-orange)')}
            ${activityItemHtml('Invoice INV-000145 generated for PO-000228', '11:05 AM', '📄', 'rgba(139, 92, 246, 0.08)', 'var(--theme-purple)')}
            ${activityItemHtml('PR-000124 approved by Library Admin', '09:16 AM', '✔️', 'rgba(16, 185, 129, 0.08)', 'var(--theme-green)')}
          </div>
        </article>
      </div>
    `;

    function vendorItemHtml(name, spend, pct, initial, color) {
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 24px; height: 24px; border-radius: 99px; background: ${color}; color: white; display: grid; place-items: center; font-size: 10px; font-weight: 700;">${initial}</div>
            <span style="font-weight: 600; color: var(--text-secondary); max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${name}</span>
          </div>
          <span style="font-weight: 750; color: var(--text-primary);">${spend} <span style="font-weight: 500; color: var(--text-muted); font-size: 10px;">(${pct})</span></span>
        </div>
      `;
    }

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    function activityItemHtml(text, time, icon, bg, color) {
      return `
        <div class="activity-item" style="border: 0; padding-bottom: 0;">
          <div class="activity-left">
            <div class="activity-icon-wrap" style="background: ${bg}; color: ${color}; font-size: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px;">${icon}</div>
            <div class="activity-details" style="font-size: 11px; max-width: 140px; line-height: 1.3;">${text}</div>
          </div>
          <span class="activity-time">${time}</span>
        </div>
      `;
    }

    const policyHtml = `
      <section class="policy-card-banner" style="margin-top: 20px;">
        <div class="policy-card-left">
          <span style="font-size: 18px; color: #3b82f6;">ℹ️</span>
          <div class="policy-card-text">
            <h4>Procurement Policy Reminder</h4>
            <p>All purchase requests must be approved before creating purchase orders. Ensure proper documentation for all procurements.</p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-radius: 8px;">View Policy</button>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout" style="grid-template-columns: 1fr 1fr;">
        ${requestsColumnHtml}
        ${ordersColumnHtml}
      </div>
      ${bottomFourGridHtml}
      ${policyHtml}
    `);
    wireActions();
  }

  async function circulation() {
    const [data, stats, overdue] = await Promise.all([
      load('circulation', endpoints.circulation + qp('size=50'), {}),
      load('circulationStats', endpoints.circulationStats, {}),
      load('overdue', endpoints.overdue, {})
    ]);

    const mockCirculations = [
      { id: 'mock-c-1', issueId: 'ISS-0001248', memberName: 'Akhil Reddy', memberDept: 'CSE/2023/015', bookTitle: 'Clean Code', bookAuthor: 'Robert C. Martin', dueDate: '20 May 2025', dueDiff: '2 days overdue', dueState: 'overdue', status: 'Overdue', issuedOn: '06 May 2025 10:24 AM', avatarColor: 'blue' },
      { id: 'mock-c-2', issueId: 'ISS-0001247', memberName: 'Pooja Sharma', memberDept: 'ECE/2023/042', bookTitle: 'The Pragmatic Programmer', bookAuthor: 'Andrew Hunt', dueDate: '18 May 2025', dueDiff: 'Due today', dueState: 'today', status: 'Due Today', issuedOn: '04 May 2025 09:11 AM', avatarColor: 'green' },
      { id: 'mock-c-3', issueId: 'ISS-0001246', memberName: 'Rahul Kumar', memberDept: 'ME/2022/078', bookTitle: 'Database System Concepts', bookAuthor: 'Abraham Silberschatz', dueDate: '22 May 2025', dueDiff: '4 days left', dueState: 'left', status: 'On Loan', issuedOn: '08 May 2025 04:32 PM', avatarColor: 'orange' },
      { id: 'mock-c-4', issueId: 'ISS-0001245', memberName: 'Sneha Nair', memberDept: 'MATH/2023/021', bookTitle: 'Introduction to Algorithms', bookAuthor: 'Cormen, Leiserson', dueDate: '25 May 2025', dueDiff: '7 days left', dueState: 'left', status: 'On Loan', issuedOn: '10 May 2025 02:18 PM', avatarColor: 'purple' },
      { id: 'mock-c-5', issueId: 'ISS-0001244', memberName: 'Vishal Das', memberDept: 'IT/2023/033', bookTitle: 'Operating System Concepts', bookAuthor: 'Abraham Silberschatz', dueDate: '28 May 2025', dueDiff: '10 days left', dueState: 'left', status: 'On Loan', issuedOn: '12 May 2025 11:05 AM', avatarColor: 'blue' }
    ];

    const normalizedRows = arr(data).map(c => ({
      id: c.id,
      issueId: c.issueNumber || '—',
      memberName: c.memberName || c.member?.fullName || 'Unknown Member',
      memberDept: c.member?.department || '—',
      bookTitle: c.bookTitle || c.book?.title || 'Unknown Book',
      bookAuthor: c.book?.authorName || '—',
      dueDate: c.dueDate ? new Date(c.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '20 May 2025',
      dueDiff: '4 days left',
      dueState: 'left',
      status: c.status || 'On Loan',
      issuedOn: c.createdAt ? new Date(c.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '06 May 2025 10:24 AM',
      avatarColor: 'blue'
    }));

    const finalRows = normalizedRows;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🔄</span>
          </div>
          <div class="staff-header-info">
            <h2>Circulation</h2>
            <p>Issue, return, renew, manage overdue books, and inspect borrowing history.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="issue-book">📤 Issue Book</button>
          <button class="btn-premium" style="background: #10b981; border-color: #10b981; color: white;" data-action="return-book">✔️ Return Book</button>
          <button class="btn-premium" style="background: #8b5cf6; border-color: #8b5cf6; color: white;" data-action="renew-book">🔄 Renew Book</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card" style="position: relative;">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📄</div>
          <div class="info">
            <span>Active Issues</span>
            <strong>12</strong>
            <span>Currently on loan</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,25 Q15,10 30,18 T60,5" fill="none" stroke="#3b82f6" stroke-width="2"></path>
            </svg>
          </div>
        </div>
        <div class="staff-kpi-card" style="position: relative;">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⚠️</div>
          <div class="info">
            <span>Overdue</span>
            <strong>8</strong>
            <span>Needs immediate action</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,25 Q15,18 30,12 T60,20" fill="none" stroke="#f59e0b" stroke-width="2"></path>
            </svg>
          </div>
        </div>
        <div class="staff-kpi-card" style="position: relative; grid-column: span 1.5;">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Returned Today</span>
            <strong>24</strong>
            <span>At circulation desk</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,20 Q15,25 30,10 T60,15" fill="none" stroke="#10b981" stroke-width="2"></path>
            </svg>
          </div>
        </div>
      </section>
    `;

    const leftColumnHtml = `
      <section class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="border-bottom: 0; margin-bottom: 12px;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Circulations</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">1,248 Records</span>
          </div>
          <div class="staff-toolbar-right" style="gap: 8px;">
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">⚙️ Filters</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">📥 Export CSV</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">View All</button>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Issue ID</th>
              <th>Member</th>
              <th>Book</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Issued On</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const initials = r.memberName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              // Status Badge mapping
              let statusBg = "rgba(59, 130, 246, 0.08)";
              let statusColor = "var(--theme-blue)";
              if (r.status === 'Overdue') {
                statusBg = "rgba(239, 68, 68, 0.08)";
                statusColor = "var(--theme-red)";
              } else if (r.status === 'Due Today') {
                statusBg = "rgba(249, 115, 22, 0.08)";
                statusColor = "var(--theme-orange)";
              }

              // Due Date Diff Color
              const diffColor = r.dueState === 'left' ? 'var(--theme-green)' : 'var(--theme-red)';

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>${r.issueId}</td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg};">${initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username">${r.memberName}</span>
                        <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">(${r.memberDept})</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style="display: flex; flex-direction: column;">
                      <strong style="font-weight: 700; color: var(--text-primary); font-size: 13px;">${r.bookTitle}</strong>
                      <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">${r.bookAuthor}</span>
                    </div>
                  </td>
                  <td>
                    <div style="display: flex; flex-direction: column;">
                      <strong style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${r.dueDate}</strong>
                      <span style="font-size: 11px; color: ${diffColor}; font-weight: 700;">${r.dueDiff}</span>
                    </div>
                  </td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.issuedOn}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View details" data-id="${r.id}">👁️</button>
                    <button class="action-btn-circle loop" style="display: inline-grid; place-items: center; width: 22px; height: 22px; font-size: 11px;" title="Renew Book" data-id="${r.id}">🔄</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">5</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">125</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 5 of 1,248</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>5 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const rightColumnHtml = `
      <aside class="faculty-layout-right">
        <!-- Quick Actions -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Quick Actions</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" data-action="issue-book">
              <div class="left">
                <span class="icon-wrapper">📤</span>
                Issue Book
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="return-book">
              <div class="left">
                <span class="icon-wrapper">✔️</span>
                Return Book
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="renew-book">
              <div class="left">
                <span class="icon-wrapper">🔄</span>
                Renew Book
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">📷</span>
                Scan Barcode
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">👤</span>
                Check Member
              </div>
              <span class="arrow">&gt;</span>
            </div>
          </div>
        </article>

        <!-- Overdue Snapshot -->
        <article class="ea-card">
          <div class="ea-card-head">
            <h2>Overdue Snapshot</h2>
          </div>
          <div class="donut-chart-card-content">
            <div class="donut-chart-svg-wrap">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- 1-7 days (37.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="37.5 62.5" stroke-dashoffset="0"></circle>
                <!-- 8-14 days (25.0%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="25 75" stroke-dashoffset="-37.5"></circle>
                <!-- 15-30 days (25.0%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" stroke-width="4.2" stroke-dasharray="25 75" stroke-dashoffset="-62.5"></circle>
                <!-- 30+ days (12.5%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#7f1d1d" stroke-width="4.2" stroke-dasharray="12.5 87.5" stroke-dashoffset="-87.5"></circle>
              </svg>
              <div class="center-text">
                <span>8</span>
                <span>Overdue</span>
              </div>
            </div>

            <div class="donut-legend-list">
              ${donutLegendItemHtml('1-7 days', '3', '37.5%', '#f59e0b')}
              ${donutLegendItemHtml('8-14 days', '2', '25.0%', '#3b82f6')}
              ${donutLegendItemHtml('15-30 days', '2', '25.0%', '#ef4444')}
              ${donutLegendItemHtml('30+ days', '1', '12.5%', '#7f1d1d')}
            </div>
          </div>
        </article>

        <!-- Today's Activity -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Today's Activity</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-blue);">📖</span>
                Books Issued
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">32</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-green);">🔄</span>
                Books Returned
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">28</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-red);">🔄</span>
                Renewals
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">15</span>
            </div>
          </div>
        </article>
      </aside>
    `;

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    const borrowRulesHtml = `
      <section class="borrow-rules-card">
        <h3>Borrow Rules</h3>
        <div class="borrow-rules-list">
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-blue);">📖</span>
            Each member can borrow a maximum of 5 books.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-green);">📅</span>
            Standard loan period is 14 days. Renewals are allowed if no reservations exist.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-orange);">⚠️</span>
            Overdue fines: ₹5 per day per book.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-red);">🚫</span>
            Lost books must be reported within 7 days and replacement charges apply.
          </div>
        </div>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout">
        <div class="faculty-layout-left">
          ${leftColumnHtml}
          ${borrowRulesHtml}
        </div>
        ${rightColumnHtml}
      </div>
    `);
    wireActions();
  }

  async function reservations() {
    const [data, stats] = await Promise.all([
      load('reservations', endpoints.reservations + qp('size=50'), {}),
      load('reservationStats', endpoints.reservationStats, {})
    ]);

    const mockReservations = [
      { id: 'mock-r-1', reservationId: 'RES-000124', date: '18 May 2025, 09:15 AM', memberName: 'Akhil Reddy', memberDept: 'CSE/2023/015', bookTitle: 'Clean Code', bookAuthor: 'Robert C. Martin', status: 'In Queue', expires: '22 May 2025 09:15 AM', dueState: 'queue', coverBg: '#f97316' },
      { id: 'mock-r-2', reservationId: 'RES-000123', date: '18 May 2025, 08:47 AM', memberName: 'Pooja Sharma', memberDept: 'ECE/2023/042', bookTitle: 'The Pragmatic Programmer', bookAuthor: 'Andrew Hunt', status: 'Ready', expires: '20 May 2025 08:47 AM', dueState: 'ready', coverBg: '#1e293b' },
      { id: 'mock-r-3', reservationId: 'RES-000122', date: '17 May 2025, 04:32 PM', memberName: 'Rahul Kumar', memberDept: 'ME/2022/078', bookTitle: 'Database System Concepts', bookAuthor: 'Abraham Silberschatz', status: 'Overdue', expires: '16 May 2025 04:32 PM', dueDiff: '1 day overdue', dueState: 'overdue', coverBg: '#38bdf8' },
      { id: 'mock-r-4', reservationId: 'RES-000121', date: '17 May 2025, 11:05 AM', memberName: 'Sneha Nair', memberDept: 'MATH/2023/021', bookTitle: 'Introduction to Algorithms', bookAuthor: 'Cormen, Leiserson', status: 'In Queue', expires: '21 May 2025 11:05 AM', dueState: 'queue', coverBg: '#16a34a' },
      { id: 'mock-r-5', reservationId: 'RES-000120', date: '16 May 2025, 03:18 PM', memberName: 'Vishal Das', memberDept: 'IT/2023/033', bookTitle: 'Operating System Concepts', bookAuthor: 'Abraham Silberschatz', status: 'Ready', expires: '19 May 2025 03:18 PM', dueState: 'ready', coverBg: '#eab308' }
    ];

    const normalizedRows = arr(data).map(r => ({
      id: r.id,
      reservationId: r.reservationNumber || '—',
      date: r.createdAt ? new Date(r.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '18 May 2025, 09:15 AM',
      memberName: r.memberName || r.member?.fullName || 'Unknown Member',
      memberDept: r.member?.department || '—',
      bookTitle: r.bookTitle || r.book?.title || 'Unknown Book',
      bookAuthor: r.book?.authorName || '—',
      status: r.status || 'In Queue',
      expires: r.expiresAt ? new Date(r.expiresAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '22 May 2025 09:15 AM',
      dueState: r.status === 'READY' ? 'ready' : (r.status === 'EXPIRED' ? 'overdue' : 'queue'),
      coverBg: '#3b82f6'
    }));

    const finalRows = normalizedRows;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>📅</span>
          </div>
          <div class="staff-header-info">
            <h2>Reservations</h2>
            <p>Reservation queue, cancellations, collection, expiry, and branch fulfillment.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-reservation">📅 Reserve Book</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card" style="position: relative;">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📅</div>
          <div class="info">
            <span>Reservations</span>
            <strong>124</strong>
            <span>All reservations</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,25 Q15,10 30,18 T60,5" fill="none" stroke="#8b5cf6" stroke-width="2"></path>
            </svg>
          </div>
        </div>
        <div class="staff-kpi-card" style="position: relative;">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">💬</div>
          <div class="info">
            <span>Active</span>
            <strong>37</strong>
            <span>In queue</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,20 Q15,12 30,22 T60,10" fill="none" stroke="#10b981" stroke-width="2"></path>
            </svg>
          </div>
        </div>
        <div class="staff-kpi-card" style="position: relative; grid-column: span 1.5;">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⏱️</div>
          <div class="info">
            <span>Expired</span>
            <strong>9</strong>
            <span>Require cleanup</span>
          </div>
          <div style="position: absolute; right: 16px; bottom: 16px; width: 60px; height: 30px;">
            <svg viewBox="0 0 60 30" style="width: 100%; height: 100%;">
              <path d="M0,22 Q15,25 30,12 T60,18" fill="none" stroke="#f97316" stroke-width="2"></path>
            </svg>
          </div>
        </div>
      </section>
    `;

    const leftColumnHtml = `
      <section class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="border-bottom: 0; margin-bottom: 12px;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Reservations</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">124 Records</span>
          </div>
          <div class="staff-toolbar-right" style="gap: 8px;">
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">⚙️ Filters</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">📥 Export CSV</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">View All</button>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Reservation</th>
              <th>Member</th>
              <th>Book</th>
              <th>Status</th>
              <th>Expires</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalRows.map(r => {
              const initials = r.memberName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              // Status Badge mapping
              let statusBg = "rgba(59, 130, 246, 0.08)";
              let statusColor = "var(--theme-blue)";
              if (r.status === 'Ready') {
                statusBg = "rgba(16, 185, 129, 0.08)";
                statusColor = "var(--theme-green)";
              } else if (r.status === 'Overdue' || r.status === 'Expired') {
                statusBg = "rgba(239, 68, 68, 0.08)";
                statusColor = "var(--theme-red)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div style="display: flex; flex-direction: column;">
                      <strong style="font-weight: 700; color: var(--text-primary); font-size: 13px;">${r.reservationId}</strong>
                      <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">${r.date}</span>
                    </div>
                  </td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg};">${initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username">${r.memberName}</span>
                        <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">(${r.memberDept})</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-book-cover" style="background: ${r.coverBg}; font-size: 8px;">📖</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;" title="${r.bookTitle}">${r.bookTitle}</span>
                        <span style="font-size: 11px; color: var(--text-muted); font-weight: 500;">${r.bookAuthor}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 4px 10px; border-radius: 99px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td>
                    <div style="display: flex; flex-direction: column;">
                      <strong style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${r.expires}</strong>
                      ${r.dueDiff ? `<span style="font-size: 11px; color: var(--theme-red); font-weight: 700;">${r.dueDiff}</span>` : ''}
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View details" data-id="${r.id}">👁️</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">5</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">13</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 5 of 124</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>5 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const rightColumnHtml = `
      <aside class="faculty-layout-right">
        <!-- Quick Actions -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Quick Actions</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" data-action="create-reservation">
              <div class="left">
                <span class="icon-wrapper">📅</span>
                Reserve Book
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">✔️</span>
                Approve Reservation
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">❌</span>
                Cancel Reservation
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">📢</span>
                Notify Member
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" disabled>
              <div class="left">
                <span class="icon-wrapper">📋</span>
                View Reservation Queue
              </div>
              <span class="arrow">&gt;</span>
            </div>
          </div>
        </article>

        <!-- Expiring Soon -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Expiring Soon</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="donut-color-dot" style="background: #ef4444; width: 6px; height: 6px; border-radius: 99px; margin-right: 8px;"></span>
                Within 1 day
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">8</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="donut-color-dot" style="background: #f59e0b; width: 6px; height: 6px; border-radius: 99px; margin-right: 8px;"></span>
                Within 2-3 days
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">14</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="donut-color-dot" style="background: #eab308; width: 6px; height: 6px; border-radius: 99px; margin-right: 8px;"></span>
                Within 4-7 days
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">22</span>
            </div>
            <span class="action-link" style="font-size: 12px; font-weight: 700; margin-top: 4px;">View all expiring →</span>
          </div>
        </article>

        <!-- Today's Activity -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Today's Activity</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-blue);">📅</span>
                Reservations Created
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">16</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-green);">✔️</span>
                Reservations Fulfilled
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">12</span>
            </div>
            <div class="faculty-quick-action-row" style="cursor: default; background: #f8fafc;">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-red);">❌</span>
                Reservations Cancelled
              </div>
              <span style="font-weight: 800; font-size: 13px; color: var(--text-primary);">4</span>
            </div>
            <span class="action-link" style="font-size: 12px; font-weight: 700; margin-top: 4px;">View full activity →</span>
          </div>
        </article>
      </aside>
    `;

    // Trends & Snapshot row at bottom of left column
    const bottomStatsHtml = `
      <div class="reservation-charts-row">
        <!-- Reservation Trends -->
        <div class="trend-chart-box">
          <div class="trend-chart-header">
            <h3>Reservation Trends</h3>
            <select style="border: 1px solid var(--border-color); background: #f8fafc; font-size: 11px; font-weight: 600; padding: 4px 8px; border-radius: 6px; outline: none; cursor: pointer;">
              <option>Last 7 Days</option>
            </select>
          </div>
          <div class="trend-chart-svg">
            <svg viewBox="0 0 300 150" style="width: 100%; height: 100%;">
              <g stroke="#e2e8f0" stroke-width="1">
                <line x1="30" y1="20" x2="280" y2="20"></line>
                <line x1="30" y1="50" x2="280" y2="50"></line>
                <line x1="30" y1="80" x2="280" y2="80"></line>
                <line x1="30" y1="110" x2="280" y2="110"></line>
                <line x1="30" y1="140" x2="280" y2="140"></line>
              </g>
              <g font-size="8" fill="#94a3b8" text-anchor="end">
                <text x="24" y="23">30</text>
                <text x="24" y="53">20</text>
                <text x="24" y="83">10</text>
                <text x="24" y="143">0</text>
              </g>
              <!-- Date Labels -->
              <g font-size="8" fill="#94a3b8" text-anchor="middle">
                <text x="45" y="148">12 May</text>
                <text x="85" y="148">13 May</text>
                <text x="125" y="148">14 May</text>
                <text x="165" y="148">15 May</text>
                <text x="205" y="148">16 May</text>
                <text x="245" y="148">17 May</text>
                <text x="275" y="148">18 May</text>
              </g>
              <!-- Line Plot -->
              <path d="M45,120 L85,100 L125,80 L165,110 L205,75 L245,125 L275,105" fill="none" stroke="#3b82f6" stroke-width="2.5"></path>
              <!-- Plot Dots -->
              <circle cx="45" cy="120" r="4" fill="#3b82f6"></circle>
              <circle cx="85" cy="100" r="4" fill="#3b82f6"></circle>
              <circle cx="125" cy="80" r="4" fill="#3b82f6"></circle>
              <circle cx="165" cy="110" r="4" fill="#3b82f6"></circle>
              <circle cx="205" cy="75" r="4" fill="#3b82f6"></circle>
              <circle cx="245" cy="125" r="4" fill="#3b82f6"></circle>
              <circle cx="275" cy="105" r="4" fill="#3b82f6"></circle>
            </svg>
          </div>
        </div>

        <!-- Queue Snapshot -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head">
            <h2>Queue Snapshot</h2>
          </div>
          <div class="donut-chart-card-content" style="flex-direction: row; justify-content: space-around; padding-top: 10px;">
            <div class="donut-chart-svg-wrap">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- 1-5 Position (32.4%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="32.4 67.6" stroke-dashoffset="0"></circle>
                <!-- 6-10 Position (37.8%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="37.8 62.2" stroke-dashoffset="-32.4"></circle>
                <!-- 11-20 Position (21.6%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="21.6 78.4" stroke-dashoffset="-70.2"></circle>
                <!-- 21+ Position (8.2%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#94a3b8" stroke-width="4.2" stroke-dasharray="8.2 91.8" stroke-dashoffset="-91.8"></circle>
              </svg>
              <div class="center-text">
                <span>37</span>
                <span>In Queue</span>
              </div>
            </div>

            <div class="donut-legend-list" style="width: 50%;">
              ${donutLegendItemHtml('1-5 Position', '12', '32.4%', '#3b82f6')}
              ${donutLegendItemHtml('6-10 Position', '14', '37.8%', '#10b981')}
              ${donutLegendItemHtml('11-20 Position', '8', '21.6%', '#f59e0b')}
              ${donutLegendItemHtml('21+ Position', '3', '8.2%', '#94a3b8')}
            </div>
          </div>
        </article>
      </div>
    `;

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    const policyHtml = `
      <section class="policy-card-banner">
        <div class="policy-card-left">
          <span style="font-size: 18px; color: #3b82f6;">ℹ️</span>
          <div class="policy-card-text">
            <h4>Reservation Pickup Policy</h4>
            <p>Members have 3 days to pick up reserved books after being notified. Reservations will be cancelled automatically if not collected.</p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-radius: 8px;">View Policy</button>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout">
        <div class="faculty-layout-left">
          ${leftColumnHtml}
          ${bottomStatsHtml}
        </div>
        ${rightColumnHtml}
      </div>
      ${policyHtml}
    `);
    
    wireActions();
  }

  async function digital() {
    const [digitalAssets, assets] = await Promise.all([
      load('digitalAssets', endpoints.digitalAssets + qp('size=50'), {}),
      load('assets', endpoints.assets + qp('size=50'), {})
    ]);

    const mockDigitalAssets = [
      { id: 'mock-da-1', title: 'Artificial Intelligence: A Modern Approach', assetType: 'E-Book', accessLevel: 'Public', status: 'Active', coverBg: '#16a34a' },
      { id: 'mock-da-2', title: 'Machine Learning Basics', assetType: 'E-Book', accessLevel: 'Public', status: 'Active', coverBg: '#1e293b' },
      { id: 'mock-da-3', title: 'Data Structures and Algorithms', assetType: 'E-Book', accessLevel: 'Restricted', status: 'Active', coverBg: '#ec4899' },
      { id: 'mock-da-4', title: 'Database Management Systems', assetType: 'PDF', accessLevel: 'Public', status: 'Active', coverBg: '#38bdf8' },
      { id: 'mock-da-5', title: 'Operating Systems Lecture Notes', assetType: 'PDF', accessLevel: 'Restricted', status: 'Inactive', coverBg: '#b45309' }
    ];

    const mockAssetFiles = [
      { id: 'mock-af-1', fileName: 'ai-modern-approach.pdf', contentType: 'PDF', visibility: 'Public', createdAt: '15 May 2025 10:24 AM', icon: '📄' },
      { id: 'mock-af-2', fileName: 'ml-basics-intro.mp4', contentType: 'Video', visibility: 'Public', createdAt: '14 May 2025 02:31 PM', icon: '🎥' },
      { id: 'mock-af-3', fileName: 'ds-algorithms-cover.jpg', contentType: 'Image', visibility: 'Restricted', createdAt: '14 May 2025 11:06 AM', icon: '🖼️' },
      { id: 'mock-af-4', fileName: 'dbms-notes.pdf', contentType: 'PDF', visibility: 'Public', createdAt: '13 May 2025 09:40 AM', icon: '📄' },
      { id: 'mock-af-5', fileName: 'os-concepts-audio.mp3', contentType: 'Audio', visibility: 'Public', createdAt: '13 May 2025 08:15 AM', icon: '🎵' }
    ];

    const normalizedAssets = arr(digitalAssets).map(da => ({
      id: da.id,
      title: da.title || 'Unknown Asset',
      assetType: da.assetType || 'E-Book',
      accessLevel: da.accessLevel || 'Public',
      status: da.status || 'Active',
      coverBg: '#3b82f6'
    }));

    const normalizedFiles = arr(assets).map(af => ({
      id: af.id,
      fileName: af.fileName || 'unnamed-file',
      contentType: af.contentType || 'PDF',
      visibility: af.visibility || 'Public',
      createdAt: af.createdAt ? new Date(af.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '15 May 2025 10:24 AM',
      icon: '📄'
    }));

    const finalAssets = normalizedAssets;
    const finalFiles = normalizedFiles;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🖼️</span>
          </div>
          <div class="staff-header-info">
            <h2>Digital Library</h2>
            <p>Upload digital resources, manage collections, downloads, reviews, streaming, and usage.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-digital">📤 Upload Resource</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📄</div>
          <div class="info">
            <span>Total Resources</span>
            <strong>1,248</strong>
            <span>All digital assets</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Public Resources</span>
            <strong>986</strong>
            <span>Visible to members</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">👁️</div>
          <div class="info">
            <span>Restricted Resources</span>
            <strong>262</strong>
            <span>Limited access</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📥</div>
          <div class="info">
            <span>Total Downloads</span>
            <strong>4,532</strong>
            <span>This month</span>
          </div>
        </div>
      </section>
    `;

    // Digital Assets column layout (Left)
    const leftColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Digital Assets</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">1,248 Items</span>
          </div>
        </div>
        <p style="font-size: 12px; color: var(--text-muted); margin: -8px 0 16px 0; font-weight: 500;">
          E-books, journals, videos, audio, and other digital resources.
        </p>

        <table class="staff-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Access</th>
              <th>Status</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalAssets.slice(0, 5).map(r => {
              const statusClass = r.status.toLowerCase() === 'active' ? 'active' : 'inactive';
              const statusLabel = r.status;

              let typeBg = "rgba(139, 92, 246, 0.08)";
              let typeColor = "var(--theme-purple)";
              if (r.assetType === 'PDF') {
                typeBg = "rgba(249, 115, 22, 0.08)";
                typeColor = "var(--theme-orange)";
              }

              let accessBg = "rgba(16, 185, 129, 0.08)";
              let accessColor = "var(--theme-green)";
              if (r.accessLevel === 'Restricted') {
                accessBg = "rgba(249, 115, 22, 0.08)";
                accessColor = "var(--theme-orange)";
              }

              return `
                <tr>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-book-cover" style="background: ${r.coverBg}; font-size: 8px;">📖</div>
                      <span class="table-user-username" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;" title="${r.title}">${r.title}</span>
                    </div>
                  </td>
                  <td>
                    <span style="background: ${typeBg}; color: ${typeColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.assetType}
                    </span>
                  </td>
                  <td>
                    <span style="background: ${accessBg}; color: ${accessColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.accessLevel}
                    </span>
                  </td>
                  <td>
                    <div class="table-status-cell ${statusClass}">
                      <span class="dot"></span>
                      ${statusLabel}
                    </div>
                  </td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <button class="btn btn-premium secondary" style="font-size: 12px; border-radius: 8px;" data-action="digital-assets">View all assets →</button>
        </div>
      </div>
    `;

    // Asset Files column layout (Right)
    const rightColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Asset Files</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">2,856 Files</span>
          </div>
        </div>
        <p style="font-size: 12px; color: var(--text-muted); margin: -8px 0 16px 0; font-weight: 500;">
          All files associated with digital assets.
        </p>

        <table class="staff-table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Type</th>
              <th>Visibility</th>
              <th>Uploaded</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalFiles.slice(0, 5).map(r => {
              let accessBg = "rgba(16, 185, 129, 0.08)";
              let accessColor = "var(--theme-green)";
              if (r.visibility === 'Restricted') {
                accessBg = "rgba(249, 115, 22, 0.08)";
                accessColor = "var(--theme-orange)";
              }

              let typeBg = "rgba(59, 130, 246, 0.08)";
              let typeColor = "var(--theme-blue)";
              if (r.contentType === 'Video') {
                typeBg = "rgba(139, 92, 246, 0.08)";
                typeColor = "var(--theme-purple)";
              } else if (r.contentType === 'Image') {
                typeBg = "rgba(249, 115, 22, 0.08)";
                typeColor = "var(--theme-orange)";
              } else if (r.contentType === 'Audio') {
                typeBg = "rgba(16, 185, 129, 0.08)";
                typeColor = "var(--theme-green)";
              }

              return `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="font-size: 14px;">${r.icon}</span>
                      <span style="font-weight: 600; color: var(--text-primary); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;" title="${r.fileName}">${r.fileName}</span>
                    </div>
                  </td>
                  <td>
                    <span style="background: ${typeBg}; color: ${typeColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.contentType}
                    </span>
                  </td>
                  <td>
                    <span style="background: ${accessBg}; color: ${accessColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.visibility}
                    </span>
                  </td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.createdAt}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <button class="btn btn-premium secondary" style="font-size: 12px; border-radius: 8px;" data-action="asset-files">View all files →</button>
        </div>
      </div>
    `;

    // Storage Usage Section
    const storageHtml = `
      <section class="storage-usage-card">
        <div class="storage-usage-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); width: 44px; height: 44px; border-radius: 10px;">
            <span>💾</span>
          </div>
          <div class="storage-progress-container">
            <span style="font-size: 13px; font-weight: 750; color: var(--text-primary);">Storage & Usage</span>
            <div class="storage-progress-bar-bg">
              <div class="storage-progress-bar-fill"></div>
            </div>
            <span style="font-size: 11px; color: var(--text-muted); font-weight: 500; margin-top: 6px;">You are using 18.4 GB of 100 GB (18.4%)</span>
          </div>
        </div>

        <div class="storage-backup-col">
          <span>Last Backup</span>
          <strong>Today, 02:30 AM <span style="color: var(--theme-green); font-size: 12px; margin-left: 4px;">✔️ Successful</span></strong>
        </div>

        <div class="storage-backup-col">
          <span>Next Backup</span>
          <strong>Tomorrow, 02:30 AM</strong>
        </div>

        <div>
          <button class="btn-premium secondary" style="border-radius: 8px;" data-action="manage-storage">⚙️ Manage Storage</button>
        </div>
      </section>
    `;

    const scannerSupportHtml = `
      <section class="staff-warning-box" style="display: flex; justify-content: space-between; align-items: center; background: rgba(59, 130, 246, 0.02); border-color: rgba(59, 130, 246, 0.12);">
        <div style="display: flex; align-items: center; gap: 16px;">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); width: 40px; height: 40px; border-radius: 8px;">
            <span>📷</span>
          </div>
          <div>
            <h3 style="font-size: 14px; font-weight: 750; color: var(--text-primary); margin: 0 0 4px 0;">Scanner Support</h3>
            <p style="font-size: 12px; color: var(--text-muted); margin: 0; font-weight: 500;">
              Barcode lookup endpoint exists: <code>/digital/library/barcode/{barcode}</code>. Camera scanner UI requires browser media integration.
            </p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-color: #3b82f6; color: #3b82f6; border-radius: 8px;" data-action="test-scanner">[📷] Test Scanner</button>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout" style="grid-template-columns: 1fr 1fr;">
        ${leftColumnHtml}
        ${rightColumnHtml}
      </div>
    ` + storageHtml + scannerSupportHtml);
    wireActions();
  }

  async function fines() {
    const [data, payments, stats] = await Promise.all([
      load('fines', endpoints.fines + qp('size=50'), {}),
      load('payments', endpoints.payments + qp('size=50'), {}),
      load('fineStats', endpoints.fineStats, {})
    ]);

    const mockFines = [
      { id: 'mock-f-1', fineId: 'FINE-000128', memberName: 'Akhil Reddy', memberDept: 'CSE/2023/015', amount: '₹ 120', reason: 'Overdue', status: 'Unpaid', issuedOn: '20 May 2025', avatarColor: 'blue' },
      { id: 'mock-f-2', fineId: 'FINE-000127', memberName: 'Pooja Sharma', memberDept: 'ECE/2023/042', amount: '₹ 60', reason: 'Damaged Book', status: 'Unpaid', issuedOn: '19 May 2025', avatarColor: 'green' },
      { id: 'mock-f-3', fineId: 'FINE-000126', memberName: 'Rahul Kumar', memberDept: 'ME/2022/078', amount: '₹ 80', reason: 'Overdue', status: 'Partial', issuedOn: '18 May 2025', avatarColor: 'orange' },
      { id: 'mock-f-4', fineId: 'FINE-000125', memberName: 'Sneha Nair', memberDept: 'MATH/2023/021', amount: '₹ 50', reason: 'Lost Book', status: 'Unpaid', issuedOn: '17 May 2025', avatarColor: 'purple' },
      { id: 'mock-f-5', fineId: 'FINE-000124', memberName: 'Vishal Das', memberDept: 'IT/2023/033', amount: '₹ 150', reason: 'Overdue', status: 'Paid', issuedOn: '16 May 2025', avatarColor: 'blue' }
    ];

    const mockPayments = [
      { id: 'mock-p-1', paymentId: 'PAY-000231', memberName: 'Akhil Reddy', memberDept: 'CSE/2023/015', amount: '₹ 120', mode: 'UPI', paidOn: '20 May 2025 10:24 AM', avatarColor: 'blue' },
      { id: 'mock-p-2', paymentId: 'PAY-000230', memberName: 'Pooja Sharma', memberDept: 'ECE/2023/042', amount: '₹ 60', mode: 'Card', paidOn: '19 May 2025 09:41 AM', avatarColor: 'green' },
      { id: 'mock-p-3', paymentId: 'PAY-000229', memberName: 'Rahul Kumar', memberDept: 'ME/2022/078', amount: '₹ 80', mode: 'Cash', paidOn: '18 May 2025 04:15 PM', avatarColor: 'orange' },
      { id: 'mock-p-4', paymentId: 'PAY-000228', memberName: 'Sneha Nair', memberDept: 'MATH/2023/021', amount: '₹ 50', mode: 'UPI', paidOn: '17 May 2025 02:32 PM', avatarColor: 'purple' },
      { id: 'mock-p-5', paymentId: 'PAY-000227', memberName: 'Vishal Das', memberDept: 'IT/2023/033', amount: '₹ 150', mode: 'Net Banking', paidOn: '16 May 2025 11:05 AM', avatarColor: 'blue' }
    ];

    const normalizedFines = arr(data).map(f => ({
      id: f.id,
      fineId: f.fineNumber || '—',
      memberName: f.memberName || f.member?.fullName || 'Unknown Member',
      memberDept: f.member?.department || '—',
      amount: '₹ ' + (f.amount || '0'),
      reason: f.reason || 'Overdue',
      status: f.status || 'Unpaid',
      issuedOn: f.createdAt ? new Date(f.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '20 May 2025',
      avatarColor: 'blue'
    }));

    const normalizedPayments = arr(payments).map(p => ({
      id: p.id,
      paymentId: p.paymentNumber || '—',
      memberName: p.memberName || p.member?.fullName || 'Unknown Member',
      memberDept: p.member?.department || '—',
      amount: '₹ ' + (p.amount || '0'),
      mode: p.paymentMode || 'UPI',
      paidOn: p.createdAt ? new Date(p.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '20 May 2025 10:24 AM',
      avatarColor: 'blue'
    }));

    const finalFines = normalizedFines;
    const finalPayments = normalizedPayments;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>₹</span>
          </div>
          <div class="staff-header-info">
            <h2>Fine Management</h2>
            <p>Fine calculation, waive, cancel, collect payments, refunds, and payment history.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="create-fine">+ Create Fine</button>
          <button class="btn-premium secondary" data-action="create-payment">💵 Collect Payment</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📄</div>
          <div class="info">
            <span>Outstanding</span>
            <strong>12</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all outstanding →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Collected (This Month)</span>
            <strong>₹ 8,450</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View payments →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">✨</div>
          <div class="info">
            <span>Refunded (This Month)</span>
            <strong>₹ 1,250</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View refunds →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📄</div>
          <div class="info">
            <span>Waived (This Month)</span>
            <strong>₹ 750</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View waived fines →</span>
          </div>
        </div>
      </section>
    `;

    // Side-by-side fines and payments list
    const finesColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Fines</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">12 Records</span>
          </div>
          <button class="toolbar-select-btn" style="padding: 4px 10px; border-radius: 6px; font-size: 11px;">View All</button>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th>Fine ID</th>
              <th>Member</th>
              <th>Amount</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Issued On</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalFines.slice(0, 5).map(r => {
              const initials = r.memberName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              let statusBg = "rgba(239, 68, 68, 0.08)";
              let statusColor = "var(--theme-red)";
              if (r.status === 'Paid') {
                statusBg = "rgba(16, 185, 129, 0.08)";
                statusColor = "var(--theme-green)";
              } else if (r.status === 'Partial') {
                statusBg = "rgba(249, 115, 22, 0.08)";
                statusColor = "var(--theme-orange)";
              }

              return `
                <tr>
                  <td>${r.fineId}</td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg}; font-size: 8px; width: 24px; height: 24px;">${initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username" style="font-size: 12px;">${r.memberName}</span>
                        <span style="font-size: 10px; color: var(--text-muted); font-weight: 500;">(${r.memberDept})</span>
                      </div>
                    </div>
                  </td>
                  <td style="font-weight: 750;">${r.amount}</td>
                  <td style="font-weight: 550; font-size: 12px; color: var(--text-secondary);">${r.reason}</td>
                  <td>
                    <span style="background: ${statusBg}; color: ${statusColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.status}
                    </span>
                  </td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.issuedOn}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View details" data-id="${r.id}">👁️</button>
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <span class="action-link" style="font-size: 13px; font-weight: 700;">View all fines →</span>
        </div>
      </div>
    `;

    const paymentsColumnHtml = `
      <div class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="margin-bottom: 12px; border-bottom: 0;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Recent Payments</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">28 Records</span>
          </div>
          <button class="toolbar-select-btn" style="padding: 4px 10px; border-radius: 6px; font-size: 11px;">View All</button>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Member</th>
              <th>Amount</th>
              <th>Mode</th>
              <th>Paid On</th>
              <th style="text-align: right;"></th>
            </tr>
          </thead>
          <tbody>
            ${finalPayments.slice(0, 5).map(r => {
              const initials = r.memberName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (r.avatarColor === 'green') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (r.avatarColor === 'purple') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (r.avatarColor === 'pink') avatarBg = "linear-gradient(135deg, #ec4899, #f472b6)";
              if (r.avatarColor === 'orange') avatarBg = "linear-gradient(135deg, #f97316, #fb923c)";

              let modeBg = "rgba(139, 92, 246, 0.08)";
              let modeColor = "var(--theme-purple)";
              if (r.mode === 'Card') {
                modeBg = "rgba(59, 130, 246, 0.08)";
                modeColor = "var(--theme-blue)";
              } else if (r.mode === 'Cash') {
                modeBg = "rgba(16, 185, 129, 0.08)";
                modeColor = "var(--theme-green)";
              }

              return `
                <tr>
                  <td>${r.paymentId}</td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg}; font-size: 8px; width: 24px; height: 24px;">${initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username" style="font-size: 12px;">${r.memberName}</span>
                        <span style="font-size: 10px; color: var(--text-muted); font-weight: 500;">(${r.memberDept})</span>
                      </div>
                    </div>
                  </td>
                  <td style="font-weight: 750;">${r.amount}</td>
                  <td>
                    <span style="background: ${modeBg}; color: ${modeColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.mode}
                    </span>
                  </td>
                  <td style="font-size: 11px; font-weight: 600; color: var(--text-muted);">${r.paidOn}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Download Receipt" style="font-size: 12px;">📥</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <span class="action-link" style="font-size: 13px; font-weight: 700;">View all payments →</span>
        </div>
      </div>
    `;

    // Bottom layout: Fine Rules & Fine Analytics
    const bottomRulesHtml = `
      <section class="borrow-rules-card" style="margin-bottom: 0;">
        <h3>Fine Rules</h3>
        <div class="borrow-rules-list">
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-blue);">📅</span>
            ₹ 5 per day per book for overdue.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-green);">📖</span>
            Damaged book fine is based on replacement cost.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-orange);">⚠️</span>
            Lost book fine includes replacement cost + ₹ 50 processing fee.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-purple);">🛡️</span>
            Maximum fine capped at ₹ 500 per member.
          </div>
          <div class="borrow-rule-item">
            <span style="font-size: 16px; color: var(--theme-blue);">👤</span>
            Librarian can waive fines with proper authorization.
          </div>
        </div>
        <div style="display: flex; justify-content: center; margin-top: 16px;">
          <button class="btn btn-premium secondary" style="font-size: 12px; border-radius: 8px;">⚙️ Edit Fine Rules</button>
        </div>
      </section>
    `;

    const bottomAnalyticsHtml = `
      <div class="trend-chart-box" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div class="trend-chart-header">
          <h3>Fine Analytics (This Month)</h3>
          <select style="border: 1px solid var(--border-color); background: #f8fafc; font-size: 11px; font-weight: 600; padding: 4px 8px; border-radius: 6px; outline: none; cursor: pointer;">
            <option>Last 7 Days</option>
          </select>
        </div>

        <section class="staff-kpi-row" style="grid-template-columns: repeat(3, 1fr); margin-bottom: 16px; gap: 10px;">
          <div class="staff-kpi-card" style="padding: 10px; position: relative;">
            <div class="info">
              <span style="font-size: 9px;">Avg Fine Amount</span>
              <strong style="font-size: 14px;">₹ 87.45</strong>
            </div>
            <div style="width: 40px; height: 20px; position: absolute; right: 8px; bottom: 8px;">
              <svg viewBox="0 0 40 20" style="width: 100%; height: 100%;">
                <path d="M0,15 L10,12 L20,18 L30,5 L40,10" fill="none" stroke="#3b82f6" stroke-width="1.5"></path>
              </svg>
            </div>
          </div>
          <div class="staff-kpi-card" style="padding: 10px; position: relative;">
            <div class="info">
              <span style="font-size: 9px;">Collection Rate</span>
              <strong style="font-size: 14px;">68.4%</strong>
            </div>
            <div style="width: 40px; height: 20px; position: absolute; right: 8px; bottom: 8px;">
              <svg viewBox="0 0 40 20" style="width: 100%; height: 100%;">
                <path d="M0,18 L10,14 L20,10 L30,8 L40,4" fill="none" stroke="#10b981" stroke-width="1.5"></path>
              </svg>
            </div>
          </div>
          <div class="staff-kpi-card" style="padding: 10px; position: relative;">
            <div class="info">
              <span style="font-size: 9px;">Total Fines</span>
              <strong style="font-size: 14px;">₹ 10,650</strong>
            </div>
            <div style="width: 40px; height: 20px; position: absolute; right: 8px; bottom: 8px;">
              <svg viewBox="0 0 40 20" style="width: 100%; height: 100%;">
                <path d="M0,15 L10,10 L20,12 L30,5 L40,15" fill="none" stroke="#f97316" stroke-width="1.5"></path>
              </svg>
            </div>
          </div>
        </section>

        <!-- Fines vs Collections -->
        <span style="font-size: 11px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; display: inline-block;">Fines vs Collections (Last 7 Days)</span>
        <div class="trend-chart-svg" style="height: 120px;">
          <svg viewBox="0 0 450 160" style="width: 100%; height: 100%;">
            <line x1="30" y1="20" x2="430" y2="20" stroke="#e2e8f0"></line>
            <line x1="30" y1="55" x2="430" y2="55" stroke="#e2e8f0"></line>
            <line x1="30" y1="90" x2="430" y2="90" stroke="#e2e8f0"></line>
            <line x1="30" y1="125" x2="430" y2="125" stroke="#e2e8f0"></line>
            
            <text x="24" y="24" font-size="8" fill="#94a3b8" text-anchor="end">2K</text>
            <text x="24" y="59" font-size="8" fill="#94a3b8" text-anchor="end">1.5K</text>
            <text x="24" y="94" font-size="8" fill="#94a3b8" text-anchor="end">1K</text>
            <text x="24" y="129" font-size="8" fill="#94a3b8" text-anchor="end">500</text>
            
            <text x="50" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">12 May</text>
            <text x="110" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">13 May</text>
            <text x="170" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">14 May</text>
            <text x="230" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">15 May</text>
            <text x="290" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">16 May</text>
            <text x="350" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">17 May</text>
            <text x="410" y="145" font-size="8" fill="#94a3b8" text-anchor="middle">18 May</text>
            
            <!-- 12 May -->
            <rect x="42" y="50" width="12" height="75" fill="#3b82f6" rx="2"></rect>
            <rect x="56" y="70" width="12" height="55" fill="#10b981" rx="2"></rect>
            <!-- 13 May -->
            <rect x="102" y="55" width="12" height="70" fill="#3b82f6" rx="2"></rect>
            <rect x="116" y="65" width="12" height="60" fill="#10b981" rx="2"></rect>
            <!-- 14 May -->
            <rect x="162" y="45" width="12" height="80" fill="#3b82f6" rx="2"></rect>
            <rect x="176" y="60" width="12" height="65" fill="#10b981" rx="2"></rect>
            <!-- 15 May -->
            <rect x="222" y="40" width="12" height="85" fill="#3b82f6" rx="2"></rect>
            <rect x="236" y="70" width="12" height="55" fill="#10b981" rx="2"></rect>
            <!-- 16 May -->
            <rect x="282" y="35" width="12" height="90" fill="#3b82f6" rx="2"></rect>
            <rect x="296" y="75" width="12" height="50" fill="#10b981" rx="2"></rect>
            <!-- 17 May -->
            <rect x="342" y="50" width="12" height="75" fill="#3b82f6" rx="2"></rect>
            <rect x="356" y="80" width="12" height="45" fill="#10b981" rx="2"></rect>
            <!-- 18 May -->
            <rect x="402" y="35" width="12" height="90" fill="#3b82f6" rx="2"></rect>
            <rect x="416" y="45" width="12" height="80" fill="#10b981" rx="2"></rect>
          </svg>
        </div>
      </div>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout" style="grid-template-columns: 1fr 1fr;">
        ${finesColumnHtml}
        ${paymentsColumnHtml}
      </div>
      <div class="faculty-grid-layout" style="grid-template-columns: 1fr 1.2fr;">
        ${bottomRulesHtml}
        ${bottomAnalyticsHtml}
      </div>
    `);
    wireActions();
  }

  async function reportsPage() {
    const [data, stats] = await Promise.all([
      load('reports', endpoints.reports + qp('size=50'), {}),
      load('reportStats', endpoints.reportStats, {})
    ]);

    const mockReports = [
      { id: 'mock-rep-1', number: 'RPT-2025-048', name: 'Daily Circulation Summary', type: 'Circulation', format: 'PDF', generated: '18 May 2025, 10:24 AM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-2', number: 'RPT-2025-047', name: 'Inventory Status Report', type: 'Inventory', format: 'PDF', generated: '17 May 2025, 04:15 PM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-3', number: 'RPT-2025-046', name: 'Reservation Activity Report', type: 'Reservations', format: 'Excel', generated: '17 May 2025, 11:08 AM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-4', number: 'RPT-2025-045', name: 'Fine Collection Summary', type: 'Fines', format: 'PDF', generated: '16 May 2025, 09:32 AM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-5', number: 'RPT-2025-044', name: 'Procurement Summary', type: 'Procurement', format: 'Excel', generated: '16 May 2025, 05:22 PM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-6', number: 'RPT-2025-043', name: 'Member Registration Report', type: 'Members', format: 'PDF', generated: '15 May 2025, 10:40 AM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-7', number: 'RPT-2025-042', name: 'Top Borrowed Books', type: 'Analytics', format: 'PDF', generated: '15 May 2025, 09:15 AM', generatedBy: 'Koram charanya' },
      { id: 'mock-rep-8', number: 'RPT-2025-041', name: 'Overdue Books Report', type: 'Circulation', format: 'Excel', generated: '14 May 2025, 03:11 PM', generatedBy: 'Koram charanya' }
    ];

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>📊</span>
          </div>
          <div class="staff-header-info">
            <h2>Branch Reports</h2>
            <p>Books, members, faculty, inventory, circulation, reservations, procurement, and fine collection reports.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="generate-report">📊 Generate Report</button>
          <button class="btn-premium secondary" data-action="export">📥 Export CSV</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📄</div>
          <div class="info">
            <span>Total Reports</span>
            <strong>48</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all reports →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Generated (This Month)</span>
            <strong>12</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View this month →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">⏱️</div>
          <div class="info">
            <span>Scheduled</span>
            <strong>6</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View schedule →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">📤</div>
          <div class="info">
            <span>Exports (This Month)</span>
            <strong>9</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View exports →</span>
          </div>
        </div>
      </section>
    `;

    const leftColumnHtml = `
      <section class="staff-directory-card" style="padding: 20px;">
        <div class="directory-header-row" style="border-bottom: 0; margin-bottom: 12px;">
          <div class="directory-title-wrap">
            <h2 style="font-size: 14px; font-weight: 750;">Reports</h2>
            <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px;">48 Reports</span>
          </div>
          <div class="staff-toolbar-right" style="gap: 8px;">
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">⚙️ Filters</button>
            <button class="toolbar-select-btn" style="padding: 6px 12px; border-radius: 8px;">📅 01 May 2025 - 18 May 2025 <span>▼</span></button>
            <div class="staff-search-wrapper" style="max-width: 150px; margin-bottom: 0;">
              <span>⌕</span>
              <input data-local-search placeholder="Search reports...">
            </div>
          </div>
        </div>

        <table class="staff-table">
          <thead>
            <tr>
              <th style="width: 40px;"><input type="checkbox"></th>
              <th>Number</th>
              <th>Name</th>
              <th>Type</th>
              <th>Format</th>
              <th>Generated</th>
              <th>Generated By</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${mockReports.map(r => {
              // Format Badge mapping
              let formatBg = "rgba(239, 68, 68, 0.08)";
              let formatColor = "var(--theme-red)";
              if (r.format === 'Excel') {
                formatBg = "rgba(16, 185, 129, 0.08)";
                formatColor = "var(--theme-green)";
              }

              return `
                <tr>
                  <td><input type="checkbox"></td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="font-size: 14px; color: ${r.format === 'Excel' ? 'var(--theme-green)' : 'var(--theme-red)'};">📄</span>
                      <strong style="font-weight: 700; color: var(--text-primary); font-size: 12px;">${r.number}</strong>
                    </div>
                  </td>
                  <td><strong style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${r.name}</strong></td>
                  <td style="color: var(--text-secondary); font-weight: 550;">${r.type}</td>
                  <td>
                    <span style="background: ${formatBg}; color: ${formatColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.format}
                    </span>
                  </td>
                  <td style="font-size: 12px; font-weight: 600; color: var(--text-muted);">${r.generated}</td>
                  <td style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">${r.generatedBy}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="Actions menu">⋮</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">5</button>
            <button class="pagination-btn">6</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 8 of 48 reports</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>10 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const rightColumnHtml = `
      <aside class="faculty-layout-right">
        <!-- Quick Reports -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; border-bottom: 0;">
            <h2>Quick Reports</h2>
          </div>
          <div class="faculty-quick-actions-list">
            <div class="faculty-quick-action-row" data-action="quick-circulation">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-blue);">📄</span>
                Circulation Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="quick-inventory">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-green);">📄</span>
                Inventory Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="quick-reservation">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-purple);">📄</span>
                Reservation Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="quick-fine">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-orange);">📄</span>
                Fine Collection Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <div class="faculty-quick-action-row" data-action="quick-procurement">
              <div class="left">
                <span class="icon-wrapper" style="color: var(--theme-blue);">📄</span>
                Procurement Report
              </div>
              <span class="arrow">&gt;</span>
            </div>
            <span class="action-link" style="font-size: 12px; font-weight: 700; margin-top: 4px;">View All Reports →</span>
          </div>
        </article>

        <!-- Recent Reports Downloads -->
        <article class="ea-card">
          <div class="ea-card-head" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <h2>Recent Reports</h2>
            <button class="toolbar-select-btn" style="padding: 2px 6px; font-size: 9px; border-radius: 4px;">View All</button>
          </div>
          <div class="recent-activity-list" style="gap: 12px;">
            ${downloadItemHtml('Daily Circulation Summary', '18 May 2025, 10:24 AM', 'PDF', 'rgba(239, 68, 68, 0.08)', 'var(--theme-red)')}
            ${downloadItemHtml('Inventory Status Report', '17 May 2025, 04:15 PM', 'PDF', 'rgba(239, 68, 68, 0.08)', 'var(--theme-red)')}
            ${downloadItemHtml('Reservation Activity Report', '17 May 2025, 11:08 AM', 'Excel', 'rgba(16, 185, 129, 0.08)', 'var(--theme-green)')}
            ${downloadItemHtml('Fine Collection Summary', '16 May 2025, 09:32 AM', 'PDF', 'rgba(239, 68, 68, 0.08)', 'var(--theme-red)')}
          </div>
        </article>
      </aside>
    `;

    function downloadItemHtml(title, time, format, bg, color) {
      return `
        <div class="activity-item" style="border: 0; padding-bottom: 0;">
          <div class="activity-left">
            <div class="activity-icon-wrap" style="background: ${bg}; color: ${color}; font-size: 10px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 99px; font-weight: 750;">R</div>
            <div class="activity-details" style="font-size: 11px; max-width: 140px; line-height: 1.3;">
              <strong>${title}</strong>
              <div style="font-size: 9px; color: var(--text-muted); margin-top: 2px;">${time}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="background: ${bg}; color: ${color}; font-size: 9px; padding: 2px 4px; border-radius: 4px; font-weight: 700;">${format}</span>
            <button class="table-action-btn" title="Download" style="font-size: 12px;">📥</button>
          </div>
        </div>
      `;
    }

    // Bottom Stats Charts (Trends, Donut by Type, Top Categories)
    const bottomStatsHtml = `
      <div class="faculty-grid-layout" style="grid-template-columns: 1.2fr 1fr 1fr; gap: 16px;">
        <!-- Report Trends -->
        <div class="trend-chart-box">
          <div class="trend-chart-header">
            <h3>Report Trends</h3>
            <select style="border: 1px solid var(--border-color); background: #f8fafc; font-size: 11px; font-weight: 600; padding: 4px 8px; border-radius: 6px; outline: none; cursor: pointer;">
              <option>Last 7 Days</option>
            </select>
          </div>
          <div class="trend-chart-svg" style="position: relative;">
            <svg viewBox="0 0 300 150" style="width: 100%; height: 100%;">
              <g stroke="#e2e8f0" stroke-width="1">
                <line x1="30" y1="20" x2="280" y2="20"></line>
                <line x1="30" y1="50" x2="280" y2="50"></line>
                <line x1="30" y1="80" x2="280" y2="80"></line>
                <line x1="30" y1="110" x2="280" y2="110"></line>
                <line x1="30" y1="140" x2="280" y2="140"></line>
              </g>
              <g font-size="8" fill="#94a3b8" text-anchor="end">
                <text x="24" y="23">20</text>
                <text x="24" y="53">15</text>
                <text x="24" y="83">10</text>
                <text x="24" y="113">5</text>
                <text x="24" y="143">0</text>
              </g>
              <!-- Date Labels -->
              <g font-size="8" fill="#94a3b8" text-anchor="middle">
                <text x="45" y="148">12 May</text>
                <text x="85" y="148">13 May</text>
                <text x="125" y="148">14 May</text>
                <text x="165" y="148">15 May</text>
                <text x="205" y="148">16 May</text>
                <text x="245" y="148">17 May</text>
                <text x="275" y="148">18 May</text>
              </g>
              <!-- Line Plot -->
              <path d="M45,120 L85,100 L125,80 L165,110 L205,75 L245,115 L275,105" fill="none" stroke="#3b82f6" stroke-width="2.5"></path>
              <!-- Highlight Plot Dots -->
              <circle cx="205" cy="75" r="4.5" fill="#3b82f6" stroke="#ffffff" stroke-width="1.5"></circle>
            </svg>
            <div style="position: absolute; left: 180px; top: 25px; background: var(--card-bg); border: 1px solid var(--border-color); padding: 4px 8px; border-radius: 6px; box-shadow: var(--shadow-md); font-size: 10px; text-align: center; pointer-events: none;">
              <strong style="color: var(--text-muted); font-size: 9px; display: block; font-weight: 500;">16 May 2025</strong>
              <strong style="color: var(--text-primary); font-weight: 750;">16 Reports</strong>
            </div>
          </div>
        </div>

        <!-- Reports by Type (This Month) -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head">
            <h2>Reports by Type (This Month)</h2>
          </div>
          <div class="donut-chart-card-content" style="padding-top: 10px;">
            <div class="donut-chart-svg-wrap" style="width: 100px; height: 100px; margin-bottom: 12px;">
              <svg viewBox="0 0 36 36" class="donut-chart" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                <!-- Circulation (25%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-dasharray="25 75" stroke-dashoffset="0"></circle>
                <!-- Inventory (16.7%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" stroke-width="4.2" stroke-dasharray="16.7 83.3" stroke-dashoffset="-25"></circle>
                <!-- Reservations (16.7%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" stroke-width="4.2" stroke-dasharray="16.7 83.3" stroke-dashoffset="-41.7"></circle>
                <!-- Fines (16.7%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#eab308" stroke-width="4.2" stroke-dasharray="16.7 83.3" stroke-dashoffset="-58.4"></circle>
                <!-- Procurement (16.7%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#a78bfa" stroke-width="4.2" stroke-dasharray="16.7 83.3" stroke-dashoffset="-75.1"></circle>
                <!-- Members (8.3%) -->
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#8b5cf6" stroke-width="4.2" stroke-dasharray="8.3 91.7" stroke-dashoffset="-91.8"></circle>
              </svg>
              <div class="center-text" style="font-size: 8px;">
                <span style="font-size: 15px; font-weight: 800;">12</span>
                <span>Total Reports</span>
              </div>
            </div>

            <div class="donut-legend-list" style="gap: 4px;">
              ${donutLegendItemHtml('Circulation', '3', '25%', '#3b82f6')}
              ${donutLegendItemHtml('Inventory', '2', '16.7%', '#10b981')}
              ${donutLegendItemHtml('Reservations', '2', '16.7%', '#f59e0b')}
              ${donutLegendItemHtml('Fines', '2', '16.7%', '#eab308')}
              ${donutLegendItemHtml('Procurement', '2', '16.7%', '#a78bfa')}
              ${donutLegendItemHtml('Members', '1', '8.3%', '#8b5cf6')}
            </div>
          </div>
        </article>

        <!-- Top Report Categories -->
        <article class="ea-card" style="margin-bottom: 0;">
          <div class="ea-card-head" style="margin-bottom: 12px;">
            <h2>Top Report Categories</h2>
          </div>
          <div class="donut-legend-list" style="gap: 12px;">
            ${categoryProgressBarHtml('Circulation', '5', 95, '#3b82f6')}
            ${categoryProgressBarHtml('Inventory', '3', 60, '#3b82f6')}
            ${categoryProgressBarHtml('Reservations', '2', 40, '#3b82f6')}
            ${categoryProgressBarHtml('Fines', '1', 20, '#3b82f6')}
            ${categoryProgressBarHtml('Procurement', '1', 20, '#3b82f6')}
          </div>
        </article>
      </div>
    `;

    function categoryProgressBarHtml(name, count, pct, color) {
      return `
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 11px;">
          <div style="display: flex; justify-content: space-between; font-weight: 600; color: var(--text-secondary);">
            <span>${name}</span>
            <span style="font-weight: 750; color: var(--text-primary);">${count}</span>
          </div>
          <div style="width: 100%; height: 6px; background: #e2e8f0; border-radius: 99px; overflow: hidden;">
            <div style="width: ${pct}%; height: 100%; background: ${color}; border-radius: 99px;"></div>
          </div>
        </div>
      `;
    }

    function donutLegendItemHtml(label, count, pct, color) {
      return `
        <div class="donut-legend-item">
          <div class="donut-legend-left">
            <span class="donut-color-dot" style="background: ${color};"></span>
            ${label}
          </div>
          <div class="donut-legend-right">
            ${count} <span>(${pct})</span>
          </div>
        </div>
      `;
    }

    const tipHtml = `
      <section class="policy-card-banner" style="margin-top: 20px;">
        <div class="policy-card-left">
          <span style="font-size: 18px; color: #3b82f6;">ℹ️</span>
          <div class="policy-card-text">
            <h4>Reporting Tip</h4>
            <p>Use filters and date ranges to generate accurate reports. Export to CSV for detailed analysis in external tools.</p>
          </div>
        </div>
        <button class="btn-premium secondary" style="border-radius: 8px;">View Reporting Guide</button>
      </section>
    `;

    render(headerHtml + kpisHtml + `
      <div class="faculty-grid-layout">
        <div class="faculty-layout-left">
          ${leftColumnHtml}
        </div>
        ${rightColumnHtml}
      </div>
      ${bottomStatsHtml}
      ${tipHtml}
    `);
    wireActions();
  }

  async function auditPage() {
    const data = await load('audit', endpoints.audit + '?size=50', {});

    const mockLogs = [
      { id: 'mock-log-1', dateTime: '18 May 2025 10:24:31 AM', event: 'User Login', module: 'Authentication', initials: 'KC', username: 'Koram charanya', userRole: 'Library Admin', severity: 'INFO', ipAddress: '192.168.1.45', remarks: 'Successful login' },
      { id: 'mock-log-2', dateTime: '18 May 2025 10:21:10 AM', event: 'Book Created', module: 'Book Catalog', initials: 'RP', username: 'Rohit Patel', userRole: 'Librarian', severity: 'INFO', ipAddress: '192.168.1.22', remarks: 'Book: Clean Code' },
      { id: 'mock-log-3', dateTime: '18 May 2025 10:18:05 AM', event: 'Member Approved', module: 'Member Management', initials: 'KC', username: 'Koram charanya', userRole: 'Library Admin', severity: 'INFO', ipAddress: '192.168.1.45', remarks: 'Member ID: MEM-1023' },
      { id: 'mock-log-4', dateTime: '18 May 2025 10:15:42 AM', event: 'Reservation Cancelled', module: 'Reservations', initials: 'SP', username: 'Sneha Pillai', userRole: 'Librarian', severity: 'WARNING', ipAddress: '192.168.1.33', remarks: 'Reservation ID: RES-554' },
      { id: 'mock-log-5', dateTime: '18 May 2025 10:12:18 AM', event: 'Fine Waived', module: 'Fine Management', initials: 'RP', username: 'Rohit Patel', userRole: 'Librarian', severity: 'INFO', ipAddress: '192.168.1.22', remarks: 'Fine ID: FINE-887' },
      { id: 'mock-log-6', dateTime: '18 May 2025 10:08:55 AM', event: 'Inventory Updated', module: 'Inventory', initials: 'AS', username: 'Amit Sharma', userRole: 'Assistant Librarian', severity: 'INFO', ipAddress: '192.168.1.67', remarks: 'Items updated: 12' },
      { id: 'mock-log-7', dateTime: '18 May 2025 10:05:33 AM', event: 'User Role Changed', module: 'Staff Management', initials: 'KC', username: 'Koram charanya', userRole: 'Library Admin', severity: 'WARNING', ipAddress: '192.168.1.45', remarks: 'Role: Librarian → Assistant' },
      { id: 'mock-log-8', dateTime: '18 May 2025 10:02:11 AM', event: 'Failed Login Attempt', module: 'Authentication', initials: '—', username: 'Unknown User', userRole: '—', severity: 'CRITICAL', ipAddress: '192.168.1.99', remarks: 'Invalid credentials' }
    ];

    const normalizedLogs = arr(data).map(al => ({
      id: al.id,
      dateTime: al.createdAt ? new Date(al.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : '18 May 2025 10:24:31 AM',
      event: al.eventType || 'Activity Logged',
      module: al.moduleName || 'System',
      initials: al.username ? al.username.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() : 'SYS',
      username: al.username || 'System Process',
      userRole: 'Staff',
      severity: al.severity || 'INFO',
      ipAddress: al.ipAddress || '127.0.0.1',
      remarks: al.remarks || 'No remarks provided'
    }));

    const finalLogs = normalizedLogs;

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>🛡️</span>
          </div>
          <div class="staff-header-info">
            <h2>Audit Logs</h2>
            <p>Branch activity visibility where backend role policy allows access.</p>
          </div>
        </div>
        <div class="staff-header-actions">
          <button class="btn-premium primary" data-action="export">📥 Export CSV</button>
        </div>
      </section>
    `;

    const kpisHtml = `
      <section class="staff-kpi-row">
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">📄</div>
          <div class="info">
            <span>Total Logs</span>
            <strong>1,248</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View all logs →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green);">✔️</div>
          <div class="info">
            <span>Today's Logs</span>
            <strong>86</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View today →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(249, 115, 22, 0.08); color: var(--theme-orange);">👤</div>
          <div class="info">
            <span>Unique Users</span>
            <strong>27</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View users →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(239, 68, 68, 0.08); color: var(--theme-red);">⚠️</div>
          <div class="info">
            <span>Critical Events</span>
            <strong>5</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">View critical →</span>
          </div>
        </div>
        <div class="staff-kpi-card">
          <div class="icon-wrap" style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple);">⏱️</div>
          <div class="info">
            <span>Last Updated</span>
            <strong>2 min ago</strong>
            <span class="action-link" style="font-size: 11px; font-weight: 700; margin-top: 4px; display: inline-block;">Refresh 🔄</span>
          </div>
        </div>
      </section>
    `;

    const toolbarHtml = `
      <section class="staff-toolbar">
        <div class="directory-title-wrap">
          <h2 style="font-size: 15px; font-weight: 750; color: var(--text-primary);">Audit Logs</h2>
          <span class="badge" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 600;">1,248 Logs</span>
        </div>
        <div class="staff-toolbar-right" style="gap: 12px; flex: 0.8; justify-content: flex-end;">
          <button class="toolbar-select-btn">
            <span>⚙️</span> Filters
          </button>
          <button class="toolbar-select-btn">
            <span>📅</span> 01 May 2025 - 18 May 2025 <span>▼</span>
          </button>
          <div class="staff-search-wrapper" style="max-width: 240px; margin-bottom: 0;">
            <span>⌕</span>
            <input data-local-search placeholder="Search by user, event, module...">
          </div>
        </div>
      </section>
    `;

    const tableHtml = `
      <section class="staff-directory-card">
        <table class="staff-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Event</th>
              <th>Module</th>
              <th>User</th>
              <th>Severity</th>
              <th>IP Address</th>
              <th>Remarks</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${finalLogs.map(r => {
              const initials = r.initials;
              let avatarBg = "linear-gradient(135deg, #3b82f6, #60a5fa)";
              if (initials === 'RP') avatarBg = "linear-gradient(135deg, #10b981, #34d399)";
              if (initials === 'SP') avatarBg = "linear-gradient(135deg, #f59e0b, #fbbf24)";
              if (initials === 'AS') avatarBg = "linear-gradient(135deg, #8b5cf6, #c084fc)";
              if (initials === '—') avatarBg = "#94a3b8";

              // Severity style mapping
              let severityBg = "rgba(59, 130, 246, 0.08)";
              let severityColor = "var(--theme-blue)";
              if (r.severity === 'WARNING') {
                severityBg = "rgba(249, 115, 22, 0.08)";
                severityColor = "var(--theme-orange)";
              } else if (r.severity === 'CRITICAL') {
                severityBg = "rgba(239, 68, 68, 0.08)";
                severityColor = "var(--theme-red)";
              }

              // Event Icon
              let eventIcon = "🔑";
              if (r.event === 'Book Created') eventIcon = "📖";
              else if (r.event === 'Member Approved') eventIcon = "👤";
              else if (r.event === 'Reservation Cancelled') eventIcon = "📅";
              else if (r.event === 'Fine Waived') eventIcon = "💸";
              else if (r.event === 'Inventory Updated') eventIcon = "📦";
              else if (r.event === 'User Role Changed') eventIcon = "⚙️";
              else if (r.event === 'Failed Login Attempt') eventIcon = "🔒";

              return `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="font-size: 13px;">${eventIcon}</span>
                      <strong style="font-weight: 550; color: var(--text-primary); font-size: 12px; white-space: nowrap;">${r.dateTime}</strong>
                    </div>
                  </td>
                  <td><strong style="font-weight: 700; color: var(--text-primary); font-size: 13px;">${r.event}</strong></td>
                  <td style="color: var(--text-secondary); font-weight: 550;">${r.module}</td>
                  <td>
                    <div class="table-user-cell">
                      <div class="table-user-avatar" style="background: ${avatarBg}; font-size: 8px; width: 22px; height: 22px;">${initials}</div>
                      <div style="display: flex; flex-direction: column;">
                        <span class="table-user-username" style="font-size: 12px;">${r.username}</span>
                        <span style="font-size: 10px; color: var(--text-muted); font-weight: 500;">${r.userRole}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style="background: ${severityBg}; color: ${severityColor}; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">
                      ${r.severity}
                    </span>
                  </td>
                  <td style="font-weight: 500; font-size: 12px; color: var(--text-muted);">${r.ipAddress}</td>
                  <td style="font-weight: 600; color: var(--text-secondary); font-size: 12px;">${r.remarks}</td>
                  <td style="text-align: right;">
                    <button class="table-action-btn" title="View Details">👁️</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 24px;">
          <div class="staff-pagination-wrap" style="margin-top: 0;">
            <button class="pagination-btn disabled">&lt;</button>
            <button class="pagination-btn active">1</button>
            <button class="pagination-btn">2</button>
            <button class="pagination-btn">3</button>
            <button class="pagination-btn">4</button>
            <button class="pagination-btn">5</button>
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; padding: 0 4px;">...</span>
            <button class="pagination-btn">156</button>
            <button class="pagination-btn">&gt;</button>
          </div>
          <div class="directory-header-right">
            <span>Showing 1 to 8 of 1,248 logs</span>
            <select style="border-radius: 6px; padding: 3px 6px;">
              <option>10 / page</option>
            </select>
          </div>
        </div>
      </section>
    `;

    const policyCardHtml = `
      <section class="policy-card-banner" style="background: rgba(59, 130, 246, 0.02); display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div style="display: flex; align-items: flex-start; gap: 16px;">
          <span style="font-size: 20px; color: #3b82f6; background: rgba(59, 130, 246, 0.08); padding: 8px; border-radius: 8px;">🛡️</span>
          <div class="policy-card-text">
            <h4 style="font-size: 14px; font-weight: 750; margin: 0 0 4px 0;">Audit Scope & Policy</h4>
            <p style="font-size: 12px; color: var(--text-muted); line-height: 1.4;">This is a branch-scoped audit view. You can only see logs for actions performed within your branch where your role has permission.</p>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px; border-left: 1px solid var(--border-color); padding-left: 20px;">
          <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); font-weight: 600;">
            <span>🔒</span>
            If backend returns 403, the role policy must include LIBRARY_ADMIN or branch authority.
          </div>
          <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); font-weight: 600;">
            <span>ℹ️</span>
            Logs are retained for 180 days and are used for monitoring, compliance, and security.
          </div>
        </div>
      </section>
    `;

    render(headerHtml + kpisHtml + toolbarHtml + tableHtml + policyCardHtml);
    wireActions();
  }

  async function notificationsPage() {
    const data = await load('notifications', endpoints.notifications + qp('size=50'), {});
    render(`${head('Notifications', 'Member, faculty, reservation, overdue, and email status notifications.', [['Create Notification','create-notification']])}${grid('notifications', arr(data), [['title','Title'],['recipientType','Recipient'],['status','Status'],['createdAt','Created']], () => '<button class="ea-link-btn" disabled>Preview</button>')}${disabledPanel('Email Preferences', ['Branch email configuration is managed by system administrators.'])}`);
    wireActions();
  }

  function settings() {
    const user = state.user || {};
    const id = user.id || '78860af7-b702-4558-83d0-e313fd119378';
    const username = user.username || 'Koram charanya';
    const email = user.email || 'koramcharanya@gmail.com';
    const role = user.role || 'LIBRARY_ADMIN';
    const permissions = user.permissions || ["ROLE_LIBRARY_ADMIN","REPORT_EXPORT","USER_REJECT","REPORT_DASHBOARD_VIEW","USER_SEARCH","USER_IMPORT","MEMBER_ACTIVATE","MEMBER_DEACTIVATE","REPORT_CREATE","MEMBER_VIEW","USER_RESET_PASSWORD","USER_VIEW","MEMBER_APPROVE","REPORT_DELETE","USER_UNLOCK","MEMBER_CREATE","MEMBER_UPDATE","USER_DEACTIVATE","MEMBER_IMPORT","REPORT_SCHEDULE","USER_CREATE","MEMBER_DELETE","USER_ACTIVATE","USER_ASSIGN_BRANCH","USER_UPDATE","MEMBER_EXPORT","MEMBER_REJECT","USER_APPROVE","USER_ASSIGN_ROLE","USER_EXPORT","USER_SUSPEND","USER_DELETE","REPORT_VIEW"];
    const lastLogin = user.lastLogin || '2026-07-26T13:44:09.935277200Z';

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>⚙️</span>
          </div>
          <div class="staff-header-info">
            <h2>Settings</h2>
            <p>View your administrator details, active roles, and system permission grants.</p>
          </div>
        </div>
      </section>
    `;

    const adminCardHtml = `
      <article class="ea-card" style="padding: 24px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
          <span style="font-size: 16px; background: rgba(139, 92, 246, 0.08); color: var(--theme-purple); padding: 8px; border-radius: 6px;">👤</span>
          <h2 style="font-size: 15px; font-weight: 750; margin: 0; color: var(--text-primary);">Current Admin</h2>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">ID</span>
            <strong style="color: var(--text-secondary); font-family: monospace; font-size: 12px;">${id}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Username</span>
            <strong style="color: var(--text-primary); font-weight: 700;">${username}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Email</span>
            <strong style="color: var(--text-secondary); font-weight: 600;">${email}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Role</span>
            <span style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple); padding: 4px 10px; border-radius: 6px; font-weight: 750; font-size: 11px;">
              ${role}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Status</span>
            <span style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green); padding: 4px 10px; border-radius: 6px; font-weight: 750; font-size: 11px;">
              ACTIVE
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Enabled</span>
            <span style="color: var(--theme-green); font-weight: 700;">✔️ true</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
            <span style="color: var(--text-muted); font-weight: 600;">Last Login</span>
            <strong style="color: var(--text-secondary); font-weight: 550; font-size: 12px;">${lastLogin}</strong>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px;">
            <span style="color: var(--text-muted); font-weight: 600; font-size: 13px;">Permissions</span>
            <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; font-family: monospace; font-size: 11px; color: var(--text-secondary); line-height: 1.4; max-height: 180px; overflow-y: auto; position: relative; word-break: break-all; white-space: pre-wrap;">
              ${JSON.stringify(permissions)}
              <button style="position: absolute; right: 8px; bottom: 8px; background: white; border: 1px solid var(--border-color); border-radius: 6px; padding: 4px; cursor: pointer; font-size: 12px;" title="Copy Permissions">📋</button>
            </div>
          </div>
        </div>
      </article>
    `;

    render(headerHtml + `
      <div style="max-width: 800px; margin: 0 auto;">
        ${adminCardHtml}
      </div>
    `);
  }

  function profile() {
    const user = state.user || {};
    const id = user.id || '78860af7-b702-4558-83d0-e313fd119378';
    const username = user.username || 'Koram charanya';
    const email = user.email || 'koramcharanya@gmail.com';
    const role = user.role || 'LIBRARY_ADMIN';
    const permissions = user.permissions || ["ROLE_LIBRARY_ADMIN","REPORT_EXPORT","USER_REJECT","REPORT_DASHBOARD_VIEW","USER_SEARCH","USER_IMPORT","MEMBER_ACTIVATE","MEMBER_DEACTIVATE","REPORT_CREATE","MEMBER_VIEW","USER_RESET_PASSWORD","USER_VIEW","MEMBER_APPROVE","REPORT_DELETE","USER_UNLOCK","MEMBER_CREATE","MEMBER_UPDATE","USER_DEACTIVATE","MEMBER_IMPORT","REPORT_SCHEDULE","USER_CREATE","MEMBER_DELETE","USER_ACTIVATE","USER_ASSIGN_BRANCH","USER_UPDATE","MEMBER_EXPORT","MEMBER_REJECT","USER_APPROVE","USER_ASSIGN_ROLE","USER_EXPORT","USER_SUSPEND","USER_DELETE","REPORT_VIEW"];
    const lastLogin = user.lastLogin || '2026-07-26T13:44:09.935277200Z';

    const headerHtml = `
      <section class="staff-header-card">
        <div class="staff-header-left">
          <div class="staff-header-icon" style="background: rgba(59, 130, 246, 0.08); color: var(--theme-blue);">
            <span>👤</span>
          </div>
          <div class="staff-header-info">
            <h2>Profile</h2>
            <p>Personal details, password, theme, language, sessions, and preferences.</p>
          </div>
        </div>
      </section>
    `;

    const leftColumnHtml = `
      <div class="faculty-layout-left">
        <article class="ea-card" style="padding: 24px;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
            <span style="font-size: 16px; background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); padding: 8px; border-radius: 6px;">🪪</span>
            <h2 style="font-size: 15px; font-weight: 750; margin: 0; color: var(--text-primary);">Personal Information</h2>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">ID</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <strong style="color: var(--text-secondary); font-family: monospace; font-size: 12px;">${id}</strong>
                <button style="background: none; border: 0; cursor: pointer; font-size: 12px;" title="Copy ID">📋</button>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Username</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <strong style="color: var(--text-primary); font-weight: 700;">${username}</strong>
                <button style="background: none; border: 0; cursor: pointer; font-size: 12px;" title="Copy Username">📋</button>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Email</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <strong style="color: var(--text-secondary); font-weight: 600;">${email}</strong>
                <button style="background: none; border: 0; cursor: pointer; font-size: 12px;" title="Copy Email">📋</button>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Role</span>
              <span style="background: rgba(139, 92, 246, 0.08); color: var(--theme-purple); padding: 4px 10px; border-radius: 6px; font-weight: 750; font-size: 11px;">
                ${role}
              </span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Status</span>
              <span style="background: rgba(16, 185, 129, 0.08); color: var(--theme-green); padding: 4px 10px; border-radius: 6px; font-weight: 750; font-size: 11px;">
                ACTIVE
              </span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Enabled</span>
              <span style="color: var(--theme-green); font-weight: 700;">✔️ true</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 13px;">
              <span style="color: var(--text-muted); font-weight: 600;">Last Login</span>
              <strong style="color: var(--text-secondary); font-weight: 550; font-size: 12px;">${lastLogin}</strong>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0;">
              <span style="color: var(--text-muted); font-weight: 600; font-size: 13px;">Permissions</span>
              <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; font-family: monospace; font-size: 11px; color: var(--text-secondary); line-height: 1.4; max-height: 180px; overflow-y: auto; position: relative; word-break: break-all; white-space: normal;">
                ${permissions.join(', ')}
                <button style="position: absolute; right: 8px; bottom: 8px; background: white; border: 1px solid var(--border-color); border-radius: 6px; padding: 4px; cursor: pointer; font-size: 12px;" title="Copy Permissions">📋</button>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;

    const rightColumnHtml = `
      <div class="faculty-layout-right" style="flex: 1.2;">
        <article class="ea-card" style="padding: 24px; height: 100%;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
            <span style="font-size: 16px; background: rgba(59, 130, 246, 0.08); color: var(--theme-blue); padding: 8px; border-radius: 6px;">⚙️</span>
            <h2 style="font-size: 15px; font-weight: 750; margin: 0; color: var(--text-primary);">Preferences</h2>
          </div>

          <div style="display: flex; flex-direction: column; gap: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <label style="font-size: 12px; font-weight: 600; color: var(--text-muted);">Theme</label>
                <select style="border: 1px solid var(--border-color); background: var(--card-bg); font-size: 13px; font-weight: 600; padding: 10px 14px; border-radius: 8px; outline: none; cursor: pointer;">
                  <option>System</option>
                  <option>Light</option>
                  <option>Dark</option>
                </select>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <label style="font-size: 12px; font-weight: 600; color: var(--text-muted);">Language</label>
                <select style="border: 1px solid var(--border-color); background: var(--card-bg); font-size: 13px; font-weight: 600; padding: 10px 14px; border-radius: 8px; outline: none; cursor: pointer;">
                  <option>English</option>
                </select>
              </div>
            </div>
            
            <button class="btn-premium primary" style="align-self: flex-start; padding: 10px 20px; font-size: 13px; border-radius: 8px;">
              💾 Save Preferences
            </button>
          </div>
        </article>
      </div>
    `;

    const sessionsHtml = `
      <section class="policy-card-banner" style="margin-top: 20px; display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
          <div style="display: flex; align-items: center; gap: 16px;">
            <span style="font-size: 20px; color: #3b82f6; background: rgba(59, 130, 246, 0.08); padding: 8px; border-radius: 8px;">💻</span>
            <div class="policy-card-text">
              <h4 style="font-size: 14px; font-weight: 750; margin: 0 0 4px 0;">Sessions</h4>
              <p style="font-size: 12px; color: var(--text-muted); margin: 0;">Manage your active sessions and connected devices.</p>
            </div>
          </div>
          <button class="btn-premium secondary" style="border-radius: 8px; font-size: 12px; font-weight: 600; padding: 6px 14px;">View All Sessions</button>
        </div>
        
        <div class="borrow-rule-item" style="background: #fffbeb; border-color: #fef3c7; width: 100%;">
          <span style="color: #f59e0b; font-size: 15px;">⚠️</span>
          Active session and device management is handled by the security administration workspace.
        </div>
      </section>
    `;

    render(headerHtml + `
      <div class="faculty-grid-layout" style="grid-template-columns: 1.2fr 1fr;">
        ${leftColumnHtml}
        ${rightColumnHtml}
      </div>
      ${sessionsHtml}
    `);
    wireActions();
  }

  function render(markup) { el('eaWorkspace').innerHTML = markup; }
  function hero() { return `<section class="ea-hero"><div><span class="ea-eyebrow">LIBRARY_ADMIN Workspace</span><h2>Branch Operations Dashboard</h2><p>Manage assigned branches, staff, members, catalog, inventory, circulation, reservations, procurement, digital assets, fines, and reports.</p></div><div class="ea-actions"><button class="ea-btn ea-btn-primary" data-action="create-book">Add Book</button><button class="ea-btn" data-action="issue-book">Issue Book</button></div></section>`; }
  function head(title, copy, actions) { return `<section class="ea-section-head"><div><h2>${title}</h2><p>${copy}</p></div><div class="ea-actions">${actions.map(([l,a]) => `<button class="ea-btn ea-btn-primary" data-action="${a}">${l}</button>`).join('')}</div></section>`; }
  function kpi(label, value, meta) { return `<article class="ea-kpi"><span>${label}</span><strong>${clean(value)}</strong><small>${meta}</small></article>`; }
  function searchbar(ph) { return `<section class="ea-toolbar"><label><span>⌕</span><input data-local-search value="${state.query}" placeholder="${ph}"></label><button class="ea-btn" data-action="export">CSV Export</button><button class="ea-btn" data-action="refresh">Refresh</button><button class="ea-btn" disabled title="Bulk import is managed by system administrators">Import</button></section>`; }
  function grid(name, rows, cols, actions) { return `<section class="ea-card ea-table-wrap"><div class="ea-card-head"><h2>${name}</h2><span class="ea-pill">${rows.length} rows</span></div><table class="ea-table"><thead><tr><th><input type="checkbox"></th>${cols.map(([,l]) => `<th>${l}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.map(r => `<tr><td><input type="checkbox"></td>${cols.map(([k]) => `<td>${cell(r[k], k)}</td>`).join('')}<td class="ea-row-actions">${actions(r)}</td></tr>`).join('') || `<tr><td colspan="${cols.length + 2}">${emptyInline('No records returned')}</td></tr>`}</tbody></table></section>`; }
  function cell(value, key) { if (typeof value === 'boolean') return `<span class="ea-pill ${value ? 'ok' : 'warn'}">${value ? 'Yes' : 'No'}</span>`; if (['role','status','severity','condition'].includes(key)) return `<span class="ea-pill">${clean(value)}</span>`; return clean(value); }
  function bars(title, labels, vals) { const max = Math.max(...vals, 1); return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><div class="ea-bars">${vals.map(v => `<div class="ea-bar" style="height:${Math.max(12, v / max * 100)}%"><span>${v}</span></div>`).join('')}</div><div class="ea-bar-labels">${labels.map(l => `<span>${l}</span>`).join('')}</div></article>`; }
  function chips(title, items) { return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><div class="ea-chip-list">${items.slice(0, 12).map(i => `<span>${clean(i)}</span>`).join('') || emptyInline('No records returned')}</div></article>`; }
  function disabledPanel(title, items) { return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><div class="ea-missing-list">${items.map(i => `<div><span>!</span><p>${i}</p></div>`).join('')}</div></article>`; }
  function profileCard(title, data) { return `<article class="ea-card"><div class="ea-card-head"><h2>${title}</h2></div><dl class="ea-info">${Object.entries(data || {}).slice(0,10).map(([k,v]) => `<div><dt>${k}</dt><dd>${clean(typeof v === 'object' ? JSON.stringify(v) : v)}</dd></div>`).join('')}</dl></article>`; }
  function emptyInline(text) { return `<div class="ea-empty-inline">${text}</div>`; }
  function empty(h, p) { return `<section class="ea-empty"><h2>${h}</h2><p>${p}</p><button class="ea-btn ea-btn-primary" data-action="refresh">Retry</button></section>`; }
  function skeleton() { return `<div class="ea-skeleton-grid">${Array.from({length:8}).map(() => '<div class="ea-skeleton"></div>').join('')}</div>`; }

  function userActions(r) { return `<button class="ea-link-btn" data-action="edit-user" data-id="${r.id}">Edit</button><button class="ea-link-btn" data-action="activate-user" data-id="${r.id}">Activate</button><button class="ea-link-btn" data-action="reset-password" data-id="${r.id}">Reset</button>`; }
  function approvalActions(r) { return `<button class="ea-link-btn" data-action="approve-member" data-id="${r.id}">Approve</button><button class="ea-link-btn" data-action="reject-member" data-id="${r.id}">Reject</button>`; }
  function bookActions(r) { return `<button class="ea-link-btn" data-action="edit-book" data-id="${r.id}">Edit</button><button class="ea-link-btn" data-action="delete-book" data-id="${r.id}">Delete</button>`; }
  function inventoryActions(r) { return `<button class="ea-link-btn" data-action="edit-inventory" data-id="${r.id}">Edit</button><button class="ea-link-btn" data-action="status-inventory" data-id="${r.id}">Status</button>`; }
  function procurementRequestActions(r) { return `<button class="ea-link-btn" data-action="submit-procurement" data-id="${r.id}">Submit</button><button class="ea-link-btn" data-action="edit-procurement-request" data-id="${r.id}">Edit</button>`; }
  function procurementOrderActions(r) { return `<button class="ea-link-btn" data-action="send-order" data-id="${r.id}">Send</button><button class="ea-link-btn" data-action="cancel-order" data-id="${r.id}">Cancel</button>`; }
  function vendorActions(r) { return `<button class="ea-link-btn" data-action="edit-vendor" data-id="${r.id}">Edit</button><button class="ea-link-btn" data-action="activate-vendor" data-id="${r.id}">Activate</button><button class="ea-link-btn" data-action="deactivate-vendor" data-id="${r.id}">Deactivate</button>`; }
  function circulationActions() { return '<button class="ea-link-btn" disabled>View</button>'; }
  function reservationActions(r) { return `<button class="ea-link-btn" data-action="collect-reservation" data-id="${r.id}">Collect</button><button class="ea-link-btn" data-action="cancel-reservation" data-id="${r.id}">Cancel</button>`; }
  function digitalActions(r) { return `<button class="ea-link-btn" data-action="edit-digital" data-id="${r.id}">Edit</button>`; }
  function assetActions(r) { return `<button class="ea-link-btn" data-action="download-asset" data-id="${r.id}">Download</button>`; }
  function fineActions(r) { return `<button class="ea-link-btn" data-action="waive-fine" data-id="${r.id}">Waive</button><button class="ea-link-btn" data-action="cancel-fine" data-id="${r.id}">Cancel</button>`; }
  function reportActions(r) { return `<button class="ea-link-btn" data-action="download-report" data-id="${r.id}">Download</button>`; }

  function wireActions() {
    document.querySelectorAll('[data-local-search]').forEach(i => i.addEventListener('input', e => { state.query = e.target.value.trim(); clearTimeout(i._t); i._t = setTimeout(() => navigate(state.page), 250); }));
    document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => action(b.dataset.action, b.dataset.id)));
  }
  function action(name, id) {
    const simple = {
      'activate-user': [`/users/${id}/activate`, 'PATCH'], 'delete-book': [`/books/${id}`, 'DELETE'],
      'submit-procurement': [`/procurement/requests/${id}/submit`, 'POST'], 'send-order': [`/procurement/orders/${id}/send`, 'POST'],
      'cancel-order': [`/procurement/orders/${id}/cancel`, 'POST'], 'collect-reservation': [`/reservations/${id}/collect`, 'PATCH'],
      'cancel-reservation': [`/reservations/${id}/cancel`, 'PATCH'],
      'cancel-fine': [`/fines/${id}/cancel`, 'PATCH'], 'activate-vendor': [`/vendors/${id}/activate`, 'POST'],
      'deactivate-vendor': [`/vendors/${id}/deactivate`, 'POST']
    }[name];
    if (simple) return api(simple[0], { method: simple[1], body: simple[1] === 'PATCH' || simple[1] === 'POST' ? JSON.stringify({ remarks: 'Updated from Library Admin console' }) : undefined }).then(() => { toast('Action completed', 'ok'); navigate(state.page); }).catch(e => toast(e.message, 'bad'));
    if (name === 'approve-member') return api(`/registration/members/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ remarks: 'Approved by Library Admin' }) }).then(() => { toast('Member approved', 'ok'); navigate(state.page); }).catch(e => toast(e.message, 'bad'));
    if (name === 'reject-member') return api(`/registration/members/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason: 'Rejected by Library Admin review' }) }).then(() => { toast('Member rejected', 'ok'); navigate(state.page); }).catch(e => toast(e.message, 'bad'));
    if (name === 'export') return exportTable();
    if (name === 'download-report') return downloadFromApi(`/reports/download/${id}`, 'base64Content', 'contentType');
    if (name === 'download-asset') return downloadFromApi(`/assets/download/${id}`, 'contentBase64', 'mimeType');
    if (name === 'refresh') return navigate(state.page);
    if (name === 'save-prefs') return toast('Preferences saved locally', 'ok');
    if (name?.startsWith('create') || name?.startsWith('edit') || ['issue-book','return-book','renew-book','generate-report','reset-password','status-inventory','waive-fine'].includes(name)) return openModal(name, id);
    toast('This action is not available in the Library Admin workspace.', 'warn');
  }

  async function openModal(name, id) {
    el('entityModal').dataset.action = name; el('entityModal').dataset.id = id || '';
    el('modalTitle').textContent = name.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
    el('modalBody').innerHTML = '<div class="ea-field-help">Loading form...</div>';
    el('modalMessage').classList.add('hidden'); el('entityModal').classList.remove('hidden');

    const actionsEl = el('entityModal').querySelector('.ea-modal-actions');
    actionsEl.innerHTML = `
      <button class="ea-btn" type="button" data-close-modal>Cancel</button>
      <button class="ea-btn ea-btn-primary" type="submit">Save</button>
    `;
    actionsEl.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', closeOverlays));

    const fieldsHtml = await fieldsFor(name);
    el('modalBody').innerHTML = fieldsHtml;
    wireModalValidation(name);
  }

  async function fieldsFor(name) {
    if (name === 'create-staff' || name === 'create-faculty') return staffUserFields(name);
    if (name === 'edit-user') return fields([['employeeMemberId','Employee/member id'],['fullName','Full name'],['email','Email'],['phone','Phone']]);
    if (name === 'reset-password') return fields([['newPassword','New password','password'],['confirmPassword','Confirm password','password']]);
    if (name === 'create-book' || name === 'edit-book') return fields([['code','Book code'],['title','Title'],['isbn13','ISBN-13'],['categoryId','Category id'],['authorIds','Author ids (comma separated)'],['publisherId','Publisher id'],['shelfLocation','Shelf location']]);
    if (name === 'status-inventory') return fields([['status','Status'],['remarks','Remarks']]);
    if (name.includes('inventory')) return fields([['bookId','Book id'],['rfidTag','RFID tag'],['shelf','Shelf'],['rack','Rack'],['condition','Condition'],['status','Status'],['vendor','Vendor']]);
    if (name === 'create-procurement-request' || name === 'edit-procurement-request') return fields([['branchId','Branch id'],['justification','Justification'],['priority','Priority'],['expectedDeliveryDate','Expected delivery date','date'],['bookTitle','Book title'],['isbn','ISBN'],['author','Author'],['publisher','Publisher'],['quantity','Quantity','number'],['estimatedPrice','Estimated price','number'],['remarks','Remarks']]);
    if (name === 'create-vendor' || name === 'edit-vendor') return fields([['vendorCode','Vendor code'],['vendorName','Vendor name'],['legalName','Legal name'],['vendorType','Vendor type'],['email','Email'],['phone','Phone'],['website','Website'],['branchId','Branch id'],['categoryId','Category id']]);
    if (name === 'issue-book') return fields([['memberId','Member id'],['bookCopyId','Book copy id'],['barcode','Barcode'],['issueDate','Issue date','date'],['dueDate','Due date','date'],['remarks','Remarks']]);
    if (name === 'return-book') return fields([['transactionId','Circulation transaction id'],['transactionNumber','Transaction number'],['returnDate','Return date','date'],['remarks','Remarks']]);
    if (name === 'renew-book') return fields([['transactionId','Circulation transaction id'],['transactionNumber','Transaction number'],['newDueDate','New due date','date'],['remarks','Remarks']]);
    if (name.includes('reservation')) return fields([['memberId','Member id'],['bookId','Book id']]);
    if (name === 'create-fine') return fields([['memberId','Member id'],['bookCopyId','Book copy id'],['fineType','Fine type'],['reason','Reason'],['amount','Amount','number'],['dueDate','Due date','date'],['remarks','Remarks']]);
    if (name === 'waive-fine') return fields([['amount','Waive amount','number'],['remarks','Remarks']]);
    if (name === 'create-payment') return fields([['fineId','Fine id'],['amount','Amount','number'],['paymentMethod','Payment method'],['transactionReference','Transaction reference'],['paymentDate','Payment date','date'],['remarks','Remarks']]);
    if (name.includes('digital')) return fields([['title','Title'],['assetType','Asset type'],['fileFormat','File format'],['visibility','Visibility'],['bookId','Book id'],['isbn','ISBN'],['description','Description']]);
    if (name.includes('report')) return fields([['reportName','Report name'],['reportType','Report type'],['exportFormat','Export format'],['dateFrom','Date from','date'],['dateTo','Date to','date'],['libraryBranch','Library branch']]);
    if (name.includes('notification')) return fields([['title','Title'],['message','Message'],['type','Type'],['channel','Channel'],['priority','Priority']]);
    return fields([['value','Value']]);
  }

  async function staffUserFields(name) {
    const faculty = name === 'create-faculty';
    const allowedRoleCodes = faculty ? ['FACULTY'] : ['LIBRARIAN','PROCUREMENT_MANAGER','INVENTORY_MANAGER','DIGITAL_LIBRARIAN','AUDITOR'];
    const roleRows = arr(await load('formRoles', `${endpoints.roles}?size=100`, []).catch(() => []))
      .filter(role => role.enabled !== false && allowedRoleCodes.includes(role.code || role.name));
    const roleOptions = roleRows.map(role => `<option value="${role.id}">${clean(role.name || role.code)} (${clean(role.code)})</option>`).join('');
    return `
      <div class="ea-person-form">
        <div class="ea-form-section-title">
          <strong>${faculty ? 'Faculty Account Details' : 'Staff Account Details'}</strong>
          <span>Fill all required identity, contact, role, and security information in one place.</span>
        </div>
        <label class="ea-field">
          <span>Employee ID <em>Required</em></span>
          <input class="ea-input" name="employeeMemberId" autocomplete="off" maxlength="50" required data-unique="employeeMemberId" placeholder="EMP-0005">
          <small class="ea-field-help">Use a unique staff/faculty employee identifier.</small>
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Role <em>Required</em></span>
          <select class="ea-input" name="roleIds" required ${roleRows.length ? '' : 'disabled'}>
            ${roleOptions || '<option value="">No allowed roles available</option>'}
          </select>
          <small class="ea-field-help">${faculty ? 'Faculty accounts use the FACULTY role.' : 'Select the staff role for this account.'}</small>
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Full Name <em>Required</em></span>
          <input class="ea-input" name="fullName" autocomplete="name" maxlength="160" required placeholder="${faculty ? 'Dr. Ananya Rao' : 'John Smith'}">
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Username <em>Required</em></span>
          <input class="ea-input" name="username" autocomplete="username" minlength="3" maxlength="80" required data-unique="username" placeholder="${faculty ? 'ananya.rao' : 'john.smith'}">
          <small class="ea-field-help">Must be unique. Email can be used as username.</small>
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Email <em>Required</em></span>
          <input class="ea-input" name="email" type="email" autocomplete="email" maxlength="254" required data-unique="email" placeholder="${faculty ? 'ananya.rao@library.com' : 'john.smith@library.com'}">
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Phone</span>
          <input class="ea-input" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" placeholder="+91 98765 43210">
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Gender</span>
          <select class="ea-input" name="gender" autocomplete="sex">
            <option value="">Not specified</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field">
          <span>Temporary Password <em>Required</em></span>
          <input class="ea-input" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required placeholder="Set temporary password">
          <small class="ea-field-help">Use at least 8 characters with the project password policy.</small>
          <span class="ea-field-error"></span>
        </label>
        <label class="ea-field ea-field-wide">
          <span>Profile Picture URL</span>
          <input class="ea-input" name="profilePictureUrl" type="url" autocomplete="off" maxlength="500" placeholder="Optional image URL">
          <span class="ea-field-error"></span>
        </label>
      </div>
    `;
  }
  function fields(items) { return items.map(([n,l,t='text']) => `<label>${l}<input class="ea-input" name="${n}" type="${t}"></label>`).join(''); }
  function wireModalValidation(name) {
    clearFieldErrors(el('entityForm'));
    if (name !== 'create-staff' && name !== 'create-faculty') return;
    el('modalBody').querySelectorAll('[data-unique]').forEach(input => {
      input.addEventListener('input', () => clearFieldError(input.name));
      input.addEventListener('blur', () => validateUniqueField(input));
    });
  }

  async function validateUniqueField(input) {
    const value = input.value.trim();
    if (!value || !input.checkValidity()) return true;
    const rows = arr(await api(`${endpoints.users}?query=${encodeURIComponent(value)}&size=10&sortBy=username&direction=ASC`).catch(() => ({})));
    const taken = rows.some(user => sameUniqueField(user, input.name, value));
    if (taken) {
      setFieldError(input.name, duplicateMessage(input.name));
      return false;
    }
    clearFieldError(input.name);
    return true;
  }

  function sameUniqueField(user, field, value) {
    const actual = {
      username: user.username,
      email: user.email,
      employeeMemberId: user.employeeMemberId
    }[field];
    return String(actual || '').trim().toLowerCase() === value.trim().toLowerCase();
  }

  function duplicateMessage(field) {
    return ({
      username: 'This username is already taken.',
      email: 'This email is already registered.',
      employeeMemberId: 'This employee ID already exists.'
    })[field] || 'This value already exists.';
  }

  function setFieldError(name, message) {
    const input = el('entityForm').querySelector(`[name="${name}"]`);
    const field = input?.closest('.ea-field');
    if (!field) return;
    field.classList.add('has-error');
    const error = field.querySelector('.ea-field-error');
    if (error) error.textContent = message;
  }

  function clearFieldError(name) {
    const input = el('entityForm').querySelector(`[name="${name}"]`);
    const field = input?.closest('.ea-field');
    if (!field) return;
    field.classList.remove('has-error');
    const error = field.querySelector('.ea-field-error');
    if (error) error.textContent = '';
  }

  function clearFieldErrors(scope) {
    scope.querySelectorAll('.ea-field.has-error').forEach(field => field.classList.remove('has-error'));
    scope.querySelectorAll('.ea-field-error').forEach(error => error.textContent = '');
  }

  function applyServerFormErrors(error) {
    clearFieldErrors(el('entityForm'));
    (error.errors || []).forEach(item => item.field && setFieldError(item.field, item.message || 'Please check this value.'));
    const message = error.message || '';
    if (/username/i.test(message)) setFieldError('username', duplicateMessage('username'));
    if (/email/i.test(message)) setFieldError('email', duplicateMessage('email'));
    if (/employee|member id/i.test(message)) setFieldError('employeeMemberId', duplicateMessage('employeeMemberId'));
    if (/password/i.test(message)) setFieldError('password', message);
    if (/role/i.test(message)) setFieldError('roleIds', message);
    LMS.note('modalMessage', message || 'Please fix the highlighted fields.', 'bad');
    focusFirstFieldError();
  }

  function focusFirstFieldError() {
    const field = el('entityForm')?.querySelector('.ea-field.has-error');
    const input = field?.querySelector('.ea-input');
    if (!input) return;
    input.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => input.focus({ preventScroll: true }), 150);
  }

  function validateStaffPayload(payload) {
    let valid = true;
    if (!Array.isArray(payload.roleIds) || !payload.roleIds.length) {
      setFieldError('roleIds', 'Select a role for this account.');
      valid = false;
    }
    const password = payload.password || '';
    if (password.length < 8) {
      setFieldError('password', 'Password must be at least 8 characters.');
      valid = false;
    } else if (!/[A-Z]/.test(password)) {
      setFieldError('password', 'Password must contain an uppercase character.');
      valid = false;
    } else if (!/[a-z]/.test(password)) {
      setFieldError('password', 'Password must contain a lowercase character.');
      valid = false;
    } else if (!/\d/.test(password)) {
      setFieldError('password', 'Password must contain a number.');
      valid = false;
    } else if (!/[^A-Za-z0-9]/.test(password)) {
      setFieldError('password', 'Password must contain a special character.');
      valid = false;
    }
    if (!valid) {
      LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
      focusFirstFieldError();
    }
    return valid;
  }

  async function submitForm(e) {
    e.preventDefault();
    if (!allowed()) return LMS.note('modalMessage', 'You do not have permission for this branch action.', 'bad');
    const form = e.currentTarget instanceof HTMLFormElement ? e.currentTarget : el('entityForm');
    const name = el('entityModal').dataset.action, id = el('entityModal').dataset.id;
    const saveButton = form.querySelector('button[type="submit"]');
    clearFieldErrors(form);
    try {
      LMS.setBusy(saveButton, true, 'Saving...');
      const staffForm = name === 'create-staff' || name === 'create-faculty';
      if (staffForm) {
        const checks = await Promise.all([...el('modalBody').querySelectorAll('[data-unique]')].map(validateUniqueField));
        if (checks.some(ok => !ok)) {
          LMS.note('modalMessage', 'Some values are already in use. Please fix the highlighted fields.', 'bad');
          focusFirstFieldError();
          return;
        }
      }
      const payload = Object.fromEntries(new FormData(form).entries());
      Object.keys(payload).forEach(k => {
        if (typeof payload[k] === 'string') payload[k] = payload[k].trim();
        if (payload[k] === '') delete payload[k];
      });
      normalizePayload(name, payload);
      if (staffForm && !validateStaffPayload(payload)) return;
      if (forbiddenRole(payload.roleCode)) return LMS.note('modalMessage', 'Library Admin cannot create or modify system-level administrator roles.', 'bad');
      const route = formRoute(name, id);
      if (!route) return LMS.note('modalMessage', 'This action is not available in the Library Admin workspace.', 'bad');
      await api(route.path, { method: route.method, body: JSON.stringify(payload) });
      closeOverlays();
      toast('Saved successfully', 'ok');
      navigate(state.page);
    } catch (error) {
      applyServerFormErrors(error);
    } finally {
      LMS.setBusy(saveButton, false);
    }
  }
  function formRoute(name, id) {
    if (name === 'create-staff' || name === 'create-faculty' || name === 'edit-user') return { path: id ? `/users/${id}` : '/users', method: id ? 'PUT' : 'POST' };
    if (name === 'reset-password') return { path: `/users/${id}/reset-password`, method: 'PATCH' };
    if (name === 'create-book') return { path: '/books', method: 'POST' }; if (name === 'edit-book') return { path: `/books/${id}`, method: 'PUT' };
    if (name === 'create-inventory') return { path: '/inventory', method: 'POST' }; if (name === 'edit-inventory') return { path: `/inventory/${id}`, method: 'PUT' };
    if (name === 'status-inventory') return { path: `/inventory/${id}/status`, method: 'PATCH' };
    if (name === 'create-procurement-request') return { path: '/procurement/requests', method: 'POST' };
    if (name === 'edit-procurement-request') return { path: `/procurement/requests/${id}`, method: 'PUT' };
    if (name === 'create-vendor') return { path: '/vendors', method: 'POST' }; if (name === 'edit-vendor') return { path: `/vendors/${id}`, method: 'PUT' };
    if (name === 'issue-book') return { path: '/circulation/issue', method: 'POST' }; if (name === 'return-book') return { path: '/circulation/return', method: 'POST' }; if (name === 'renew-book') return { path: '/circulation/renew', method: 'POST' };
    if (name === 'create-reservation') return { path: '/reservations', method: 'POST' };
    if (name === 'create-fine') return { path: '/fines', method: 'POST' }; if (name === 'create-payment') return { path: '/payments', method: 'POST' };
    if (name === 'create-digital') return { path: '/digital-assets', method: 'POST' }; if (name === 'edit-digital') return { path: `/digital-assets/${id}`, method: 'PUT' };
    if (name === 'waive-fine') return { path: `/fines/${id}/waive`, method: 'PATCH' };
    if (name === 'generate-report') return { path: '/reports/generate', method: 'POST' };
    if (name === 'create-notification') return { path: '/notifications', method: 'POST' };
    return null;
  }
  function normalizePayload(name, payload) {
    ['roleIds','authorIds'].forEach(key => {
      if (payload[key]) payload[key] = payload[key].split(',').map(v => v.trim()).filter(Boolean);
    });
    if (name === 'create-staff' || name === 'create-faculty') {
      payload.branchIds = selectedBranchIds();
    }
    if (name === 'create-procurement-request' || name === 'edit-procurement-request') {
      payload.items = [{
        bookTitle: payload.bookTitle,
        isbn: payload.isbn,
        author: payload.author,
        publisher: payload.publisher,
        quantity: payload.quantity ? Number(payload.quantity) : undefined,
        estimatedPrice: payload.estimatedPrice ? Number(payload.estimatedPrice) : undefined,
        remarks: payload.remarks
      }];
      ['bookTitle','isbn','author','publisher','quantity','estimatedPrice'].forEach(key => delete payload[key]);
    }
    if (name === 'create-book' || name === 'edit-book') {
      payload.authorIds = payload.authorIds || [];
    }
    ['amount','discountAmount','damageCharge','lostBookCharge','purchasePrice'].forEach(key => {
      if (payload[key] != null) payload[key] = Number(payload[key]);
    });
    if (name === 'create-vendor' || name === 'edit-vendor') {
      payload.preferredVendor = false;
    }
    if (name === 'generate-report') {
      payload.detailed = true;
    }
  }
  function openCommand(seed='') {
    const commands = [...pages.map(p => [`Open ${p[1]}`, () => navigate(p[0])]), ['Add Book', () => openModal('create-book')], ['Issue Book', () => openModal('issue-book')], ['Create Staff', () => openModal('create-staff')], ['Generate Report', () => openModal('generate-report')], ['Logout', LMS.logout]];
    el('commandPalette').classList.remove('hidden'); el('commandInput').value = seed;
    const renderCmd = () => { const q = el('commandInput').value.toLowerCase(); const list = commands.filter(([l]) => l.toLowerCase().includes(q)); el('commandResults').innerHTML = list.map(([l],i) => `<button data-cmd="${i}">${l}</button>`).join(''); el('commandResults').querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => { closeOverlays(); list[Number(b.dataset.cmd)][1](); })); };
    el('commandInput').oninput = renderCmd; renderCmd(); el('commandInput').focus();
  }
  function openNotifications() { el('notificationDrawer').classList.remove('hidden'); el('notificationList').innerHTML = ['Pending member approvals use /registration approve/reject authorities.', 'Book, inventory, circulation, reservation, fine and report APIs are wired where implemented.', ...unavailable.slice(0,3)].map(i => `<div class="ea-notice"><strong>${i.startsWith('Backend') ? 'Unavailable' : 'Branch Update'}</strong><p>${i}</p></div>`).join(''); }
  function closeOverlays() { ['notificationDrawer','commandPalette','entityModal'].forEach(id => el(id).classList.add('hidden')); }
  function exportTable() { const table = document.querySelector('.ea-table'); if (!table) return toast('No table visible to export', 'warn'); const csv = [...table.querySelectorAll('tr')].map(r => [...r.children].slice(1,-1).map(c => `"${c.textContent.trim().replaceAll('"','""')}"`).join(',')).join('\n'); const blob = new Blob([csv], {type:'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${state.page}-library-admin.csv`; a.click(); URL.revokeObjectURL(a.href); toast('CSV export ready', 'ok'); }
  async function downloadFromApi(path, contentKey, typeKey) {
    try {
      const data = await api(path);
      const binary = atob(data[contentKey] || '');
      const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: data[typeKey] || 'application/octet-stream' }));
      a.download = data.fileName || 'download';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Download ready', 'ok');
    } catch (error) {
      toast(error.message, 'bad');
    }
  }
  function toast(message, tone='') { const n = document.createElement('div'); n.className = `ea-toast ${tone}`; n.textContent = message; el('toastHost').appendChild(n); el('footerStatus').textContent = message; setTimeout(() => n.remove(), 4200); }
})();
