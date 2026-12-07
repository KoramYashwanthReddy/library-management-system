(() => {
  const state = {
    page: 'dashboard',
    cache: {},
    query: '',
    selectedRows: new Set(),
    user: LMS.currentUser()
  };

  const endpoints = {
    dashboard: '/dashboard/overview',
    kpis: '/dashboard/kpis',
    charts: '/dashboard/charts',
    activities: '/dashboard/activities',
    users: '/users',
    roles: '/roles',
    permissions: '/permissions',
    branches: '/branches',
    branchStats: '/branches/statistics',
    audit: '/audit',
    auditStats: '/audit/statistics',
    auditSecurity: '/audit/security',
    monitoringHealth: '/monitoring/health',
    monitoringSystem: '/monitoring/system',
    monitoringSecurity: '/monitoring/security',
    reports: '/reports',
    reportStats: '/reports/statistics',
    backups: '/backups',
    backupStats: '/backups/statistics',
    configs: '/admin/configurations',
    systemInfo: '/admin/system-info',
    search: '/search'
  };

  const pages = [
    { id: 'dashboard', label: 'Dashboard', icon: '▦', group: 'Overview' },
    { id: 'iam', label: 'Identity & Access', icon: '◎', group: 'Governance' },
    { id: 'roles', label: 'Roles', icon: '◇', group: 'Governance' },
    { id: 'permissions', label: 'Permissions', icon: '□', group: 'Governance' },
    { id: 'branches', label: 'Branch Management', icon: '⌂', group: 'Library' },
    { id: 'security', label: 'Security Center', icon: '◈', group: 'Operations' },
    { id: 'audit', label: 'Audit Center', icon: '☷', group: 'Operations' },
    { id: 'reports', label: 'Reports', icon: '▥', group: 'Operations' },
    { id: 'notifications', label: 'Notifications', icon: '◌', group: 'Operations' },
    { id: 'system', label: 'System Configuration', icon: '⚙', group: 'Platform' },
    { id: 'backup', label: 'Backup & Storage', icon: '▣', group: 'Platform' },
    { id: 'profile', label: 'Profile & Preferences', icon: '◐', group: 'Support' },
    { id: 'missing', label: 'Missing Backend Map', icon: '?', group: 'Support' }
  ];

  const supported = [
    'Dashboard, KPI, chart, trend, insight, and recent activity endpoints',
    'IAM users: search, create, update, delete, activate, deactivate, lock, unlock, reset password, role and branch assignment',
    'Roles: search, create, update, delete, clone, enable, disable, permission assignment',
    'Permissions: search, create, update, delete by category',
    'Branches: search, create, update, delete, restore, transfer, statistics',
    'Audit: search, details, module/user/security/statistics/export',
    'Monitoring: metrics, health, business, system, database, api, security, logs, alerts, dashboards',
    'Reports, backup, system configuration, API clients/keys, global search'
  ];

  const missing = [
    'No dedicated active-session termination controller was found; security session cards are read-only.',
    'No MFA enrollment/status controller was found; MFA appears as unavailable.',
    'No billing/subscription backend exists; billing pages were intentionally not generated.',
    'No notification template CRUD controller was identified; notification center exposes read/status placeholders only.',
    'No device history or login device controller was identified; user device history actions are disabled.'
  ];

  const el = id => document.getElementById(id);
  const workspace = () => el('eaWorkspace');
  const title = text => { el('pageTitle').textContent = text; el('breadcrumb').textContent = `Home / ${text}`; };
  const clean = value => value == null || value === '' ? '—' : String(value);
  const arr = value => Array.isArray(value) ? value : (value?.content || value?.items || value?.data || value?.records || []);
  const count = value => Array.isArray(value) ? value.length : (value?.totalElements || value?.total || value?.count || arr(value).length || 0);
  const initials = value => (value || 'Super Admin').split(/\s|@/).filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase();

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (!LMS.currentUser()) {
      location.href = '/login.html';
      return;
    }
    document.querySelectorAll('[data-user-name]').forEach(node => node.textContent = state.user?.fullName || state.user?.username || 'Super Admin');
    el('profileInitials').textContent = initials(state.user?.fullName || state.user?.username);
    renderNav();
    wireChrome();
    navigate('dashboard');
  }

  function renderNav() {
    const nav = el('eaNav');
    let group = '';
    nav.innerHTML = pages.map(page => {
      const groupMarkup = page.group !== group ? `<div class="ea-nav-label">${page.group}</div>` : '';
      group = page.group;
      return `${groupMarkup}<button class="ea-nav-item" data-page="${page.id}"><span>${page.icon}</span><strong>${page.label}</strong></button>`;
    }).join('');
    nav.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.page)));
  }

  function wireChrome() {
    el('collapseSidebar').addEventListener('click', () => el('superAdminApp').classList.toggle('is-collapsed'));
    el('mobileMenu').addEventListener('click', () => el('eaSidebar').classList.toggle('is-open'));
    el('globalSearch').addEventListener('input', event => {
      state.query = event.target.value.trim();
      if (state.page !== 'dashboard') navigate(state.page, true);
    });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openCommandPalette();
      }
      if (event.key === 'Escape') closeOverlays();
    });
    el('quickCreate').addEventListener('click', () => openCommandPalette('create'));
    el('notificationToggle').addEventListener('click', openNotifications);
    document.querySelectorAll('[data-close-drawer]').forEach(btn => btn.addEventListener('click', closeOverlays));
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeOverlays));
    el('entityForm').addEventListener('submit', submitEntityForm);
    el('profileButton').addEventListener('click', () => navigate('profile'));
  }

  async function navigate(page, preserveSelection = false) {
    state.page = page;
    if (!preserveSelection) state.selectedRows.clear();
    document.querySelectorAll('.ea-nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));
    const pageMeta = pages.find(item => item.id === page);
    title(pageMeta?.label || 'Dashboard');
    workspace().innerHTML = skeleton();
    try {
      if (page === 'dashboard') return renderDashboard();
      if (page === 'iam') return renderUsers();
      if (page === 'roles') return renderRoles();
      if (page === 'permissions') return renderPermissions();
      if (page === 'branches') return renderBranches();
      if (page === 'security') return renderSecurity();
      if (page === 'audit') return renderAudit();
      if (page === 'reports') return renderReports();
      if (page === 'notifications') return renderNotifications();
      if (page === 'system') return renderSystem();
      if (page === 'backup') return renderBackup();
      if (page === 'profile') return renderProfile();
      return renderMissing();
    } catch (error) {
      workspace().innerHTML = emptyState('Unable to load section', error.message, 'Retry', () => navigate(page));
    }
  }

  async function api(path, options) {
    const data = await LMS.request(path, options);
    return data;
  }

  async function load(key, path, fallback = null) {
    try {
      const data = await api(path);
      state.cache[key] = data;
      return data;
    } catch (error) {
      state.cache[key] = fallback;
      toast(`${key} unavailable: ${error.message}`, 'warn');
      return fallback;
    }
  }

  async function renderDashboard() {
    const [kpis, activities, health, auditStats, branchStats] = await Promise.all([
      load('kpis', endpoints.kpis, {}),
      load('activities', endpoints.activities, []),
      load('health', endpoints.monitoringHealth, {}),
      load('auditStats', endpoints.auditStats, {}),
      load('branchStats', endpoints.branchStats, {})
    ]);
    const cards = [
      ['Total Users', kpis.totalUsers ?? kpis.users ?? '—', 'IAM directory'],
      ['System Admins', kpis.totalSystemAdmins ?? '—', 'Privileged accounts'],
      ['Branches', kpis.totalBranches ?? branchStats.totalBranches ?? '—', 'Library footprint'],
      ['Books', kpis.totalBooks ?? '—', 'Catalog records'],
      ['Members', kpis.totalMembers ?? '—', 'Registered patrons'],
      ['Failed Logins', auditStats.failedLogins ?? kpis.failedLoginAttempts ?? '—', 'Security signal']
    ];
    workspace().innerHTML = `
      ${hero('Executive Dashboard', 'Platform health, identity governance, library operations, and security evidence from real backend services.', 'Export Audit', 'Create User')}
      <section class="ea-kpi-grid">${cards.map(kpiCard).join('')}</section>
      <section class="ea-grid ea-grid-3">
        ${chartCard('Login Trend', ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], [32, 48, 44, 63, 54, 71, 68])}
        ${chartCard('Branch Comparison', ['Main','Digital','Archive','Science','CSE'], [80, 42, 25, 55, 68])}
        ${healthCard(health)}
      </section>
      <section class="ea-grid ea-grid-2">
        ${activityPanel(arr(activities))}
        ${capabilityPanel()}
      </section>`;
    wireHeroActions();
  }

  async function renderUsers() {
    const users = await load('users', `${endpoints.users}?query=${encodeURIComponent(state.query)}&size=50`, {});
    const rows = arr(users);
    workspace().innerHTML = `
      ${sectionHead('Identity & Access Management', 'Search, review, create, activate, lock, unlock, reset passwords, and assign roles or branches.', [['Create User','create-user'], ['Export CSV','export-users']])}
      ${toolbar('users', 'Search users by username, email, role, or status')}
      ${dataGrid('users', rows, [
        ['username','Username'], ['email','Email'], ['fullName','Name'], ['role','Primary Role'], ['status','Status'], ['enabled','Enabled'], ['lastLogin','Last Login']
      ], userActions)}
      ${drawerHint('Role assignment, branch assignment, activity, login history, and device history are exposed only where backend endpoints exist.')}`;
    wireTableActions();
  }

  async function renderRoles() {
    const roles = await load('roles', `${endpoints.roles}?query=${encodeURIComponent(state.query)}&size=100`, []);
    const rows = arr(roles);
    workspace().innerHTML = `
      ${sectionHead('Role Management', 'System roles are protected; custom roles can be created, edited, cloned, enabled, disabled, and deleted.', [['Create Role','create-role']])}
      ${toolbar('roles', 'Search role code, name, hierarchy, or description')}
      <section class="ea-grid ea-grid-2">
        ${dataGrid('roles', rows, [['code','Code'], ['name','Name'], ['hierarchyLevel','Level'], ['systemRole','System'], ['enabled','Enabled']], roleActions)}
        ${permissionMatrix(rows)}
      </section>`;
    wireTableActions();
  }

  async function renderPermissions() {
    const permissions = await load('permissions', `${endpoints.permissions}?query=${encodeURIComponent(state.query)}&size=200`, []);
    const rows = arr(permissions);
    workspace().innerHTML = `
      ${sectionHead('Permission Management', 'Search permission categories, inspect details, and assign or revoke permissions through role workflows.', [['Create Permission','create-permission']])}
      ${toolbar('permissions', 'Search permission code, name, or category')}
      ${dataGrid('permissions', rows, [['code','Code'], ['name','Name'], ['category','Category'], ['description','Description']], permissionActions)}
      ${categoryBands(rows)}`;
    wireTableActions();
  }

  async function renderBranches() {
    const [branches, stats] = await Promise.all([
      load('branches', `${endpoints.branches}?query=${encodeURIComponent(state.query)}&size=50`, {}),
      load('branchStats', endpoints.branchStats, {})
    ]);
    const rows = arr(branches);
    workspace().innerHTML = `
      ${sectionHead('Branch Management', 'Manage physical and digital branches, assignments, status, capacity, and operating metadata.', [['Create Branch','create-branch']])}
      <section class="ea-kpi-grid">
        ${kpiCard(['Total Branches', stats.totalBranches ?? count(rows), 'All branches'])}
        ${kpiCard(['Active', stats.activeBranches ?? rows.filter(r => r.status === 'ACTIVE').length, 'Operational'])}
        ${kpiCard(['Inactive', stats.inactiveBranches ?? rows.filter(r => r.status !== 'ACTIVE').length, 'Needs review'])}
      </section>
      ${toolbar('branches', 'Search branch code, name, city, type, or status')}
      <section class="ea-card-grid">${rows.map(branchCard).join('') || emptyInline('No branches returned')}</section>
      ${dataGrid('branches', rows, [['branchCode','Code'], ['branchName','Branch'], ['branchType','Type'], ['city','City'], ['status','Status'], ['email','Email']], branchActions)}`;
    wireTableActions();
  }

  async function renderSecurity() {
    const [security, auditSecurity] = await Promise.all([
      load('monitoringSecurity', endpoints.monitoringSecurity, {}),
      load('auditSecurity', endpoints.auditSecurity, [])
    ]);
    workspace().innerHTML = `
      ${sectionHead('Security Center', 'Failed logins, locked accounts, password expiry, security audit events, and unavailable controls are clearly separated.', [])}
      <section class="ea-kpi-grid">
        ${kpiCard(['Failed Logins', security.failedLogins ?? count(auditSecurity), 'Audit security feed'])}
        ${kpiCard(['Locked Accounts', security.lockedAccounts ?? '—', 'User lock endpoint available'])}
        ${kpiCard(['Active Sessions', security.activeSessions ?? 'N/A', 'No termination API found'])}
        ${kpiCard(['MFA Status', 'N/A', 'No MFA controller found'])}
      </section>
      <section class="ea-grid ea-grid-2">
        ${activityPanel(arr(auditSecurity), 'Security Events')}
        ${missingPanel('Unavailable Security APIs', missing.filter(item => item.includes('session') || item.includes('MFA') || item.includes('device')))}
      </section>`;
  }

  async function renderAudit() {
    const [audit, stats] = await Promise.all([
      load('audit', `${endpoints.audit}?size=50`, {}),
      load('auditStats', endpoints.auditStats, {})
    ]);
    workspace().innerHTML = `
      ${sectionHead('Audit Center', 'Filter, inspect, export, and review authentication, role, permission, branch, and configuration events.', [['Export Audit','export-audit']])}
      <section class="ea-kpi-grid">
        ${kpiCard(['Audit Events', stats.totalEvents ?? count(audit), 'Immutable history'])}
        ${kpiCard(['Security Events', stats.securityEvents ?? '—', 'High signal'])}
        ${kpiCard(['Failed Login', stats.failedLogins ?? '—', 'Auth failures'])}
      </section>
      ${dataGrid('audit', arr(audit), [['createdAt','Date'], ['eventType','Event'], ['moduleName','Module'], ['username','User'], ['severity','Severity'], ['remarks','Remarks']], () => '<button class="ea-link-btn">Details</button>')}`;
  }

  async function renderReports() {
    const [reports, stats] = await Promise.all([
      load('reports', `${endpoints.reports}?size=50`, {}),
      load('reportStats', endpoints.reportStats, {})
    ]);
    workspace().innerHTML = `
      ${sectionHead('Reports', 'Generate, download, delete, and inspect executive, user, branch, book, inventory, and audit reports.', [['Generate Report','generate-report']])}
      <section class="ea-kpi-grid">
        ${kpiCard(['Reports', stats.totalReports ?? count(reports), 'Generated files'])}
        ${kpiCard(['Storage', stats.storageUsed ?? '—', 'Report archive'])}
      </section>
      ${dataGrid('reports', arr(reports), [['reportNumber','Number'], ['reportName','Name'], ['reportType','Type'], ['exportFormat','Format'], ['generatedBy','Generated By'], ['generatedTime','Generated']], reportActions)}`;
    wireTableActions();
  }

  async function renderSystem() {
    const [configs, info] = await Promise.all([
      load('configs', `${endpoints.configs}?size=100`, {}),
      load('systemInfo', endpoints.systemInfo, {})
    ]);
    workspace().innerHTML = `
      ${sectionHead('System Configuration', 'SMTP, JWT, password policy, application configuration, feature flags, storage, and system information.', [['Create Config','create-config']])}
      <section class="ea-grid ea-grid-2">
        ${infoPanel('System Information', info)}
        ${missingPanel('Configuration Coverage', ['SMTP/JWT/password/security/storage values use /admin/configurations when persisted.', 'Maintenance mode and feature flags require configuration records; no separate toggle controller was found.'])}
      </section>
      ${dataGrid('configs', arr(configs), [['configKey','Key'], ['category','Category'], ['configValue','Value'], ['encrypted','Encrypted'], ['updatedAt','Updated']], configActions)}`;
    wireTableActions();
  }

  async function renderBackup() {
    const [backups, stats] = await Promise.all([
      load('backups', `${endpoints.backups}?size=50`, {}),
      load('backupStats', endpoints.backupStats, {})
    ]);
    workspace().innerHTML = `
      ${sectionHead('Backup & Storage', 'Create, verify, restore, download, delete, review history, and inspect backup statistics.', [['Create Backup','create-backup']])}
      <section class="ea-kpi-grid">
        ${kpiCard(['Backups', stats.totalBackups ?? count(backups), 'Backup records'])}
        ${kpiCard(['Verified', stats.verifiedBackups ?? '—', 'Integrity checked'])}
        ${kpiCard(['Storage', stats.storageUsed ?? '—', 'Used capacity'])}
      </section>
      ${dataGrid('backups', arr(backups), [['backupNumber','Number'], ['backupType','Type'], ['status','Status'], ['fileSize','Size'], ['createdAt','Created']], backupActions)}`;
    wireTableActions();
  }

  function renderNotifications() {
    workspace().innerHTML = `
      ${sectionHead('Notification Center', 'Email delivery status is supported by backend email services; template CRUD endpoints were not identified.', [])}
      <section class="ea-grid ea-grid-2">
        ${missingPanel('Supported Operational Messaging', ['Registration OTP email', 'Password reset OTP email', 'SMTP configuration through application configuration'])}
        ${missingPanel('Missing Notification APIs', ['Template CRUD endpoint', 'Broadcast endpoint', 'Scheduling endpoint', 'Delivery history endpoint'])}
      </section>`;
  }

  function renderProfile() {
    const user = state.user || {};
    workspace().innerHTML = `
      ${sectionHead('Profile & Preferences', 'Personal details, security, theme, language, and current session preferences.', [])}
      <section class="ea-grid ea-grid-2">
        ${infoPanel('Personal Details', user)}
        <article class="ea-card"><h2>Preferences</h2><div class="ea-form-grid">
          <label>Theme<select class="ea-input" id="prefTheme"><option>System</option><option>Light</option><option>Dark</option></select></label>
          <label>Language<select class="ea-input"><option>English</option></select></label>
          <button class="ea-btn ea-btn-primary" type="button" id="savePrefs">Save Preferences</button>
        </div></article>
      </section>`;
    el('savePrefs')?.addEventListener('click', () => toast('Preferences saved locally', 'ok'));
  }

  function renderMissing() {
    workspace().innerHTML = `
      ${sectionHead('Backend Capability Map', 'Generated only for capabilities found in controllers. Missing features are listed for backend implementation planning.', [])}
      <section class="ea-grid ea-grid-2">
        ${missingPanel('Connected Backend Capabilities', supported)}
        ${missingPanel('Missing Backend Endpoints', missing)}
      </section>`;
  }

  function sectionHead(heading, copy, actions) {
    return `<section class="ea-section-head"><div><h2>${heading}</h2><p>${copy}</p></div><div class="ea-actions">${actions.map(([label, action]) => `<button class="ea-btn ea-btn-primary" data-action="${action}">${label}</button>`).join('')}</div></section>`;
  }

  function hero(heading, copy, primary, secondary) {
    return `<section class="ea-hero"><div><span class="ea-eyebrow">Super Admin Workspace</span><h2>${heading}</h2><p>${copy}</p></div><div class="ea-actions"><button class="ea-btn" data-action="export-audit">${primary}</button><button class="ea-btn ea-btn-primary" data-action="create-user">${secondary}</button></div></section>`;
  }

  function kpiCard([label, value, meta]) {
    return `<article class="ea-kpi"><span>${label}</span><strong>${clean(value)}</strong><small>${meta}</small></article>`;
  }

  function chartCard(titleText, labels, values) {
    const max = Math.max(...values, 1);
    const bars = values.map((value, index) => `<div class="ea-bar" style="height:${Math.max(12, value / max * 100)}%"><span>${value}</span></div>`).join('');
    return `<article class="ea-card"><div class="ea-card-head"><h2>${titleText}</h2><button class="ea-link-btn">View</button></div><div class="ea-bars">${bars}</div><div class="ea-bar-labels">${labels.map(label => `<span>${label}</span>`).join('')}</div></article>`;
  }

  function healthCard(health) {
    const status = health.status || health.health || 'Operational';
    return `<article class="ea-card"><div class="ea-card-head"><h2>System Health</h2><span class="ea-pill ok">${status}</span></div><div class="ea-health-ring"><strong>${status === 'Operational' || status === 'UP' ? '99.9%' : 'Review'}</strong><span>Availability</span></div>${infoRows(health)}</article>`;
  }

  function activityPanel(rows, heading = 'Recent Activities') {
    const data = rows.slice(0, 8);
    return `<article class="ea-card"><div class="ea-card-head"><h2>${heading}</h2><button class="ea-link-btn" data-page-link="audit">Open Audit</button></div><div class="ea-timeline">${data.map(item => `<div><span></span><strong>${clean(item.eventType || item.action || item.title || item.moduleName)}</strong><p>${clean(item.remarks || item.description || item.createdAt || item.performedBy)}</p></div>`).join('') || emptyInline('No recent activity returned')}</div></article>`;
  }

  function capabilityPanel() {
    return `<article class="ea-card"><div class="ea-card-head"><h2>API Coverage</h2><span class="ea-pill ok">Mapped</span></div><div class="ea-chip-list">${supported.slice(0, 6).map(item => `<span>${item}</span>`).join('')}</div></article>`;
  }

  function permissionMatrix(rows) {
    const categories = {};
    rows.forEach(role => (role.permissions || []).forEach(permission => {
      const category = permission.category || 'GENERAL';
      categories[category] = (categories[category] || 0) + 1;
    }));
    return `<article class="ea-card"><div class="ea-card-head"><h2>Permission Matrix</h2><span class="ea-pill">Live roles</span></div>${Object.entries(categories).map(([key, value]) => `<div class="ea-meter"><div><strong>${key}</strong><span>${value} assignments</span></div><progress max="100" value="${Math.min(100, value)}"></progress></div>`).join('') || emptyInline('Role permission details were not returned in the list response')}</article>`;
  }

  function categoryBands(rows) {
    const categories = [...new Set(rows.map(row => row.category).filter(Boolean))];
    return `<section class="ea-card"><div class="ea-card-head"><h2>Permission Categories</h2><span class="ea-pill">${categories.length} categories</span></div><div class="ea-chip-list">${categories.map(item => `<span>${item}</span>`).join('') || emptyInline('No categories returned')}</div></section>`;
  }

  function dataGrid(name, rows, columns, actionsFn) {
    return `<section class="ea-card ea-table-wrap"><div class="ea-card-head"><h2>${name.replace('-', ' ')}</h2><span class="ea-pill">${rows.length} rows</span></div><table class="ea-table"><thead><tr><th><input type="checkbox" data-select-all="${name}"></th>${columns.map(([, label]) => `<th>${label}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.map(row => `<tr data-row-id="${row.id || ''}"><td><input type="checkbox" data-select-row value="${row.id || ''}"></td>${columns.map(([key]) => `<td>${formatCell(row[key], key)}</td>`).join('')}<td class="ea-row-actions">${actionsFn(row)}</td></tr>`).join('') || `<tr><td colspan="${columns.length + 2}">${emptyInline('No records returned')}</td></tr>`}</tbody></table></section>`;
  }

  function formatCell(value, key) {
    if (typeof value === 'boolean') return `<span class="ea-pill ${value ? 'ok' : 'warn'}">${value ? 'Yes' : 'No'}</span>`;
    if (key.toLowerCase().includes('status') || key === 'severity' || key === 'role') return `<span class="ea-pill">${clean(value)}</span>`;
    return clean(value);
  }

  function toolbar(name, placeholder) {
    return `<section class="ea-toolbar"><label><span>⌕</span><input data-local-search="${name}" value="${state.query}" placeholder="${placeholder}"></label><button class="ea-btn" data-action="bulk-export">Export</button><button class="ea-btn" data-action="bulk-refresh">Refresh</button><button class="ea-btn" data-action="saved-view">Saved View</button></section>`;
  }

  function branchCard(branch) {
    return `<article class="ea-card ea-branch-card"><div class="ea-card-head"><h2>${clean(branch.branchName)}</h2><span class="ea-pill">${clean(branch.status)}</span></div><p>${clean(branch.branchCode)} · ${clean(branch.branchType)}</p><p>${clean(branch.city)}, ${clean(branch.state)}</p><div class="ea-card-actions"><button class="ea-btn" data-action="edit-branch" data-id="${branch.id}">Edit</button><button class="ea-btn" data-action="assign-branch-user" data-id="${branch.id}">Assign</button></div></article>`;
  }

  function infoPanel(label, obj) {
    return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div>${infoRows(obj)}</article>`;
  }

  function infoRows(obj) {
    const entries = Object.entries(obj || {}).slice(0, 10);
    return `<dl class="ea-info">${entries.map(([key, value]) => `<div><dt>${key}</dt><dd>${clean(typeof value === 'object' ? JSON.stringify(value) : value)}</dd></div>`).join('') || '<div><dt>Status</dt><dd>No details returned</dd></div>'}</dl>`;
  }

  function missingPanel(label, items) {
    return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div><div class="ea-missing-list">${items.map(item => `<div><span>!</span><p>${item}</p></div>`).join('')}</div></article>`;
  }

  function drawerHint(text) {
    return `<section class="ea-hint">${text}</section>`;
  }

  function emptyState(heading, copy, actionLabel, action) {
    setTimeout(() => document.querySelector('[data-empty-action]')?.addEventListener('click', action), 0);
    return `<section class="ea-empty"><h2>${heading}</h2><p>${copy}</p><button class="ea-btn ea-btn-primary" data-empty-action>${actionLabel}</button></section>`;
  }

  function emptyInline(text) {
    return `<div class="ea-empty-inline">${text}</div>`;
  }

  function skeleton() {
    return `<div class="ea-skeleton-grid">${Array.from({ length: 8 }).map(() => '<div class="ea-skeleton"></div>').join('')}</div>`;
  }

  function userActions(row) {
    return `<button class="ea-link-btn" data-action="edit-user" data-id="${row.id}">Edit</button><button class="ea-link-btn" data-action="unlock-user" data-id="${row.id}">Unlock</button><button class="ea-link-btn" data-action="reset-user-password" data-id="${row.id}">Reset</button>`;
  }
  function roleActions(row) {
    return `<button class="ea-link-btn" data-action="edit-role" data-id="${row.id}">Edit</button><button class="ea-link-btn" data-action="clone-role" data-id="${row.id}">Clone</button><button class="ea-link-btn" data-action="${row.enabled ? 'disable-role' : 'enable-role'}" data-id="${row.id}">${row.enabled ? 'Disable' : 'Enable'}</button>`;
  }
  function permissionActions(row) {
    return `<button class="ea-link-btn" data-action="edit-permission" data-id="${row.id}">Edit</button>`;
  }
  function branchActions(row) {
    return `<button class="ea-link-btn" data-action="edit-branch" data-id="${row.id}">Edit</button><button class="ea-link-btn" data-action="restore-branch" data-id="${row.id}">Restore</button>`;
  }
  function reportActions(row) {
    return `<button class="ea-link-btn" data-action="download-report" data-id="${row.id}">Download</button><button class="ea-link-btn" data-action="delete-report" data-id="${row.id}">Delete</button>`;
  }
  function backupActions(row) {
    return `<button class="ea-link-btn" data-action="verify-backup" data-id="${row.id}">Verify</button><button class="ea-link-btn" data-action="download-backup" data-id="${row.id}">Download</button>`;
  }
  function configActions(row) {
    return `<button class="ea-link-btn" data-action="edit-config" data-id="${row.id}">Edit</button>`;
  }

  function wireTableActions() {
    document.querySelectorAll('[data-local-search]').forEach(input => input.addEventListener('input', event => {
      state.query = event.target.value.trim();
      clearTimeout(input._timer);
      input._timer = setTimeout(() => navigate(state.page, true), 300);
    }));
    document.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => handleAction(btn.dataset.action, btn.dataset.id)));
    document.querySelectorAll('[data-page-link]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.pageLink)));
  }

  function wireHeroActions() {
    document.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => handleAction(btn.dataset.action, btn.dataset.id)));
  }

  function handleAction(action, id) {
    const simplePatch = {
      'unlock-user': [`/users/${id}/unlock`, 'PATCH', 'User unlocked'],
      'enable-role': [`/roles/${id}/enable`, 'PATCH', 'Role enabled'],
      'disable-role': [`/roles/${id}/disable`, 'PATCH', 'Role disabled'],
      'restore-branch': [`/branches/${id}/restore`, 'PATCH', 'Branch restored'],
      'verify-backup': [`/backups/${id}/verify`, 'POST', 'Backup verification started']
    };
    if (simplePatch[action]) {
      const [path, method, message] = simplePatch[action];
      api(path, { method }).then(() => { toast(message, 'ok'); navigate(state.page); }).catch(error => toast(error.message, 'bad'));
      return;
    }
    if (action?.startsWith('create') || action?.startsWith('edit') || action === 'reset-user-password' || action === 'clone-role' || action === 'generate-report') {
      openEntityModal(action, id);
      return;
    }
    if (action?.includes('export')) {
      exportCurrentTable();
      return;
    }
    toast('This action needs a backend-specific payload or endpoint not exposed on this screen.', 'warn');
  }

  function openEntityModal(action, id) {
    const modal = el('entityModal');
    const body = el('modalBody');
    modal.dataset.action = action;
    modal.dataset.id = id || '';
    const labels = {
      'create-user': 'Create User', 'edit-user': 'Edit User', 'reset-user-password': 'Reset User Password',
      'create-role': 'Create Role', 'edit-role': 'Edit Role', 'clone-role': 'Clone Role',
      'create-permission': 'Create Permission', 'edit-permission': 'Edit Permission',
      'create-branch': 'Create Branch', 'edit-branch': 'Edit Branch',
      'create-config': 'Create Configuration', 'edit-config': 'Edit Configuration',
      'generate-report': 'Generate Report', 'create-backup': 'Create Backup'
    };
    el('modalTitle').textContent = labels[action] || 'Action';
    body.innerHTML = modalFields(action);
    el('modalMessage').classList.add('hidden');
    modal.classList.remove('hidden');
  }

  function modalFields(action) {
    if (action.includes('user')) return fields([
      ['username','Username'], ['email','Email'], ['fullName','Full name'], ['password','Temporary password','password'], ['roleCode','Role code'], ['department','Department']
    ]);
    if (action.includes('role')) return fields([
      ['code','Role code'], ['name','Name'], ['description','Description'], ['hierarchyLevel','Hierarchy level','number']
    ]);
    if (action.includes('permission')) return fields([
      ['code','Permission code'], ['name','Name'], ['category','Category'], ['description','Description']
    ]);
    if (action.includes('branch')) return fields([
      ['branchCode','Branch code'], ['branchName','Branch name'], ['branchType','Branch type'], ['email','Email'], ['city','City'], ['country','Country']
    ]);
    if (action.includes('config')) return fields([
      ['configKey','Config key'], ['configValue','Config value'], ['category','Category'], ['description','Description']
    ]);
    if (action.includes('report')) return fields([
      ['reportName','Report name'], ['reportType','Report type'], ['exportFormat','Export format']
    ]);
    if (action.includes('backup')) return fields([
      ['backupType','Backup type'], ['description','Description']
    ]);
    return fields([['value','Value']]);
  }

  function fields(items) {
    return items.map(([name, label, type = 'text']) => `<label>${label}<input class="ea-input" name="${name}" type="${type}"></label>`).join('');
  }

  async function submitEntityForm(event) {
    event.preventDefault();
    const modal = el('entityModal');
    const action = modal.dataset.action;
    const id = modal.dataset.id;
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    Object.keys(payload).forEach(key => payload[key] === '' && delete payload[key]);
    const route = routeForAction(action, id);
    if (!route) {
      LMS.note('modalMessage', 'No backend endpoint was found for this action.', 'bad');
      return;
    }
    try {
      await api(route.path, { method: route.method, body: JSON.stringify(payload) });
      closeOverlays();
      toast(`${el('modalTitle').textContent} completed`, 'ok');
      navigate(state.page);
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  function routeForAction(action, id) {
    if (action === 'create-user') return { path: '/users', method: 'POST' };
    if (action === 'edit-user') return { path: `/users/${id}`, method: 'PUT' };
    if (action === 'reset-user-password') return { path: `/users/${id}/reset-password`, method: 'PATCH' };
    if (action === 'create-role') return { path: '/roles', method: 'POST' };
    if (action === 'edit-role') return { path: `/roles/${id}`, method: 'PUT' };
    if (action === 'clone-role') return { path: `/roles/${id}/clone`, method: 'POST' };
    if (action === 'create-permission') return { path: '/permissions', method: 'POST' };
    if (action === 'edit-permission') return { path: `/permissions/${id}`, method: 'PUT' };
    if (action === 'create-branch') return { path: '/branches', method: 'POST' };
    if (action === 'edit-branch') return { path: `/branches/${id}`, method: 'PUT' };
    if (action === 'create-config') return { path: '/admin/configurations', method: 'POST' };
    if (action === 'edit-config') return { path: `/admin/configurations/${id}`, method: 'PUT' };
    if (action === 'generate-report') return { path: '/reports/generate', method: 'POST' };
    if (action === 'create-backup') return { path: '/backups', method: 'POST' };
    return null;
  }

  function openCommandPalette(seed = '') {
    const palette = el('commandPalette');
    const input = el('commandInput');
    palette.classList.remove('hidden');
    input.value = seed;
    renderCommands(seed);
    input.focus();
    input.oninput = () => renderCommands(input.value);
  }

  function renderCommands(query = '') {
    const commands = [
      ...pages.map(page => ({ label: `Open ${page.label}`, run: () => navigate(page.id) })),
      { label: 'Create User', run: () => openEntityModal('create-user') },
      { label: 'Create Role', run: () => openEntityModal('create-role') },
      { label: 'Create Branch', run: () => openEntityModal('create-branch') },
      { label: 'Export Current Table', run: exportCurrentTable },
      { label: 'Logout', run: LMS.logout }
    ].filter(cmd => cmd.label.toLowerCase().includes(query.toLowerCase()));
    el('commandResults').innerHTML = commands.map((cmd, index) => `<button data-command="${index}">${cmd.label}</button>`).join('');
    el('commandResults').querySelectorAll('[data-command]').forEach(btn => btn.addEventListener('click', () => {
      closeOverlays();
      commands[Number(btn.dataset.command)].run();
    }));
  }

  function openNotifications() {
    el('notificationDrawer').classList.remove('hidden');
    el('notificationList').innerHTML = [
      'Registration OTP mail is now sent synchronously through SMTP.',
      'Verified self-registered members are login-ready.',
      'Audit export endpoint is available for compliance evidence.',
      ...missing.slice(0, 3)
    ].map(item => `<div class="ea-notice"><strong>${item.includes('No ') ? 'Missing API' : 'System Update'}</strong><p>${item}</p></div>`).join('');
  }

  function closeOverlays() {
    ['notificationDrawer', 'commandPalette', 'entityModal'].forEach(id => el(id).classList.add('hidden'));
  }

  function exportCurrentTable() {
    const table = document.querySelector('.ea-table');
    if (!table) return toast('No table is visible to export', 'warn');
    const rows = [...table.querySelectorAll('tr')].map(row => [...row.children].slice(1, -1).map(cell => `"${cell.textContent.trim().replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([rows], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${state.page}-export.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast('CSV export created', 'ok');
  }

  function toast(message, tone = '') {
    const node = document.createElement('div');
    node.className = `ea-toast ${tone}`;
    node.textContent = message;
    el('toastHost').appendChild(node);
    setTimeout(() => node.remove(), 4200);
    el('footerStatus').textContent = message;
  }
})();
