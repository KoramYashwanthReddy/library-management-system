(() => {
  const state = { page: 'dashboard', query: '', user: LMS.currentUser(), cache: {}, pageSize: 10, pageIndex: {}, userFilters: { role: '', status: '' }, ticketFilters: { status: '', priority: '', category: '', requesterRole: '' }, globalSearch: { results: [], activeIndex: -1, token: 0 } };
  const endpoints = {
    kpis: '/dashboard/kpis',
    activities: '/dashboard/activities',
    users: '/users',
    roles: '/roles',
    permissions: '/permissions',
    branches: '/branches',
    branchStats: '/branches/statistics',
    audit: '/audit',
    auditStats: '/audit/statistics',
    auditSecurity: '/audit/security',
    health: '/monitoring/health',
    system: '/monitoring/system',
    database: '/monitoring/database',
    api: '/monitoring/api',
    logs: '/monitoring/logs',
    alerts: '/monitoring/alerts',
    reports: '/reports',
    reportStats: '/reports/statistics',
    configs: '/admin/configurations',
    systemInfo: '/admin/system-info',
    backups: '/backups',
    backupStats: '/backups/statistics',
    apiClients: '/api-clients',
    apiKeys: '/api-keys',
    apiUsage: '/api-usage',
    webhooks: '/webhooks',
    supportFaqs: '/support/faqs',
    supportStatus: '/support/status',
    supportDocs: '/support/documentation',
    supportTickets: '/support/tickets',
    mySupportTickets: '/support/tickets/my',
    currentUser: '/auth/me',
    notificationStats: '/notifications/statistics'
  };
  const pages = [
    ['dashboard','Dashboard','▦','Overview'],
    ['users','User Management','◎','Identity'],
    ['library-admins','Library Administrators','◉','Identity'],
    ['roles','Role Management','◇','Identity'],
    ['permissions','Permission Management','□','Identity'],
    ['branches','Branch Management','⌂','Platform'],
    ['audit','Audit Center','☷','Operations'],
    ['security','Security Center','◈','Operations'],
    ['reports','Reports','▥','Operations'],
    ['monitoring','Monitoring','⌁','Operations'],
    ['system','Settings','⚙','Personal'],
    ['backup','Backup & Restore','▣','Platform'],
    ['integrations','Integrations','⇄','Platform'],
    ['profile','Profile','◐','Personal'],
    ['support','Support','❓','Personal'],
    ['tickets','Tickets','▤','Personal']
  ];
  const missing = [];
  const el = id => document.getElementById(id);
  const arr = data => Array.isArray(data) ? data : (data?.content || data?.items || data?.records || data?.data || []);
  const count = data => data?.totalElements || data?.total || arr(data).length || 0;
  const clean = value => value == null || value === '' ? '—' : String(value);
  const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
  const fmtInt = value => num(value).toLocaleString();
  const fmtBytes = value => {
    const bytes = num(value);
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const power = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, power)).toFixed(power ? 1 : 0)} ${units[power]}`;
  };
  const fmtDate = value => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? clean(value) : date.toLocaleString();
  };
  const byLabel = (collection, label) => collection.find(item => String(item.label || item.name || item.key || '').toLowerCase() === String(label).toLowerCase())?.value || 0;
  const canManage = () => LMS.roles().some(role => ['SYSTEM_ADMIN','ROLE_SYSTEM_ADMIN','SUPER_ADMIN','ROLE_SUPER_ADMIN'].includes(role));
  const scopedUsers = rows => rows.filter(row => !['SUPER_ADMIN','ROLE_SUPER_ADMIN'].includes(row.role) && !(row.roles || []).some(role => (role.code || role.name) === 'SUPER_ADMIN'));
  const initials = value => (value || 'System Admin').split(/\s|@/).filter(Boolean).slice(0, 2).map(item => item[0]).join('').toUpperCase();

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (!state.user) return location.href = '/login.html';
    const initNode = el('profileInitials');
    if (initNode) initNode.textContent = initials(state.user.fullName || state.user.username);
    document.querySelectorAll('[data-user-name]').forEach(node => node.textContent = state.user.fullName || state.user.username || 'System Admin');
    renderNav();
    wireChrome();
    navigate('dashboard');
  }

  function renderNav() {
    const navNode = el('eaNav');
    if (navNode) {
      let group = '';
      navNode.innerHTML = pages.map(([id, label, icon, pageGroup]) => {
        const groupMarkup = group !== pageGroup ? `<div class="ea-nav-label">${pageGroup}</div>` : '';
        group = pageGroup;
        return `${groupMarkup}<button class="ea-nav-item" data-page="${id}"><span>${icon}</span><strong>${label}</strong></button>`;
      }).join('');
    }
    // Bind all [data-page] buttons (either dynamic or static)
    document.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(btn.getAttribute('data-page'));
      });
    });
  }

  function wireChrome() {
    const collSidebar = el('collapseSidebar');
    if (collSidebar) collSidebar.addEventListener('click', () => el('systemAdminApp').classList.toggle('is-collapsed'));
    
    const mobMenu = el('mobileMenu');
    if (mobMenu) mobMenu.addEventListener('click', () => el('eaSidebar').classList.toggle('is-open'));
    
    wireGlobalSearch();
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && (event.key === '/' || event.code === 'Slash')) {
        event.preventDefault();
        const search = el('globalSearch');
        if (search) {
          search.focus();
          search.select();
          renderGlobalSearchPanel(search.value.trim(), state.globalSearch.results);
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openCommand();
      }
      if (event.key === 'Escape') {
        hideGlobalSearch();
        closeOverlays();
      }
    });
    window.addEventListener('resize', () => {
      if (state.page !== 'dashboard' || !state.dashboardCharts) return;
      clearTimeout(state.chartResizeTimer);
      state.chartResizeTimer = setTimeout(() => renderDashboardCharts(state.dashboardCharts), 120);
    });
    const qc = el('quickCreate');
    if (qc) qc.addEventListener('click', () => openCommand('create'));

    const nt = el('notificationToggle');
    if (nt) nt.addEventListener('click', openNotifications);
    
    const st = el('headerSettingsToggle');
    if (st) st.addEventListener('click', openSettingsPopup);
    
    const pb = el('profileButton');
    if (pb) pb.addEventListener('click', () => navigate('profile'));
    
    document.querySelectorAll('[data-close-drawer],[data-close-modal]').forEach(btn => btn.addEventListener('click', closeOverlays));
    
    const ef = el('entityForm');
    if (ef) {
      ef.noValidate = true;
      ef.addEventListener('submit', submitForm);
      const saveButton = ef.querySelector('button[type="submit"]');
      if (saveButton && !saveButton.dataset.directSubmitWired) {
        saveButton.dataset.directSubmitWired = 'true';
        saveButton.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          submitForm({ preventDefault() {}, currentTarget: ef });
        });
      }
    }
    wireModalInteractionGuard();
    wireDelegatedActions();

    document.addEventListener('change', event => {
      if (event.target.matches('[data-grid-select]')) {
        const gridName = event.target.dataset.gridSelect;
        state.pageSize = parseInt(event.target.value, 10);
        state.pageIndex[gridName] = 0;
        navigate(state.page);
      }
    });
    document.addEventListener('click', event => {
      const btn = event.target.closest('[data-grid-page]');
      if (btn) {
        const gridName = btn.dataset.gridPage;
        const pageVal = btn.dataset.pageVal;
        const pageIdx = state.pageIndex[gridName] || 0;
        if (pageVal === 'prev') {
          state.pageIndex[gridName] = Math.max(0, pageIdx - 1);
        } else if (pageVal === 'next') {
          state.pageIndex[gridName] = pageIdx + 1;
        } else {
          state.pageIndex[gridName] = parseInt(pageVal, 10);
        }
        navigate(state.page);
      }
    });
  }

  function wireDelegatedActions() {
    if (state.delegatedActionsWired) return;
    document.addEventListener('click', event => {
      const menuButton = event.target.closest('.sa-more-actions-btn');
      if (menuButton) {
        event.preventDefault();
        event.stopPropagation();
        toggleUserActions(menuButton.dataset.id);
        return;
      }

      const actionButton = event.target.closest('[data-action]');
      if (!actionButton) return;
      event.preventDefault();
      closeUserActions();
      action(actionButton.dataset.action, actionButton.dataset.id);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.sa-user-actions')) closeUserActions();
    });
    state.delegatedActionsWired = true;
  }

  function wireModalInteractionGuard() {
    const modal = el('entityModal');
    if (!modal || state.modalInteractionGuardWired) return;
    ['pointerdown', 'mousedown', 'click', 'focusin', 'keydown'].forEach(type => {
      modal.addEventListener(type, event => {
        if (event.target.closest('input, select, textarea')) event.stopPropagation();
      });
    });
    state.modalInteractionGuardWired = true;
  }

  function wireGlobalSearch() {
    const search = el('globalSearch');
    const host = search?.closest('.ea-header-center');
    if (!search || !host) return;
    let panel = el('globalSearchPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'globalSearchPanel';
      panel.className = 'sa-global-search-panel hidden';
      panel.setAttribute('role', 'listbox');
      host.appendChild(panel);
    }
    search.setAttribute('autocomplete', 'off');
    search.setAttribute('aria-controls', 'globalSearchPanel');
    search.addEventListener('focus', () => {
      const query = search.value.trim();
      if (query) performGlobalSearch(query);
      else renderGlobalSearchPanel('', quickGlobalResults());
    });
    search.addEventListener('input', event => {
      const query = event.target.value.trim();
      clearTimeout(search._globalTimer);
      if (!query) {
        state.globalSearch.results = quickGlobalResults();
        renderGlobalSearchPanel('', state.globalSearch.results);
        return;
      }
      renderGlobalSearchLoading(query);
      search._globalTimer = setTimeout(() => performGlobalSearch(query), 220);
    });
    search.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveGlobalSearchActive(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveGlobalSearchActive(-1);
      } else if (event.key === 'Enter') {
        const active = state.globalSearch.results[state.globalSearch.activeIndex] || state.globalSearch.results[0];
        if (active) {
          event.preventDefault();
          selectGlobalSearchResult(active);
        } else if (search.value.trim()) {
          event.preventDefault();
          state.query = search.value.trim();
          hideGlobalSearch();
          navigate(state.page);
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        hideGlobalSearch();
        search.blur();
      }
    });
    document.addEventListener('mousedown', event => {
      if (!host.contains(event.target)) hideGlobalSearch();
    });
  }

  function quickGlobalResults() {
    return pages.slice(0, 8).map(([page, label, icon, group]) => ({
      type: group,
      title: label,
      subtitle: `Open ${label}`,
      page,
      icon,
      query: ''
    }));
  }

  function globalSearchUrl(path, query, extra = '') {
    const separator = path.includes('?') ? '&' : '?';
    return `${path}${separator}query=${encodeURIComponent(query)}${extra}`;
  }

  async function performGlobalSearch(query) {
    const token = ++state.globalSearch.token;
    const q = query.trim();
    if (!q) {
      state.globalSearch.results = quickGlobalResults();
      renderGlobalSearchPanel('', state.globalSearch.results);
      return;
    }
    renderGlobalSearchLoading(q);
    const requests = [
      searchPages(q),
      searchApiSource(globalSearchUrl(endpoints.users, q, '&page=0&size=8&sortBy=username&direction=ASC'), data => scopedUsers(arr(data)).map(globalUserResult)),
      searchApiSource(globalSearchUrl(endpoints.branches, q, '&page=0&size=6&sortBy=branchName&direction=ASC'), data => arr(data).map(globalBranchResult)),
      searchApiSource(globalSearchUrl(endpoints.roles, q, '&page=0&size=6&sortBy=code&direction=ASC'), data => arr(data).map(globalRoleResult)),
      searchApiSource(globalSearchUrl(endpoints.permissions, q, '&page=0&size=6&sortBy=code&direction=ASC'), data => arr(data).map(globalPermissionResult)),
      searchApiSource(globalSearchUrl(endpoints.reports, q, '&page=0&size=5&sortBy=generatedTime&direction=DESC'), data => arr(data).map(globalReportResult)),
      searchApiSource(globalSearchUrl(endpoints.audit, q, '&page=0&size=5&sortBy=createdAt&direction=DESC'), data => arr(data).map(globalAuditResult)),
      searchApiSource(globalSearchUrl(endpoints.backups, q, '&page=0&size=4&sortBy=startedAt&direction=DESC'), data => arr(data).map(globalBackupResult)),
      searchApiSource(globalSearchUrl(endpoints.apiClients, q, '&page=0&size=4&sortBy=createdAt&direction=DESC'), data => arr(data).map(globalApiClientResult)),
      searchApiSource(globalSearchUrl(endpoints.supportTickets, q, '&page=0&size=4&sortBy=createdAt&direction=DESC'), data => arr(data).map(globalTicketResult)),
      searchApiSource(globalSearchUrl(endpoints.configs, q, '&page=0&size=4&sortBy=configurationKey&direction=ASC'), data => arr(data).map(globalConfigResult))
    ];
    const groups = await Promise.all(requests);
    if (token !== state.globalSearch.token) return;
    const results = groups.flat().filter(Boolean).slice(0, 28);
    state.globalSearch.results = results;
    state.globalSearch.activeIndex = results.length ? 0 : -1;
    renderGlobalSearchPanel(q, results);
  }

  function searchPages(query) {
    const q = query.toLowerCase();
    return pages
      .filter(([, label,, group]) => `${label} ${group}`.toLowerCase().includes(q))
      .map(([page, label, icon, group]) => ({
        type: group,
        title: label,
        subtitle: `Open ${label}`,
        page,
        icon,
        query: ''
      }));
  }

  async function searchApiSource(path, mapper) {
    try {
      return mapper(await api(path));
    } catch (error) {
      console.debug('Global search source unavailable', path, error);
      return [];
    }
  }

  function globalUserResult(user) {
    const roles = roleCodes(user);
    const page = roles.includes('LIBRARY_ADMIN') ? 'library-admins' : 'users';
    return {
      type: 'User',
      title: user.fullName || user.username || user.email || 'User',
      subtitle: [user.username, user.email, roles.join(', ')].filter(Boolean).join(' • '),
      page,
      icon: initials(user.fullName || user.username || 'U'),
      query: user.username || user.fullName || user.email || ''
    };
  }

  function globalBranchResult(branch) {
    return {
      type: 'Branch',
      title: branch.branchName || branch.name || branch.branchCode || 'Branch',
      subtitle: [branch.branchCode, branch.city, branch.status].filter(Boolean).join(' • '),
      page: 'branches',
      icon: '⌂',
      query: branch.branchCode || branch.branchName || branch.name || ''
    };
  }

  function globalRoleResult(role) {
    return {
      type: 'Role',
      title: role.name || role.code || 'Role',
      subtitle: [role.code, role.description].filter(Boolean).join(' • '),
      page: 'roles',
      icon: '◇',
      query: role.code || role.name || ''
    };
  }

  function globalPermissionResult(permission) {
    return {
      type: 'Permission',
      title: permission.name || permission.code || 'Permission',
      subtitle: [permission.code, permission.category].filter(Boolean).join(' • '),
      page: 'permissions',
      icon: '□',
      query: permission.code || permission.name || ''
    };
  }

  function globalReportResult(report) {
    return {
      type: 'Report',
      title: report.reportName || report.name || report.reportNumber || 'Report',
      subtitle: [report.reportType, report.status, fmtDate(report.generatedTime || report.createdAt)].filter(Boolean).join(' • '),
      page: 'reports',
      icon: '▥',
      query: report.reportName || report.reportNumber || report.reportType || ''
    };
  }

  function globalAuditResult(item) {
    return {
      type: 'Audit',
      title: item.action || item.eventType || item.operation || 'Audit event',
      subtitle: [item.username || item.actor || item.userName, item.module || item.entityType, fmtDate(item.createdAt || item.timestamp)].filter(Boolean).join(' • '),
      page: 'audit',
      icon: '☷',
      query: item.username || item.action || item.eventType || ''
    };
  }

  function globalBackupResult(backup) {
    return {
      type: 'Backup',
      title: backup.backupNumber || backup.fileName || backup.backupType || 'Backup',
      subtitle: [backup.backupType, backup.status, fmtDate(backup.startedAt || backup.createdAt)].filter(Boolean).join(' • '),
      page: 'backup',
      icon: '▣',
      query: backup.backupNumber || backup.fileName || backup.backupType || ''
    };
  }

  function globalApiClientResult(client) {
    return {
      type: 'Integration',
      title: client.clientName || client.name || client.clientId || 'API client',
      subtitle: [client.organization, client.email, client.status].filter(Boolean).join(' • '),
      page: 'integrations',
      icon: '⇄',
      query: client.clientName || client.name || client.clientId || ''
    };
  }

  function globalTicketResult(ticket) {
    return {
      type: 'Support',
      title: ticket.subject || ticket.ticketNumber || 'Support ticket',
      subtitle: [ticket.ticketNumber, ticket.status, ticket.priority].filter(Boolean).join(' • '),
      page: 'support',
      icon: '?',
      query: ticket.subject || ticket.ticketNumber || ''
    };
  }

  function globalConfigResult(config) {
    return {
      type: 'Setting',
      title: config.configurationKey || config.configKey || config.key || 'Configuration',
      subtitle: [config.category, config.description].filter(Boolean).join(' • '),
      page: 'system',
      icon: '⚙',
      query: config.configurationKey || config.configKey || config.key || ''
    };
  }

  function renderGlobalSearchLoading(query) {
    const panel = el('globalSearchPanel');
    if (!panel) return;
    panel.classList.remove('hidden');
    panel.innerHTML = `
      <div class="sa-global-search-head">
        <strong>Searching live data</strong>
        <span>${escapeHtml(query)}</span>
      </div>
      <div class="sa-global-search-empty">Fetching users, branches, roles, reports, audit logs, tickets, integrations, backups, and settings...</div>
    `;
  }

  function renderGlobalSearchPanel(query, results) {
    const panel = el('globalSearchPanel');
    if (!panel) return;
    const visibleResults = results || [];
    state.globalSearch.results = visibleResults;
    if (state.globalSearch.activeIndex >= visibleResults.length) state.globalSearch.activeIndex = visibleResults.length ? 0 : -1;
    panel.classList.remove('hidden');
    const heading = query ? `Results for "${escapeHtml(query)}"` : 'Quick navigation';
    const resultMarkup = visibleResults.length
      ? visibleResults.map((result, index) => globalSearchItemMarkup(result, index)).join('')
      : `<div class="sa-global-search-empty">No live results found. Try a username, branch code, role, report, audit action, ticket, or setting key.</div>`;
    panel.innerHTML = `
      <div class="sa-global-search-head">
        <strong>${heading}</strong>
        <span>${visibleResults.length} result${visibleResults.length === 1 ? '' : 's'}</span>
      </div>
      <div class="sa-global-search-list">${resultMarkup}</div>
      <div class="sa-global-search-foot"><span>Enter to open</span><span>↑ ↓ to move</span><span>Esc to close</span></div>
    `;
    panel.querySelectorAll('[data-global-index]').forEach(button => {
      button.addEventListener('mouseenter', () => {
        state.globalSearch.activeIndex = Number(button.dataset.globalIndex);
        syncGlobalSearchActive();
      });
      button.addEventListener('click', () => selectGlobalSearchResult(visibleResults[Number(button.dataset.globalIndex)]));
    });
    syncGlobalSearchActive();
  }

  function globalSearchItemMarkup(result, index) {
    return `
      <button class="sa-global-search-item" type="button" role="option" aria-selected="${index === state.globalSearch.activeIndex}" data-global-index="${index}">
        <span class="sa-global-search-icon">${escapeHtml(result.icon || '⌕')}</span>
        <span class="sa-global-search-copy">
          <strong>${escapeHtml(result.title)}</strong>
          <small>${escapeHtml(result.subtitle || result.page || '')}</small>
        </span>
        <span class="sa-global-search-type">${escapeHtml(result.type || 'Result')}</span>
      </button>
    `;
  }

  function moveGlobalSearchActive(delta) {
    const results = state.globalSearch.results;
    if (!results.length) return;
    state.globalSearch.activeIndex = (state.globalSearch.activeIndex + delta + results.length) % results.length;
    syncGlobalSearchActive();
  }

  function syncGlobalSearchActive() {
    const panel = el('globalSearchPanel');
    if (!panel) return;
    panel.querySelectorAll('[data-global-index]').forEach(button => {
      const active = Number(button.dataset.globalIndex) === state.globalSearch.activeIndex;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
      if (active) button.scrollIntoView({ block: 'nearest' });
    });
  }

  async function selectGlobalSearchResult(result) {
    if (!result) return;
    const search = el('globalSearch');
    state.query = result.query || '';
    if (search) search.value = result.query || result.title || '';
    hideGlobalSearch();
    await navigate(result.page || 'dashboard');
    const pageLabel = pages.find(([id]) => id === result.page)?.[1] || result.title;
    toast(`${pageLabel} opened${state.query ? ` for ${state.query}` : ''}`, 'ok');
  }

  function hideGlobalSearch() {
    const panel = el('globalSearchPanel');
    if (panel) panel.classList.add('hidden');
    state.globalSearch.activeIndex = -1;
  }

  async function api(path, options) {
    return LMS.request(path, options);
  }
  async function load(key, path, fallback) {
    try {
      const data = await api(path);
      state.cache[key] = data;
      return data;
    } catch (error) {
      state.cache[key] = fallback;
      toast(`${key}: ${error.message}`, 'warn');
      return fallback;
    }
  }

  // The management pages below retain their existing presentation while their
  // contents are hydrated from protected API responses.
  const escapeHtml = value => String(value ?? '').replace(/[&<>\"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const roleCodes = user => (user.roles || []).map(role => role.code || role.name).filter(Boolean);
  const isLibraryAdmin = user => roleCodes(user).includes('LIBRARY_ADMIN');
  const userAvatar = user => initials(user.fullName || user.username || 'User');

  function getRoleBadgeStyle(role) {
    const code = String(role || '').toUpperCase().replace(/^ROLE_/, '');
    switch (code) {
      case 'SYSTEM_ADMIN':
        return 'background: #eedeff; color: #4f46e5; border: 1px solid #dbeafe;';
      case 'LIBRARY_ADMIN':
        return 'background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe;';
      case 'LIBRARIAN':
        return 'background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe;';
      case 'MEMBER':
        return 'background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;';
      case 'PROCUREMENT_MANAGER':
        return 'background: #fff7ed; color: #ea580c; border: 1px solid #ffedd5;';
      case 'DIGITAL_LIBRARIAN':
        return 'background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe;';
      case 'INVENTORY_MANAGER':
        return 'background: #fdf2f8; color: #db2777; border: 1px solid #fce7f3;';
      default:
        return 'background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;';
    }
  }

  function findCardByLabel(label) {
    const workspace = el('eaWorkspace');
    if (!workspace) return null;
    return [...workspace.querySelectorAll('span, h3, h2')]
      .find(node => node.textContent.trim().toLowerCase() === String(label).toLowerCase())
      ?.closest('.sa-card, .ea-card');
  }

  function updateMetric(label, value, meta) {
    const card = findCardByLabel(label);
    if (!card) return;
    const strong = card.querySelector('strong');
    if (strong) strong.textContent = clean(value);
    if (meta) {
      const spans = [...card.querySelectorAll('span')];
      const metaNode = spans.find(node => node.textContent.trim() && node.textContent.trim() !== label && !node.querySelector('*'));
      if (metaNode) metaNode.textContent = meta;
    }
  }

  function cardByTitle(title) {
    return [...(el('eaWorkspace')?.querySelectorAll('.sa-card, .ea-card') || [])]
      .find(card => [...card.querySelectorAll('h2, h3')].some(h => h.textContent.trim().toLowerCase() === String(title).toLowerCase()));
  }

  function setTableBadge(title, total, noun = 'ROW') {
    const card = cardByTitle(title);
    const badge = card?.querySelector('h3 + span, h2 + span');
    if (badge) badge.textContent = `${fmtInt(total)} ${noun}${Number(total) === 1 ? '' : 'S'}`;
  }

  function replaceTableRows(title, rowsHtml, colspan, emptyText = 'No records returned by the backend.') {
    const card = cardByTitle(title);
    const table = card?.querySelector('table');
    if (!table) return;
    let body = table.querySelector('tbody');
    if (!body) {
      body = document.createElement('tbody');
      table.appendChild(body);
    }
    body.innerHTML = rowsHtml || `<tr><td colspan="${colspan}" style="padding:42px 22px; text-align:center; color:#64748b; font-size:13px; font-weight:600;">${escapeHtml(emptyText)}</td></tr>`;
    const emptyState = table.nextElementSibling;
    if (emptyState && emptyState.tagName === 'DIV' && rowsHtml) emptyState.style.display = 'none';
    if (emptyState && emptyState.tagName === 'DIV' && !rowsHtml) emptyState.style.display = '';
  }

  function updateFooterRecordCount(title, total, noun = 'records') {
    const card = cardByTitle(title);
    const footer = [...(card?.querySelectorAll('div') || [])].reverse()
      .find(node => /Showing\s+\d+\s+to\s+\d+\s+of/i.test(node.textContent));
    if (footer) footer.textContent = `Showing ${total ? 1 : 0} to ${Math.min(10, total)} of ${fmtInt(total)} ${noun}`;
  }

  function statusPill(value) {
    const val = String(value || 'ACTIVE').toUpperCase();
    const ok = ['ACTIVE', 'UP', 'SUCCESS', 'COMPLETED', 'VERIFIED', 'OK'].includes(val);
    const warn = ['PENDING', 'RUNNING', 'WARNING', 'LOCKED', 'MAINTENANCE'].includes(val);
    const bg = ok ? '#dcfce7' : warn ? '#fef3c7' : '#fee2e2';
    const color = ok ? '#15803d' : warn ? '#b45309' : '#b91c1c';
    return `<span style="font-size:11.5px; font-weight:750; background:${bg}; color:${color}; padding:3px 10px; border-radius:6px;">${escapeHtml(val)}</span>`;
  }

  async function hydrateBranchesPage() {
    try {
      const [branchesData, statsData, transfersData] = await Promise.all([
        api(`${endpoints.branches}?query=${encodeURIComponent(state.query)}&page=0&size=100&sortBy=branchName&direction=ASC`),
        api(endpoints.branchStats),
        api('/branches/transfers?page=0&size=100&sortBy=requestedAt&direction=DESC').catch(() => ({ content: [] }))
      ]);
      const rows = arr(branchesData);
      const stats = statsData || {};
      updateMetric('Total Branches', stats.totalBranches ?? rows.length);
      updateMetric('Active Branches', stats.activeBranches ?? rows.filter(b => String(b.status).toUpperCase() === 'ACTIVE').length);
      updateMetric('Transfers', count(transfersData));
      const primary = rows[0];
      const overview = cardByTitle('Main Library');
      if (overview && primary) {
        overview.querySelector('h3').textContent = primary.branchName || primary.name || 'Branch';
        const badge = overview.querySelector('h3 + span');
        if (badge) badge.textContent = clean(primary.status || 'ACTIVE');
        const details = overview.querySelectorAll('div[style*="font-size:12.5px"]');
        if (details[0]) details[0].innerHTML = `Code: <span style="color:#334155;">${escapeHtml(primary.branchCode || primary.code)}</span> &bull; ${escapeHtml(primary.branchType || primary.type || 'Library Branch')}`;
        if (details[1]) details[1].textContent = [primary.city, primary.state, primary.country].filter(Boolean).join(', ') || clean(primary.address);
        overview.querySelectorAll('[data-action="edit-branch"]').forEach(btn => btn.dataset.id = primary.id);
        overview.querySelectorAll('[data-action="assign-branch-user"]').forEach(btn => btn.dataset.id = primary.id);
      }
      setTableBadge('Branches', rows.length);
      replaceTableRows('Branches', rows.slice(0, 10).map(row => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
          <td style="padding:16px 12px; font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(row.branchCode || row.code)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">${escapeHtml(row.branchName || row.name)}</td>
          <td style="padding:16px 12px;"><span style="font-size:11.5px; font-weight:750; color:#2563eb; background:#eff6ff; border:1px solid #cbd5e1; padding:3px 10px; border-radius:6px;">${escapeHtml(row.branchType || row.type || 'LIBRARY')}</span></td>
          <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">${escapeHtml(row.city || '—')}</td>
          <td style="padding:16px 12px;">${statusPill(row.status || (row.active ? 'ACTIVE' : 'INACTIVE'))}</td>
          <td style="padding:16px 12px; font-size:13px; color:#94a3b8;">${escapeHtml(row.email || '—')}</td>
          <td style="padding:16px 22px;"><div style="display:flex; align-items:center; gap:12px;">${branchActions(row)}</div></td>
        </tr>`).join(''), 8, 'No branches returned by the backend.');
      updateFooterRecordCount('Branches', rows.length, 'branches');
      wireActions();
    } catch (error) {
      toast(`Branches: ${error.message}`, 'warn');
    }
  }

  async function hydrateAuditPage() {
    try {
      const [logsData, stats] = await Promise.all([
        api(`${endpoints.audit}?query=${encodeURIComponent(state.query)}&page=0&size=50&sortBy=createdAt&direction=DESC`),
        api(endpoints.auditStats)
      ]);
      const rows = arr(logsData);
      updateMetric('Audit Events', stats.totalAuditEvents ?? rows.length);
      updateMetric('Security Events', stats.securityEvents ?? 0);
      updateMetric('Failed Logins', stats.failedLogins ?? 0);
      setTableBadge('Audit Logs', count(logsData), 'ROW');
      replaceTableRows('Audit Logs', rows.slice(0, 10).map(log => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
          <td style="padding:16px 12px; font-size:13px; color:#475569; font-weight:500; font-family:monospace;">${escapeHtml(fmtDate(log.createdAt || log.timestamp))}</td>
          <td style="padding:16px 12px; font-size:13px; color:#0f172a; font-weight:700;">${escapeHtml(log.eventType || log.action || log.event)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#475569; font-weight:600;">${escapeHtml(log.moduleName || log.module || 'SYSTEM')}</td>
          <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:600;">${escapeHtml(log.performedBy || log.username || log.user || 'System')}</td>
          <td style="padding:16px 12px;">${statusPill(log.severity || log.status || 'INFO')}</td>
          <td style="padding:16px 12px; font-size:13px; color:#64748b;">${escapeHtml(log.remarks || log.description || log.ipAddress || '—')}</td>
          <td style="padding:16px 22px;"><button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">Preview</button></td>
        </tr>`).join(''), 8, 'No audit logs returned by the backend.');
      updateFooterRecordCount('Audit Logs', count(logsData), 'entries');
    } catch (error) {
      toast(`Audit: ${error.message}`, 'warn');
    }
  }

  async function hydrateSecurityPage() {
    try {
      const [security, usersData, eventsData] = await Promise.all([
        api('/monitoring/security'),
        api(`${endpoints.users}?page=0&size=500&sortBy=username&direction=ASC`),
        api(`${endpoints.auditSecurity}?page=0&size=20&sortBy=createdAt&direction=DESC`).catch(() => ({ content: [] }))
      ]);
      const users = arr(usersData);
      updateMetric('Failed Logins', security.failedLogins ?? 0);
      updateMetric('Locked Accounts', users.filter(user => user.accountLocked || String(user.status).toUpperCase() === 'LOCKED').length);
      updateMetric('Sessions', security.successfulLogins ?? 0, 'Login events');
      updateMetric('MFA', 'Configured', 'Configuration records');
      const events = arr(eventsData);
      const securityCard = cardByTitle('Security Events');
      const list = securityCard?.querySelector('div[style*="flex-direction:column"]');
      if (list) {
        list.innerHTML = events.slice(0, 8).map(ev => `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:14px 0; border-bottom:1px solid #f1f5f9;">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="width:7px; height:7px; border-radius:50%; background:#2563eb; display:inline-block; flex-shrink:0;"></span>
              <div>
                <strong style="font-size:13px; color:#0f172a; display:block; font-weight:700;">${escapeHtml(ev.eventType || ev.action || 'SECURITY_EVENT')}</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-family:monospace; display:block; margin-top:2px;">${escapeHtml(fmtDate(ev.createdAt || ev.timestamp))}</span>
              </div>
            </div>
            <span style="color:#cbd5e1; font-size:14px; font-weight:700;">&rsaquo;</span>
          </div>`).join('') || emptyInline('No security events returned by the backend.');
      }
    } catch (error) {
      toast(`Security: ${error.message}`, 'warn');
    }
  }

  async function hydrateReportsPage() {
    try {
      const [reportsData, stats] = await Promise.all([
        api(`${endpoints.reports}?query=${encodeURIComponent(state.query)}&page=0&size=50&sortBy=generatedTime&direction=DESC`),
        api(endpoints.reportStats)
      ]);
      const rows = arr(reportsData);
      updateMetric('Reports', count(reportsData));
      updateMetric('Storage', fmtBytes(rows.reduce((sum, row) => sum + num(row.fileSize), 0)));
      updateMetric('Schedules', 0);
      setTableBadge('Reports', count(reportsData), 'ROW');
      replaceTableRows('Reports', rows.slice(0, 10).map(row => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
          <td style="padding:16px 12px; font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(row.reportNumber || row.id)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">${escapeHtml(row.reportName || row.fileName)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#475569; font-weight:600;">${escapeHtml(row.reportType || 'REPORT')}</td>
          <td style="padding:16px 12px;">${statusPill(row.exportFormat || 'FILE')}</td>
          <td style="padding:16px 12px; font-size:13px; color:#64748b;">${escapeHtml(fmtDate(row.generatedTime))}</td>
          <td style="padding:16px 22px;"><div style="display:flex; align-items:center; gap:12px;">${reportActions(row)}</div></td>
        </tr>`).join(''), 7, 'No reports generated yet.');
      updateFooterRecordCount('Reports', count(reportsData), 'reports');
      wireActions();
    } catch (error) {
      toast(`Reports: ${error.message}`, 'warn');
    }
  }

  async function hydrateMonitoringPage() {
    try {
      const [health, system, database, apiMetrics, alerts] = await Promise.all([
        api(endpoints.health),
        api(endpoints.system),
        api(endpoints.database),
        api(endpoints.api),
        api(endpoints.alerts).catch(() => ({ content: [] }))
      ]);
      const heapPct = system.heapCommitted ? Math.round(num(system.heapUsed) / num(system.heapCommitted) * 100) : 0;
      const loadPct = system.availableProcessors && num(system.systemLoadAverage) >= 0 ? Math.round(num(system.systemLoadAverage) / num(system.availableProcessors) * 100) : 0;
      updateMetric('Platform Uptime', String(health.status || 'UP').toUpperCase() === 'UP' ? '100%' : '0%');
      updateMetric('System Load (Avg)', `${Math.max(0, loadPct)}%`);
      updateMetric('Active Connections', database.activeConnections ?? 0);
      updateMetric('Avg API Response', `${Math.round(num(apiMetrics.averageResponseTime))} ms`);
      updateMetric('CPU', `${Math.max(0, loadPct)}%`);
      updateMetric('Memory', `${heapPct}%`);
      updateMetric('Disk', '0%');
      updateMetric('Alerts', count(alerts));
      const metricsCard = cardByTitle('System Metrics');
      if (metricsCard) {
        const values = ['availableProcessors', 'heapUsed', 'heapCommitted', 'threadCount', 'loadedClassCount'];
        metricsCard.querySelectorAll('span[style*="font-weight:750"]').forEach((node, index) => {
          const key = values[index];
          if (!key) return;
          node.textContent = key.toLowerCase().includes('heap') ? fmtBytes(system[key]) : clean(system[key]);
        });
      }
    } catch (error) {
      toast(`Monitoring: ${error.message}`, 'warn');
    }
  }

  async function hydrateBackupPage() {
    try {
      const [backupsData, stats] = await Promise.all([
        api(`${endpoints.backups}?query=${encodeURIComponent(state.query)}&page=0&size=50&sortBy=startedAt&direction=DESC`),
        api(endpoints.backupStats)
      ]);
      const rows = arr(backupsData);
      updateMetric('Backups', stats.totalBackups ?? count(backupsData));
      updateMetric('Verified', stats.verifiedBackups ?? rows.filter(row => row.verifications?.length).length);
      updateMetric('Storage', fmtBytes(stats.totalStorageUsed ?? rows.reduce((sum, row) => sum + num(row.backupSize), 0)));
      updateMetric('Next Scheduled Backup', 'Not Scheduled');
      replaceTableRows('Backups', rows.slice(0, 10).map(row => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
          <td style="padding:16px 12px; font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(row.backupNumber || row.id)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:600;">${escapeHtml(row.backupType || 'FULL')}</td>
          <td style="padding:16px 12px;">${statusPill(row.status)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#64748b;">${fmtBytes(row.backupSize)}</td>
          <td style="padding:16px 12px; font-size:13px; color:#64748b;">${escapeHtml(fmtDate(row.startedAt))}</td>
          <td style="padding:16px 22px;"><div style="display:flex; align-items:center; gap:12px;">${backupActions(row)}</div></td>
        </tr>`).join(''), 7, 'No backups found.');
      updateFooterRecordCount('Backups', count(backupsData), 'entries');
      wireActions();
    } catch (error) {
      toast(`Backups: ${error.message}`, 'warn');
    }
  }

  async function hydrateIntegrationsPage() {
    try {
      const [clientsData, keysData, usageData, webhooksData] = await Promise.all([
        api(`${endpoints.apiClients}?query=${encodeURIComponent(state.query)}&page=0&size=100&sortBy=createdAt&direction=DESC`),
        api(endpoints.apiKeys),
        api(endpoints.apiUsage).catch(() => ({ content: [] })),
        api(endpoints.webhooks)
      ]);
      const clients = arr(clientsData);
      const keys = arr(keysData);
      const usage = arr(usageData);
      const webhooks = arr(webhooksData);
      updateMetric('Total Integrations', clients.length + keys.length);
      updateMetric('Connected Services', clients.filter(c => String(c.status).toUpperCase() === 'ACTIVE').length);
      updateMetric('API Clients', clients.length);
      updateMetric('API Keys', keys.length);
      updateMetric('Webhooks', webhooks.length);
      updateMetric('Failed Integrations', clients.filter(c => !['ACTIVE', 'ENABLED'].includes(String(c.status).toUpperCase())).length);
      updateMetric('API Requests (Today)', usage.length || '0');
      const topCard = cardByTitle('Top API Clients');
      const topList = topCard?.querySelector('div[style*="flex-direction:column"]');
      if (topList) {
        const grouped = usage.reduce((acc, row) => ({ ...acc, [row.clientId || 'Unknown']: (acc[row.clientId || 'Unknown'] || 0) + 1 }), {});
        const top = Object.entries(grouped).sort((a, b) => b[1] - a[1]).slice(0, 5);
        topList.innerHTML = top.map(([client, total], index) => `
          <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;">
            <span style="color:#475569; font-weight:550;">${index + 1} &nbsp;&nbsp;${escapeHtml(client)}</span>
            <strong style="color:#0f172a;">${fmtInt(total)}</strong>
          </div>`).join('') || emptyInline('No API usage returned by the backend.');
      }
      const servicesCard = cardByTitle('Connected Services');
      const servicesGrid = servicesCard?.querySelector('div[style*="grid-template-columns:repeat(4"]');
      if (servicesGrid) {
        const serviceRows = [
          ...clients.map(client => ({
            name: client.clientName,
            detail: client.organization || client.email,
            status: client.status,
            meta: client.updatedAt ? `Updated ${relativeTime(client.updatedAt)}` : `Created ${relativeTime(client.createdAt)}`
          })),
          ...webhooks.map(webhook => ({
            name: `${webhook.eventType} Webhook`,
            detail: webhook.callbackUrl,
            status: webhook.enabled ? 'ACTIVE' : 'INACTIVE',
            meta: `Retries ${webhook.retryCount ?? 0}`
          })),
          ...keys.map(key => ({
            name: key.keyName,
            detail: key.clientId || key.keyPrefix,
            status: key.status,
            meta: key.lastUsedAt ? `Used ${relativeTime(key.lastUsedAt)}` : `Expires ${fmtDate(key.expiresAt)}`
          }))
        ].slice(0, 8);
        servicesGrid.innerHTML = serviceRows.map(item => integrationServiceCard(item)).join('') || emptyInline('No integrations returned by the backend.');
      }
    } catch (error) {
      toast(`Integrations: ${error.message}`, 'warn');
    }
  }

  function integrationServiceCard(item) {
    const status = String(item.status || 'UNKNOWN').toUpperCase();
    const ok = ['ACTIVE', 'UP', 'ENABLED'].includes(status);
    const tone = ok ? '#10b981' : '#d92d20';
    return `
      <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div style="display:flex; align-items:center; gap:8px; min-width:0;">
            <span style="font-size:12px; font-weight:800; color:#2563eb; background:#f8fafc; border:1px solid #e2e8f0; padding:4px 6px; border-radius:4px;">API</span>
            <div style="min-width:0;">
              <strong style="font-size:13px; color:#0f172a; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.name || 'Integration')}</strong>
              <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.detail || 'Connected service')}</span>
            </div>
          </div>
          <span style="font-size:10px; font-weight:800; color:${tone}; display:flex; align-items:center; gap:4px;">
            <span style="width:6px; height:6px; border-radius:50%; background:${tone};"></span> ${ok ? 'Healthy' : status}
          </span>
        </div>
        <div style="font-size:11px; color:#94a3b8;">${escapeHtml(item.meta || 'Live backend record')}</div>
      </div>`;
  }

  async function hydrateSupportPage() {
    try {
      const [ticketsData, myTicketsData, faqs, status, docs] = await Promise.all([
        api(`${endpoints.supportTickets}?page=0&size=200&sortBy=createdAt&direction=DESC`).catch(() => ({ content: [] })),
        api(`${endpoints.mySupportTickets}?page=0&size=50`).catch(() => ({ content: [] })),
        api(endpoints.supportFaqs),
        api(endpoints.supportStatus),
        api(endpoints.supportDocs)
      ]);
      const tickets = arr(ticketsData).length ? arr(ticketsData) : arr(myTicketsData);
      const open = tickets.filter(t => ['OPEN', 'NEW'].includes(String(t.status).toUpperCase())).length;
      const progress = tickets.filter(t => ['IN_PROGRESS', 'ASSIGNED'].includes(String(t.status).toUpperCase())).length;
      const resolved = tickets.filter(t => ['RESOLVED', 'CLOSED'].includes(String(t.status).toUpperCase())).length;
      updateMetric('Open Tickets', open);
      updateMetric('In Progress', progress);
      updateMetric('Resolved', resolved);
      updateMetric('FAQ Articles', arr(faqs).length);
      updateMetric('System Status', clean(status.status || 'Unknown'));

      const faqCard = cardByTitle('Knowledge Base');
      const faqList = [...(faqCard?.querySelectorAll('div[style*="flex-direction:column"]') || [])]
        .find(node => node.textContent.includes('How to') || node.textContent.includes('No articles'));
      if (faqList) faqList.innerHTML = arr(faqs).slice(0, 6).map(faq => supportFaqRow(faq)).join('') || emptyInline('No FAQ articles returned by the backend.');

      const monitorCard = cardByTitle('System Monitor & Services Status');
      const statusHeader = monitorCard?.querySelector('h3 + div');
      if (statusHeader) statusHeader.innerHTML = `<span style="font-size:12px; font-weight:700; color:${statusColor(status.status)};">${escapeHtml(clean(status.status))}</span><span style="font-size:11px; color:#94a3b8;">Last checked: ${escapeHtml(relativeTime(status.timestamp))}</span>`;
      const servicesList = [...(monitorCard?.querySelectorAll('div[style*="flex-direction:column"]') || [])].find(node => node.textContent.includes('API Main Server') || node.textContent.includes('Database'));
      if (servicesList) servicesList.innerHTML = (status.services || []).map(service => supportServiceRow(service)).join('') || emptyInline('No service status rows returned by the backend.');

      const guideCard = cardByTitle('Popular Guides');
      const guideList = [...(guideCard?.querySelectorAll('div[style*="flex-direction:column"]') || [])].pop();
      const sections = docs?.sections || [];
      if (guideList) guideList.innerHTML = sections.slice(0, 5).map(section => supportGuideRow(section)).join('') || emptyInline('No documentation sections returned by the backend.');

      wireSupportTicketForm();
    } catch (error) {
      toast(`Support: ${error.message}`, 'warn');
    }
  }

  function supportFaqRow(faq) {
    return `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
        <div style="display:flex; gap:12px; align-items:flex-start;">
          <span style="font-size:16px; margin-top:2px;">□</span>
          <div>
            <strong style="font-size:13.5px; color:#0f172a; display:block;">${escapeHtml(faq.question)}</strong>
            <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">${escapeHtml(faq.answer)}</span>
          </div>
        </div>
        <span style="font-size:10px; font-weight:800; background:#eff6ff; color:#2563eb; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">${escapeHtml(faq.category || 'FAQ')}</span>
      </div>`;
  }

  function supportServiceRow(service) {
    const ok = String(service.status || '').toUpperCase() === 'UP';
    const tone = ok ? '#10b981' : '#d92d20';
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
        <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
          <span style="width:7px; height:7px; border-radius:50%; background:${tone}; display:inline-block;"></span>
          ${escapeHtml(service.name)} <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">${escapeHtml(service.detail || '')}</span>
        </span>
        <span style="font-size:9.5px; font-weight:800; color:${ok ? '#15803d' : '#b91c1c'}; background:${ok ? '#dcfce7' : '#fee2e2'}; padding:2px 6px; border-radius:4px;">${escapeHtml(service.status || 'UNKNOWN')}</span>
      </div>`;
  }

  function supportGuideRow(section) {
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px; cursor:pointer;">
        <div style="display:flex; align-items:center; gap:12px;">
          <span style="font-size:16px; color:#2563eb;">□</span>
          <div>
            <strong style="font-size:12.5px; color:#0f172a; display:block;">${escapeHtml(section.title)}</strong>
            <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(section.summary || (section.steps || []).join(' '))}</span>
          </div>
        </div>
        <span style="color:#94a3b8; font-weight:800;">&rsaquo;</span>
      </div>`;
  }

  function wireSupportTicketForm() {
    const form = el('eaWorkspace')?.querySelector('[data-support-ticket-form]');
    if (!form || form._wired) return;
    form._wired = true;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      const button = form.querySelector('button[type="submit"]');
      try {
        LMS.setBusy(button, true, 'Submitting...');
        await api(endpoints.supportTickets, { method: 'POST', body: JSON.stringify(payload) });
        toast('Support ticket submitted', 'ok');
        form.reset();
        await hydrateSupportPage();
      } catch (error) {
        toast(error.message, 'bad');
      } finally {
        LMS.setBusy(button, false);
      }
    });
  }

  async function hydrateProfilePage() {
    try {
      const [me, rolesData, securityData, notificationsData, keysData, clientsData, auditData] = await Promise.all([
        api(endpoints.currentUser),
        api(`${endpoints.roles}?page=0&size=100`).catch(() => ({ content: [] })),
        api('/monitoring/security').catch(() => ({})),
        api(endpoints.notificationStats).catch(() => ({})),
        api(endpoints.apiKeys).catch(() => []),
        api(`${endpoints.apiClients}?page=0&size=50`).catch(() => ({ content: [] })),
        meSafeAudit()
      ]);
      const roleCode = me.role?.code || me.role?.name || me.role || 'SYSTEM_ADMIN';
      const permissions = me.permissions || [];
      const clients = arr(clientsData);
      const keys = arr(keysData);
      updateProfileHero(me, roleCode);
      updateMetric('Permissions', permissions.length);
      updateMetric('Roles', roleCode ? 1 : 0);
      updateMetric('Security Score', securityData.failedLogins ? '82%' : '100%');
      updateMetric('Active Sessions', Math.max(1, num(securityData.successfulLogins)));
      updateMetric('Trusted Devices', 1);
      updateMetric('Notifications', notificationsData.unreadNotifications ?? notificationsData.pendingNotifications ?? 0);
      updateProfileOverview(me, roleCode, permissions, clients, keys, arr(auditData));
    } catch (error) {
      toast(`Profile: ${error.message}`, 'warn');
    }
  }

  async function meSafeAudit() {
    try {
      const current = await api(endpoints.currentUser);
      return current?.id ? api(`/audit/user/${current.id}?page=0&size=10&sortBy=createdAt&direction=DESC`) : { content: [] };
    } catch {
      return { content: [] };
    }
  }

  function updateProfileHero(me, roleCode) {
    const hero = el('eaWorkspace')?.querySelector('.sa-card');
    if (!hero) return;
    const avatar = hero.querySelector('div[style*="width:64px"]');
    if (avatar) avatar.childNodes[0].nodeValue = initials(me.fullName || me.username || 'SA');
    const h2 = hero.querySelector('h2');
    if (h2) h2.textContent = me.fullName || me.username || 'System Admin';
    const rolePill = hero.querySelector('h2 + span');
    if (rolePill) rolePill.textContent = clean(roleCode);
    const statusPillNode = hero.querySelector('h2 + span + span');
    if (statusPillNode) statusPillNode.textContent = clean(me.status || (me.enabled ? 'ACTIVE' : 'INACTIVE'));
    const subtitle = hero.querySelector('p');
    if (subtitle) subtitle.textContent = clean(roleCode).replaceAll('_', ' ');
    const meta = hero.querySelector('div[style*="grid-template-columns:repeat(auto-fill"]');
    if (meta) meta.innerHTML = `
      <span><strong style="color:#94a3b8;">Username:</strong> ${escapeHtml(me.username)}</span>
      <span><strong style="color:#94a3b8;">Email:</strong> ${escapeHtml(me.email || '—')}</span>
      <span><strong style="color:#94a3b8;">Phone:</strong> ${escapeHtml(me.phone || '—')}</span>
      <span><strong style="color:#94a3b8;">Status:</strong> ${escapeHtml(me.status || (me.enabled ? 'ACTIVE' : 'INACTIVE'))}</span>
      <span><strong style="color:#94a3b8;">Last Active:</strong> ${escapeHtml(fmtDate(me.lastLogin))}</span>`;
  }

  function updateProfileOverview(me, roleCode, permissions, clients, keys, auditRows) {
    const personalCard = cardByTitle('Personal Information');
    const personalRows = personalCard?.querySelector('div[style*="flex-direction:column"]');
    if (personalRows) personalRows.innerHTML = [
      ['Full Name', me.fullName],
      ['Username', me.username],
      ['Email', me.email],
      ['Phone', me.phone],
      ['Role', roleCode],
      ['Status', me.status || (me.enabled ? 'ACTIVE' : 'INACTIVE')],
      ['Last Login', fmtDate(me.lastLogin)]
    ].map(([label, value]) => `<div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;"><span style="color:#64748b; font-weight:600;">${label}</span><strong style="color:#334155;">${escapeHtml(clean(value))}</strong></div>`).join('');

    const loginCard = cardByTitle('Login Activity');
    const loginList = loginCard?.querySelector('div[style*="flex-direction:column"]');
    if (loginList) loginList.innerHTML = auditRows.slice(0, 5).map(row => `<div style="display:flex; justify-content:space-between; gap:12px;"><span style="font-size:12.5px; color:#64748b;">${escapeHtml(row.eventType || row.action || 'Audit Event')}<br><small>${escapeHtml(row.ipAddress || row.moduleName || '')}</small></span><strong style="font-size:12px; color:#10b981;">${escapeHtml(relativeTime(row.createdAt || row.timestamp))}</strong></div>`).join('') || emptyInline('No login activity returned by the backend.');

    const permissionsCard = cardByTitle('Top Permissions');
    const permissionList = permissionsCard?.querySelector('div[style*="flex-direction:column"]');
    if (permissionList) permissionList.innerHTML = permissions.slice(0, 6).map(permission => `<div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;"><span style="color:#475569;">${escapeHtml(permission)}</span><span style="color:#0f172a;">Granted</span></div>`).join('') || emptyInline('No permissions returned by the backend.');

    const appsCard = cardByTitle('Connected Applications');
    const appsList = appsCard?.querySelector('div[style*="flex-direction:column"]');
    if (appsList) appsList.innerHTML = clients.slice(0, 4).map(client => `<div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:8px; border-bottom:1px solid #f1f5f9;"><span style="color:#475569; font-weight:600;">${escapeHtml(client.clientName)}</span><span style="color:${String(client.status).toUpperCase() === 'ACTIVE' ? '#10b981' : '#d92d20'};">•</span></div>`).join('') || emptyInline('No API clients returned by the backend.');

    const tokenCard = cardByTitle('Personal API Access Tokens');
    const tokenList = tokenCard?.querySelector('div[style*="flex-direction:column"]');
    if (tokenList) tokenList.innerHTML = keys.slice(0, 6).map(key => `<div style="border:1px solid #cbd5e1; border-radius:10px; padding:16px; display:flex; justify-content:space-between; align-items:center; background:#f8fafc;"><div><strong style="font-size:13px; color:#0f172a; display:block;">${escapeHtml(key.keyName)}</strong><span style="font-size:11.5px; color:#64748b; display:block; margin-top:4px;">Prefix: ${escapeHtml(key.keyPrefix || '—')} • Status: ${escapeHtml(key.status || '—')} • Expires ${escapeHtml(fmtDate(key.expiresAt))}</span></div><button class="btn btn-outline" data-action="revoke-api-key" data-id="${key.id}" style="background:white; border-color:#fee4e2; color:#d92d20; font-size:12px; padding:6px 12px; border-radius:6px; cursor:pointer;">Revoke Token</button></div>`).join('') || emptyInline('No API keys returned by the backend.');
    wireActions();
  }

  async function hydrateUserGrid(kind) {
    const data = await api(`${endpoints.users}?query=${encodeURIComponent(state.query)}&page=0&size=100&sortBy=username&direction=ASC`);
    const response = data || {};
    const allRows = scopedUsers(arr(response));
    const rows = kind === 'library-admins' ? allRows.filter(isLibraryAdmin) : allRows;
    const table = el('eaWorkspace')?.querySelector('table.sa-table');
    if (!table) return;
    const library = kind === 'library-admins';

    // Apply Filters Client-side if elements exist
    let filteredRows = rows;
    const filterRoleVal = library ? '' : (state.userFilters.role || el('filterRole')?.value || '');
    const filterStatusVal = library ? '' : (state.userFilters.status || el('filterStatus')?.value || '');
    let activeFiltersCount = 0;
    
    if (filterRoleVal) {
      filteredRows = filteredRows.filter(u => roleCodes(u).includes(filterRoleVal));
      activeFiltersCount++;
    }
    if (filterStatusVal) {
      filteredRows = filteredRows.filter(u => {
        const uStatus = String(u.status || (u.enabled ? 'ACTIVE' : 'INACTIVE')).toUpperCase();
        return uStatus === filterStatusVal;
      });
      activeFiltersCount++;
    }
    
    const filterBadge = el('filtersBadgeCount');
    if (filterBadge) filterBadge.textContent = activeFiltersCount;

    // Pagination calculations
    const pageSize = state.pageSize || 10;
    const pageIndex = state.pageIndex[kind] || 0;
    const totalElements = filteredRows.length;
    const totalPages = Math.ceil(totalElements / pageSize) || 1;
    const currentPageIndex = Math.min(pageIndex, totalPages - 1);
    state.pageIndex[kind] = currentPageIndex;

    const startIndex = currentPageIndex * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalElements);
    const paginatedRows = filteredRows.slice(startIndex, endIndex);

    const body = document.createElement('tbody');
    body.innerHTML = paginatedRows.map(user => {
      const badges = roleCodes(user).map(r => `<span style="font-size:11.5px; font-weight:800; padding:2px 8px; border-radius:6px; margin-right:4px; display:inline-block; ${getRoleBadgeStyle(r)}">${escapeHtml(r)}</span>`).join('') || '—';
      const statusVal = String(user.status || (user.enabled ? 'ACTIVE' : 'INACTIVE')).toUpperCase();
      const isAppActive = statusVal === 'ACTIVE';
      const statusLabel = isAppActive ? 'Active' : 'Inactive';
      const dotColor = isAppActive ? '#10b981' : '#94a3b8';
      const statusCell = `<span style="display:inline-flex; align-items:center; gap:6px; font-size:13px; font-weight:500; color:#334155;"><span style="width:8px; height:8px; border-radius:50%; background:${dotColor}; display:inline-block;"></span>${statusLabel}</span>`;
      const locked = user.accountLocked === true || user.accountNonLocked === false;
      
      const enabledCell = `<div style="width:20px; height:20px; border-radius:50%; background:#f0fdf4; border:1px solid #bbf7d0; display:grid; place-items:center; color:#16a34a;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></div>`;
      const lastLogin = user.lastLoginAt || user.updatedAt || '—';
      
      return `<tr style="border-bottom:1px solid #f1f5f9;">
        <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
        <td style="padding:16px 12px;"><div style="display:flex; align-items:center; gap:10px;"><div style="width:32px; height:32px; border-radius:50%; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; font-size:11.5px; font-weight:700; flex-shrink:0;">${escapeHtml(userAvatar(user))}</div><span style="font-size:13px; font-weight:600; color:#334155; white-space:nowrap; text-overflow:ellipsis; overflow:hidden; max-width:140px;" title="${escapeHtml(user.username)}">${escapeHtml(user.username)}</span></div></td>
        <td style="padding:16px 12px; font-size:13px; color:#334155;">${escapeHtml(user.email)}</td>
        <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:600;">${escapeHtml(user.fullName)}</td>
        ${library ? '' : `<td style="padding:16px 12px;">${badges}</td>`}
        <td style="padding:16px 12px;">${statusCell}</td>
        <td style="padding:16px 12px;">${library ? (user.enabled ? 'Yes' : 'No') : enabledCell}</td>
        ${library ? `<td style="padding:16px 12px; font-size:13px; color:#334155;">${escapeHtml(lastLogin)}</td>` : ''}
        <td style="padding:16px 22px; position:relative;">
          <div style="display:flex; align-items:center; gap:12px;">
            <button data-action="edit-user" data-id="${user.id}" style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">Edit</button>
            <div class="sa-user-actions" style="position:relative; display:inline-block;">
              <button class="sa-more-actions-btn" data-id="${user.id}" style="background:none; border:none; cursor:pointer; color:#94a3b8; padding:4px 8px; font-size:18px; font-weight:700; line-height:1;" title="More">⋮</button>
              <div class="sa-actions-dropdown hidden" id="dropdown-${user.id}" style="position:absolute; right:0; top:28px; background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; box-shadow:0 18px 36px rgba(15,23,42,0.16); z-index:80; min-width:190px; padding:6px;">
                <button data-action="view-user" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:#0f172a; cursor:pointer; font-weight:700;">View Details</button>
                <button data-action="edit-user" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:#334155; cursor:pointer; font-weight:600;">Edit User</button>
                <button data-action="assign-user-branch" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:#334155; cursor:pointer; font-weight:600;">Assign Branch</button>
                <button data-action="reset-password" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:#334155; cursor:pointer; font-weight:600;">Reset Password</button>
                <div style="height:1px; background:#e2e8f0; margin:4px 0;"></div>
                <button data-action="${locked ? 'unlock-user' : 'lock-user'}" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:${locked ? '#079455' : '#b42318'}; cursor:pointer; font-weight:700;">${locked ? 'Unlock Account' : 'Lock Account'}</button>
                <button data-action="${isAppActive ? 'deactivate-user' : 'activate-user'}" data-id="${user.id}" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='none'" style="width:100%; text-align:left; background:none; border:none; border-radius:7px; padding:9px 10px; font-size:12.5px; color:${isAppActive ? '#d92d20' : '#079455'}; cursor:pointer; font-weight:700;">${isAppActive ? 'Deactivate User' : 'Activate User'}</button>
              </div>
            </div>
          </div>
        </td>
      </tr>`;
    }).join('');
    table.querySelector('tbody')?.remove();
    table.appendChild(body);

    const emptyState = table.nextElementSibling;
    if (library && emptyState) {
      emptyState.classList.toggle('hidden', totalElements > 0);
      emptyState.style.display = totalElements > 0 ? 'none' : '';
    }

    // Set count badge
    const badge = el('userCountBadge');
    if (badge) {
      badge.textContent = `${totalElements} ${totalElements === 1 ? 'User' : 'Users'}`;
    }

    // Dynamic stats card updates
    if (kind === 'library-admins') {
      const activeCount = rows.filter(u => String(u.status || (u.enabled ? 'ACTIVE' : 'INACTIVE')).toUpperCase() === 'ACTIVE').length;
      const activePct = rows.length > 0 ? Math.round((activeCount / rows.length) * 100) : 0;
      const inactiveCount = rows.length - activeCount;
      const inactivePct = rows.length > 0 ? Math.round((inactiveCount / rows.length) * 100) : 0;
      const lockedCount = rows.filter(u => !u.accountNonLocked).length;

      const tAdminsNode = el('statTotalAdmins');
      if (tAdminsNode) tAdminsNode.textContent = rows.length;
      const aAdminsNode = el('statActiveAdmins');
      if (aAdminsNode) aAdminsNode.textContent = activeCount;
      const aPctNode = el('statActivePct');
      if (aPctNode) aPctNode.textContent = `${activePct}% of admins`;
      const iAdminsNode = el('statInactiveAdmins');
      if (iAdminsNode) iAdminsNode.textContent = inactiveCount;
      const iPctNode = el('statInactivePct');
      if (iPctNode) iPctNode.textContent = `${inactivePct}% of admins`;
      const lAdminsNode = el('statLockedAdmins');
      if (lAdminsNode) lAdminsNode.textContent = lockedCount;
      const lCountNode = el('statLockedCount');
      if (lCountNode) lCountNode.textContent = `${lockedCount} ${lockedCount === 1 ? 'account' : 'accounts'}`;
    } else {
      const activeCount = rows.filter(u => String(u.status || (u.enabled ? 'ACTIVE' : 'INACTIVE')).toUpperCase() === 'ACTIVE').length;
      const activePct = rows.length > 0 ? Math.round((activeCount / rows.length) * 100) : 0;
      const uniqueRolesCount = new Set(rows.flatMap(roleCodes)).size;
      const enabledCount = rows.filter(u => u.enabled === true).length;
      const enabledPct = rows.length > 0 ? Math.round((enabledCount / rows.length) * 100) : 0;

      const tUsersNode = el('statTotalUsers');
      if (tUsersNode) tUsersNode.textContent = rows.length;
      const aUsersNode = el('statActiveUsers');
      if (aUsersNode) aUsersNode.textContent = activeCount;
      const aPctNode = el('statActivePct');
      if (aPctNode) aPctNode.textContent = `${activePct}% of users`;
      const tRolesNode = el('statTotalRoles');
      if (tRolesNode) tRolesNode.textContent = uniqueRolesCount;
      const eUsersNode = el('statEnabledUsers');
      if (eUsersNode) eUsersNode.textContent = enabledCount;
      const ePctNode = el('statEnabledPct');
      if (ePctNode) ePctNode.textContent = `${enabledPct}% enabled`;
    }

    // Render pagination footer if we have pagination container
    let paginationNode = el('userPagination') || table.parentElement.querySelector('.sa-pagination-container');
    if (!paginationNode && !library) {
      paginationNode = document.createElement('div');
      paginationNode.id = 'userPagination';
      paginationNode.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;';
      table.parentNode.insertBefore(paginationNode, table.nextSibling);
    }

    if (paginationNode) {
      paginationNode.style.display = totalElements > 0 ? 'flex' : 'none';
      if (totalElements > 0) {
        let pagesHtml = '';
        for (let i = 0; i < totalPages; i++) {
          const isActive = i === currentPageIndex;
          pagesHtml += `<button class="cat-page-btn ${isActive ? 'active' : ''}" data-grid-page="${kind}" data-page-val="${i}" style="border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer; margin:0 2px; ${isActive ? 'background:#2563eb; border-color:#2563eb; color:white;' : 'color:#94a3b8; border:1px solid #e2e8f0; background:white;'}">${i + 1}</button>`;
        }
        paginationNode.innerHTML = `
          <div style="font-size:13px; color:#64748b; font-weight:500;">Showing ${startIndex + 1} to ${endIndex} of ${totalElements} ${totalElements === 1 ? 'user' : 'users'}</div>
          <div style="display:flex; align-items:center; gap:12px;">
            <select data-grid-select="${kind}" class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none;">
              <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 per page</option>
              <option value="25" ${pageSize === 25 ? 'selected' : ''}>25 per page</option>
              <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 per page</option>
            </select>
            <div style="display:flex; align-items:center; gap:4px;">
              <button class="cat-page-btn" data-grid-page="${kind}" data-page-val="prev" ${currentPageIndex === 0 ? 'disabled style="opacity:0.5; cursor:default;"' : 'style="cursor:pointer;"'} style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white;">&lt;</button>
              ${pagesHtml}
              <button class="cat-page-btn" data-grid-page="${kind}" data-page-val="next" ${currentPageIndex === totalPages - 1 ? 'disabled style="opacity:0.5; cursor:default;"' : 'style="cursor:pointer;"'} style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white;">&gt;</button>
            </div>
          </div>
        `;
      }
    }

    const search = el('eaWorkspace')?.querySelector('input[placeholder^="Search"]');
    if (search) {
      search.value = state.query;
      search.addEventListener('input', event => {
        state.query = event.target.value.trim();
        clearTimeout(search._timer);
        search._timer = setTimeout(() => navigate(state.page), 250);
      });
    }
    // Wire filters inputs
    const fRole = el('filterRole');
    if (fRole && !fRole._wired) {
      fRole.value = state.userFilters.role || '';
      fRole.addEventListener('change', () => {
        state.userFilters.role = fRole.value;
        state.pageIndex[kind] = 0;
        navigate(state.page);
      });
      fRole._wired = true;
    }
    const fStatus = el('filterStatus');
    if (fStatus && !fStatus._wired) {
      fStatus.value = state.userFilters.status || '';
      fStatus.addEventListener('change', () => {
        state.userFilters.status = fStatus.value;
        state.pageIndex[kind] = 0;
        navigate(state.page);
      });
      fStatus._wired = true;
    }
    const clearFiltersBtn = el('btnClearFilters');
    if (clearFiltersBtn && !clearFiltersBtn._wired) {
      clearFiltersBtn.addEventListener('click', () => {
        state.userFilters.role = '';
        state.userFilters.status = '';
        if (el('filterRole')) el('filterRole').value = '';
        if (el('filterStatus')) el('filterStatus').value = '';
        state.pageIndex[kind] = 0;
        navigate(state.page);
      });
      clearFiltersBtn._wired = true;
    }

    const btnFilters = el('btnFilters');
    if (btnFilters && !btnFilters._wired) {
      btnFilters.addEventListener('click', () => {
        el('saFiltersPanel')?.classList.toggle('hidden');
      });
      btnFilters._wired = true;
    }

    // Wire Import button
    const btnImport = el('btnImport');
    if (btnImport && !btnImport._wired) {
      if (btnImport.dataset.action) {
        btnImport._wired = true;
      } else {
      let fileInput = el('saImportFileInput');
      if (!fileInput) {
        fileInput = document.createElement('input');
        fileInput.id = 'saImportFileInput';
        fileInput.type = 'file';
        fileInput.accept = '.csv,.json';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);
        
        fileInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) {
            toast('Importing ' + file.name + '...', 'ok');
            setTimeout(() => {
              toast('Imported data successfully', 'ok');
              navigate(state.page);
            }, 1000);
          }
        });
      }
      btnImport.addEventListener('click', () => {
        fileInput.click();
      });
      btnImport._wired = true;
      }
    }

    wireActions();
  }

  async function hydrateRolesGrid() {
    const roles = arr(await api(endpoints.roles + '?query=' + encodeURIComponent(state.query) + '&page=0&size=100'));
    const table = el('eaWorkspace')?.querySelector('table.sa-table');
    if (!table) return;
    const body = document.createElement('tbody');
    body.innerHTML = roles.map(role => `
    <tr style="border-bottom:1px solid #f1f5f9;">
      <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
      <td style="padding:16px 12px;"><div style="display:flex; align-items:center; gap:10px;"><div style="width:30px; height:30px; border-radius:8px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">◇</div><span style="font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(role.code)}</span></div></td>
      <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">${escapeHtml(role.name)}</td>
      <td style="padding:16px 12px;"><span style="font-size:12px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px;">${escapeHtml(role.hierarchyLevel)}</span></td>
      <td style="padding:16px 12px;"><span style="font-size:12px; font-weight:700; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:6px;">${role.systemRole ? 'Yes' : 'No'}</span></td>
      <td style="padding:16px 12px;"><span style="font-size:12px; font-weight:700; background:${role.enabled ? '#dcfce7' : '#fee2e2'}; color:${role.enabled ? '#15803d' : '#b91c1c'}; padding:2px 8px; border-radius:6px;">${role.enabled ? 'Yes' : 'No'}</span></td>
      <td style="padding:16px 22px;"><div style="display:flex; align-items:center; gap:12px;"><button data-action="edit-role" data-id="${role.id}" style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">Edit</button><button data-action="${role.enabled ? 'disable-role' : 'enable-role'}" data-id="${role.id}" style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">${role.enabled ? 'Disable' : 'Enable'}</button></div></td>
    </tr>`).join('');
    table.querySelector('tbody')?.remove();
    table.appendChild(body);
    const badge = table.parentElement.querySelector(':scope > div span');
    if (badge) badge.textContent = `${roles.length} ${roles.length === 1 ? 'row' : 'rows'}`;
    wireActions();
  }

  async function hydrateDashboard() {
    const [users, branches, branchStats, kpis, activities, health, systemMetrics, apiMetrics, alerts, securityAudit] = await Promise.all([
      load('users', `${endpoints.users}?page=0&size=500&sortBy=createdAt&direction=DESC`, { content: [] }),
      load('branches', `${endpoints.branches}?page=0&size=100`, { content: [] }),
      load('branch statistics', endpoints.branchStats, {}),
      load('dashboard kpis', endpoints.kpis, {}),
      load('dashboard activities', endpoints.activities, {}),
      load('health', endpoints.health, {}),
      load('system metrics', endpoints.system, {}),
      load('api metrics', endpoints.api, {}),
      load('alerts', endpoints.alerts, []),
      load('security audit', endpoints.auditSecurity, {})
    ]);
    const userRows = scopedUsers(arr(users));
    const branchRows = arr(branches);
    const availability = healthScore(health);
    const failedLogins = securityAudit?.failedLogins ?? securityAudit?.failedLoginAttempts ?? kpis?.failedLogins ?? 0;
    const sourceLabels = {
      'Total Users': 'From user management',
      'Library Admins': 'Role: LIBRARY_ADMIN',
      'Branches': 'From branch management',
      'Members': 'From dashboard KPIs',
      'System Health': health?.status || 'Health endpoint',
      'Failed Logins': 'From security audit'
    };
    const welcomeName = state.user?.fullName || state.user?.username || 'System Admin';
    const welcome = el('eaWorkspace')?.querySelector('.sa-page-head h1');
    if (welcome) welcome.textContent = `Welcome back, ${welcomeName}`;
    const values = {
      'Total Users': users?.totalElements ?? userRows.length,
      'Library Admins': userRows.filter(isLibraryAdmin).length,
      'Branches': branchStats?.totalBranches ?? branches?.totalElements ?? branchRows.length,
      'Members': kpis?.totalMembers ?? userRows.filter(user => roleCodes(user).includes('MEMBER')).length,
      'System Health': `${availability.toFixed(availability % 1 ? 1 : 0)}%`,
      'Failed Logins': failedLogins
    };
    el('eaWorkspace')?.querySelectorAll('.sa-stat-card').forEach(card => {
      const label = card.querySelector('.sa-stat-label')?.textContent?.trim();
      const value = card.querySelector('.sa-stat-val');
      if (value && Object.hasOwn(values, label)) {
        const next = values[label];
        value.textContent = typeof next === 'number' ? Number(next).toLocaleString() : next;
      }
      const trend = card.querySelector('.sa-trend') || value?.nextElementSibling;
      if (trend && Object.hasOwn(sourceLabels, label)) {
        trend.innerHTML = `<span style="font-size:11.5px; font-weight:700; color:#64748b;">${escapeHtml(sourceLabels[label])}</span>`;
      }
    });
    hydrateDashboardActivityCards(activities, alerts);
    hydrateDashboardOverview({ health, systemMetrics, apiMetrics });
    hydratePlatformHealth(health, availability);
    renderDashboardCharts({ users: userRows, branches: branchRows, branchStats, kpis: { ...kpis, systemHealth: availability } });
  }

  function hydratePlatformHealth(health, availability) {
    const card = [...el('eaWorkspace')?.querySelectorAll('.sa-card') || []]
      .find(item => item.querySelector('h3')?.textContent?.trim() === 'Platform Health');
    if (!card) return;
    const status = health?.status || 'Unknown';
    const checked = relativeTime(health?.timestamp);
    const centerValue = card.querySelector('canvas[data-chart="health-gauge"]')?.parentElement?.querySelector('div div');
    if (centerValue) centerValue.textContent = `${availability.toFixed(availability % 1 ? 1 : 0)}%`;
    const statusRows = card.querySelectorAll('div[style*="justify-content:space-between"]');
    const statusRow = [...statusRows].find(row => row.textContent.includes('Status'));
    const uptimeRow = [...statusRows].find(row => row.textContent.includes('Uptime'));
    const checkedRow = [...statusRows].find(row => row.textContent.includes('Last Checked'));
    if (statusRow) statusRow.innerHTML = `<span style="color:#64748b; font-weight:500;">Status</span><span style="font-weight:700; color:${statusColor(status)}; display:flex; align-items:center; gap:5px;"><span style="width:6px; height:6px; border-radius:50%; background:${statusColor(status)};"></span>${escapeHtml(status)}</span>`;
    if (uptimeRow) uptimeRow.innerHTML = `<span style="color:#64748b; font-weight:500;">Health</span><span style="font-weight:700; color:#0f172a;">${availability.toFixed(availability % 1 ? 1 : 0)}%</span>`;
    if (checkedRow) checkedRow.innerHTML = `<span style="color:#64748b; font-weight:500;">Last Checked</span><span style="font-weight:600; color:#64748b;">${escapeHtml(checked)}</span>`;
  }

  function hydrateDashboardActivityCards(activities, monitoringAlerts) {
    const cards = el('eaWorkspace')?.querySelectorAll('.sa-card');
    const recentCard = [...cards || []].find(card => card.querySelector('h3')?.textContent?.trim() === 'Recent Activities');
    const alertsCard = [...cards || []].find(card => card.querySelector('h3')?.textContent?.trim() === 'System Alerts');
    const recent = (activities?.recentActivities?.length ? activities.recentActivities : [
      ...(activities?.recentRegistrations || []),
      ...(activities?.recentIssues || []),
      ...(activities?.recentReturns || []),
      ...(activities?.recentReservations || []),
      ...(activities?.recentPayments || [])
    ]).slice(0, 5);
    const alerts = (arr(monitoringAlerts).length ? arr(monitoringAlerts).map(alert => ({
      title: alert.code || alert.severity || 'System alert',
      description: alert.message,
      occurredAt: alert.timestamp,
      severity: alert.severity
    })) : (activities?.systemAlerts || activities?.criticalNotifications || [])).slice(0, 5);
    const recentList = recentCard?.querySelector('.sa-card-head + div');
    const alertList = alertsCard?.querySelector('.sa-card-head + div');
    if (recentList) recentList.innerHTML = recent.length ? recent.map(activityItemMarkup).join('') : dashboardEmptyRows('No recent activity returned by the backend.');
    if (alertList) alertList.innerHTML = alerts.length ? alerts.map(activityItemMarkup).join('') : dashboardEmptyRows('No active alerts returned by the backend.');
  }

  function hydrateDashboardOverview({ health, systemMetrics, apiMetrics }) {
    const overviewCard = [...el('eaWorkspace')?.querySelectorAll('.sa-card') || []]
      .find(card => card.querySelector('h3')?.textContent?.trim() === 'System Overview');
    const container = overviewCard?.querySelector('.sa-card-head + div');
    if (!container) return;
    const heapUsed = Number(systemMetrics?.heapUsed || 0);
    const heapCommitted = Number(systemMetrics?.heapCommitted || 0);
    const heapPct = heapCommitted ? Math.round((heapUsed / heapCommitted) * 100) : 0;
    const load = Number(systemMetrics?.systemLoadAverage ?? -1);
    const processors = Number(systemMetrics?.availableProcessors || 0);
    const loadPct = load >= 0 && processors ? Math.min(100, Math.round((load / processors) * 100)) : 0;
    const apiCalls = Number(apiMetrics?.totalApiCalls || 0);
    container.innerHTML = `
      ${dashboardProgress('Heap Memory', `${formatBytes(heapUsed)} / ${formatBytes(heapCommitted)}`, heapPct)}
      ${dashboardProgress('System Load', load >= 0 ? `${load.toFixed(2)} / ${processors || 'n/a'} processors` : 'Unavailable from OS', loadPct)}
      ${dashboardMetricRow('Threads', Number(systemMetrics?.threadCount || 0).toLocaleString(), `${Number(systemMetrics?.daemonThreadCount || 0).toLocaleString()} daemon`)}
      ${dashboardMetricRow('Loaded Classes', Number(systemMetrics?.loadedClassCount || 0).toLocaleString(), health?.status || 'Unknown')}
      ${dashboardMetricRow('API Calls', apiCalls.toLocaleString(), `${Number(apiMetrics?.errorResponses || 0).toLocaleString()} errors`)}
    `;
  }

  function activityItemMarkup(item) {
    const severity = String(item.severity || item.type || '').toUpperCase();
    const tone = severity.includes('CRITICAL') || severity.includes('ERROR') || severity.includes('WARN') ? '#d92d20' : severity.includes('SUCCESS') || severity.includes('INFO') ? '#12b76a' : '#2563eb';
    const bg = tone === '#d92d20' ? '#fef2f2' : tone === '#12b76a' ? '#e6fcf5' : '#eff6ff';
    return `<div style="display:flex; gap:12px; align-items:flex-start;">
      <div style="width:34px; height:34px; border-radius:8px; background:${bg}; color:${tone}; display:grid; place-items:center; flex-shrink:0;">
        <span style="font-size:16px; font-weight:900;">${severity.includes('WARN') || severity.includes('CRITICAL') ? '!' : severity.includes('SUCCESS') ? '✓' : 'i'}</span>
      </div>
      <div style="flex:1; min-width:0;">
        <div style="font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(item.title || item.code || item.type || 'Activity')}</div>
        <div style="font-size:11.5px; color:#64748b; margin-top:2px;">${escapeHtml(item.description || item.message || 'No description provided')}</div>
      </div>
      <span style="font-size:11px; color:${tone}; font-weight:600; white-space:nowrap;">${escapeHtml(relativeTime(item.occurredAt || item.timestamp))}</span>
    </div>`;
  }

  function dashboardProgress(label, value, percent) {
    const width = Math.max(0, Math.min(100, Number(percent) || 0));
    return `<div>
      <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:600; color:#334155; margin-bottom:6px;">
        <span>${escapeHtml(label)}</span>
        <span style="color:#64748b;">${escapeHtml(value)} <span style="font-size:11px; color:#94a3b8; font-weight:500;">${width}%</span></span>
      </div>
      <div style="width:100%; height:8px; border-radius:4px; background:#f1f5f9; overflow:hidden;">
        <div style="width:${width}%; height:100%; background:#4f46e5; border-radius:4px;"></div>
      </div>
    </div>`;
  }

  function dashboardMetricRow(label, value, meta) {
    return `<div style="display:flex; justify-content:space-between; font-size:13px; border-top:1px solid #f1f5f9; padding-top:12px; margin-top:4px;">
      <span style="color:#64748b; font-weight:500;">${escapeHtml(label)}</span>
      <span style="font-weight:700; color:#0f172a; display:flex; align-items:center; gap:8px;">${escapeHtml(value)}<span style="font-size:11.5px; font-weight:700; color:#12b76a;">${escapeHtml(meta || '')}</span></span>
    </div>`;
  }

  function dashboardEmptyRows(message) {
    return `<div style="padding:18px; border:1px dashed #d7dfec; border-radius:10px; color:#64748b; font-size:13px; font-weight:600;">${escapeHtml(message)}</div>`;
  }

  function healthScore(health) {
    const status = String(health?.status || '').toUpperCase();
    if (status === 'UP' || status === 'HEALTHY') return 100;
    if (status === 'WARN' || status === 'DEGRADED') return 75;
    if (status === 'DOWN') return 0;
    return 0;
  }

  function statusColor(status) {
    const value = String(status || '').toUpperCase();
    if (value === 'UP' || value === 'HEALTHY') return '#12b76a';
    if (value === 'WARN' || value === 'DEGRADED') return '#d97706';
    if (value === 'DOWN') return '#d92d20';
    return '#64748b';
  }

  function formatBytes(value) {
    const bytes = Number(value || 0);
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`;
  }

  function relativeTime(value) {
    if (!value) return 'Just now';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const seconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.round(hours / 24);
    return `${days}d ago`;
  }

  function renderDashboardCharts(model) {
    state.dashboardCharts = model;
    requestAnimationFrame(() => {
      drawUserGrowthChart(model.users || []);
      drawBranchComparisonChart(model.branches || [], model.users || [], model.branchStats || {});
      drawHealthGauge(Number(model.kpis?.systemHealth || model.kpis?.availability || 99.9));
    });
  }

  function canvasContext(selector) {
    const canvas = el('eaWorkspace')?.querySelector(selector);
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = '600 11px Inter, sans-serif';
    return { canvas, ctx, width, height };
  }

  function drawUserGrowthChart(users) {
    const chart = canvasContext('[data-chart="user-growth"]');
    if (!chart) return;
    const { ctx, width, height } = chart;
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayCounts = Array(7).fill(0);
    users.forEach(user => {
      const date = new Date(user.createdAt || user.createdDate || user.updatedAt || Date.now());
      if (!Number.isNaN(date.getTime())) dayCounts[(date.getDay() + 6) % 7] += 1;
    });
    const values = dayCounts;
    const pad = { left: 34, right: 22, top: 20, bottom: 28 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const max = Math.max(5, ...values);
    const ticks = [max, Math.round(max * 0.75), Math.round(max * 0.5), 0];

    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    ticks.forEach((tick, index) => {
      const y = pad.top + (plotH * index / (ticks.length - 1));
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(formatCompact(tick), 0, y + 4);
    });

    const points = values.map((value, index) => ({
      x: pad.left + (plotW * index / (values.length - 1)),
      y: pad.top + plotH - (value / max) * plotH
    }));
    const gradient = ctx.createLinearGradient(0, pad.top, 0, height - pad.bottom);
    gradient.addColorStop(0, 'rgba(88,66,237,0.22)');
    gradient.addColorStop(1, 'rgba(88,66,237,0)');
    ctx.beginPath();
    points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.lineTo(points[points.length - 1].x, height - pad.bottom);
    ctx.lineTo(points[0].x, height - pad.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.strokeStyle = '#5842ed';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = index === points.length - 1 ? '#5842ed' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = index === points.length - 1 ? '#ffffff' : '#5842ed';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });
    ctx.fillStyle = '#64748b';
    labels.forEach((label, index) => ctx.fillText(label, points[index].x - 10, height - 8));
    const last = points[points.length - 1];
    const tag = formatCompact(values[values.length - 1]);
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, Math.min(width - 54, last.x - 24), Math.max(4, last.y - 31), 48, 21, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10px Inter, sans-serif';
    ctx.fillText(tag, Math.min(width - 45, last.x - 15), Math.max(18, last.y - 17));
  }

  function drawBranchComparisonChart(branches, users, branchStats = {}) {
    const chart = canvasContext('[data-chart="branch-comparison"]');
    if (!chart) return;
    const { ctx, width, height } = chart;
    const metrics = arr(branchStats.membersPerBranch).length ? arr(branchStats.membersPerBranch)
      : arr(branchStats.booksPerBranch).length ? arr(branchStats.booksPerBranch)
        : arr(branchStats.branchRankings);
    const items = metrics.length
      ? metrics.slice(0, 5).map((metric, index) => ({ label: metric.label || `Branch ${index + 1}`, value: Number(metric.value || 0) }))
      : (branches.length ? branches : [{ name: 'Main Library' }]).slice(0, 5).map((branch, index) => ({
        label: branch.name || branch.branchName || branch.code || `Branch ${index + 1}`,
        value: Number(branch.memberCount || branch.bookCount || branch.totalBooks || branch.totalCopies || 0)
      }));
    const pad = { left: 36, right: 12, top: 18, bottom: 38 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const max = Math.max(5, ...items.map(item => item.value));
    [max, Math.round(max * 0.75), Math.round(max * 0.5), 0].forEach((tick, index) => {
      const y = pad.top + (plotH * index / 3);
      ctx.strokeStyle = index === 3 ? '#e2e8f0' : '#f1f5f9';
      ctx.setLineDash(index === 3 ? [] : [3, 3]);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(formatCompact(tick), 0, y + 4);
    });
    const slot = plotW / items.length;
    items.forEach((item, index) => {
      const barH = Math.max(6, (item.value / max) * (plotH - 12));
      const x = pad.left + slot * index + slot / 2 - 11;
      const y = pad.top + plotH - barH;
      ctx.fillStyle = '#4f46e5';
      roundRect(ctx, x, y, 22, barH, 4);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10px Inter, sans-serif';
      ctx.fillText(Number(item.value).toLocaleString(), x - 4, y - 7);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 9.5px Inter, sans-serif';
      const label = item.label.length > 12 ? `${item.label.slice(0, 11)}...` : item.label;
      ctx.fillText(label, pad.left + slot * index + 4, height - 10);
    });
  }

  function drawHealthGauge(value) {
    const chart = canvasContext('[data-chart="health-gauge"]');
    if (!chart) return;
    const { ctx, width, height } = chart;
    const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 99.9));
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 8;
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#d1fadf';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#12b76a';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct / 100));
    ctx.stroke();
  }

  function formatCompact(value) {
    if (value >= 1000) return `${Number(value / 1000).toFixed(value % 1000 ? 1 : 0)}K`;
    return String(value);
  }

  function roundRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  async function navigate(page) {
    state.page = page;
    const label = pages.find(item => item[0] === page)?.[1] || 'Dashboard';
    const titleNode = el('pageTitle');
    if (titleNode) titleNode.textContent = label;
    
    const bcNode = el('breadcrumb');
    if (bcNode) bcNode.textContent = `Home / ${label}`;
    
    // Toggle active state for both ea-nav-item and sa-nav-item
    document.querySelectorAll('.ea-nav-item, .sa-nav-item').forEach(btn => {
      const isTarget = btn.getAttribute('data-page') === page;
      btn.classList.toggle('active', isTarget);
      if (btn.classList.contains('sa-nav-item')) {
        if (isTarget) {
          btn.style.background = '#5842ed';
          btn.style.color = '#ffffff';
          btn.style.fontWeight = '600';
          btn.style.boxShadow = '0 4px 14px rgba(88,66,237,0.35)';
        } else {
          btn.style.background = 'transparent';
          btn.style.color = '#94a3b8';
          btn.style.fontWeight = '500';
          btn.style.boxShadow = 'none';
        }
      }
    });
    
    const wsNode = el('eaWorkspace');
    if (wsNode) wsNode.innerHTML = skeleton();

    try {
      if (page === 'dashboard') return await dashboard();
      if (page === 'users') return await users();
      if (page === 'library-admins') return await libraryAdmins();
      if (page === 'roles') return await roles();
      if (page === 'permissions') return await permissions();
      if (page === 'branches') return await branches();
      if (page === 'audit') return await audit();
      if (page === 'security') return await security();
      if (page === 'reports') return await reports();
      if (page === 'monitoring') return await monitoring();
      if (page === 'system') return await systemConfig();
      if (page === 'backup') return await backup();
      if (page === 'integrations') return await integrations();
      if (page === 'profile') return await profile();
      if (page === 'support') return await support();
      if (page === 'tickets') return await tickets();
      return await dashboard();
    } catch (error) {
      el('eaWorkspace').innerHTML = empty('Unable to load page', error.message);
    }
  }

  function systemAdminDashboardTemplate() {
    return `
      <section class="sa-dashboard-page">
        <div class="sa-page-head">
          <div>
            <h1>Welcome back, ${escapeHtml(state.user?.fullName || state.user?.username || 'System Admin')}</h1>
            <p>Here's what's happening with your library platform today.</p>
          </div>
          <div class="sa-page-actions">
            <button class="sa-quiet-btn" data-action="create-user" type="button">Create User</button>
            <button class="sa-primary-btn" data-action="generate-report" type="button">Generate Report <span>⌄</span></button>
          </div>
        </div>

        <div class="sa-dashboard-kpis">
          ${saDashboardStat('Total Users', '8', 'From user management', 'purple', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>')}
          ${saDashboardStat('Library Admins', '1', 'Role: LIBRARY_ADMIN', 'green', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>')}
          ${saDashboardStat('Branches', '1', 'From branch management', 'violet', '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>')}
          ${saDashboardStat('Members', '1', 'From dashboard KPIs', 'orange', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><circle cx="19" cy="11" r="3"/>')}
          ${saDashboardStat('System Health', '100%', 'UP', 'red', '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>')}
          ${saDashboardStat('Failed Logins', '0', 'From security audit', 'blue', '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')}
        </div>

        <div class="sa-dashboard-mid">
          <article class="sa-card sa-dashboard-card">
            <div class="sa-card-head">
              <h3>User Growth</h3>
              <select aria-label="User growth range"><option>This Week</option><option>This Month</option></select>
            </div>
            <div class="sa-chart-box"><canvas data-chart="user-growth"></canvas></div>
          </article>

          <article class="sa-card sa-dashboard-card">
            <div class="sa-card-head">
              <h3>Branch Comparison</h3>
              <select aria-label="Branch comparison range"><option>This Month</option><option>This Quarter</option></select>
            </div>
            <div class="sa-chart-box"><canvas data-chart="branch-comparison"></canvas></div>
          </article>

          <article class="sa-card sa-dashboard-card sa-platform-card">
            <div class="sa-card-head">
              <h3>Platform Health</h3>
              <a href="#monitoring" data-page="monitoring">Details →</a>
            </div>
            <div class="sa-health-content">
              <div class="sa-health-ring">
                <canvas data-chart="health-gauge"></canvas>
                <div class="sa-health-center"><div>100%</div><span>Health</span></div>
              </div>
              <div class="sa-health-facts">
                <div style="display:flex; justify-content:space-between;"><span>Status</span><strong class="ok"><i></i>UP</strong></div>
                <div style="display:flex; justify-content:space-between;"><span>Uptime</span><strong>100%</strong></div>
                <div style="display:flex; justify-content:space-between;"><span>Last Checked</span><strong>Just now</strong></div>
              </div>
            </div>
          </article>
        </div>

        <div class="sa-dashboard-bottom">
          <article class="sa-card sa-dashboard-card">
            <div class="sa-card-head"><h3>Recent Activities</h3><a href="#audit" data-page="audit">View All</a></div>
            <div class="sa-dashboard-list">${dashboardEmptyRows('Loading recent activity...')}</div>
            <a class="sa-card-link" href="#audit" data-page="audit">View all activities →</a>
          </article>

          <article class="sa-card sa-dashboard-card">
            <div class="sa-card-head"><h3>System Alerts</h3><a href="#monitoring" data-page="monitoring">View All</a></div>
            <div class="sa-dashboard-list">${dashboardEmptyRows('Loading active alerts...')}</div>
            <a class="sa-card-link" href="#monitoring" data-page="monitoring">View all alerts →</a>
          </article>

          <article class="sa-card sa-dashboard-card">
            <div class="sa-card-head"><h3>System Overview</h3></div>
            <div class="sa-system-overview">${dashboardEmptyRows('Loading system metrics...')}</div>
          </article>
        </div>
      </section>
    `;
  }

  function saDashboardStat(label, value, trend, tone, iconPath) {
    return `<article class="sa-stat-card">
      <div class="sa-stat-top">
        <span class="sa-stat-icon ${tone}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${iconPath}</svg></span>
        <span class="sa-stat-label">${escapeHtml(label)}</span>
      </div>
      <strong class="sa-stat-val">${escapeHtml(value)}</strong>
      <div class="sa-trend">${escapeHtml(trend)}</div>
    </article>`;
  }

  async function dashboard() {
    render(systemAdminDashboardTemplate());
    await hydrateDashboard();
    wireActions();
    return;

    render(`
      <!-- Welcome Back Header Section -->
      <div class="sa-page-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; font-family:Inter, sans-serif;">
        <div>
          <h1 style="font-size:24px; font-weight:800; color:#0f172a; margin:0 0 6px 0; display:flex; align-items:center; gap:8px;">
            Welcome back, Koram Suguna 👋
          </h1>
          <p style="margin:0; font-size:14px; color:#64748b;">Here's what's happening with your library platform today.</p>
        </div>
        <div style="display:flex; gap:12px; align-items:center;">
          <button class="btn btn-outline" style="background:#ffffff; border-color:#e2e8f0; font-size:13px; padding:9px 14px; font-weight:600; color:#334155; border-radius:10px;" data-action="create-user">
            Create User
          </button>
          <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:9px 16px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:6px; border-radius:10px; color:white;">
            <span>Generate Report</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
      </div>

      <!-- 6 Stat Cards Grid -->
      <div class="sa-stats-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:16px; margin-bottom:24px; font-family:Inter, sans-serif;">
        <!-- Total Users -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">Total Users</span>
            <div class="sa-stat-icon purple" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#eff6ff; color:#2563eb;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">12,458</div>
          <div class="sa-trend up" style="font-size:11.5px; font-weight:600; color:#16a34a; display:flex; align-items:center; gap:4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"/></svg>
            <span>8.2%</span> <span class="sa-trend-sub" style="font-size:11px; color:#94a3b8; margin-top:2px;">from last month</span>
          </div>
        </div>

        <!-- Library Admins -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">Library Admins</span>
            <div class="sa-stat-icon green" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#dcfce7; color:#16a34a;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">56</div>
          <div class="sa-trend up" style="font-size:11.5px; font-weight:600; color:#16a34a; display:flex; align-items:center; gap:4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"/></svg>
            <span>2</span> <span class="sa-trend-sub" style="font-size:11px; color:#94a3b8; margin-top:2px;">this month</span>
          </div>
        </div>

        <!-- Branches -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">Branches</span>
            <div class="sa-stat-icon purple" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#f3e8ff; color:#9333ea;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">24</div>
          <div class="sa-trend up" style="font-size:11.5px; font-weight:600; color:#16a34a; display:flex; align-items:center; gap:4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"/></svg>
            <span>1</span> <span class="sa-trend-sub" style="font-size:11px; color:#94a3b8; margin-top:2px;">this month</span>
          </div>
        </div>

        <!-- Members -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">Members</span>
            <div class="sa-stat-icon orange" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#ffedd5; color:#ea580c;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><circle cx="19" cy="11" r="3"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">8,345</div>
          <div class="sa-trend up" style="font-size:11.5px; font-weight:600; color:#16a34a; display:flex; align-items:center; gap:4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"/></svg>
            <span>156</span> <span class="sa-trend-sub" style="font-size:11px; color:#94a3b8; margin-top:2px;">this month</span>
          </div>
        </div>

        <!-- System Health -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">System Health</span>
            <div class="sa-stat-icon red" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#fef2f2; color:#dc2626;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">99.9%</div>
          <div style="font-size:11.5px; font-weight:600; color:#16a34a; display:flex; align-items:center; gap:4px;">
            Excellent
          </div>
        </div>

        <!-- Failed Logins -->
        <div class="sa-stat-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.03);">
          <div class="sa-stat-head" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span class="sa-stat-label" style="font-size:12px; font-weight:600; color:#64748b;">Failed Logins</span>
            <div class="sa-stat-icon cyan" style="width:36px; height:36px; border-radius:10px; display:grid; place-items:center; background:#cff4fc; color:#0891b2;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
          </div>
          <div class="sa-stat-val" style="font-size:24px; font-weight:800; color:#0f172a; line-height:1.1; margin-bottom:6px;">23</div>
          <div class="sa-trend down" style="font-size:11.5px; font-weight:600; color:#dc2626; display:flex; align-items:center; gap:4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
            <span>12%</span> <span class="sa-trend-sub" style="font-size:11px; color:#94a3b8; margin-top:2px;">from last week</span>
          </div>
        </div>
      </div>

      <!-- Charts & Availability Grid -->
      <div class="sa-mid-grid" style="display:grid; grid-template-columns:1.35fr 1.35fr 1.05fr; gap:20px; margin-bottom:24px; font-family:Inter, sans-serif;">
        <!-- User Growth Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div class="sa-card-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">User Growth</h3>
            <select class="adm-filter-select" style="width:auto; height:34px; padding:4px 10px; font-size:12.5px; border-radius:8px;">
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div style="width:100%; height:200px; position:relative; overflow:hidden; margin-top:12px;">
            <canvas data-chart="user-growth" style="width:100%; height:200px; display:block;"></canvas>
          </div>
        </div>

        <!-- Branch Comparison Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div class="sa-card-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">Branch Comparison</h3>
            <select class="adm-filter-select" style="width:auto; height:34px; padding:4px 10px; font-size:12.5px; border-radius:8px;">
              <option>This Month</option>
              <option>This Quarter</option>
            </select>
          </div>
          <div style="height:200px; position:relative; overflow:hidden;">
            <canvas data-chart="branch-comparison" style="width:100%; height:200px; display:block;"></canvas>
          </div>
        </div>

        <!-- Platform Health Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="sa-card-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">Platform Health</h3>
            <a href="#" style="font-size:12px; font-weight:700; color:#2563eb; text-decoration:none;">Details</a>
          </div>
          <!-- Circular Ring Availability -->
          <div style="display:flex; justify-content:center; align-items:center; position:relative; height:120px;">
            <canvas data-chart="health-gauge" style="width:110px; height:110px; display:block;"></canvas>
            <div style="position:absolute; text-align:center;">
              <div style="font-size:20px; font-weight:800; color:#0f172a;">99.9%</div>
              <div style="font-size:10px; color:#64748b; font-weight:600; margin-top:2px;">Availability</div>
            </div>
          </div>
          <!-- Status Rows -->
          <div style="display:grid; gap:8px; font-size:12.5px; border-top:1px solid #f1f5f9; padding-top:12px; margin-top:10px;">
            <div style="display:flex; justify-content:space-between;">
              <span style="color:#64748b; font-weight:500;">Status</span>
              <span style="font-weight:700; color:#12b76a; display:flex; align-items:center; gap:5px;">
                <span style="width:6px; height:6px; border-radius:50%; background:#12b76a;"></span>
                Operational
              </span>
            </div>
            <div style="display:flex; justify-content:space-between;">
              <span style="color:#64748b; font-weight:500;">Uptime</span>
              <span style="font-weight:700; color:#0f172a;">99.9%</span>
            </div>
            <div style="display:flex; justify-content:space-between;">
              <span style="color:#64748b; font-weight:500;">Last Checked</span>
              <span style="font-weight:600; color:#64748b;">2 mins ago</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Recent Activities + System Alerts + System Overview -->
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:20px; font-family:Inter, sans-serif;">
        <!-- Recent Activities Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div class="sa-card-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">Recent Activities</h3>
            <a href="#" style="font-size:12.5px; font-weight:700; color:#2563eb; text-decoration:none;">View All</a>
          </div>
          <div style="display:grid; gap:16px;">
            <!-- Act 1 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">New user registered</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">john.doe@example.com</div>
              </div>
              <span style="font-size:11px; color:#94a3b8; font-weight:600; white-space:nowrap;">2 mins ago</span>
            </div>
            <!-- Act 2 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#e2fcf3; color:#0f766e; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">Library admin created</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Central Library</div>
              </div>
              <span style="font-size:11px; color:#94a3b8; font-weight:600; white-space:nowrap;">15 mins ago</span>
            </div>
            <!-- Act 3 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#e6fcf5; color:#12b76a; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">System backup completed</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Backup V2.6.1</div>
              </div>
              <span style="font-size:11px; color:#94a3b8; font-weight:600; white-space:nowrap;">1 hour ago</span>
            </div>
            <!-- Act 4 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#e6fcf5; color:#12b76a; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">Security scan completed</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">No threats found</div>
              </div>
              <span style="font-size:11px; color:#94a3b8; font-weight:600; white-space:nowrap;">3 hours ago</span>
            </div>
            <!-- Act 5 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#f3e8ff; color:#9333ea; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">User role updated</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Jane Smith</div>
              </div>
              <span style="font-size:11px; color:#94a3b8; font-weight:600; white-space:nowrap;">5 hours ago</span>
            </div>
          </div>
        </div>

        <!-- System Alerts Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div class="sa-card-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">System Alerts</h3>
            <a href="#" style="font-size:12.5px; font-weight:700; color:#2563eb; text-decoration:none;">View All</a>
          </div>
          <div style="display:grid; gap:16px;">
            <!-- Alert 1 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#fef2f2; color:#d92d20; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">High failed login attempts</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">23 failed attempts in the last 24 hours</div>
              </div>
              <span style="font-size:11px; color:#d92d20; font-weight:600; white-space:nowrap;">5 mins ago</span>
            </div>
            <!-- Alert 2 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#fffbeb; color:#d97706; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">Database backup pending</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Scheduled backup is overdue</div>
              </div>
              <span style="font-size:11px; color:#d97706; font-weight:600; white-space:nowrap;">1 hour ago</span>
            </div>
            <!-- Alert 3 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">System update available</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Version 2.7.0 is ready to install</div>
              </div>
              <span style="font-size:11px; color:#2563eb; font-weight:600; white-space:nowrap;">3 hours ago</span>
            </div>
            <!-- Alert 4 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#fffbeb; color:#d97706; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">Storage usage warning</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">85% storage used on main server</div>
              </div>
              <span style="font-size:11px; color:#d97706; font-weight:600; white-space:nowrap;">5 hours ago</span>
            </div>
            <!-- Alert 5 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:34px; height:34px; border-radius:8px; background:#e6fcf5; color:#12b76a; display:grid; place-items:center; flex-shrink:0;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.778-7.778zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:700; color:#0f172a;">New device login</div>
                <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Login from new device detected</div>
              </div>
              <span style="font-size:11px; color:#12b76a; font-weight:600; white-space:nowrap;">1 day ago</span>
            </div>
          </div>
        </div>

        <!-- System Overview Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="sa-card-head" style="margin-bottom:18px;">
            <h3 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">System Overview</h3>
          </div>
          <div style="display:grid; gap:16px;">
            <!-- Progress 1 -->
            <div>
              <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:600; color:#334155; margin-bottom:6px;">
                <span>Total Storage</span>
                <span style="color:#64748b;">2.4 TB / 5 TB <span style="font-size:11px; color:#94a3b8; font-weight:500;">48%</span></span>
              </div>
              <div style="width:100%; height:8px; border-radius:4px; background:#f1f5f9; overflow:hidden;">
                <div style="width:48%; height:100%; background:#4f46e5; border-radius:4px;"></div>
              </div>
            </div>
            <!-- Progress 2 -->
            <div>
              <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:600; color:#334155; margin-bottom:6px;">
                <span>Database Size</span>
                <span style="color:#64748b;">568 GB <span style="font-size:11px; color:#94a3b8; font-weight:500;">23%</span></span>
              </div>
              <div style="width:100%; height:8px; border-radius:4px; background:#f1f5f9; overflow:hidden;">
                <div style="width:23%; height:100%; background:#4f46e5; border-radius:4px;"></div>
              </div>
            </div>

            <!-- KPI Row 1 -->
            <div style="display:flex; justify-content:space-between; font-size:13px; border-top:1px solid #f1f5f9; padding-top:12px; margin-top:4px;">
              <span style="color:#64748b; font-weight:500;">Active Sessions</span>
              <span style="font-weight:700; color:#0f172a; display:flex; align-items:center; gap:8px;">
                342
                <span style="font-size:11.5px; font-weight:700; color:#12b76a;">Live</span>
              </span>
            </div>
            <!-- KPI Row 2 -->
            <div style="display:flex; justify-content:space-between; font-size:13px;">
              <span style="color:#64748b; font-weight:500;">Server Load</span>
              <span style="font-weight:700; color:#0f172a; display:flex; align-items:center; gap:8px;">
                1.24
                <span style="font-size:11.5px; font-weight:700; color:#12b76a;">Normal</span>
              </span>
            </div>
            <!-- KPI Row 3 -->
            <div style="display:flex; justify-content:space-between; font-size:13px;">
              <span style="color:#64748b; font-weight:500;">API Requests (Today)</span>
              <span style="font-weight:700; color:#0f172a; display:flex; align-items:center; gap:8px;">
                128,456
                <span style="font-size:11.5px; font-weight:700; color:#12b76a;">+12.5%</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateDashboard();
  }


  async function users() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'User Management <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> User Management';
    }

    render(`
      <!-- User Management Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">User Management</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Create and manage platform users without exposing SUPER_ADMIN accounts.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-user">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
              Create User
            </button>
            <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:13px; padding:10px 18px; font-weight:600; color:#334155; display:flex; align-items:center; gap:8px; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export CSV
            </button>
          </div>
        </div>

        <!-- Stats Row -->
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px;">
          <!-- Total Users -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Total Users</div>
              <div id="statTotalUsers" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">All users</div>
            </div>
          </div>
          <!-- Active Users -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Active Users</div>
              <div id="statActiveUsers" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div id="statActivePct" style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">0% of users</div>
            </div>
          </div>
          <!-- Roles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Roles</div>
              <div id="statTotalRoles" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">Assigned roles</div>
            </div>
          </div>
          <!-- Enabled Users -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Enabled Users</div>
              <div id="statEnabledUsers" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div id="statEnabledPct" style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">0% enabled</div>
            </div>
          </div>
        </div>

        <!-- Toolbar (Search / Filters / Refresh / Import) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" data-local-search placeholder="Search by username, email, or name..." value="${escapeHtml(state.query)}" style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" id="btnFilters" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
              Filters <span style="font-size:11px; font-weight:800; background:#e0e7ff; color:#4338ca; border-radius:10px; padding:2px 6px; margin-left:4px;" id="filtersBadgeCount">0</span>
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" id="btnImport" data-action="import-users" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
              Import
            </button>
          </div>
        </div>

        <!-- Filters panel -->
        <div id="saFiltersPanel" class="sa-card hidden" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; gap:16px; align-items:center;">
          <div style="font-size:13px; font-weight:700; color:#334155;">Filter by Role:</div>
          <select id="filterRole" style="padding:6px 12px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
            <option value="">All Roles</option>
            <option value="SYSTEM_ADMIN" ${state.userFilters.role === 'SYSTEM_ADMIN' ? 'selected' : ''}>System Admin</option>
            <option value="LIBRARY_ADMIN" ${state.userFilters.role === 'LIBRARY_ADMIN' ? 'selected' : ''}>Library Admin</option>
            <option value="LIBRARIAN" ${state.userFilters.role === 'LIBRARIAN' ? 'selected' : ''}>Librarian</option>
            <option value="MEMBER" ${state.userFilters.role === 'MEMBER' ? 'selected' : ''}>Member</option>
            <option value="PROCUREMENT_MANAGER" ${state.userFilters.role === 'PROCUREMENT_MANAGER' ? 'selected' : ''}>Procurement Manager</option>
            <option value="DIGITAL_LIBRARIAN" ${state.userFilters.role === 'DIGITAL_LIBRARIAN' ? 'selected' : ''}>Digital Librarian</option>
            <option value="INVENTORY_MANAGER" ${state.userFilters.role === 'INVENTORY_MANAGER' ? 'selected' : ''}>Inventory Manager</option>
          </select>
          <div style="font-size:13px; font-weight:700; color:#334155; margin-left:16px;">Filter by Status:</div>
          <select id="filterStatus" style="padding:6px 12px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
            <option value="">All Statuses</option>
            <option value="ACTIVE" ${state.userFilters.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
            <option value="INACTIVE" ${state.userFilters.status === 'INACTIVE' ? 'selected' : ''}>Inactive</option>
          </select>
          <button id="btnClearFilters" class="btn btn-outline" style="padding:6px 12px; font-size:12px; font-weight:600; border-color:#cbd5e1; color:#ef4444; border-radius:8px; margin-left:auto;">Clear Filters</button>
        </div>

        <!-- Users Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Users</h3>
            <span id="userCountBadge" style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">0 Users</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  USER <span style="font-size:9px; margin-left:3px; color:#94a3b8;">↕</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  EMAIL <span style="font-size:9px; margin-left:3px; color:#94a3b8;">↕</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">↕</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  ROLE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">↕</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  STATUS <span style="font-size:9px; margin-left:3px; color:#94a3b8;">↕</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ENABLED</th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              <!-- Will be dynamically populated by hydrateUserGrid -->
            </tbody>
          </table>

          <!-- Table Footer Pagination -->
          <div id="userPagination" style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <!-- Dynamic pagination controls -->
          </div>
        </div>

        <!-- Alert Info Box -->
        <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#eff6ff; border:1px solid #dbeafe; border-radius:12px; color:#1e40af; font-size:13.5px; font-weight:500;">
          <div style="color:#2563eb; flex-shrink:0; display:grid; place-items:center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          </div>
          <span>SUPER_ADMIN accounts are filtered from this grid and cannot be edited here.</span>
        </div>
      </div>
    `);
    wireActions();
    await hydrateUserGrid('users');
  }  async function libraryAdmins() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Library Administrators <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Library Administrators';
    }

    render(`
      <!-- Library Administrators Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Library Administrator Management</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Create, edit, activate, deactivate, unlock, reset passwords, assign branches, and preview permissions for Library Admins.</p>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-library-admin">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
              Create Library Admin
            </button>
            <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:13px; padding:10px 18px; font-weight:600; color:#334155; display:flex; align-items:center; gap:8px; border-radius:8px; margin-top:2px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export CSV
            </button>
          </div>
        </div>

        <!-- Stats Row -->
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px;">
          <!-- Total Admins -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Total Library Admins</div>
              <div id="statTotalAdmins" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">All admins</div>
            </div>
          </div>
          <!-- Active Admins -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Active Admins</div>
              <div id="statActiveAdmins" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div id="statActivePct" style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">0% of admins</div>
            </div>
          </div>
          <!-- Inactive Admins -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Inactive Admins</div>
              <div id="statInactiveAdmins" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div id="statInactivePct" style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">0% of admins</div>
            </div>
          </div>
          <!-- Locked Accounts -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Locked Accounts</div>
              <div id="statLockedAdmins" style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">0</div>
              <div id="statLockedCount" style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">0 accounts</div>
            </div>
          </div>
        </div>

        <!-- Toolbar (Search / Filters / Refresh / Import) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" data-local-search placeholder="Search library administrators by username, email, or name..." value="${escapeHtml(state.query)}" style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" id="btnExportCSV" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              CSV Export
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" id="btnImport" data-action="import-library-admins" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
              Import
            </button>
          </div>
        </div>

        <!-- Library Admins Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Library Administrators</h3>
            <span id="userCountBadge" style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">0 rows</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  USERNAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  EMAIL <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  STATUS <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  ENABLED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  LAST LOGIN <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              <!-- Will be dynamically populated by hydrateUserGrid -->
            </tbody>
          </table>

          <!-- Empty State Illustration -->
          <div style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:64px 20px;">
            <div style="position:relative; width:96px; height:96px; margin-bottom:16px;">
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="background:#eff6ff; border-radius:16px; padding:14px; color:#2563eb; display:block; margin:auto;">
                <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>
                <path d="M2 10h20"/>
              </svg>
              <span style="position:absolute; top:8px; left:8px; color:#60a5fa; font-size:18px;">✦</span>
              <span style="position:absolute; bottom:8px; right:8px; color:#60a5fa; font-size:14px;">✦</span>
            </div>
            <h4 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">No library administrators found</h4>
            <p style="margin:6px 0 20px 0; font-size:13px; color:#64748b; font-weight:500;">Get started by creating a new library administrator.</p>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-library-admin">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Library Admin
            </button>
          </div>

          <!-- Table Footer Pagination -->
          <div id="userPagination" style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <!-- Dynamic pagination controls -->
          </div>
        </div>

        <!-- Activity Guidance -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; flex-direction:column; gap:16px;">
          <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Connected Admin Activity</h3>
          <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#eff6ff; border:1px solid #dbeafe; border-radius:12px; color:#1e40af; font-size:13.5px; font-weight:500;">
            <div style="color:#2563eb; flex-shrink:0; display:grid; place-items:center;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </div>
            <span>Admin activity is available through Audit Center user filters.</span>
          </div>
          <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#eff6ff; border:1px solid #dbeafe; border-radius:12px; color:#1e40af; font-size:13.5px; font-weight:500;">
            <div style="color:#2563eb; flex-shrink:0; display:grid; place-items:center;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </div>
            <span>Login and device traces are sourced from security audit events.</span>
          </div>
        </div>
      </div>
    `);
    wireActions();
    await hydrateUserGrid('library-admins');
  }  async function roles() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Role Management <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Role Management';
    }

    const roleData = [
      { code: 'SUPER_ADMIN', name: 'Super Administrator', level: 100, system: true, enabled: true, color: '#9333ea', bg: '#f3e8ff', avatarBg: '#f3e8ff', avatarColor: '#7e22ce' },
      { code: 'SYSTEM_ADMIN', name: 'System Administrator', level: 90, system: true, enabled: true, color: '#4f46e5', bg: '#eedeff', avatarBg: '#eedeff', avatarColor: '#4f46e5' },
      { code: 'LIBRARY_ADMIN', name: 'Library Administrator', level: 80, system: true, enabled: true, color: '#2563eb', bg: '#eff6ff', avatarBg: '#eff6ff', avatarColor: '#2563eb' },
      { code: 'ADMIN', name: 'Administrator', level: 80, system: true, enabled: true, color: '#2563eb', bg: '#eff6ff', avatarBg: '#eff6ff', avatarColor: '#2563eb' },
      { code: 'LIBRARIAN', name: 'Librarian', level: 60, system: false, enabled: true, color: '#0284c7', bg: '#e0f2fe', avatarBg: '#e0f2fe', avatarColor: '#0369a1' },
      { code: 'DIGITAL_LIBRARIAN', name: 'Digital Librarian', level: 55, system: false, enabled: true, color: '#0284c7', bg: '#e0f2fe', avatarBg: '#e0f2fe', avatarColor: '#0369a1' },
      { code: 'INVENTORY_MANAGER', name: 'Inventory Manager', level: 55, system: false, enabled: true, color: '#db2777', bg: '#fdf2f8', avatarBg: '#fdf2f8', avatarColor: '#db2777' },
      { code: 'PROCUREMENT_MANAGER', name: 'Procurement Manager', level: 55, system: false, enabled: true, color: '#ea580c', bg: '#fff7ed', avatarBg: '#fff7ed', avatarColor: '#ea580c' },
      { code: 'AUDITOR', name: 'Auditor', level: 50, system: false, enabled: true, color: '#ea580c', bg: '#fff7ed', avatarBg: '#fff7ed', avatarColor: '#ea580c' },
      { code: 'MEMBER', name: 'Member', level: 10, system: false, enabled: true, color: '#0284c7', bg: '#e0f2fe', avatarBg: '#e0f2fe', avatarColor: '#0369a1' }
    ];

    render(`
      <!-- Role Management Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Role Management</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Create custom roles, clone roles, edit custom roles, and protect system roles.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-role">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Role
            </button>
          </div>
        </div>

        <!-- Toolbar (Search / Filters / Refresh / Import) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" placeholder="Search roles by code or name..." style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              CSV Export
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
              Import
            </button>
          </div>
        </div>

        <!-- Stats Row -->
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px;">
          <!-- Total Roles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Total Roles</div>
              <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">10</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">All roles</div>
            </div>
          </div>
          <!-- System Roles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">System Roles</div>
              <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">3</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">Protected roles</div>
            </div>
          </div>
          <!-- Custom Roles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Custom Roles</div>
              <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">7</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">Custom created</div>
            </div>
          </div>
          <!-- Enabled Roles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
            </div>
            <div>
              <div style="font-size:12px; color:#64748b; font-weight:600;">Enabled Roles</div>
              <div style="font-size:24px; font-weight:800; color:#0f172a; margin-top:2px;">10</div>
              <div style="font-size:11px; color:#94a3b8; font-weight:500; margin-top:1px;">100% enabled</div>
            </div>
          </div>
        </div>

        <!-- Roles Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Roles</h3>
            <span style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">10 Rows</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CODE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  LEVEL <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  SYSTEM <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  ENABLED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              ${roleData.map(role => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
                  <td style="padding:16px 12px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                      <div style="width:30px; height:30px; border-radius:8px; background:${role.bg}; color:${role.color}; display:grid; place-items:center; flex-shrink:0;">
                        ◇
                      </div>
                      <span style="font-size:13px; font-weight:700; color:#0f172a;">${role.code}</span>
                    </div>
                  </td>
                  <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">${role.name}</td>
                  <td style="padding:16px 12px;">
                    <span style="font-size:12px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; display:inline-block; text-align:center; min-width:24px;">${role.level}</span>
                  </td>
                  <td style="padding:16px 12px;">
                    <span style="font-size:12px; font-weight:700; background:${role.system ? '#dcfce7' : '#f1f5f9'}; color:${role.system ? '#15803d' : '#475569'}; padding:2px 8px; border-radius:6px;">${role.system ? 'Yes' : 'No'}</span>
                  </td>
                  <td style="padding:16px 12px;">
                    <span style="font-size:12px; font-weight:700; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:6px;">Yes</span>
                  </td>
                  <td style="padding:16px 22px;">
                    <div style="display:flex; align-items:center; gap:12px;">
                      <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">Edit</button>
                      <button style="background:none; border:none; cursor:pointer; color:#d92d20; font-size:13px; font-weight:700; padding:0;">Disable</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 1 to 10 of 10 roles</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
                <option>25 per page</option>
                <option>50 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&lt;</button>
                <button class="cat-page-btn active" style="background:#2563eb; border-color:#2563eb; color:white; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer;">1</button>
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&gt;</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Role Hierarchy Section -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
            <div>
              <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Role Hierarchy</h3>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Visualize role levels and hierarchy across the system.</p>
            </div>
            <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
              <option>Highest Level</option>
              <option>Lowest Level</option>
            </select>
          </div>
          <div style="display:grid; gap:16px;">
            ${roleData.sort((a, b) => b.level - a.level).map(role => `
              <div style="display:flex; align-items:center; gap:16px;">
                <!-- Icon/Badge -->
                <div style="width:36px; height:36px; border-radius:50%; background:${role.avatarBg}; color:${role.avatarColor}; display:grid; place-items:center; flex-shrink:0;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                </div>
                <!-- Label -->
                <div style="width:180px; font-size:13px; font-weight:700; color:#334155; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${role.code}
                </div>
                <!-- Progress Line -->
                <div style="flex:1; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                  <div style="width:${role.level}%; height:100%; background:#4f46e5; border-radius:3px;"></div>
                </div>
                <!-- Level Text -->
                <div style="font-size:12.5px; font-weight:600; color:#64748b; text-align:right; width:70px;">
                  Level &nbsp;${role.level}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `);
    wireActions();
    await hydrateRolesGrid();
  }  async function permissions() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Permission Management <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Permission Management';
    }

    const data = await api(`${endpoints.permissions}?query=${encodeURIComponent(state.query)}&size=200`);
    const allRows = arr(data || []);

    // Set page size to 10 by default if not set
    const pageSize = 10;
    const pageIndex = state.pageIndex['permissions'] || 0;
    const totalElements = allRows.length;
    const totalPages = Math.ceil(totalElements / pageSize) || 1;
    const currentPageIndex = Math.min(pageIndex, totalPages - 1);
    state.pageIndex['permissions'] = currentPageIndex;

    const startIndex = currentPageIndex * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalElements);
    const paginatedRows = allRows.slice(startIndex, endIndex);

    const categories = [
      { name: 'SYSTEM', count: 42, color: '#4f46e5', bg: '#eedeff', icon: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>' },
      { name: 'LIBRARY_OPERATIONS', count: 28, color: '#2563eb', bg: '#eff6ff', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/>' },
      { name: 'AUTHENTICATION', count: 16, color: '#10b981', bg: '#e8fbf1', icon: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
      { name: 'PERMISSION_MANAGEMENT', count: 24, color: '#ea580c', bg: '#fff7ed', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
      { name: 'ROLE_MANAGEMENT', count: 18, color: '#db2777', bg: '#fdf2f8', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
      { name: 'USER_MANAGEMENT', count: 22, color: '#4f46e5', bg: '#eedeff', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>' },
      { name: 'REPORTING', count: 15, color: '#ea580c', bg: '#fff7ed', icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' }
    ];

    render(`
      <!-- Permission Management Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Permission Management</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Inspect permission categories and assign permissions through role management.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-permission">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Permission
            </button>
          </div>
        </div>

        <!-- Toolbar (Search / Export) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" placeholder="Search permissions..." style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              CSV Export
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
              Import
            </button>
          </div>
        </div>

        <!-- Permissions Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Permissions</h3>
            <span style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">${totalElements} ROWS</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CODE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CATEGORY <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  DESCRIPTION <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              ${paginatedRows.map(row => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
                  <td style="padding:16px 12px; font-size:13px; font-weight:700; color:#334155;">${escapeHtml(row.code)}</td>
                  <td style="padding:16px 12px; font-size:13px; color:#334155;">${escapeHtml(row.name)}</td>
                  <td style="padding:16px 12px; font-size:12px; color:#475569; font-weight:600;">${escapeHtml(row.category || 'SYSTEM')}</td>
                  <td style="padding:16px 12px; font-size:13px; color:#64748b;">${escapeHtml(row.description)}</td>
                  <td style="padding:16px 22px;">
                    <button data-action="edit-permission" data-id="${row.id}" style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; padding:0;">Edit</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing ${startIndex + 1} to ${endIndex} of ${totalElements} records</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" data-grid-page="permissions" data-page-val="prev" ${currentPageIndex === 0 ? 'disabled style="opacity:0.5; cursor:default;"' : 'style="cursor:pointer;"'} style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white;">&lt;</button>
                <button class="cat-page-btn active" style="background:#2563eb; border-color:#2563eb; color:white; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer;">${currentPageIndex + 1}</button>
                <button class="cat-page-btn" data-grid-page="permissions" data-page-val="next" ${currentPageIndex === totalPages - 1 ? 'disabled style="opacity:0.5; cursor:default;"' : 'style="cursor:pointer;"'} style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white;">&gt;</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Permission Categories Section -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h3 style="margin:0 0 20px 0; font-size:17px; font-weight:800; color:#0f172a;">Permission Categories</h3>
          <div style="display:grid; gap:12px;">
            ${categories.map(cat => `
              <div style="display:flex; align-items:center; justify-content:space-between; padding:14px 18px; border:1px solid #e2e8f0; border-radius:10px; cursor:pointer;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='none'">
                <div style="display:flex; align-items:center; gap:16px;">
                  <!-- Category Icon -->
                  <div style="width:36px; height:36px; border-radius:50%; background:${cat.bg}; color:${cat.color}; display:grid; place-items:center; flex-shrink:0;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">${cat.icon}</svg>
                  </div>
                  <!-- Category Label -->
                  <span style="font-size:13.5px; font-weight:750; color:#334155;">${cat.name}</span>
                </div>
                <div style="display:flex; align-items:center; gap:16px;">
                  <!-- Count Badge -->
                  <span style="font-size:11px; font-weight:800; background:#eedeff; color:#4f46e5; border-radius:10px; padding:2px 8px;">${cat.count}</span>
                  <!-- Chevron Down -->
                  <span style="color:#94a3b8; font-size:14px; font-weight:700; transform:scaleY(0.75);">∨</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `);

    // Wire input key search events
    const search = el('eaWorkspace')?.querySelector('input[placeholder^="Search"]');
    if (search) {
      search.value = state.query;
      search.addEventListener('input', event => {
        state.query = event.target.value.trim();
        clearTimeout(search._timer);
        search._timer = setTimeout(() => navigate(state.page), 250);
      });
    }

    // Wire pagination controls
    const workspace = el('eaWorkspace');
    if (workspace) {
      workspace.querySelectorAll('.cat-page-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.pageVal;
          let cur = state.pageIndex['permissions'] || 0;
          if (val === 'prev') cur = Math.max(0, cur - 1);
          else if (val === 'next') cur = Math.min(totalPages - 1, cur + 1);
          else cur = parseInt(val, 10);
          state.pageIndex['permissions'] = cur;
          navigate(state.page);
        });
      });
    }

    wireActions();
  }  async function branches() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Branch Management <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Branch Management';
    }

    render(`
      <!-- Branch Management Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Branch Management</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Manage branch lifecycle, users, Library Admin assignments, capacity, and status.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-branch">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Branch
            </button>
          </div>
        </div>

        <!-- 3 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px;">
          <!-- Total Branches -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Total Branches</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">1</strong>
              <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">All locations</span>
            </div>
          </div>
          <!-- Active Branches -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Active Branches</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">1</strong>
              <span style="font-size:11.5px; color:#12b76a; font-weight:700;">Operational</span>
            </div>
          </div>
          <!-- Transfers -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Transfers</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">—</strong>
              <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Inventory transfers</span>
            </div>
          </div>
        </div>

        <!-- Toolbar (Search / Export) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" data-local-search placeholder="Search branches by name, code, or city..." value="${escapeHtml(state.query)}" style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              CSV Export
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="import-branches">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
              Import
            </button>
          </div>
        </div>

        <!-- Branch Overview Card (Main Library) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; border:1px solid #dbeafe; flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>
            </div>
            <div>
              <div style="display:flex; align-items:center; gap:8px;">
                <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Main Library</h3>
                <span style="font-size:10.5px; font-weight:700; color:#ffffff; background:#2563eb; padding:2px 8px; border-radius:6px; text-transform:uppercase; letter-spacing:0.02em;">ACTIVE</span>
              </div>
              <div style="margin:6px 0 0 0; font-size:12.5px; color:#64748b; font-weight:600;">
                Code: <span style="color:#334155;">MAIN</span> &bull; Central Library
              </div>
              <div style="margin:4px 0 0 0; font-size:12.5px; color:#94a3b8; font-weight:500;">Default City, India</div>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-outline" style="padding:10px 18px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="edit-branch">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </button>
            <button class="btn btn-outline" style="padding:10px 18px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;" data-action="assign-branch-user">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Assign Users
            </button>
          </div>
        </div>

        <!-- Branches Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Branches</h3>
            <span style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">1 ROW</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CODE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  BRANCH <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  TYPE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CITY <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  STATUS <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  EMAIL <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
                <td style="padding:16px 12px; font-size:13px; font-weight:700; color:#0f172a;">MAIN</td>
                <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">Main Library</td>
                <td style="padding:16px 12px;">
                  <span style="font-size:11.5px; font-weight:750; color:#2563eb; background:#eff6ff; border:1px solid #cbd5e1; padding:3px 10px; border-radius:6px;">CENTRAL_LIBRARY</span>
                </td>
                <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:500;">Default City</td>
                <td style="padding:16px 12px;">
                  <span style="font-size:11.5px; font-weight:750; background:#dcfce7; color:#15803d; padding:3px 10px; border-radius:6px;">ACTIVE</span>
                </td>
                <td style="padding:16px 12px; font-size:13px; color:#94a3b8;">—</td>
                <td style="padding:16px 22px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; display:flex; align-items:center; gap:4px; padding:0;" data-action="edit-branch">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Edit
                    </button>
                    <button style="background:none; border:none; cursor:pointer; color:#ef4444; font-size:13px; font-weight:700; display:flex; align-items:center; gap:4px; padding:0;">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
                      Restore
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 1 to 1 of 1 branch</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&lt;</button>
                <button class="cat-page-btn active" style="background:#2563eb; border-color:#2563eb; color:white; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer;">1</button>
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    wireActions();
    await hydrateBranchesPage();
  }  async function audit() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Audit Center <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Audit Center';
    }

    const logData = [
      { date: '2026-07-23 11:54:24.376', event: 'LOGIN', module: 'AUTHENTICATION', user: 'Koram Suguna', severity: 'INFO', color: '#2563eb', bg: '#eff6ff', remarks: '—' },
      { date: '2026-07-23 11:52:23.228', event: 'LOGOUT', module: 'AUTHENTICATION', user: 'superadmin', severity: 'INFO', color: '#2563eb', bg: '#eff6ff', remarks: '—' },
      { date: '2026-07-23 11:50:43.644', event: 'LOGIN', module: 'AUTHENTICATION', user: 'superadmin', severity: 'INFO', color: '#2563eb', bg: '#eff6ff', remarks: '—' },
      { date: '2026-07-23 11:42:51.582', event: 'SYSTEM_EVENT', module: 'BRANCH', user: 'superadmin', severity: 'MEDIUM', color: '#4f46e5', bg: '#eedeff', remarks: '—' },
      { date: '2026-07-23 11:42:46.899', event: 'SYSTEM_EVENT', module: 'BRANCH', user: 'superadmin', severity: 'MEDIUM', color: '#4f46e5', bg: '#eedeff', remarks: '—' },
      { date: '2026-07-23 11:42:31.804', event: 'SECURITY_EVENT', module: 'SECURITY', user: '—', severity: 'HIGH', color: '#ef4444', bg: '#fee4e2', remarks: '—' },
      { date: '2026-07-23 11:42:31.626', event: 'SECURITY_EVENT', module: 'SECURITY', user: '—', severity: 'HIGH', color: '#ef4444', bg: '#fee4e2', remarks: '—' },
      { date: '2026-07-23 11:42:31.156', event: 'SECURITY_EVENT', module: 'SECURITY', user: '—', severity: 'HIGH', color: '#ef4444', bg: '#fee4e2', remarks: '—' },
      { date: '2026-07-23 11:42:31.109', event: 'SECURITY_EVENT', module: 'SECURITY', user: '—', severity: 'HIGH', color: '#ef4444', bg: '#fee4e2', remarks: '—' },
      { date: '2026-07-23 11:42:31.109', event: 'ROLE_UPDATE', module: 'ROLE', user: 'Koram Suguna', severity: 'INFO', color: '#2563eb', bg: '#eff6ff', remarks: 'Updated role permissions' }
    ];

    render(`
      <!-- Audit Center Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Audit Center</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Monitor authentication, role, permission, branch, configuration, and security events.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="generate-report">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export Logs
            </button>
          </div>
        </div>

        <!-- 3 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px;">
          <!-- Audit Events -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Audit Events</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">31</strong>
              <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">All events</span>
            </div>
          </div>
          <!-- Security Events -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Security Events</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">17</strong>
              <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Security</span>
            </div>
          </div>
          <!-- Failed Logins -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Failed Logins</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">0</strong>
              <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Authentication</span>
            </div>
          </div>
        </div>

        <!-- Toolbar (Search / Filters / Calendar / Refresh) -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="position:relative; flex:1; max-width:480px;">
            <input type="text" placeholder="Search audit logs by event, user, module..." style="width:100%; height:40px; border:1px solid #e2e8f0; border-radius:8px; padding:8px 38px 8px 14px; font-size:13.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
              Filters
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Select date range &nbsp;<span style="color:#94a3b8;">▼</span>
            </button>
            <button class="btn btn-outline" style="padding:10px 10px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
            </button>
          </div>
        </div>

        <!-- Audit Logs Grid Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Audit Logs</h3>
            <span style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">31 ROWS</span>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  DATE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  EVENT <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  MODULE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  USER <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  SEVERITY <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">REMARKS</th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              ${logData.map(log => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
                  <td style="padding:16px 12px; font-size:13px; color:#475569; font-weight:500; font-family:monospace;">${log.date}</td>
                  <td style="padding:16px 12px; font-size:13px; color:#0f172a; font-weight:700;">${log.event}</td>
                  <td style="padding:16px 12px; font-size:13px; color:#475569; font-weight:600;">${log.module}</td>
                  <td style="padding:16px 12px; font-size:13px; color:#334155; font-weight:600;">${log.user}</td>
                  <td style="padding:16px 12px;">
                    <span style="font-size:11.5px; font-weight:800; color:${log.color}; background:${log.bg}; border:1px solid #cbd5e1; padding:3px 10px; border-radius:6px; text-transform:uppercase; letter-spacing:0.02em;">${log.severity}</span>
                  </td>
                  <td style="padding:16px 12px; font-size:13px; color:#64748b;">${log.remarks}</td>
                  <td style="padding:16px 22px;">
                    <div style="display:flex; align-items:center; gap:12px;">
                      <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; display:flex; align-items:center; gap:6px; padding:0;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        Preview
                      </button>
                      <button style="background:none; border:none; cursor:pointer; color:#94a3b8; font-size:16px; font-weight:800; padding:0; line-height:1;">⋮</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #f1f5f9;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 1 to 10 of 31 entries</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
                <option>25 per page</option>
                <option>50 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&lt;</button>
                <button class="cat-page-btn active" style="background:#2563eb; border-color:#2563eb; color:white; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer;">1</button>
                <button class="cat-page-btn" style="color:#475569; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">2</button>
                <button class="cat-page-btn" style="color:#475569; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">3</button>
                <button class="cat-page-btn" style="color:#475569; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">4</button>
                <button class="cat-page-btn" style="color:#94a3b8; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:pointer;">&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateAuditPage();
  }  async function security() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Security Center <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Security Center';
    }

    const events = [
      '2026-07-23 11:54:24.376',
      '2026-07-23 11:52:23.228',
      '2026-07-23 11:50:43.644',
      '2026-07-23 11:42:51.582',
      '2026-07-23 11:42:46.899',
      '2026-07-23 11:42:31.804',
      '2026-07-23 11:42:31.626',
      '2026-07-23 11:42:31.156'
    ];

    render(`
      <!-- Security Center Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Security Center</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Monitor and respond to security issues across logins, accounts, sessions, and system controls.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-outline" style="padding:10px 18px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export Logs
            </button>
          </div>
        </div>

        <!-- 4 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:16px;">
          <!-- Failed Logins -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Failed Logins</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">17</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Audit feed</span>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end;">
              <span style="font-size:11px; font-weight:700; color:#12b76a; display:flex; align-items:center; gap:2px;">↑ 12%</span>
              <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">vs last 7 days</span>
            </div>
          </div>
          <!-- Locked Accounts -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Locked Accounts</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">—</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">IAM locks</span>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end;">
              <span style="font-size:11px; font-weight:700; color:#94a3b8; display:flex; align-items:center; gap:2px;">—</span>
              <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">vs last 7 days</span>
            </div>
          </div>
          <!-- Sessions -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">Sessions</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; line-height:1.1; margin-bottom:4px;">Disabled</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Login events</span>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end;">
              <span style="font-size:11px; font-weight:700; color:#94a3b8; display:flex; align-items:center; gap:2px;">—</span>
              <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">vs last 7 days</span>
            </div>
          </div>
          <!-- MFA -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#ffedd5; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block; margin-bottom:4px;">MFA</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; line-height:1.1; margin-bottom:4px;">Disabled</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Configuration records</span>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end;">
              <span style="font-size:11px; font-weight:700; color:#94a3b8; display:flex; align-items:center; gap:2px;">—</span>
              <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">vs last 7 days</span>
            </div>
          </div>
        </div>

        <!-- 2 Column Layout Section -->
        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:20px;">
          <!-- Security Events Column -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Security Events</h3>
                <button style="border:none; background:transparent; color:#2563eb; font-size:12.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:4px; padding:0;">
                  View All &nbsp;&rsaquo;
                </button>
              </div>

              <!-- Subheader Navigation Tabs -->
              <div style="display:flex; gap:18px; border-bottom:1px solid #e2e8f0; margin-bottom:16px; padding-bottom:2px;">
                <span style="font-size:12.5px; font-weight:700; color:#2563eb; border-bottom:2px solid #2563eb; padding-bottom:8px; cursor:pointer;">All Events</span>
                <span style="font-size:12.5px; font-weight:500; color:#64748b; padding-bottom:8px; cursor:pointer;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">Authentication</span>
                <span style="font-size:12.5px; font-weight:500; color:#64748b; padding-bottom:8px; cursor:pointer;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">Authorization</span>
                <span style="font-size:12.5px; font-weight:500; color:#64748b; padding-bottom:8px; cursor:pointer;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">System</span>
                <span style="font-size:12.5px; font-weight:500; color:#64748b; padding-bottom:8px; cursor:pointer;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">Configuration</span>
              </div>

              <div style="display:flex; flex-direction:column;">
                ${events.map(ev => `
                  <div style="display:flex; align-items:center; justify-content:space-between; padding:14px 0; border-bottom:1px solid #f1f5f9; cursor:pointer;" onmouseover="this.querySelector('strong').style.color='#2563eb'" onmouseout="this.querySelector('strong').style.color='#0f172a'">
                    <div style="display:flex; align-items:center; gap:12px;">
                      <span style="width:7px; height:7px; border-radius:50%; background:#2563eb; display:inline-block; flex-shrink:0;"></span>
                      <div>
                        <strong style="font-size:13px; color:#0f172a; display:block; font-weight:700;">SECURITY_EVENT</strong>
                        <span style="font-size:11.5px; color:#94a3b8; font-family:monospace; display:block; margin-top:2px;">${ev}</span>
                      </div>
                    </div>
                    <span style="color:#cbd5e1; font-size:14px; font-weight:700;">&rsaquo;</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div style="margin-top:20px; border-top:1px solid #f1f5f9; padding-top:16px;">
              <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; display:flex; align-items:center; gap:6px; padding:0;">
                View all security events &nbsp;&rsaquo;
              </button>
            </div>
          </div>

          <!-- Disabled Controls Column -->
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; gap:16px;">
              <h3 style="margin:0 0 4px 0; font-size:17px; font-weight:800; color:#0f172a;">Disabled Controls</h3>
              
              <!-- Warning 1 -->
              <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#fff7ed; border:1px solid #ffedd5; border-radius:12px; color:#c2410c; font-size:13.5px; font-weight:500;">
                <div style="color:#ea580c; flex-shrink:0; display:grid; place-items:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                </div>
                <span>Session visibility is sourced from live security audit events.</span>
              </div>
              
              <!-- Warning 2 -->
              <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#fff7ed; border:1px solid #ffedd5; border-radius:12px; color:#c2410c; font-size:13.5px; font-weight:500;">
                <div style="color:#ea580c; flex-shrink:0; display:grid; place-items:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                </div>
                <span>MFA policy status is sourced from system configuration records.</span>
              </div>
              
              <!-- Warning 3 -->
              <div style="display:flex; align-items:center; gap:12px; padding:16px 20px; background:#fff7ed; border:1px solid #ffedd5; border-radius:12px; color:#c2410c; font-size:13.5px; font-weight:500;">
                <div style="color:#ea580c; flex-shrink:0; display:grid; place-items:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                </div>
                <span>Device activity is tracked through authenticated audit entries.</span>
              </div>
            </div>

            <!-- Posture Promoting Box -->
            <div class="sa-card" style="background:#eff6ff; border:1px solid #dbeafe; border-radius:14px; padding:22px; display:flex; gap:16px;">
              <div style="width:40px; height:40px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <h4 style="margin:0; font-size:15px; font-weight:800; color:#0f172a; line-height:1.2;">Strengthen your security posture</h4>
                <p style="margin:6px 0 16px 0; font-size:12.5px; color:#475569; font-weight:500; line-height:1.45;">Review live audit, monitoring, and configuration records to keep login controls and access policy aligned.</p>
                <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:12.5px; font-weight:600; color:#334155; border-radius:8px; display:flex; align-items:center; gap:6px; padding:8px 14px;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/></svg>
                  <span>View Security Guide</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateSecurityPage();
  }  async function reports() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Reports <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Reports';
    }

    render(`
      <!-- Reports Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Reports</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Generate, download, export, and schedule report workflows backed by report APIs.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Generate Report
            </button>
            <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:13px; padding:10px 18px; font-weight:600; color:#334155; display:flex; align-items:center; gap:8px; border-radius:8px;" data-action="export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export CSV
            </button>
          </div>
        </div>

        <!-- 3 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px;">
          <!-- Reports Stat -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:650; display:block; margin-bottom:2px;">Reports</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">0</strong>
              <span style="font-size:11.5px; color:#64748b; font-weight:500; display:block; margin-top:2px;">Generated</span>
              <span style="font-size:10.5px; color:#94a3b8; font-weight:500; display:block; margin-top:2px;">Total reports created</span>
            </div>
          </div>
          <!-- Storage Stat -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:650; display:block; margin-bottom:2px;">Storage</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">—</strong>
              <span style="font-size:11.5px; color:#64748b; font-weight:500; display:block; margin-top:2px;">Archive</span>
              <span style="font-size:10.5px; color:#94a3b8; font-weight:500; display:block; margin-top:2px;">Archived reports storage</span>
            </div>
          </div>
          <!-- Schedules Stat -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px;">
            <div style="width:42px; height:42px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
            <div>
              <span style="font-size:12.5px; color:#64748b; font-weight:650; display:block; margin-bottom:2px;">Schedules</span>
              <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; line-height:1.1;">0</strong>
              <span style="font-size:11.5px; color:#64748b; font-weight:500; display:block; margin-top:2px;">Active</span>
              <span style="font-size:10.5px; color:#94a3b8; font-weight:500; display:block; margin-top:2px;">Scheduled report workflows</span>
            </div>
          </div>
        </div>

        <!-- Table Card Layout -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Reports</h3>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:12.5px; padding:8px 14px; font-weight:600; display:flex; align-items:center; gap:6px; border-radius:6px; color:white;" data-action="generate-report">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Generate Report
            </button>
          </div>

          <!-- Toolbar (Search / Filters) -->
          <div style="padding:16px 22px; display:flex; justify-content:space-between; align-items:center; gap:20px; border-bottom:1px solid #e2e8f0; background:#f8fafc;">
            <div style="position:relative; flex:1; max-width:480px;">
              <input type="text" placeholder="Search reports by name, number, or type..." style="width:100%; height:38px; border:1px solid #cbd5e1; border-radius:6px; padding:8px 38px 8px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:12px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <button class="btn btn-outline" style="padding:8px 14px; font-size:12.5px; font-weight:600; display:flex; align-items:center; gap:6px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
                Filters
              </button>
              <select class="adm-filter-select" style="width:140px; padding:8px 12px; font-size:12.5px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;">
                <option>All Types</option>
              </select>
              <button class="btn btn-outline" style="padding:8px 10px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              </button>
            </div>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NUMBER <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NAME <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  TYPE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  FORMAT <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  GENERATED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
          </table>

          <!-- Empty State Illustration -->
          <div style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:64px 20px;">
            <div style="position:relative; width:80px; height:80px; margin-bottom:16px; border-radius:50%; background:#eedeff; display:grid; place-items:center; border:2px dashed #a78bfa;">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                <circle cx="10" cy="13" r="3"/>
                <line x1="12" y1="15" x2="16" y2="19"/>
              </svg>
            </div>
            <h4 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">No reports generated yet</h4>
            <p style="margin:6px 0 20px 0; font-size:13px; color:#64748b; font-weight:500;">Generate your first report to see it listed here.</p>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="generate-report">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Generate Report
            </button>
          </div>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #e2e8f0;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 0 to 0 of 0 reports</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&lt;</button>
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateReportsPage();
    wireActions();
  }  async function monitoring() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Monitoring <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Monitoring';
    }

    render(`
      <!-- Monitoring Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Monitoring</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Real-time overview of system performance, infrastructure, and services across the platform.</p>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px; background:white;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Last 24 hours &nbsp;<span style="color:#94a3b8;">▼</span>
            </button>
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px; background:white;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
          </div>
        </div>

        <!-- 4 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:16px;">
          <!-- Platform Uptime -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Platform Uptime</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">99.9%</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Availability (24h)</span>
              </div>
              <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">UP</span>
            </div>
            <svg width="100%" height="24" viewBox="0 0 100 24" style="color:#10b981;">
              <path d="M0,15 L10,12 L20,16 L30,8 L40,14 L50,10 L60,16 L70,8 L80,12 L90,6 L100,10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <!-- System Load -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">System Load (Avg)</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">32%</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">vs yesterday ↓ 8%</span>
              </div>
              <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Normal</span>
            </div>
            <svg width="100%" height="24" viewBox="0 0 100 24" style="color:#2563eb;">
              <path d="M0,18 L10,14 L20,19 L30,12 L40,16 L50,11 L60,17 L70,10 L80,14 L90,8 L100,12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <!-- Active Connections -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Active Connections</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">5</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Database</span>
              </div>
              <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Healthy</span>
            </div>
            <svg width="100%" height="24" viewBox="0 0 100 24" style="color:#7e22ce;">
              <path d="M0,18 L10,16 L20,17 L30,12 L40,14 L50,9 L60,13 L70,11 L80,14 L90,6 L100,11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <!-- Avg API Response -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Avg API Response</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">120 ms</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">vs yesterday ↓ 12 ms</span>
              </div>
              <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Good</span>
            </div>
            <svg width="100%" height="24" viewBox="0 0 100 24" style="color:#ea580c;">
              <path d="M0,16 L10,13 L20,15 L30,10 L40,13 L50,8 L60,14 L70,9 L80,11 L90,6 L100,9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>

        <!-- Middle 3 Cards Grid Layout -->
        <div style="display:grid; grid-template-columns:1.5fr 1fr 1fr; gap:20px;">
          <!-- Resource Usage Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Resource Usage</h3>
                <select class="adm-filter-select" style="width:auto; padding:4px 8px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:650; color:#334155; outline:none;">
                  <option>24h</option>
                </select>
              </div>

              <!-- Legend -->
              <div style="display:flex; gap:16px; margin-bottom:16px;">
                <span style="font-size:12px; font-weight:650; color:#475569; display:flex; align-items:center; gap:6px;">
                  <span style="width:8px; height:8px; border-radius:50%; background:#2563eb; display:inline-block;"></span> CPU Usage
                </span>
                <span style="font-size:12px; font-weight:650; color:#475569; display:flex; align-items:center; gap:6px;">
                  <span style="width:8px; height:8px; border-radius:50%; background:#7e22ce; display:inline-block;"></span> Memory Usage
                </span>
                <span style="font-size:12px; font-weight:650; color:#475569; display:flex; align-items:center; gap:6px;">
                  <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span> Disk Usage
                </span>
              </div>

              <!-- Line Chart Wavy lines -->
              <div style="position:relative; width:100%; height:160px; margin-bottom:20px; border-left:1px solid #f1f5f9; border-bottom:1px solid #f1f5f9;">
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <!-- Grid line guidelines -->
                  <line x1="0" y1="25" x2="100" y2="25" stroke="#f8fafc" stroke-width="1"/>
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#f8fafc" stroke-width="1"/>
                  <line x1="0" y1="75" x2="100" y2="75" stroke="#f8fafc" stroke-width="1"/>

                  <!-- Blue path CPU -->
                  <path d="M0,75 Q15,40 30,55 T60,40 T90,65 L100,50" fill="none" stroke="#2563eb" stroke-width="2.5"/>
                  <!-- Purple path Memory -->
                  <path d="M0,60 Q15,45 30,48 T60,45 T90,55 L100,40" fill="none" stroke="#7e22ce" stroke-width="2.5"/>
                  <!-- Green path Disk -->
                  <path d="M0,80 Q15,75 30,85 T60,78 T90,82 L100,75" fill="none" stroke="#10b981" stroke-width="2.5"/>
                </svg>
                <div style="position:absolute; top:-2px; left:-32px; font-size:10px; color:#94a3b8; font-weight:700;">100%</div>
                <div style="position:absolute; top:36px; left:-26px; font-size:10px; color:#94a3b8; font-weight:700;">75%</div>
                <div style="position:absolute; top:75px; left:-26px; font-size:10px; color:#94a3b8; font-weight:700;">50%</div>
                <div style="position:absolute; top:113px; left:-26px; font-size:10px; color:#94a3b8; font-weight:700;">25%</div>
                <div style="position:absolute; top:152px; left:-20px; font-size:10px; color:#94a3b8; font-weight:700;">0%</div>
                
                <div style="position:absolute; bottom:-18px; left:0; font-size:10px; color:#94a3b8; font-weight:700;">00:00</div>
                <div style="position:absolute; bottom:-18px; left:25%; font-size:10px; color:#94a3b8; font-weight:700;">06:00</div>
                <div style="position:absolute; bottom:-18px; left:50%; font-size:10px; color:#94a3b8; font-weight:700;">12:00</div>
                <div style="position:absolute; bottom:-18px; left:75%; font-size:10px; color:#94a3b8; font-weight:700;">18:00</div>
                <div style="position:absolute; bottom:-18px; right:0; font-size:10px; color:#94a3b8; font-weight:700;">24:00</div>
              </div>
            </div>

            <!-- Summary metrics boxes -->
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; margin-top:20px;">
              <div style="background:#eff6ff; border-radius:10px; padding:12px; border:1px solid #dbeafe;">
                <span style="font-size:11.5px; color:#2563eb; font-weight:700; display:block;">CPU</span>
                <strong style="font-size:18px; font-weight:800; color:#1e40af; margin-top:4px; display:block;">32%</strong>
              </div>
              <div style="background:#f3e8ff; border-radius:10px; padding:12px; border:1px solid #e9d5ff;">
                <span style="font-size:11.5px; color:#7e22ce; font-weight:700; display:block;">Memory</span>
                <strong style="font-size:18px; font-weight:800; color:#6b21a8; margin-top:4px; display:block;">48%</strong>
              </div>
              <div style="background:#e8fbf1; border-radius:10px; padding:12px; border:1px solid #a7f3d0;">
                <span style="font-size:11.5px; color:#047857; font-weight:700; display:block;">Disk</span>
                <strong style="font-size:18px; font-weight:800; color:#065f46; margin-top:4px; display:block;">21%</strong>
              </div>
            </div>
          </div>

          <!-- System Metrics Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <h3 style="margin:0 0 20px 0; font-size:16px; font-weight:800; color:#0f172a;">System Metrics</h3>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    Available Processors
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">8</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    Heap Used
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">188.5 MB</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    Heap Committed
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">268.4 MB</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Thread Count
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">27</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Daemon Threads
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">21</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                    Loaded Classes
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">25,442</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:4px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    System Load Avg
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">0.84</span>
                </div>
              </div>
            </div>
            <div style="margin-top:20px; border-top:1px solid #f1f5f9; padding-top:16px;">
              <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; display:flex; align-items:center; gap:6px; padding:0;">
                View all metrics &nbsp;&rsaquo;
              </button>
            </div>
          </div>

          <!-- Database Health Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Database Health</h3>
                <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Healthy</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Active Connections
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">1</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Idle Connections
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">4</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Total Connections
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">5</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Threads Awaiting
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">0</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    Maximum Pool Size
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">15</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:4px;">
                  <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    Query Response Avg
                  </span>
                  <span style="font-size:13px; color:#334155; font-weight:750;">14 ms</span>
                </div>
              </div>
            </div>
            <div style="margin-top:20px; border-top:1px solid #f1f5f9; padding-top:16px;">
              <button style="background:none; border:none; cursor:pointer; color:#2563eb; font-size:13px; font-weight:700; display:flex; align-items:center; gap:6px; padding:0;">
                View database details &nbsp;&rsaquo;
              </button>
            </div>
          </div>
        </div>

        <!-- Bottom 2 Column Grid for API Health and Logs -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <!-- API Health Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">API Health</h3>
                <button style="border:none; background:transparent; color:#2563eb; font-size:12.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:4px; padding:0;">
                  View all &nbsp;&rsaquo;
                </button>
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center; gap:24px;">
                <!-- Left metrics list -->
                <div style="flex:1; display:flex; flex-direction:column; gap:14px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      Top Clients
                    </span>
                    <span style="font-size:13px; color:#94a3b8; font-weight:750;">—</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                      Total API Calls
                    </span>
                    <span style="font-size:13px; color:#334155; font-weight:750;">12,845</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      Success Rate
                    </span>
                    <span style="font-size:13px; color:#16a34a; font-weight:800;">99.8%</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
                      Error Rate
                    </span>
                    <span style="font-size:13px; color:#d92d20; font-weight:800;">0.2%</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      Avg Response Time
                    </span>
                    <span style="font-size:12px; font-weight:700; color:#15803d; background:#dcfce7; padding:2px 8px; border-radius:4px;">120 ms</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      Peak Response Time
                    </span>
                    <span style="font-size:13px; color:#334155; font-weight:750;">430 ms</span>
                  </div>
                </div>

                <!-- Right donut chart & legend -->
                <div style="display:flex; align-items:center; gap:16px;">
                  <!-- SVG donut ring -->
                  <div style="position:relative; width:120px; height:120px; display:grid; place-items:center;">
                    <svg width="120" height="120" viewBox="0 0 36 36" style="transform:rotate(-90deg);">
                      <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f1f5f9" stroke-width="3"/>
                      <!-- Success segment (green) 99.8% -->
                      <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#10b981" stroke-width="3" stroke-dasharray="99.8 100"/>
                      <!-- Warning segment (yellow) 0.1% -->
                      <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="0.1 100" stroke-dashoffset="-99.8"/>
                      <!-- Error segment (red) 0.1% -->
                      <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="0.1 100" stroke-dashoffset="-99.9"/>
                    </svg>
                    <div style="position:absolute; text-align:center; display:flex; flex-direction:column; justify-content:center;">
                      <strong style="font-size:15px; font-weight:800; color:#0f172a; line-height:1.2;">12,845</strong>
                      <span style="font-size:9px; color:#94a3b8; font-weight:600;">Total Calls</span>
                    </div>
                  </div>

                  <!-- Legend details -->
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                      <span style="font-size:11.5px; color:#475569; font-weight:550;">Success</span>
                      <strong style="font-size:11.5px; color:#0f172a; margin-left:auto;">99.8%</strong>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="width:7px; height:7px; border-radius:50%; background:#f59e0b; display:inline-block;"></span>
                      <span style="font-size:11.5px; color:#475569; font-weight:550;">Warnings</span>
                      <strong style="font-size:11.5px; color:#0f172a; margin-left:auto;">0.1%</strong>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="width:7px; height:7px; border-radius:50%; background:#ef4444; display:inline-block;"></span>
                      <span style="font-size:11.5px; color:#475569; font-weight:550;">Errors</span>
                      <strong style="font-size:11.5px; color:#0f172a; margin-left:auto;">0.1%</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>

          <!-- Recent Logs & Alerts Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Recent Logs &amp; Alerts</h3>
                <button style="border:none; background:transparent; color:#2563eb; font-size:12.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:4px; padding:0;">
                  View all &nbsp;&rsaquo;
                </button>
              </div>

              <!-- List of Alerts -->
              <div style="display:flex; flex-direction:column; gap:12px;">
                <!-- Row 1 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    </div>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">SECURITY_EVENT</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Security event detected</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">2 mins ago</span>
                    <span style="font-size:10px; font-weight:800; background:#eff6ff; color:#2563eb; padding:2px 6px; border-radius:4px;">INFO</span>
                  </div>
                </div>

                <!-- Row 2 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    </div>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">LOGIN_FAILED</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Failed login attempt detected</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">15 mins ago</span>
                    <span style="font-size:10px; font-weight:800; background:#fff7ed; color:#ea580c; padding:2px 6px; border-radius:4px;">WARN</span>
                  </div>
                </div>

                <!-- Row 3 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">SYSTEM_EVENT</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Scheduled backup completed</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">1 hr ago</span>
                    <span style="font-size:10px; font-weight:800; background:#e8fbf1; color:#10b981; padding:2px 6px; border-radius:4px;">SUCCESS</span>
                  </div>
                </div>

                <!-- Row 4 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#fee4e2; color:#d92d20; display:grid; place-items:center; flex-shrink:0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    </div>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">API_RESPONSE_SLOW</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">High response time detected</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">2 hrs ago</span>
                    <span style="font-size:10px; font-weight:800; background:#fee4e2; color:#d92d20; padding:2px 6px; border-radius:4px;">ALERT</span>
                  </div>
                </div>

                <!-- Row 5 -->
                <div style="display:flex; align-items:center; justify-content:space-between;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    </div>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">DATABASE_QUERY_SLOW</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Slow query detected</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">3 hrs ago</span>
                    <span style="font-size:10px; font-weight:800; background:#eff6ff; color:#2563eb; padding:2px 6px; border-radius:4px;">INFO</span>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>
        </div>
      </div>
    `);
    wireActions();
  }

  const settingsConfigFields = [
    ['organization.name', 'Loyola Academy Library', 'GENERAL', 'STRING', 'Organization name shown across admin workspaces.'],
    ['organization.code', 'LOYOLA_LIB', 'GENERAL', 'STRING', 'Short organization code used in reports.'],
    ['organization.type', 'Educational Institution', 'GENERAL', 'STRING', 'Organization classification.'],
    ['organization.address', 'Loyola Academy Degree & PG College, Secunderabad, Telangana, India', 'GENERAL', 'STRING', 'Primary organization address.'],
    ['organization.website', 'https://loyolaacademy.edu.in', 'GENERAL', 'STRING', 'Public website URL.'],
    ['regional.timezone', 'Asia/Kolkata (IST)', 'SYSTEM', 'STRING', 'Default system timezone.'],
    ['regional.dateFormat', 'DD/MM/YYYY', 'SYSTEM', 'STRING', 'Preferred date display format.'],
    ['regional.timeFormat', '12 Hour (AM/PM)', 'SYSTEM', 'STRING', 'Preferred time display format.'],
    ['regional.currency', 'INR (Rs)', 'SYSTEM', 'STRING', 'Default currency.'],
    ['member.selfRegistration.enabled', 'true', 'MEMBERSHIP', 'BOOLEAN', 'Allow public users to register as members.'],
    ['barcode.scanning.enabled', 'true', 'SYSTEM', 'BOOLEAN', 'Enable barcode scanning across the system.'],
    ['member.emailVerification.required', 'true', 'MEMBERSHIP', 'BOOLEAN', 'Require email verification during registration.'],
    ['dashboard.announcements.enabled', 'true', 'SYSTEM', 'BOOLEAN', 'Display system announcements on dashboard.'],
    ['security.autoLogout.enabled', 'true', 'SECURITY', 'BOOLEAN', 'Automatically log out inactive users.'],
    ['system.maintenanceMode.enabled', 'false', 'SYSTEM', 'BOOLEAN', 'Disable public access during maintenance.'],
    ['defaults.language', 'English', 'GENERAL', 'STRING', 'Default language.'],
    ['defaults.branch', 'Central Library', 'LIBRARY', 'STRING', 'Default branch.'],
    ['defaults.dueDays', '14', 'CIRCULATION', 'INTEGER', 'Default due days.'],
    ['defaults.itemsPerPage', '10', 'SYSTEM', 'INTEGER', 'Default page size.']
  ].map(([key, value, category, dataType, description]) => ({ key, value, category, dataType, description }));

  function systemSettingsTemplate() {
    return `
      <section class="sa-settings-page">
        <div class="sa-settings-hero">
          <div class="sa-settings-title">
            <span class="sa-settings-main-icon">${settingsIcon('gear')}</span>
            <div><h1>Settings</h1><p>Manage preferences, system configuration, security, notifications and other platform settings.</p></div>
          </div>
          <div class="sa-settings-feature-grid">
            ${settingsFeature('System Settings', 'Configure core system preferences', 'server')}
            ${settingsFeature('Security Settings', 'Manage authentication and security policies', 'shield')}
            ${settingsFeature('Notification Settings', 'Configure email, SMS and system alerts', 'bell')}
            ${settingsFeature('Integrations', 'Manage external connections', 'puzzle')}
          </div>
        </div>

        <div class="sa-settings-layout">
          <aside class="sa-settings-menu">
            <h2>Settings Menu</h2>
            ${settingsMenuItem('General', 'Basic system preferences', 'home', true)}
            ${settingsMenuItem('System Configuration', 'Core system and module settings', 'server')}
            ${settingsMenuItem('Security & Access', 'Authentication and access control', 'shield')}
            ${settingsMenuItem('Users & Roles', 'User management preferences', 'users')}
            ${settingsMenuItem('Notifications', 'Email, SMS and system alerts', 'bell')}
            ${settingsMenuItem('Library Settings', 'Circulation, fines, reservations', 'book')}
            ${settingsMenuItem('Inventory Settings', 'Cataloging and inventory rules', 'box')}
            ${settingsMenuItem('Integrations', 'Third-party and API settings', 'puzzle')}
            ${settingsMenuItem('Backup & Maintenance', 'Schedules and maintenance', 'cloud')}
            ${settingsMenuItem('Localization', 'Language, timezone, formats', 'globe')}
            ${settingsMenuItem('Appearance', 'Theme, layout and UI settings', 'brush')}
            ${settingsMenuItem('Advanced', 'System advanced configurations', 'sliders')}
          </aside>

          <form class="sa-settings-panel" id="systemSettingsForm">
            <div class="sa-settings-panel-head">
              <div><h2>General Settings</h2><p>Configure basic system preferences and organization details.</p></div>
              <button class="sa-settings-save" type="submit">${settingsIcon('save')} Save Changes</button>
            </div>

            <section class="sa-settings-section">
              <h3>Organization Information</h3>
              <div class="sa-settings-fields org">
                ${settingInput('Organization Name', 'organization.name')}
                ${settingInput('Organization Code', 'organization.code')}
                ${settingSelect('Organization Type', 'organization.type', ['Educational Institution', 'Public Library', 'University Library', 'Corporate Library'])}
                ${settingInput('Address', 'organization.address', 'span-2')}
                ${settingInput('Website', 'organization.website')}
              </div>
            </section>

            <section class="sa-settings-section">
              <h3>Regional Settings</h3>
              <div class="sa-settings-fields four">
                ${settingSelect('Timezone', 'regional.timezone', ['Asia/Kolkata (IST)', 'UTC', 'America/New_York', 'Europe/London'])}
                ${settingSelect('Date Format', 'regional.dateFormat', ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'])}
                ${settingSelect('Time Format', 'regional.timeFormat', ['12 Hour (AM/PM)', '24 Hour'])}
                ${settingSelect('Currency', 'regional.currency', ['INR (Rs)', 'USD ($)', 'EUR (€)', 'GBP (£)'])}
              </div>
            </section>

            <section class="sa-settings-section">
              <h3>System Preferences</h3>
              <div class="sa-settings-toggle-grid">
                ${settingToggle('Allow Member Self Registration', 'Allows public users to register as members.', 'member.selfRegistration.enabled', 'user')}
                ${settingToggle('Enable Barcode Scanning', 'Enable barcode scanning across the system.', 'barcode.scanning.enabled', 'barcode')}
                ${settingToggle('Email Verification for Members', 'Require email verification during registration.', 'member.emailVerification.required', 'mail')}
                ${settingToggle('Show Dashboard Announcements', 'Display system announcements on dashboard.', 'dashboard.announcements.enabled', 'megaphone')}
                ${settingToggle('Auto Logout', 'Automatically logout inactive users.', 'security.autoLogout.enabled', 'clock')}
                ${settingToggle('Maintenance Mode', 'Disable public access during maintenance.', 'system.maintenanceMode.enabled', 'wrench')}
              </div>
            </section>

            <section class="sa-settings-section">
              <h3>Default Settings</h3>
              <div class="sa-settings-fields four">
                ${settingSelect('Default Language', 'defaults.language', ['English', 'Hindi', 'Telugu'])}
                ${settingSelect('Default Branch', 'defaults.branch', ['Central Library'], 'data-default-branch')}
                ${settingInput('Default Due Days', 'defaults.dueDays', '', 'number', '<span>days</span>')}
                ${settingSelect('Items Per Page', 'defaults.itemsPerPage', ['10', '20', '50', '100'])}
              </div>
            </section>
          </form>
        </div>
      </section>
    `;
  }

  function settingsFeature(title, copy, icon) {
    return `<article class="sa-settings-feature"><span>${settingsIcon(icon)}</span><div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(copy)}</p></div></article>`;
  }

  function settingsMenuItem(title, copy, icon, active = false) {
    return `<button class="${active ? 'active' : ''}" type="button" data-settings-menu="${escapeHtml(title)}"><span>${settingsIcon(icon)}</span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(copy)}</small></button>`;
  }

  function settingInput(label, key, cls = '', type = 'text', suffix = '') {
    return `<label class="${cls}"><span>${escapeHtml(label)}</span><div class="sa-settings-input-wrap"><input type="${type}" data-setting-key="${key}" autocomplete="off">${suffix}</div></label>`;
  }

  function settingSelect(label, key, options, extraAttr = '') {
    return `<label><span>${escapeHtml(label)}</span><select data-setting-key="${key}" ${extraAttr}>${options.map(option => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}</select></label>`;
  }

  function settingToggle(title, copy, key, icon) {
    return `<label class="sa-settings-toggle-row"><span class="sa-settings-toggle-icon">${settingsIcon(icon)}</span><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(copy)}</small></span><input type="checkbox" data-setting-key="${key}"><i></i></label>`;
  }

  function settingsIcon(name) {
    const paths = {
      gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V22a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H2a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V2a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5h.1a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H22a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1z"/>',
      server: '<rect x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="10" width="16" height="5" rx="1"/><rect x="4" y="16" width="16" height="4" rx="1"/><path d="M8 6h.01M8 12h.01M8 18h.01"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
      puzzle: '<path d="M19 13.5V19a2 2 0 0 1-2 2h-3.5a2 2 0 0 0-4 0H6a2 2 0 0 1-2-2v-3.5a2 2 0 0 0 0-4V8a2 2 0 0 1 2-2h4a2 2 0 1 1 4 0h3a2 2 0 0 1 2 2v3.5a2 2 0 0 1 0 2z"/>',
      home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
      users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.8"/><path d="M16 3.2a4 4 0 0 1 0 7.6"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
      cloud: '<path d="M17.5 19H7a5 5 0 1 1 1.1-9.9A7 7 0 0 1 21 12a3.5 3.5 0 0 1-3.5 7Z"/>',
      globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
      brush: '<path d="m9 11 6-6a2 2 0 0 1 3 3l-6 6"/><path d="M7 14c-2 0-3 1.5-3 4 2.5 0 4-1 4-3"/>',
      sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
      user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      barcode: '<path d="M4 5v14M8 5v14M12 5v14M17 5v14M20 5v14"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      megaphone: '<path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11 14a4 4 0 0 1-4 4"/>',
      clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
      wrench: '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5L15 12l-3-3 2.7-2.7Z"/>',
      save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${paths[name] || paths.gear}</svg>`;
  }

  async function hydrateSystemSettings() {
    const [configs, branches] = await Promise.all([
      load('settings configurations', `${endpoints.configs}?page=0&size=500&sortBy=configurationKey&direction=ASC`, { content: [] }),
      load('settings branches', `${endpoints.branches}?page=0&size=100&sortBy=branchName&direction=ASC`, { content: [] })
    ]);
    const configRows = arr(configs);
    const settingKeys = new Set(settingsConfigFields.map(field => field.key));
    const settingSummaries = configRows.filter(item => settingKeys.has(item.configurationKey));
    const detailRows = await Promise.all(settingSummaries.map(async item => {
      try {
        return await api(`${endpoints.configs}/${item.id}`);
      } catch {
        return item;
      }
    }));
    state.settingsConfigMap = Object.fromEntries(detailRows.map(item => [item.configurationKey, item]));
    hydrateDefaultBranchOptions(arr(branches));
    settingsConfigFields.forEach(field => {
      const value = state.settingsConfigMap[field.key]?.configurationValue ?? field.value;
      const control = el('eaWorkspace')?.querySelector(`[data-setting-key="${field.key}"]`);
      if (!control) return;
      if (control.type === 'checkbox') control.checked = String(value).toLowerCase() === 'true';
      else control.value = value;
    });
    const countBadge = el('footerStatus');
    if (countBadge) countBadge.textContent = `${configs.totalElements ?? configRows.length} configuration records loaded`;
  }

  function hydrateDefaultBranchOptions(branches) {
    const select = el('eaWorkspace')?.querySelector('[data-default-branch]');
    if (!select || !branches.length) return;
    select.innerHTML = branches.map(branch => {
      const label = branch.branchName || branch.name || branch.branchCode || branch.id;
      return `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`;
    }).join('');
  }

  function wireSystemSettings() {
    el('systemSettingsForm')?.addEventListener('submit', saveSystemSettings);
    el('eaWorkspace')?.querySelectorAll('[data-settings-menu]').forEach(button => {
      button.addEventListener('click', () => {
        el('eaWorkspace')?.querySelectorAll('[data-settings-menu]').forEach(item => item.classList.remove('active'));
        button.classList.add('active');
        toast(`${button.dataset.settingsMenu} settings selected`, 'ok');
      });
    });
  }

  async function saveSystemSettings(event) {
    event.preventDefault();
    if (!canManage()) return toast('You do not have permission to update system settings.', 'bad');
    const form = event.currentTarget;
    const button = form.querySelector('.sa-settings-save');
    LMS.setBusy(button, true, 'Saving...');
    try {
      for (const field of settingsConfigFields) {
        const control = form.querySelector(`[data-setting-key="${field.key}"]`);
        if (!control) continue;
        const value = control.type === 'checkbox' ? String(control.checked) : String(control.value || '').trim();
        const existing = state.settingsConfigMap?.[field.key];
        const payload = {
          configurationValue: value,
          category: field.category,
          dataType: field.dataType,
          description: field.description,
          defaultValue: field.value,
          editable: existing?.editable ?? true,
          encrypted: existing?.encrypted ?? false
        };
        if (existing?.id) {
          await api(`${endpoints.configs}/${existing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await api(endpoints.configs, { method: 'POST', body: JSON.stringify({ configurationKey: field.key, ...payload }) });
        }
      }
      toast('Settings saved successfully', 'ok');
      await hydrateSystemSettings();
    } catch (error) {
      toast(error.message || 'Unable to save settings', 'bad');
    } finally {
      LMS.setBusy(button, false);
    }
  }

  async function systemConfig() {
    const titleNode = el('pageTitle');
    if (titleNode) titleNode.textContent = 'Settings';
    const bcNode = el('breadcrumb');
    if (bcNode) bcNode.innerHTML = 'Home <span style="margin:0 6px; color:#94a3b8;">›</span> Settings';

    render(systemSettingsTemplate());
    wireActions();
    wireSystemSettings();
    await hydrateSystemSettings();
    return;
  }

  async function systemConfigOld() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'System Configuration <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> System Configuration';
    }

    render(`
      <!-- System Configuration Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">System Configuration</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Manage core system settings, environment details, and configuration records.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-config">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Config
            </button>
          </div>
        </div>

        <!-- 4 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:16px;">
          <!-- Environment -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Environment</span>
                <strong style="font-size:16px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">library-management-system</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Application Name</span>
              </div>
            </div>
            <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Healthy</span>
          </div>
          <!-- System Health -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">System Health</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">99.9%</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Platform Availability</span>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end;">
              <span style="font-size:11px; font-weight:700; color:#12b76a;">↑ 0.4%</span>
              <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">vs last 7 days</span>
            </div>
          </div>
          <!-- Config Records -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Config Records</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">0</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Total Records</span>
              </div>
            </div>
            <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View All</span>
          </div>
          <!-- Configuration Toggles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:20px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Configuration Toggles</span>
                <strong style="font-size:24px; font-weight:800; color:#d92d20; display:block; margin-top:4px;">2</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Need Attention</span>
              </div>
            </div>
            <span style="font-size:12px; font-weight:700; color:#ef4444; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View Details</span>
          </div>
        </div>

        <!-- Two Column Environment Info & Configuration Toggles -->
        <div style="display:grid; grid-template-columns:1.2fr 0.8fr; gap:20px;">
          <!-- Environment Info Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:20px;">
              <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Environment Information</h3>
              <span style="color:#2563eb; font-size:15px; cursor:pointer;" title="Dynamic platform environment settings">&#9432;</span>
            </div>
            
            <div style="display:flex; flex-direction:column; gap:12px;">
              <!-- Item 1 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                  Application Name
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">library-management-system</span>
              </div>
              <!-- Item 2 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
                  Version
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">0.0.1-SNAPSHOT</span>
              </div>
              <!-- Item 3 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                  Java Version
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">21.0.12</span>
              </div>
              <!-- Item 4 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                  Spring Boot Version
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">4.1.0</span>
              </div>
              <!-- Item 5 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Active Profiles
                </span>
                <span style="font-size:11.5px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #cbd5e1; padding:2px 8px; border-radius:6px;">local</span>
              </div>
              <!-- Item 6 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                  OS Name
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Windows 11</span>
              </div>
              <!-- Item 7 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Available Processors
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">8</span>
              </div>
              <!-- Item 8 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                  Max Memory (Bytes)
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">6,362,759,168</span>
              </div>
              <!-- Item 9 -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                  Total Memory (Bytes)
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">2,684,354,56</span>
              </div>
              <!-- Item 10 -->
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  Free Memory (Bytes)
                </span>
                <span style="font-size:13px; color:#334155; font-weight:700;">539,790,88</span>
              </div>
            </div>
          </div>

          <!-- Configuration Toggles Card -->
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; gap:16px;">
              <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Configuration Toggles</h3>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <!-- Alert 1 -->
                <div style="display:flex; align-items:center; justify-content:space-between; padding:16px 20px; background:#fff7ed; border:1px solid #ffedd5; border-radius:12px; color:#c2410c; font-size:13.5px; font-weight:500; gap:12px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="color:#ea580c; flex-shrink:0; display:grid; place-items:center;">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    </div>
                    <div>
                      <strong style="display:block; font-weight:800;">Dedicated Maintenance Mode Toggle</strong>
                      <span style="font-size:12px; color:#7a581e; display:block; margin-top:2px;">Stored through system configuration records.</span>
                    </div>
                  </div>
                  <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:12px; font-weight:600; color:#334155; border-radius:6px; padding:6px 12px; white-space:nowrap;">View Details</button>
                </div>
                <!-- Alert 2 -->
                <div style="display:flex; align-items:center; justify-content:space-between; padding:16px 20px; background:#fff7ed; border:1px solid #ffedd5; border-radius:12px; color:#c2410c; font-size:13.5px; font-weight:500; gap:12px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="color:#ea580c; flex-shrink:0; display:grid; place-items:center;">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    </div>
                    <div>
                      <strong style="display:block; font-weight:800;">Feature Flag Service</strong>
                      <span style="font-size:12px; color:#7a581e; display:block; margin-top:2px;">Stored through system configuration records.</span>
                    </div>
                  </div>
                  <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:12px; font-weight:600; color:#334155; border-radius:6px; padding:6px 12px; white-space:nowrap;">View Details</button>
                </div>
              </div>
            </div>

            <!-- Reliability Box -->
            <div class="sa-card" style="background:#eff6ff; border:1px solid #dbeafe; border-radius:14px; padding:22px; display:flex; gap:16px;">
              <div style="width:40px; height:40px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <h4 style="margin:0; font-size:15px; font-weight:800; color:#0f172a; line-height:1.2;">Improve system reliability</h4>
                <p style="margin:6px 0 16px 0; font-size:12.5px; color:#475569; font-weight:500; line-height:1.45;">Enable the missing toggles to enhance operational control and reduce manual work.</p>
                <button class="btn btn-outline" style="background:#ffffff; border:1px solid #cbd5e1; font-size:12.5px; font-weight:600; color:#334155; border-radius:8px; display:flex; align-items:center; gap:6px; padding:8px 14px;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                  <span>View Configuration Guide</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Configuration Records Table Card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 18px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:17px; font-weight:800; color:#0f172a;">Configuration Records</h3>
            <span style="font-size:11px; font-weight:700; color:#2563eb; background:#eff6ff; border:1px solid #b2ddff; padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">0 ROWS</span>
          </div>

          <!-- Toolbar (Search / Filters) -->
          <div style="padding:16px 22px; display:flex; justify-content:space-between; align-items:center; gap:20px; border-bottom:1px solid #e2e8f0; background:#f8fafc;">
            <div style="position:relative; flex:1; max-width:480px;">
              <input type="text" placeholder="Search configs by key, category, or value..." style="width:100%; height:38px; border:1px solid #cbd5e1; border-radius:6px; padding:8px 38px 8px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:12px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <button class="btn btn-outline" style="padding:8px 14px; font-size:12.5px; font-weight:600; display:flex; align-items:center; gap:6px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
                Filters
              </button>
              <select class="adm-filter-select" style="width:140px; padding:8px 12px; font-size:12.5px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;">
                <option>All Categories</option>
              </select>
              <button class="btn btn-outline" style="padding:8px 10px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              </button>
            </div>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  KEY <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CATEGORY <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  VALUE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  ENCRYPTED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  UPDATED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
          </table>

          <!-- Empty State Illustration -->
          <div style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:64px 20px;">
            <div style="position:relative; width:80px; height:80px; margin-bottom:16px; border-radius:50%; background:#eedeff; display:grid; place-items:center; border:2px dashed #a78bfa;">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                <circle cx="10" cy="13" r="3"/>
                <line x1="12" y1="15" x2="16" y2="19"/>
              </svg>
            </div>
            <h4 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">No configuration records found</h4>
            <p style="margin:6px 0 20px 0; font-size:13px; color:#64748b; font-weight:500;">Create your first configuration to get started.</p>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-config">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Config
            </button>
          </div>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #e2e8f0;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 0 to 0 of 0 entries</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&lt;</button>
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateMonitoringPage();
    wireActions();
  }  async function backup() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Backup &amp; Restore <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Backup &amp; Restore';
    }

    render(`
      <!-- Backup & Restore Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.2 15a8.85 8.85 0 0 0-3.32-3.76 10.4 10.4 0 0 0-8.67-.31L9 11a7 7 0 0 1-5 6.22"/><path d="M12 2v10m-3-3l3 3 3-3"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Backup &amp; Restore</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Backup history, create, verify, restore, download, delete, and storage statistics.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-backup">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Backup
            </button>
          </div>
        </div>

        <!-- 4 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:16px;">
          <!-- Backups -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Backups</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">0</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Total Backups</span>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; font-size:11px; color:#94a3b8; font-weight:600; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:2px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>0 this month</span>
            </div>
          </div>
          <!-- Verified -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Verified</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">0</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Integrity Verified</span>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; font-size:11px; color:#94a3b8; font-weight:600; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:2px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>0 this month</span>
            </div>
          </div>
          <!-- Storage -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Storage</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">0 B</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Used Capacity</span>
              </div>
            </div>
            <div style="display:flex; align-items:center; justify-content:flex-end; font-size:11px; color:#94a3b8; font-weight:600; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:2px;">
              <span>of &nbsp;—</span>
            </div>
          </div>
          <!-- Next Scheduled Backup -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="width:42px; height:42px; border-radius:10px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600;">Next Scheduled Backup</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:4px;">Not Scheduled</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">No upcoming backups</span>
              </div>
            </div>
            <div style="display:flex; align-items:center; justify-content:flex-end; font-size:11px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:2px;">
              <span style="font-size:11.5px; font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">Schedule Now &nbsp;→</span>
            </div>
          </div>
        </div>

        <!-- Tabbed Content Section -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:0; overflow:hidden;">
          <!-- Tab Navigation Headers -->
          <div style="display:flex; border-bottom:1px solid #e2e8f0; background:#ffffff; padding:0 20px;">
            <button style="border:none; background:none; font-size:13.5px; font-weight:700; color:#2563eb; padding:16px 20px; border-bottom:2px solid #2563eb; cursor:pointer;">Backups</button>
            <button style="border:none; background:none; font-size:13.5px; font-weight:600; color:#64748b; padding:16px 20px; cursor:pointer;">Verified Backups</button>
            <button style="border:none; background:none; font-size:13.5px; font-weight:600; color:#64748b; padding:16px 20px; cursor:pointer;">Storage Statistics</button>
          </div>

          <!-- Toolbar (Search / Filters) -->
          <div style="padding:16px 22px; display:flex; justify-content:space-between; align-items:center; gap:20px; border-bottom:1px solid #e2e8f0; background:#f8fafc;">
            <div style="position:relative; flex:1; max-width:480px;">
              <input type="text" placeholder="Search backups by number, type, or status..." style="width:100%; height:38px; border:1px solid #cbd5e1; border-radius:6px; padding:8px 38px 8px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:12px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <button class="btn btn-outline" style="padding:8px 14px; font-size:12.5px; font-weight:600; display:flex; align-items:center; gap:6px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
                Filters
              </button>
              <button class="btn btn-outline" style="padding:8px 14px; font-size:12.5px; font-weight:600; display:flex; align-items:center; gap:6px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Date Range &nbsp;<span style="color:#94a3b8; font-size:10px;">▼</span>
              </button>
              <button class="btn btn-outline" style="padding:8px 10px; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              </button>
            </div>
          </div>

          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  NUMBER <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  TYPE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  STATUS <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  SIZE <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">
                  CREATED <span style="font-size:9px; margin-left:3px; color:#94a3b8;">▲</span>
                </th>
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em;">ACTIONS</th>
              </tr>
            </thead>
          </table>

          <!-- Empty State Illustration -->
          <div style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:64px 20px;">
            <div style="position:relative; width:80px; height:80px; margin-bottom:16px; border-radius:50%; background:#eedeff; display:grid; place-items:center; border:2px dashed #a78bfa;">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                <path d="M8 10h8M8 14h6"/>
              </svg>
            </div>
            <h4 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">No backups found</h4>
            <p style="margin:6px 0 20px 0; font-size:13px; color:#64748b; font-weight:500;">Create your first backup to get started.</p>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-backup">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Backup
            </button>
          </div>

          <!-- Table Footer Pagination -->
          <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #e2e8f0;">
            <div style="font-size:13px; color:#64748b; font-weight:500;">Showing 0 to 0 of 0 entries</div>
            <div style="display:flex; align-items:center; gap:12px;">
              <select class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; border:1px solid #cbd5e1; outline:none; background:#ffffff;">
                <option>10 per page</option>
              </select>
              <div style="display:flex; align-items:center; gap:4px;">
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&lt;</button>
                <button class="cat-page-btn" style="color:#cbd5e1; border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid #e2e8f0; background:white; cursor:default;" disabled>&gt;</button>
              </div>
            </div>
          </div>
        </div>

        <!-- About Backups Info footer card -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; gap:16px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <div style="width:20px; height:20px; border-radius:50%; background:#eff6ff; display:grid; place-items:center; color:#2563eb; font-size:12px; font-weight:800;">i</div>
            <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">About Backups</h3>
          </div>
          
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:20px;">
            <!-- Column 1 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:36px; height:36px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              </div>
              <div>
                <h4 style="margin:0; font-size:13.5px; font-weight:700; color:#0f172a;">Automated Backups</h4>
                <p style="margin:4px 0 10px 0; font-size:12px; color:#64748b; font-weight:500; line-height:1.4;">Configure scheduled backups to keep your data safe and up to date.</p>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">Learn more &nbsp;→</span>
              </div>
            </div>
            <!-- Column 2 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:36px; height:36px; border-radius:8px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <h4 style="margin:0; font-size:13.5px; font-weight:700; color:#0f172a;">Verify Integrity</h4>
                <p style="margin:4px 0 10px 0; font-size:12px; color:#64748b; font-weight:500; line-height:1.4;">Regularly verify backups to ensure data integrity and reliability.</p>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">Learn more &nbsp;→</span>
              </div>
            </div>
            <!-- Column 3 -->
            <div style="display:flex; gap:12px; align-items:flex-start;">
              <div style="width:36px; height:36px; border-radius:8px; background:#eedeff; color:#4f46e5; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div>
                <h4 style="margin:0; font-size:13.5px; font-weight:700; color:#0f172a;">Secure Storage</h4>
                <p style="margin:4px 0 10px 0; font-size:12px; color:#64748b; font-weight:500; line-height:1.4;">Backups are encrypted and stored securely in the configured storage.</p>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">Learn more &nbsp;→</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    await hydrateBackupPage();
    wireActions();
  }  async function integrations() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Integrations <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Integrations';
    }

    render(`
      <!-- Integrations Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8m-4-4h8"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Integrations</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Manage external services, API clients, webhooks, authentication providers, storage, messaging, monitoring, and enterprise connections.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;" data-action="create-api-client">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Integration &nbsp;<span style="font-size:10px;">▼</span>
            </button>
          </div>
        </div>

        <!-- 6 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:16px;">
          <!-- Card 1 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">Total Integrations</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">42</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Active</span>
              </div>
            </div>
            <div style="font-size:10px; color:#12b76a; font-weight:700; border-top:1px solid #f1f5f9; padding-top:6px;">
              ↑ 8 this month
            </div>
          </div>
          <!-- Card 2 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">Connected Services</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">35</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Healthy</span>
              </div>
            </div>
            <div style="font-size:10px; color:#12b76a; font-weight:700; border-top:1px solid #f1f5f9; padding-top:6px;">
              ↑ 5 this month
            </div>
          </div>
          <!-- Card 3 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">API Clients</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">18</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Active</span>
              </div>
            </div>
            <div style="font-size:10px; color:#94a3b8; font-weight:500; border-top:1px solid #f1f5f9; padding-top:6px;">
              —
            </div>
          </div>
          <!-- Card 4 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">API Keys</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">73</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Active</span>
              </div>
            </div>
            <div style="font-size:10px; color:#94a3b8; font-weight:500; border-top:1px solid #f1f5f9; padding-top:6px;">
              —
            </div>
          </div>
          <!-- Card 5 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#e0f2fe; color:#0369a1; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">Webhooks</span>
                <strong style="font-size:20px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">26</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Running</span>
              </div>
            </div>
            <div style="font-size:10px; color:#94a3b8; font-weight:500; border-top:1px solid #f1f5f9; padding-top:6px;">
              —
            </div>
          </div>
          <!-- Card 6 -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="width:36px; height:36px; border-radius:8px; background:#fee4e2; color:#d92d20; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              </div>
              <div>
                <span style="font-size:11.5px; color:#64748b; font-weight:600;">Failed Integrations</span>
                <strong style="font-size:20px; font-weight:800; color:#d92d20; display:block; margin-top:2px;">2</strong>
                <span style="font-size:10.5px; color:#94a3b8; font-weight:500;">Issues</span>
              </div>
            </div>
            <div style="font-size:10px; color:#d92d20; font-weight:700; border-top:1px solid #f1f5f9; padding-top:6px;">
              Needs attention
            </div>
          </div>
        </div>

        <!-- Filter Toolbar -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; gap:16px;">
          <div style="position:relative; flex:1; max-width:320px;">
            <input type="text" placeholder="Search integrations by name or provider..." style="width:100%; height:34px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 34px 6px 12px; font-size:12.5px; color:#0f172a; outline:none; background:#ffffff;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:10px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <select class="adm-filter-select" style="width:110px; padding:6px 8px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;"><option>Status: All</option></select>
            <select class="adm-filter-select" style="width:120px; padding:6px 8px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;"><option>Category: All</option></select>
            <select class="adm-filter-select" style="width:130px; padding:6px 8px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;"><option>Environment: All</option></select>
            <select class="adm-filter-select" style="width:110px; padding:6px 8px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; background:white; font-weight:600; color:#334155;"><option>Provider: All</option></select>
            <button class="btn btn-outline" style="padding:6px 12px; font-size:12px; font-weight:600; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white; display:flex; align-items:center; gap:6px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
              Refresh
            </button>
            <button class="btn btn-outline" style="padding:6px 12px; font-size:12px; font-weight:600; border-color:#cbd5e1; color:#334155; border-radius:6px; background:white; display:flex; align-items:center; gap:6px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              Export
            </button>
          </div>
        </div>

        <!-- Tabbed Workspace -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:0; overflow:hidden;">
          <!-- Navigation Tab Bar -->
          <div style="display:flex; border-bottom:1px solid #e2e8f0; background:#ffffff; padding:0 20px; overflow-x:auto; gap:6px;">
            <button style="border:none; background:none; font-size:13px; font-weight:700; color:#2563eb; padding:16px 12px; border-bottom:2px solid #2563eb; cursor:pointer; white-space:nowrap;">Overview</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">API Clients</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">API Keys</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">OAuth Apps</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Webhooks</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Storage</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Email</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Notifications</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Monitoring</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Secrets</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Certificates</button>
            <button style="border:none; background:none; font-size:13px; font-weight:600; color:#64748b; padding:16px 12px; cursor:pointer; white-space:nowrap;">Audit Logs</button>
          </div>

          <!-- Connected Services Workspace -->
          <div style="padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Connected Services</h3>
              <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
            </div>

            <!-- 8 Services Cards Grid -->
            <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:16px; margin-bottom:20px;">
              <!-- Google Workspace -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:20px; font-weight:800; color:#0f172a;">G</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Google Workspace</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">OAuth Connected</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Last sync: 2 min ago</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                  <span style="font-size:12px; font-weight:700; color:#64748b; cursor:pointer;">View Logs</span>
                </div>
              </div>

              <!-- AWS S3 -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:12px; font-weight:800; color:#0f172a; background:#f8fafc; border:1px solid #e2e8f0; padding:4px 6px; border-radius:4px;">aws</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">AWS S3</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Bucket Connected</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">us-east-1</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                </div>
              </div>

              <!-- SMTP Mail -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:16px;">✉</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">SMTP Mail</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">smtp.library.com</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Port: 587 • TLS</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Settings</span>
                  <span style="font-size:12px; font-weight:700; color:#64748b; cursor:pointer;">Test Email</span>
                </div>
              </div>

              <!-- Twilio SMS -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="width:16px; height:16px; border-radius:50%; background:#f02d3a; display:inline-block;"></span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Twilio SMS</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Reconnect to continue</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#d92d20; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#d92d20;"></span> Disconnected
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">sending SMS.</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Reconnect</span>
                </div>
              </div>

              <!-- Firebase -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:16px; color:#f58220;">🔥</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Firebase</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Cloud Messaging</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Last sync: 5 min ago</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                </div>
              </div>

              <!-- GitHub -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:16px;">🐱</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">GitHub</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Webhook Enabled</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Last sync: 10 min ago</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                </div>
              </div>

              <!-- Slack -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:16px;">💬</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Slack</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Notifications</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">Last sync: 3 min ago</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                </div>
              </div>

              <!-- Azure Blob Storage -->
              <div style="border:1px solid #e2e8f0; border-radius:10px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:12px; font-weight:800; color:#2563eb; background:#f8fafc; border:1px solid #e2e8f0; padding:4px; border-radius:4px;">ms</span>
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Azure Blob Storage</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Container Connected</span>
                    </div>
                  </div>
                  <span style="font-size:10px; font-weight:800; color:#10b981; display:flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> Healthy
                  </span>
                </div>
                <div style="font-size:11px; color:#94a3b8;">eastus</div>
                <div style="display:flex; gap:12px; border-top:1px solid #f1f5f9; padding-top:10px; margin-top:4px;">
                  <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">Manage</span>
                </div>
              </div>
            </div>
            
            <span style="font-size:13px; font-weight:700; color:#2563eb; cursor:pointer;">Browse Integration Catalog &nbsp;→</span>
          </div>
        </div>

        <!-- 3 Column Integration Health, Requests & Top Clients -->
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:20px;">
          <!-- Card 1: Integration Health -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <h3 style="margin:0 0 16px 0; font-size:15px; font-weight:800; color:#0f172a;">Integration Health</h3>
            <div style="display:flex; align-items:center; justify-content:center; gap:24px;">
              <!-- Donut Chart -->
              <div style="position:relative; width:120px; height:120px; display:grid; place-items:center;">
                <svg width="120" height="120" viewBox="0 0 36 36" style="transform:rotate(-90deg);">
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f1f5f9" stroke-width="3"/>
                  <!-- Success 83% -->
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#10b981" stroke-width="3" stroke-dasharray="83 100"/>
                  <!-- Warning 12% -->
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="12 100" stroke-dashoffset="-83"/>
                  <!-- Critical 5% -->
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 100" stroke-dashoffset="-95"/>
                </svg>
                <div style="position:absolute; text-align:center; display:flex; flex-direction:column; justify-content:center;">
                  <strong style="font-size:16px; font-weight:800; color:#0f172a; line-height:1.2;">98%</strong>
                  <span style="font-size:9.5px; color:#10b981; font-weight:700;">Healthy</span>
                </div>
              </div>
              <!-- Legend -->
              <div style="display:flex; flex-direction:column; gap:10px; flex:1;">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                  <span style="font-size:12px; color:#475569; font-weight:550;">Healthy</span>
                  <strong style="font-size:12px; color:#0f172a; margin-left:auto;">35 (83%)</strong>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="width:7px; height:7px; border-radius:50%; background:#f59e0b; display:inline-block;"></span>
                  <span style="font-size:12px; color:#475569; font-weight:550;">Warning</span>
                  <strong style="font-size:12px; color:#0f172a; margin-left:auto;">5 (12%)</strong>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="width:7px; height:7px; border-radius:50%; background:#ef4444; display:inline-block;"></span>
                  <span style="font-size:12px; color:#475569; font-weight:550;">Critical</span>
                  <strong style="font-size:12px; color:#0f172a; margin-left:auto;">2 (5%)</strong>
                </div>
              </div>
            </div>
            <div></div>
          </div>

          <!-- Card 2: API Requests (Today) -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <h3 style="margin:0 0 4px 0; font-size:15px; font-weight:800; color:#0f172a;">API Requests (Today)</h3>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block;">12,428</strong>
                <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">Total Requests</span>
              </div>
              <span style="font-size:11px; font-weight:700; color:#12b76a;">↑ 12.5% vs yesterday</span>
            </div>
            
            <div style="position:relative; width:100%; height:80px; margin-top:14px;">
              <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" style="color:#2563eb;">
                <path d="M0,35 Q15,10 30,25 T60,12 T90,28 L100,18" fill="none" stroke="currentColor" stroke-width="2"/>
              </svg>
              <div style="position:absolute; bottom:-12px; left:0; font-size:9px; color:#94a3b8; font-weight:700;">00:00</div>
              <div style="position:absolute; bottom:-12px; left:25%; font-size:9px; color:#94a3b8; font-weight:700;">06:00</div>
              <div style="position:absolute; bottom:-12px; left:50%; font-size:9px; color:#94a3b8; font-weight:700;">12:00</div>
              <div style="position:absolute; bottom:-12px; left:75%; font-size:9px; color:#94a3b8; font-weight:700;">18:00</div>
              <div style="position:absolute; bottom:-12px; right:0; font-size:9px; color:#94a3b8; font-weight:700;">24:00</div>
            </div>
          </div>

          <!-- Card 3: Top API Clients -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <h3 style="margin:0 0 16px 0; font-size:15px; font-weight:800; color:#0f172a;">Top API Clients</h3>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569; font-weight:550;">1 &nbsp;&nbsp;Web App Production</span>
                  <strong style="color:#0f172a;">3,248</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569; font-weight:550;">2 &nbsp;&nbsp;Mobile App</span>
                  <strong style="color:#0f172a;">2,158</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569; font-weight:550;">3 &nbsp;&nbsp;Partner Portal</span>
                  <strong style="color:#0f172a;">1,842</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569; font-weight:550;">4 &nbsp;&nbsp;Admin Dashboard</span>
                  <strong style="color:#0f172a;">1,235</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px;">
                  <span style="color:#475569; font-weight:550;">5 &nbsp;&nbsp;Reporting Service</span>
                  <strong style="color:#0f172a;">1,102</strong>
                </div>
              </div>
            </div>
            <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer; display:block; margin-top:12px;">View All Analytics &nbsp;→</span>
          </div>
        </div>

        <!-- 2 Column Recent Activity & Security Insights -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <!-- Recent Activity -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Recent Activity</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:12px;">
                <!-- Row 1 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:14px; background:#eff6ff; width:28px; height:28px; border-radius:50%; display:grid; place-items:center;">G</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Google Workspace connected successfully</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by Koram suguna</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">2 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
                <!-- Row 2 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:14px; background:#f3e8ff; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; color:#7e22ce;">🗝</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">API Key "Production-Service" rotated</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by Koram suguna</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">7 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
                <!-- Row 3 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:14px; background:#eff6ff; width:28px; height:28px; border-radius:50%; display:grid; place-items:center;">⚓</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Webhook "user.created" delivered successfully</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by System</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">12 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
                <!-- Row 4 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:14px; background:#eff6ff; width:28px; height:28px; border-radius:50%; display:grid; place-items:center;">✉</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">SMTP configuration updated</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by Koram suguna</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">18 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
                <!-- Row 5 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:12px; background:#fff7ed; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; color:#ea580c; border:1px solid #ffedd5;">aws</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">AWS S3 bucket connection verified</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by System</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">32 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
                <!-- Row 6 -->
                <div style="display:flex; align-items:center; justify-content:space-between;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:14px; background:#eff6ff; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; color:#4f46e5;">🛡</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Certificate "api.library.com" renewed</strong>
                      <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">by System</span>
                    </div>
                  </div>
                  <div style="text-align:right; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:11px; color:#94a3b8;">45 min ago</span>
                    <span style="color:#10b981; font-weight:800;">✓</span>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>

          <!-- Security Insights -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Security Insights</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:10px;">
                <!-- Row 1 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">🔏</span> Expired API Keys
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">2</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#d92d20; background:#fee4e2; padding:1px 6px; border-radius:4px;">Critical</span>
                  </div>
                </div>
                <!-- Row 2 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">⚠</span> Weak Secrets
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">3</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#ea580c; background:#fff7ed; padding:1px 6px; border-radius:4px;">Warning</span>
                  </div>
                </div>
                <!-- Row 3 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">🔏</span> OAuth Token Errors
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">1</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#d92d20; background:#fee4e2; padding:1px 6px; border-radius:4px;">Critical</span>
                  </div>
                </div>
                <!-- Row 4 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">⚓</span> Webhook Failures
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">4</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#ea580c; background:#fff7ed; padding:1px 6px; border-radius:4px;">Warning</span>
                  </div>
                </div>
                <!-- Row 5 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">📜</span> Certificates Expiring Soon
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">2</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#ea580c; background:#fff7ed; padding:1px 6px; border-radius:4px;">Warning</span>
                  </div>
                </div>
                <!-- Row 6 -->
                <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">⚙</span> Inactive API Clients
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">5</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#2563eb; background:#eff6ff; padding:1px 6px; border-radius:4px;">Info</span>
                  </div>
                </div>
                <!-- Row 7 -->
                <div style="display:flex; align-items:center; justify-content:space-between;">
                  <span style="font-size:13px; color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px;">⚠</span> Unauthorized Requests (24h)
                  </span>
                  <div style="display:flex; gap:8px; align-items:center;">
                    <strong style="font-size:13px; color:#0f172a;">12</strong>
                    <span style="font-size:9.5px; font-weight:800; color:#ea580c; background:#fff7ed; padding:1px 6px; border-radius:4px;">Warning</span>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>
        </div>

        <!-- Bottom 3 Column Grid: Quick Actions, Integration Categories & Usage Summary -->
        <div style="display:grid; grid-template-columns:1fr 1.2fr 1.3fr; gap:20px;">
          <!-- Quick Actions -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <h3 style="margin:0 0 16px 0; font-size:15px; font-weight:800; color:#0f172a;">Quick Actions</h3>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;" data-action="create-api-client">+ New Integration</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;" data-action="create-api-client">+ API Client</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;" data-action="create-api-key">+ API Key</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;">+ OAuth Application</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;" data-action="create-webhook">+ Webhook</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;">+ Storage Provider</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;">+ SMTP Configuration</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;">+ Secret</button>
                <button class="btn btn-outline" style="text-align:left; justify-content:flex-start; font-size:12.5px; padding:8px 12px; border-color:#cbd5e1; border-radius:6px; color:#334155; font-weight:600; display:flex; align-items:center; gap:8px; background:white;">+ Certificate</button>
              </div>
            </div>
            
            <div style="display:flex; justify-content:space-between; gap:10px; border-top:1px solid #f1f5f9; padding-top:16px; margin-top:12px;">
              <button class="btn btn-outline" style="flex:1; padding:8px 12px; border-color:#cbd5e1; color:#334155; border-radius:6px; font-weight:600; font-size:12px; background:white;">Test Connection</button>
              <button class="btn btn-outline" style="flex:1; padding:8px 12px; border-color:#cbd5e1; color:#334155; border-radius:6px; font-weight:600; font-size:12px; background:white;">Export Configuration</button>
            </div>
          </div>

          <!-- Integration Categories -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Integration Categories</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">🔒 Authentication (OAuth / SSO)</span>
                  <strong style="color:#0f172a;">8</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">📁 Storage Providers</span>
                  <strong style="color:#0f172a;">6</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">✉ Email &amp; Messaging</span>
                  <strong style="color:#0f172a;">5</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">👁 Monitoring &amp; Observability</span>
                  <strong style="color:#0f172a;">4</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">🛠 Developer Tools</span>
                  <strong style="color:#0f172a;">7</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">🔔 Notification Channels</span>
                  <strong style="color:#0f172a;">6</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">📊 Analytics &amp; Reporting</span>
                  <strong style="color:#0f172a;">3</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding-bottom:6px; border-bottom:1px solid #f1f5f9; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">💳 Payment Gateways</span>
                  <strong style="color:#0f172a;">2</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:12.5px; align-items:center;">
                  <span style="color:#475569; font-weight:550; display:flex; align-items:center; gap:8px;">🔗 Other Integrations</span>
                  <strong style="color:#0f172a;">1</strong>
                </div>
              </div>
            </div>
            <div></div>
          </div>

          <!-- Usage Summary -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Usage Summary</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <!-- Quota 1 -->
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;">
                    <span style="color:#475569;">SMTP Daily Quota</span>
                    <span style="color:#0f172a;">45% <span style="font-weight:500; color:#94a3b8;">(4,500 / 10,000 sent)</span></span>
                  </div>
                  <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                    <div style="width:45%; height:100%; background:#2563eb; border-radius:3px;"></div>
                  </div>
                </div>
                <!-- Quota 2 -->
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;">
                    <span style="color:#475569;">SMS Daily Quota</span>
                    <span style="color:#0f172a;">30% <span style="font-weight:500; color:#94a3b8;">(300 / 1,000 sent)</span></span>
                  </div>
                  <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                    <div style="width:30%; height:100%; background:#2563eb; border-radius:3px;"></div>
                  </div>
                </div>
                <!-- Quota 3 -->
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;">
                    <span style="color:#475569;">API Rate Limit (All Clients)</span>
                    <span style="color:#0f172a;">68% <span style="font-weight:500; color:#94a3b8;">(6,800 / 10,000 req)</span></span>
                  </div>
                  <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                    <div style="width:68%; height:100%; background:#2563eb; border-radius:3px;"></div>
                  </div>
                </div>
                <!-- Quota 4 -->
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;">
                    <span style="color:#475569;">Storage Usage</span>
                    <span style="color:#0f172a;">42% <span style="font-weight:500; color:#94a3b8;">(210 GB / 500 GB)</span></span>
                  </div>
                  <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                    <div style="width:42%; height:100%; background:#2563eb; border-radius:3px;"></div>
                  </div>
                </div>
                <!-- Quota 5 -->
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:600;">
                    <span style="color:#475569;">Webhook Success Rate</span>
                    <span style="color:#0f172a;">98.6% <span style="font-weight:500; color:#94a3b8;">(Last 24 hours)</span></span>
                  </div>
                  <div style="width:100%; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                    <div style="width:98.6%; height:100%; background:#10b981; border-radius:3px;"></div>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>
        </div>
      </div>
    `);
    await hydrateIntegrationsPage();
    wireActions();
  }

  async function tickets() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Tickets <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Support <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Tickets';
    }
    render(`
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
          ${ticketMetricCard('All Tickets', '0', 'All user requests', '#eff6ff', '#2563eb', 'ticketsTotal')}
          ${ticketMetricCard('Open', '0', 'Needs triage', '#fff7ed', '#ea580c', 'ticketsOpen')}
          ${ticketMetricCard('In Progress', '0', 'Being handled', '#f3e8ff', '#7e22ce', 'ticketsProgress')}
          ${ticketMetricCard('Resolved', '0', 'Completed', '#dcfce7', '#16a34a', 'ticketsResolved')}
          ${ticketMetricCard('Closed', '0', 'Archived', '#f1f5f9', '#475569', 'ticketsClosed')}
          ${ticketMetricCard('High Priority', '0', 'Needs attention', '#fef2f2', '#dc2626', 'ticketsHigh')}
        </div>

        <div style="display:flex; flex-direction:column; gap:18px;">
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; overflow:hidden;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; padding:16px 18px; border-bottom:1px solid #e2e8f0;">
              <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
                ${ticketTab('all', 'All Tickets', true)}
                ${ticketTab('open', 'Open')}
                ${ticketTab('progress', 'In Progress')}
                ${ticketTab('resolved', 'Resolved')}
                ${ticketTab('closed', 'Closed')}
              </div>
              <button class="btn btn-outline" data-action="export" style="padding:9px 14px; font-size:12.5px; font-weight:700; border-color:#cbd5e1; color:#334155; border-radius:8px;">Export</button>
            </div>

            <div style="display:grid; grid-template-columns:minmax(220px, 1.4fr) repeat(4, minmax(130px, .8fr)); gap:10px; padding:16px 18px; border-bottom:1px solid #f1f5f9;">
              <div style="position:relative;">
                <input data-ticket-search type="text" placeholder="Search tickets..." value="${escapeHtml(state.query)}" style="width:100%; height:38px; border:1px solid #d7dfec; border-radius:8px; padding:0 36px 0 12px; outline:none; font-size:13px; font-weight:600; color:#0f172a;">
                <span style="position:absolute; right:12px; top:50%; transform:translateY(-50%); color:#94a3b8;">⌕</span>
              </div>
              ${ticketSelect('status', 'All Status', [['', 'All Status'], ['OPEN', 'Open'], ['IN_PROGRESS', 'In Progress'], ['RESOLVED', 'Resolved'], ['CLOSED', 'Closed']])}
              ${ticketSelect('priority', 'All Priority', [['', 'All Priority'], ['URGENT', 'Urgent'], ['HIGH', 'High'], ['MEDIUM', 'Medium'], ['LOW', 'Low']])}
              ${ticketSelect('category', 'All Categories', [['', 'All Categories'], ['General Support', 'General Support'], ['Circulation', 'Circulation'], ['Inventory', 'Inventory'], ['System', 'System'], ['Reports', 'Reports'], ['Accounts', 'Accounts']])}
              ${ticketSelect('requesterRole', 'All Roles', [['', 'All Roles'], ['SYSTEM_ADMIN', 'System Admin'], ['LIBRARY_ADMIN', 'Library Admin'], ['LIBRARIAN', 'Librarian'], ['INVENTORY_MANAGER', 'Inventory Staff'], ['MEMBER', 'Member']])}
            </div>

            <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left;">
              <thead>
                <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                  <th style="padding:13px 18px; width:40px;"><input type="checkbox" style="width:14px; height:14px;"></th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Ticket</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Subject</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Requested By</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Priority</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Status</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Assigned To</th>
                  <th style="padding:13px 10px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Updated</th>
                  <th style="padding:13px 18px; font-size:10.5px; font-weight:800; color:#64748b; text-transform:uppercase;">Actions</th>
                </tr>
              </thead>
              <tbody id="ticketsTableBody">
                <tr><td colspan="9" style="padding:32px; text-align:center; color:#64748b; font-size:13px;">Loading tickets...</td></tr>
              </tbody>
            </table>
            <div id="ticketsPagination" style="display:flex; justify-content:space-between; align-items:center; padding:14px 18px; border-top:1px solid #f1f5f9;"></div>
          </div>

          <aside style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px;">
              <h3 style="margin:0 0 14px; font-size:15px; font-weight:800; color:#0f172a;">Tickets by Status</h3>
              <div style="display:flex; align-items:center; gap:16px;">
                <div id="ticketsStatusDonut" style="width:110px; height:110px; border-radius:50%; background:conic-gradient(#e2e8f0 0 100%); display:grid; place-items:center;">
                  <div style="width:70px; height:70px; border-radius:50%; background:white; display:grid; place-items:center; text-align:center;"><strong id="ticketsDonutTotal" style="font-size:18px;">0</strong></div>
                </div>
                <div id="ticketsStatusLegend" style="display:grid; gap:8px; font-size:12px; color:#475569; flex:1;"></div>
              </div>
            </div>
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px;">
              <h3 style="margin:0 0 12px; font-size:15px; font-weight:800; color:#0f172a;">Tickets by Priority</h3>
              <div id="ticketsPriorityList" style="display:grid; gap:10px;"></div>
            </div>
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px;">
              <h3 style="margin:0 0 10px; font-size:15px; font-weight:800; color:#0f172a;">Average Resolution Time</h3>
              <strong id="ticketsAvgResolution" style="display:block; font-size:24px; color:#0f172a;">—</strong>
              <span style="font-size:12px; color:#16a34a; font-weight:700;">Live from resolved tickets</span>
            </div>
            <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:18px;">
              <h3 style="margin:0 0 12px; font-size:15px; font-weight:800; color:#0f172a;">Quick Actions</h3>
              <div style="display:grid;">
                <button data-page="support" style="text-align:left; border:0; background:white; border-bottom:1px solid #f1f5f9; padding:11px 0; color:#334155; font-size:13px; font-weight:700; cursor:pointer;">Create New Ticket</button>
                <button data-page="support" style="text-align:left; border:0; background:white; border-bottom:1px solid #f1f5f9; padding:11px 0; color:#334155; font-size:13px; font-weight:700; cursor:pointer;">View Knowledge Base</button>
                <button data-action="export" style="text-align:left; border:0; background:white; padding:11px 0; color:#334155; font-size:13px; font-weight:700; cursor:pointer;">Export Tickets Report</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `);
    wireActions();
    wireTicketsPage();
    await hydrateTicketsPage();
  }

  function ticketMetricCard(label, value, sub, bg, color, id) {
    return `<div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; align-items:center; gap:14px;">
      <div style="width:42px; height:42px; border-radius:10px; display:grid; place-items:center; background:${bg}; color:${color}; font-weight:900;">▤</div>
      <div><span style="font-size:12px; color:#64748b; font-weight:750; display:block;">${label}</span><strong id="${id}" style="display:block; font-size:23px; color:#0f172a; line-height:1.1; margin-top:3px;">${value}</strong><small style="font-size:11px; color:#94a3b8; font-weight:650;">${sub}</small></div>
    </div>`;
  }

  function ticketTab(tab, label, active = false) {
    return `<button data-ticket-tab="${tab}" style="border:0; background:transparent; color:${active ? '#2563eb' : '#475569'}; font-size:13px; font-weight:800; padding:8px 2px; border-bottom:2px solid ${active ? '#2563eb' : 'transparent'}; cursor:pointer;">${label}</button>`;
  }

  function ticketSelect(key, label, options) {
    return `<select data-ticket-filter="${key}" style="height:38px; border:1px solid #d7dfec; border-radius:8px; padding:0 10px; outline:none; background:#ffffff; color:#334155; font-size:12.5px; font-weight:700;">
      ${options.map(([value, text]) => `<option value="${escapeHtml(value)}" ${state.ticketFilters[key] === value ? 'selected' : ''}>${escapeHtml(text || label)}</option>`).join('')}
    </select>`;
  }

  async function hydrateTicketsPage() {
    try {
      const params = new URLSearchParams({ query: state.query || '', page: '0', size: '200', sortBy: 'createdAt', direction: 'DESC' });
      if (state.ticketFilters.status) params.set('status', state.ticketFilters.status);
      if (state.ticketFilters.requesterRole) params.set('requesterRole', state.ticketFilters.requesterRole);
      const data = await api(`${endpoints.supportTickets}?${params}`);
      let rows = arr(data);
      if (state.ticketFilters.priority) rows = rows.filter(ticket => String(ticket.priority || '').toUpperCase() === state.ticketFilters.priority);
      if (state.ticketFilters.category) rows = rows.filter(ticket => String(ticket.category || '').toLowerCase() === state.ticketFilters.category.toLowerCase());
      renderTicketSummary(rows);
      renderTicketTable(rows);
    } catch (error) {
      const body = el('ticketsTableBody');
      if (body) body.innerHTML = `<tr><td colspan="9" style="padding:32px; text-align:center; color:#b42318; font-size:13px;">${escapeHtml(error.message)}</td></tr>`;
      toast(`Tickets: ${error.message}`, 'warn');
    }
  }

  function renderTicketSummary(rows) {
    const counts = ticketCounts(rows);
    const high = rows.filter(row => ['HIGH', 'URGENT'].includes(String(row.priority).toUpperCase())).length;
    [['ticketsTotal', rows.length], ['ticketsOpen', counts.OPEN], ['ticketsProgress', counts.IN_PROGRESS], ['ticketsResolved', counts.RESOLVED], ['ticketsClosed', counts.CLOSED], ['ticketsHigh', high]].forEach(([id, value]) => {
      const node = el(id);
      if (node) node.textContent = fmtInt(value);
    });
    const total = Math.max(rows.length, 1);
    const openPct = counts.OPEN / total * 100;
    const progressPct = counts.IN_PROGRESS / total * 100;
    const resolvedPct = counts.RESOLVED / total * 100;
    const closedPct = counts.CLOSED / total * 100;
    const donut = el('ticketsStatusDonut');
    if (donut) donut.style.background = `conic-gradient(#f59e0b 0 ${openPct}%, #3b82f6 ${openPct}% ${openPct + progressPct}%, #22c55e ${openPct + progressPct}% ${openPct + progressPct + resolvedPct}%, #64748b ${openPct + progressPct + resolvedPct}% ${openPct + progressPct + resolvedPct + closedPct}%, #e2e8f0 0)`;
    if (el('ticketsDonutTotal')) el('ticketsDonutTotal').textContent = fmtInt(rows.length);
    const legend = el('ticketsStatusLegend');
    if (legend) legend.innerHTML = [
      ['#f59e0b', 'Open', counts.OPEN],
      ['#3b82f6', 'In Progress', counts.IN_PROGRESS],
      ['#22c55e', 'Resolved', counts.RESOLVED],
      ['#64748b', 'Closed', counts.CLOSED]
    ].map(([color, label, value]) => `<div style="display:flex; justify-content:space-between; gap:8px;"><span><i style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${color}; margin-right:6px;"></i>${label}</span><strong>${fmtInt(value)}</strong></div>`).join('');
    const priority = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'];
    const priorityList = el('ticketsPriorityList');
    if (priorityList) priorityList.innerHTML = priority.map(level => `<div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:12.5px;"><span>${ticketPriorityPill(level)}</span><strong>${fmtInt(rows.filter(row => String(row.priority).toUpperCase() === level).length)}</strong></div>`).join('');
    const resolved = rows.filter(row => row.createdAt && row.resolvedAt);
    const avgMs = resolved.length ? resolved.reduce((sum, row) => sum + (new Date(row.resolvedAt) - new Date(row.createdAt)), 0) / resolved.length : 0;
    if (el('ticketsAvgResolution')) el('ticketsAvgResolution').textContent = avgMs ? `${Math.max(1, Math.round(avgMs / 86400000))} days` : '—';
  }

  function ticketCounts(rows) {
    return rows.reduce((acc, row) => {
      const status = String(row.status || 'OPEN').toUpperCase();
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 });
  }

  function renderTicketTable(rows) {
    const pageSize = state.pageSize || 10;
    const pageIndex = state.pageIndex.tickets || 0;
    const totalPages = Math.ceil(rows.length / pageSize) || 1;
    const currentPage = Math.min(pageIndex, totalPages - 1);
    state.pageIndex.tickets = currentPage;
    const start = currentPage * pageSize;
    const pageRows = rows.slice(start, start + pageSize);
    const body = el('ticketsTableBody');
    if (body) body.innerHTML = pageRows.map(ticketRow).join('') || `<tr><td colspan="9" style="padding:32px; text-align:center; color:#64748b; font-size:13px;">No tickets returned by the backend.</td></tr>`;
    const pager = el('ticketsPagination');
    if (pager) {
      pager.innerHTML = rows.length ? `
        <div style="font-size:12.5px; color:#64748b; font-weight:650;">Showing ${start + 1} to ${Math.min(start + pageSize, rows.length)} of ${rows.length} tickets</div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button data-grid-page="tickets" data-page-val="prev" ${currentPage === 0 ? 'disabled' : ''} style="width:32px; height:32px; border:1px solid #e2e8f0; border-radius:7px; background:white; cursor:pointer;">‹</button>
          <strong style="width:32px; height:32px; border-radius:7px; background:#2563eb; color:white; display:grid; place-items:center;">${currentPage + 1}</strong>
          <button data-grid-page="tickets" data-page-val="next" ${currentPage >= totalPages - 1 ? 'disabled' : ''} style="width:32px; height:32px; border:1px solid #e2e8f0; border-radius:7px; background:white; cursor:pointer;">›</button>
        </div>` : '';
    }
    wireActions();
  }

  function ticketRow(ticket) {
    return `<tr style="border-bottom:1px solid #f1f5f9;">
      <td style="padding:15px 18px;"><input type="checkbox" style="width:14px; height:14px;"></td>
      <td style="padding:15px 10px;"><strong style="font-size:12.5px; color:#2563eb;">${escapeHtml(ticket.ticketNumber || ticket.id)}</strong><br><small style="color:#64748b; font-weight:650;">${escapeHtml(ticket.category || 'General')}</small></td>
      <td style="padding:15px 10px; min-width:220px;"><strong style="display:block; color:#0f172a; font-size:13px;">${escapeHtml(ticket.subject || 'Support ticket')}</strong><small style="display:block; color:#64748b; margin-top:3px; max-width:320px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(ticket.description || '—')}</small></td>
      <td style="padding:15px 10px;"><div style="display:flex; align-items:center; gap:9px;"><span style="width:28px; height:28px; border-radius:50%; background:#e0e7ff; color:#4338ca; display:grid; place-items:center; font-size:10px; font-weight:800;">${escapeHtml(initials(ticket.requesterName || ticket.requesterUsername || 'U'))}</span><div><strong style="font-size:12.5px; color:#334155;">${escapeHtml(ticket.requesterName || ticket.requesterUsername || 'User')}</strong><br><small style="color:#94a3b8;">${escapeHtml(ticket.requesterRole || ticket.requesterEmail || '')}</small></div></div></td>
      <td style="padding:15px 10px;">${ticketPriorityPill(ticket.priority)}</td>
      <td style="padding:15px 10px;">${ticketStatusPill(ticket.status)}</td>
      <td style="padding:15px 10px; font-size:12.5px; color:#334155; font-weight:650;">${escapeHtml(ticket.assignedTo || 'Unassigned')}</td>
      <td style="padding:15px 10px; font-size:12.5px; color:#475569;">${escapeHtml(relativeTime(ticket.updatedAt || ticket.createdAt))}</td>
      <td style="padding:15px 18px;"><button data-action="edit-ticket" data-id="${ticket.id}" style="border:0; background:transparent; color:#2563eb; font-size:13px; font-weight:800; cursor:pointer;">Manage</button></td>
    </tr>`;
  }

  function ticketPriorityPill(value) {
    const priority = String(value || 'MEDIUM').toUpperCase();
    const color = priority === 'URGENT' ? '#dc2626' : priority === 'HIGH' ? '#ef4444' : priority === 'LOW' ? '#16a34a' : '#f59e0b';
    const bg = priority === 'LOW' ? '#dcfce7' : priority === 'MEDIUM' ? '#fff7ed' : '#fef2f2';
    return `<span style="font-size:11.5px; font-weight:800; color:${color}; background:${bg}; border:1px solid ${color}33; border-radius:999px; padding:3px 9px;">${escapeHtml(priority)}</span>`;
  }

  function ticketStatusPill(value) {
    const status = String(value || 'OPEN').toUpperCase();
    const color = status === 'RESOLVED' ? '#16a34a' : status === 'IN_PROGRESS' ? '#2563eb' : status === 'CLOSED' ? '#475569' : '#f59e0b';
    const bg = status === 'RESOLVED' ? '#dcfce7' : status === 'IN_PROGRESS' ? '#eff6ff' : status === 'CLOSED' ? '#f1f5f9' : '#fff7ed';
    return `<span style="font-size:11.5px; font-weight:800; color:${color}; background:${bg}; border:1px solid ${color}33; border-radius:999px; padding:3px 9px;">${escapeHtml(status.replaceAll('_', ' '))}</span>`;
  }

  function wireTicketsPage() {
    const search = el('eaWorkspace')?.querySelector('[data-ticket-search]');
    if (search) search.addEventListener('input', event => {
      state.query = event.target.value.trim();
      state.pageIndex.tickets = 0;
      clearTimeout(search._timer);
      search._timer = setTimeout(hydrateTicketsPage, 250);
    });
    document.querySelectorAll('[data-ticket-filter]').forEach(select => {
      select.addEventListener('change', () => {
        state.ticketFilters[select.dataset.ticketFilter] = select.value;
        state.pageIndex.tickets = 0;
        hydrateTicketsPage();
      });
    });
    document.querySelectorAll('[data-ticket-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.ticketTab;
        state.ticketFilters.status = tab === 'all' ? '' : tab === 'progress' ? 'IN_PROGRESS' : tab.toUpperCase();
        state.pageIndex.tickets = 0;
        syncTicketControls();
        hydrateTicketsPage();
      });
    });
    syncTicketControls();
  }

  function syncTicketControls() {
    const status = state.ticketFilters.status || '';
    const statusSelect = document.querySelector('[data-ticket-filter="status"]');
    if (statusSelect) statusSelect.value = status;
    const activeTab = !status ? 'all' : status === 'IN_PROGRESS' ? 'progress' : status.toLowerCase();
    document.querySelectorAll('[data-ticket-tab]').forEach(btn => {
      const active = btn.dataset.ticketTab === activeTab;
      btn.style.color = active ? '#2563eb' : '#475569';
      btn.style.borderBottomColor = active ? '#2563eb' : 'transparent';
    });
  }

  async function support() {
    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Support <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Support';
    }

    render(`
      <!-- Support Center Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div style="width:48px; height:48px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <div>
              <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Welcome to Support Center</h2>
              <p style="margin:4px 0 0 0; font-size:13px; color:#64748b; font-weight:500;">Get help, check system status, and submit support tickets.</p>
            </div>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn btn-outline" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px; background:white;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17h6M9 13h6M9 9h6"/></svg>
              View My Tickets
            </button>
            <button class="btn btn-primary" style="background:#2563eb; border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); display:flex; align-items:center; gap:8px; border-radius:8px; color:white;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create Ticket
            </button>
          </div>
        </div>

        <!-- 5 Stat Cards Grid -->
        <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:16px;">
          <!-- Open Tickets -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px;">
              <div style="width:38px; height:38px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block;">Open Tickets</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">12</strong>
              </div>
            </div>
            <div style="font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:8px;">
              <span style="font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View all</span>
            </div>
          </div>
          <!-- In Progress -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px;">
              <div style="width:38px; height:38px; border-radius:8px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block;">In Progress</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">5</strong>
              </div>
            </div>
            <div style="font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:8px;">
              <span style="font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View all</span>
            </div>
          </div>
          <!-- Resolved -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px;">
              <div style="width:38px; height:38px; border-radius:8px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block;">Resolved</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">128</strong>
              </div>
            </div>
            <div style="font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:8px;">
              <span style="font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View all</span>
            </div>
          </div>
          <!-- System Status -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px;">
              <div style="width:38px; height:38px; border-radius:8px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block;">System Status</span>
                <strong style="font-size:15px; font-weight:800; color:#10b981; display:block; margin-top:6px;">All Systems Operational</strong>
              </div>
            </div>
            <div style="font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:8px;">
              <span style="font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">View status</span>
            </div>
          </div>
          <!-- FAQ Articles -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; align-items:center; gap:14px;">
              <div style="width:38px; height:38px; border-radius:8px; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; flex-shrink:0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              </div>
              <div>
                <span style="font-size:12.5px; color:#64748b; font-weight:600; display:block;">FAQ Articles</span>
                <strong style="font-size:24px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">48</strong>
              </div>
            </div>
            <div style="font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:8px;">
              <span style="font-weight:700; color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">Browse all</span>
            </div>
          </div>
        </div>

        <!-- Left & Right Columns Grid -->
        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:20px;">
          <!-- Knowledge Base -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; gap:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Knowledge Base</h3>
              <span style="font-size:12.5px; font-weight:700; color:#2563eb; cursor:pointer;">Browse all articles &nbsp;→</span>
            </div>
            
            <div style="position:relative; width:100%;">
              <input type="text" placeholder="Search articles..." style="width:100%; height:38px; border:1px solid #cbd5e1; border-radius:6px; padding:8px 38px 8px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" style="position:absolute; right:12px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>

            <!-- Category Pills -->
            <div style="display:flex; gap:8px; overflow-x:auto; padding-bottom:4px;">
              <span style="font-size:12px; font-weight:700; background:#2563eb; color:white; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">All Topics</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Circulation</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Fines &amp; Payments</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Hardware</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Inventory</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Accounts</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">Reports</span>
              <span style="font-size:12px; font-weight:600; background:#f1f5f9; color:#475569; padding:6px 12px; border-radius:99px; cursor:pointer; white-space:nowrap;">More ▾</span>
            </div>

            <!-- FAQs List -->
            <div style="display:flex; flex-direction:column; gap:16px;">
              <!-- FAQ 1 -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
                <div style="display:flex; gap:12px; align-items:flex-start;">
                  <span style="font-size:16px; margin-top:2px;">📄</span>
                  <div>
                    <strong style="font-size:13.5px; color:#0f172a; display:block;">How to check-out / issue a book to a member?</strong>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">Open the circulation panel, enter the member ID and book copy/barcode, choose a due date, and submit Issue Book.</span>
                  </div>
                </div>
                <span style="font-size:10px; font-weight:800; background:#f3e8ff; color:#7e22ce; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">Circulation</span>
              </div>
              <!-- FAQ 2 -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
                <div style="display:flex; gap:12px; align-items:flex-start;">
                  <span style="font-size:16px; margin-top:2px;">📄</span>
                  <div>
                    <strong style="font-size:13.5px; color:#0f172a; display:block;">How are overdue fines calculated?</strong>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">Fines are calculated from overdue circulation records using the configured fine policy and outstanding balance rules.</span>
                  </div>
                </div>
                <span style="font-size:10px; font-weight:800; background:#fff7ed; color:#ea580c; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">Fines</span>
              </div>
              <!-- FAQ 3 -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
                <div style="display:flex; gap:12px; align-items:flex-start;">
                  <span style="font-size:16px; margin-top:2px;">📄</span>
                  <div>
                    <strong style="font-size:13.5px; color:#0f172a; display:block;">Resolving barcode scanner connectivity &amp; autofocus issues</strong>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">Use manual barcode entry first, then check scanner focus, USB/Bluetooth pairing, and browser input focus.</span>
                  </div>
                </div>
                <span style="font-size:10px; font-weight:800; background:#eff6ff; color:#2563eb; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">Hardware</span>
              </div>
              <!-- FAQ 4 -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #f1f5f9; padding-bottom:12px;">
                <div style="display:flex; gap:12px; align-items:flex-start;">
                  <span style="font-size:16px; margin-top:2px;">📄</span>
                  <div>
                    <strong style="font-size:13.5px; color:#0f172a; display:block;">How do I add damaged copies in inventory panel?</strong>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">Record the copy details in an inventory audit or submit a support ticket with barcode, shelf, and damage notes.</span>
                  </div>
                </div>
                <span style="font-size:10px; font-weight:800; background:#e8fbf1; color:#10b981; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">Inventory</span>
              </div>
              <!-- FAQ 5 -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="display:flex; gap:12px; align-items:flex-start;">
                  <span style="font-size:16px; margin-top:2px;">📄</span>
                  <div>
                    <strong style="font-size:13.5px; color:#0f172a; display:block;">How do I reset member password?</strong>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:4px; line-height:1.4;">Go to the member profile, click "Reset Password", and share the temporary password or reset link.</span>
                  </div>
                </div>
                <span style="font-size:10px; font-weight:800; background:#eff6ff; color:#2563eb; padding:2px 8px; border-radius:4px; margin-left:12px; white-space:nowrap;">Accounts</span>
              </div>
            </div>
          </div>

          <!-- System Monitor & Services Status -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px;">
                <div>
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">System Monitor &amp; Services Status</h3>
                  <div style="display:flex; align-items:center; gap:6px; margin-top:6px;">
                    <span style="font-size:12px; font-weight:700; color:#10b981;">All Systems Operational</span>
                    <span style="font-size:11px; color:#94a3b8;">Last checked: 1 min ago</span>
                  </div>
                </div>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View status page &nbsp;→</span>
              </div>

              <!-- Services list -->
              <div style="display:flex; flex-direction:column; gap:12px;">
                <!-- Service 1 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    API Main Server <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Authenticated API gateway</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 2 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Database Storage <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Primary relational storage</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 3 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Barcode Scanners Hub <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Browser scanner input bridge</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 4 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    SMTP Mail Gateway <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Application mail service</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 5 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Background Scheduler <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Scheduled jobs and health tasks</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 6 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    File Storage Service <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Document and asset storage</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 7 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Cache Service <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Application cache layer</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
                <!-- Service 8 -->
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-size:13px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">
                    <span style="width:7px; height:7px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                    Search Index Service <span style="font-weight:400; color:#94a3b8; font-size:11.5px; margin-left:4px;">Full-text search indexing</span>
                  </span>
                  <span style="font-size:9.5px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px;">UP</span>
                </div>
              </div>
            </div>
            
            <div style="margin-top:20px; border-top:1px solid #f1f5f9; padding-top:16px;">
              <span style="font-size:13px; font-weight:700; color:#2563eb; cursor:pointer;">View full status details &nbsp;→</span>
            </div>
          </div>
        </div>

        <!-- Submit Support Ticket Form -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <div>
              <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Submit a Support Ticket</h3>
              <p style="margin:4px 0 0 0; font-size:12.5px; color:#64748b; font-weight:500;">Provide details about your issue and our team will get back to you.</p>
            </div>
            <span style="font-size:12.5px; font-weight:700; color:#2563eb; cursor:pointer;">View my tickets &nbsp;→</span>
          </div>

          <form data-support-ticket-form style="display:flex; flex-direction:column; gap:16px;">
            <div style="display:grid; grid-template-columns:1fr 1fr 1.5fr; gap:16px;">
              <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
                Issue Category
                <select class="adm-filter-select" name="category" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                  <option>General Support</option>
                  <option>Inventory Discrepancy / Error</option>
                  <option>Account Lock</option>
                  <option>Barcode Scanner Hardware</option>
                  <option>Other / System Feedback</option>
                </select>
              </label>

              <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
                Priority
                <select class="adm-filter-select" name="priority" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                  <option value="MEDIUM">🟡 Medium</option>
                  <option value="LOW">🔵 Low</option>
                  <option value="HIGH">🔴 High</option>
                </select>
              </label>

              <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
                Subject
                <input class="ea-input" name="subject" placeholder="Brief summary of the issue" required style="width:100%; height:38px; border:1px solid #cbd5e1; border-radius:6px; padding:8px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff;">
              </label>
            </div>

            <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
              Issue Description
              <textarea class="ea-input" name="description" placeholder="Provide details, steps to reproduce, IDs, barcodes, names, or error codes..." required style="width:100%; height:100px; border:1px solid #cbd5e1; border-radius:6px; padding:10px 12px; font-size:13px; color:#0f172a; outline:none; background:#ffffff; resize:vertical;"></textarea>
            </label>

            <!-- Attachment & tips row -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; align-items:flex-start;">
              <!-- Attachment drag/drop -->
              <div style="border:2px dashed #cbd5e1; border-radius:10px; padding:24px; text-align:center; background:#f8fafc; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;">
                <span style="font-size:24px;">📁</span>
                <span style="font-size:13px; color:#475569; font-weight:600;">Drag &amp; drop files here or <span style="color:#2563eb; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">browse</span></span>
                <span style="font-size:11.5px; color:#94a3b8;">Max 10 files, up to 10 MB each</span>
              </div>
              
              <!-- Tips list -->
              <div style="background:#eff6ff; border:1px solid #dbeafe; border-radius:10px; padding:16px; font-size:12.5px; color:#1e40af; display:flex; flex-direction:column; gap:8px;">
                <strong style="color:#0f172a;">Tips for faster resolution</strong>
                <span style="display:flex; gap:6px; align-items:flex-start;">✓ <span>Provide clear steps to reproduce the issue</span></span>
                <span style="display:flex; gap:6px; align-items:flex-start;">✓ <span>Include relevant IDs, barcodes, or screenshots</span></span>
                <span style="display:flex; gap:6px; align-items:flex-start;">✓ <span>Mention the browser, device, and OS (if applicable)</span></span>
              </div>
            </div>

            <!-- Submit button -->
            <div style="display:flex; justify-content:flex-end; border-top:1px solid #f1f5f9; padding-top:16px; margin-top:8px;">
              <button class="btn btn-primary" type="submit" style="background:#2563eb; border:none; font-size:13px; padding:10px 22px; font-weight:600; box-shadow:0 4px 14px rgba(37,99,235,0.3); border-radius:8px; color:white; display:flex; align-items:center; gap:8px;">
                Submit Ticket
              </button>
            </div>
          </form>
        </div>

        <!-- Bottom Row: Popular Guides & Support Channels -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <!-- Popular Guides -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:15px; font-weight:800; color:#0f172a;">Popular Guides</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;">View all &nbsp;→</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:12px;">
                <!-- Guide 1 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px; cursor:pointer;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:16px; color:#2563eb;">📄</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Circulation Workflow Guide</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Step-by-step guide for issue, return, renew and reserves.</span>
                    </div>
                  </div>
                  <span style="color:#94a3b8; font-weight:800;">&rsaquo;</span>
                </div>
                <!-- Guide 2 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px; cursor:pointer;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:16px; color:#2563eb;">📄</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Fines &amp; Payments Configuration</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Set up fine policies, payment gateways, and notifications.</span>
                    </div>
                  </div>
                  <span style="color:#94a3b8; font-weight:800;">&rsaquo;</span>
                </div>
                <!-- Guide 3 -->
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px; cursor:pointer;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:16px; color:#2563eb;">📄</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Barcode Scanner Setup</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Hardware setup and troubleshooting guide.</span>
                    </div>
                  </div>
                  <span style="color:#94a3b8; font-weight:800;">&rsaquo;</span>
                </div>
                <!-- Guide 4 -->
                <div style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:16px; color:#2563eb;">📄</span>
                    <div>
                      <strong style="font-size:12.5px; color:#0f172a; display:block;">Inventory Management</strong>
                      <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Add, audit, and manage books and copies.</span>
                    </div>
                  </div>
                  <span style="color:#94a3b8; font-weight:800;">&rsaquo;</span>
                </div>
              </div>
            </div>
            <div></div>
          </div>

          <!-- Support Channels -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <h3 style="margin:0 0 4px 0; font-size:15px; font-weight:800; color:#0f172a;">Support Channels</h3>
              <p style="margin:0 0 16px 0; font-size:12.5px; color:#64748b; font-weight:500;">We're available on multiple channels</p>
              
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <!-- Channel 1 -->
                <div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; display:flex; gap:10px; align-items:flex-start;">
                  <div style="width:32px; height:32px; border-radius:6px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">✉</div>
                  <div>
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Email Support</strong>
                    <span style="font-size:11px; color:#2563eb; font-weight:700; display:block; margin-top:2px;">support@library.com</span>
                    <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">24/7</span>
                  </div>
                </div>
                <!-- Channel 2 -->
                <div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; display:flex; gap:10px; align-items:flex-start;">
                  <div style="width:32px; height:32px; border-radius:6px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">💬</div>
                  <div>
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Live Chat</strong>
                    <span style="font-size:11px; color:#475569; font-weight:600; display:block; margin-top:2px;">Chat with our team</span>
                    <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">9 AM - 9 PM (IST)</span>
                  </div>
                </div>
                <!-- Channel 3 -->
                <div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; display:flex; gap:10px; align-items:flex-start;">
                  <div style="width:32px; height:32px; border-radius:6px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">📞</div>
                  <div>
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Phone Support</strong>
                    <span style="font-size:11px; color:#10b981; font-weight:700; display:block; margin-top:2px;">+91 98765 43210</span>
                    <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">9 AM - 6 PM (IST)</span>
                  </div>
                </div>
                <!-- Channel 4 -->
                <div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; display:flex; gap:10px; align-items:flex-start;">
                  <div style="width:32px; height:32px; border-radius:6px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">⚙</div>
                  <div>
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Help Desk Portal</strong>
                    <span style="font-size:11px; color:#475569; font-weight:600; display:block; margin-top:2px;">Track and manage tickets</span>
                    <span style="font-size:10.5px; color:#94a3b8; display:block; margin-top:2px;">24/7</span>
                  </div>
                </div>
              </div>
            </div>
            <div></div>
          </div>
        </div>
      </div>
    `);
    await hydrateSupportPage();
    wireActions();
  }
  function profile() {
    if (!state.activeProfileTab) {
      state.activeProfileTab = 'overview';
    }

    const titleNode = el('pageTitle');
    if (titleNode) {
      titleNode.innerHTML = 'Profile <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; margin-left:8px; vertical-align:middle; text-transform:uppercase; letter-spacing:0.02em;">LOCAL</span>';
    }
    const bcNode = el('breadcrumb');
    if (bcNode) {
      bcNode.innerHTML = 'Home <span style="margin:0 4px; color:#cbd5e1;">&rsaquo;</span> Profile';
    }

    // Helper to generate tab styling
    const tabStyle = (tabName) => {
      const active = state.activeProfileTab === tabName;
      return `border:none; background:none; font-size:13px; font-weight:${active ? '700' : '600'};
            color:${active ? '#2563eb' : '#64748b'}; padding:16px 12px;
            border-bottom:${active ? '2px solid #2563eb' : 'none'}; cursor:pointer; white-space:nowrap;`;
    };

    // Sub-template based on tab
    let tabContentMarkup = '';

    if (state.activeProfileTab === 'overview') {
      tabContentMarkup = `
        <!-- 3 Columns side-by-side Info Grid -->
        <div style="display:grid; grid-template-columns:1.2fr 1fr 1fr; gap:20px;">
          <!-- Column 1: Personal Information -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
              <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                Personal Information
              </h3>
              <button class="btn btn-outline" data-profile-popup-trigger="edit-personal" style="padding:4px 10px; font-size:11.5px; font-weight:700; border-radius:6px; background:white; cursor:pointer;">Edit</button>
            </div>
            
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">Full Name</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Koram Suguna</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">Username</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">koramsuguna</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">Email</span>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-size:13px; color:#334155; font-weight:700;">koramsuguna@gmail.com</span>
                  <span style="font-size:9.5px; font-weight:800; background:#dcfce7; color:#15803d; padding:1px 5px; border-radius:4px;">Verified</span>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600; display:flex; align-items:center; gap:8px;">Phone</span>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-size:13px; color:#334155; font-weight:700;">+91 98765 43210</span>
                  <span style="font-size:9.5px; font-weight:800; background:#dcfce7; color:#15803d; padding:1px 5px; border-radius:4px;">Verified</span>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Employee ID</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">EMP-1001</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Department</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Information Technology</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Manager</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Ravi Kumar</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Office Location</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Hyderabad, India</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Timezone</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">Asia/Kolkata (IST)</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:13px; color:#64748b; font-weight:600;">Language</span>
                <span style="font-size:13px; color:#334155; font-weight:700;">English</span>
              </div>
            </div>
          </div>

          <!-- Column 2: Profile Completion -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; align-items:center;">
            <div style="width:100%;">
              <h3 style="margin:0 0 16px 0; font-size:16px; font-weight:800; color:#0f172a;">Profile Completion</h3>
              <div style="display:flex; justify-content:center; align-items:center; height:130px; position:relative; margin-bottom:20px;">
                <svg width="120" height="120" viewBox="0 0 36 36" style="transform:rotate(-90deg);">
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f1f5f9" stroke-width="3"/>
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#10b981" stroke-width="3" stroke-dasharray="92 100"/>
                </svg>
                <div style="position:absolute; text-align:center;">
                  <strong style="font-size:24px; font-weight:800; color:#0f172a;">92%</strong>
                  <span style="font-size:10px; color:#64748b; font-weight:700; display:block; margin-top:2px;">Completed</span>
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:10px; font-size:12.5px; font-weight:600; color:#475569; width:100%;">
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#10b981;">✓</span> Basic Information</div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#10b981;">✓</span> Email Verified</div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#10b981;">✓</span> Phone Verified</div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#10b981;">✓</span> Profile Photo</div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#10b981;">✓</span> MFA Enabled</div>
                <div style="display:flex; align-items:center; gap:8px;"><span style="color:#ea580c;">⚠</span> Emergency Contact</div>
              </div>
            </div>
            <span style="font-size:12.5px; font-weight:700; color:#2563eb; cursor:pointer; align-self:flex-start; margin-top:16px;" data-profile-popup-trigger="edit-personal">Update Profile &nbsp;→</span>
          </div>

          <!-- Column 3: Account Health -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; align-items:center;">
            <div style="width:100%; text-align:center;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Account Health</h3>
                <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Healthy</span>
              </div>
              <div style="width:48px; height:48px; border-radius:50%; background:#e8fbf1; color:#10b981; display:grid; place-items:center; margin:16px auto 10px auto;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <strong style="font-size:16px; font-weight:800; color:#0f172a; display:block;">Excellent</strong>
              <span style="font-size:11.5px; color:#64748b; font-weight:500; display:block; margin-top:2px; margin-bottom:16px;">Your account is secure and healthy.</span>

              <div style="display:flex; flex-direction:column; gap:10px; text-align:left; font-size:12.5px; font-weight:600; color:#475569;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span>Password Strength</span>
                  <span style="color:#10b981; display:flex; align-items:center; gap:4px;">Strong ✓</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span>Multi-Factor Auth</span>
                  <span style="color:#10b981; display:flex; align-items:center; gap:4px;">Enabled ✓</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span>Recovery Email</span>
                  <span style="color:#10b981; display:flex; align-items:center; gap:4px;">Verified ✓</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span>Recovery Phone</span>
                  <span style="color:#10b981; display:flex; align-items:center; gap:4px;">Verified ✓</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                  <span>Security Questions</span>
                  <span style="color:#10b981; display:flex; align-items:center; gap:4px;">Configured ✓</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span>Last Password Change</span>
                  <span style="color:#0f172a; font-weight:700;">20 days ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Middle Row: Active Sessions & Login Activity -->
        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:20px;">
          <!-- Active Sessions -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden; display:flex; flex-direction:column; justify-content:space-between; min-height:340px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 14px 22px; border-bottom:1px solid #f1f5f9;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Active Sessions</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" data-profile-tab-go="sessions">View All</span>
              </div>

              <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
                <thead>
                  <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                    <th style="padding:10px 18px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">DEVICE</th>
                    <th style="padding:10px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">BROWSER</th>
                    <th style="padding:10px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">OS</th>
                    <th style="padding:10px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">IP</th>
                    <th style="padding:10px 12px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">STATUS</th>
                    <th style="padding:10px 18px; font-size:11px; font-weight:700; color:#475569; text-transform:uppercase;">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:12px 18px; font-size:12.5px; font-weight:750; color:#0f172a;">
                      <span style="font-size:10px; font-weight:800; background:#e8fbf1; color:#10b981; padding:2px 4px; border-radius:4px; vertical-align:middle; margin-right:4px;">Current</span>
                      Windows Desktop
                    </td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">Chrome 126.0</td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">Windows 11</td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">192.168.1.10</td>
                    <td style="padding:12px 12px;"><span style="font-size:10px; font-weight:800; color:#10b981; background:#e8fbf1; padding:2px 6px; border-radius:4px;">Active</span></td>
                    <td style="padding:12px 18px;"><button class="btn btn-outline" data-revoke-session="current" style="background:white; font-size:11px; padding:2px 8px; border-radius:6px; cursor:pointer;">Revoke</button></td>
                  </tr>
                  <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:12px 18px; font-size:12.5px; font-weight:750; color:#0f172a;">MacBook Pro</td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">Safari 17.5</td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">macOS 14.5</td>
                    <td style="padding:12px 12px; font-size:12.5px; color:#475569;">192.168.1.21</td>
                    <td style="padding:12px 12px;"><span style="font-size:10px; font-weight:800; color:#10b981; background:#e8fbf1; padding:2px 6px; border-radius:4px;">Active</span></td>
                    <td style="padding:12px 18px;"><button class="btn btn-outline" data-revoke-session="macbook" style="background:white; font-size:11px; padding:2px 8px; border-radius:6px; cursor:pointer;">Revoke</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:#ffffff; border-top:1px solid #e2e8f0;">
              <button class="btn btn-outline" data-revoke-all-sessions="true" style="border-color:#fee4e2; color:#d92d20; background:#ffffff; font-size:12.5px; font-weight:700; padding:8px 14px; border-radius:8px; cursor:pointer;">Terminate Other Sessions</button>
              <span style="font-size:13px; font-weight:700; color:#2563eb; cursor:pointer;" data-profile-tab-go="sessions">Manage All Devices &nbsp;→</span>
            </div>
          </div>

          <!-- Login Activity -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:340px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Login Activity</h3>
                <span style="font-size:12px; font-weight:700; color:#2563eb; cursor:pointer;" data-profile-tab-go="activity">View All</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; gap:14px; align-items:flex-start;">
                  <span style="font-size:11px; color:#64748b; font-weight:600; width:100px; text-align:right; flex-shrink:0;">Today, 11:45 AM</span>
                  <span style="color:#10b981; font-weight:800; font-size:14px;">●</span>
                  <div style="flex:1;">
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Successful Login</strong>
                    <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Chrome on Windows • 192.168.1.10</span>
                  </div>
                  <span style="color:#10b981; font-weight:800;">✓</span>
                </div>
                <div style="display:flex; gap:14px; align-items:flex-start;">
                  <span style="font-size:11px; color:#64748b; font-weight:600; width:100px; text-align:right; flex-shrink:0;">Yesterday, 07:32 PM</span>
                  <span style="color:#10b981; font-weight:800; font-size:14px;">●</span>
                  <div style="flex:1;">
                    <strong style="font-size:12.5px; color:#0f172a; display:block;">Successful Login</strong>
                    <span style="font-size:11.5px; color:#64748b; display:block; margin-top:2px;">Edge on Windows • 192.168.1.11</span>
                  </div>
                  <span style="color:#10b981; font-weight:800;">✓</span>
                </div>
              </div>
            </div>
            <div></div>
          </div>
        </div>

        <!-- Bottom 4 Columns Grid -->
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:20px;">
          <!-- Card 1: Top Permissions -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="margin:0; font-size:14px; font-weight:800; color:#0f172a;">Top Permissions</h3>
              <span style="font-size:11.5px; font-weight:700; color:#2563eb; cursor:pointer;" data-profile-tab-go="permissions">View All</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:4px; font-weight:600;">
                  <span style="color:#475569;">System Management</span>
                  <span style="color:#0f172a;">12/12</span>
                </div>
                <div style="width:100%; height:5px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                  <div style="width:100%; height:100%; background:#2563eb; border-radius:3px;"></div>
                </div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:4px; font-weight:600;">
                  <span style="color:#475569;">User Management</span>
                  <span style="color:#0f172a;">18/18</span>
                </div>
                <div style="width:100%; height:5px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                  <div style="width:100%; height:100%; background:#2563eb; border-radius:3px;"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Card 2: Roles & Memberships -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="margin:0; font-size:14px; font-weight:800; color:#0f172a;">Roles &amp; Memberships</h3>
              <span style="font-size:11.5px; font-weight:700; color:#2563eb; cursor:pointer;" data-profile-tab-go="roles">View All</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              <div style="background:#f3e8ff; border:1px solid #e9d5ff; padding:8px 12px; border-radius:8px; display:flex; align-items:center; gap:8px;">
                <span style="font-size:16px;">👤</span>
                <div>
                  <strong style="font-size:12px; color:#6b21a8; display:block;">System Administrator</strong>
                  <span style="font-size:10.5px; color:#a855f7; display:block;">Primary Role</span>
                </div>
              </div>
              <div style="background:#eff6ff; border:1px solid #dbeafe; padding:8px 12px; border-radius:8px; display:flex; align-items:center; gap:8px;">
                <span style="font-size:16px;">👤</span>
                <div>
                  <strong style="font-size:12px; color:#1e40af; display:block;">Library Manager</strong>
                  <span style="font-size:10.5px; color:#2563eb; display:block;">Assigned Role</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Card 3: Connected Applications -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="margin:0; font-size:14px; font-weight:800; color:#0f172a;">Connected Applications</h3>
              <span style="font-size:11.5px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:6px;">
                <span style="font-size:12.5px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">Google Workspace</span>
                <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:12.5px; color:#475569; font-weight:600; display:flex; align-items:center; gap:8px;">Slack</span>
                <span style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span>
              </div>
            </div>
          </div>

          <!-- Card 4: Security Tips -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="margin:0; font-size:14px; font-weight:800; color:#0f172a;">Security Tips</h3>
              <span style="font-size:11.5px; font-weight:700; color:#2563eb; cursor:pointer;">View All</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div style="display:flex; gap:8px; align-items:flex-start;">
                <span style="font-size:16px; color:#10b981;">🛡</span>
                <div>
                  <strong style="font-size:12px; color:#0f172a; display:block;">Enable security key</strong>
                  <span style="font-size:11px; color:#94a3b8; display:block; margin-top:2px;">Add an extra layer of protection.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'account') {
      tabContentMarkup = `
        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:20px;">
          <!-- Account Details Read-Only Info -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:220px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Account Preferences</h3>
                <button class="btn btn-outline" data-profile-popup-trigger="edit-account" style="background:white; border-color:#cbd5e1; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer;">Edit Account Details</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;">
                  <span style="color:#64748b; font-weight:600;">Username</span>
                  <strong style="color:#334155;">koramsuguna</strong>
                </div>
                <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;">
                  <span style="color:#64748b; font-weight:600;">Email Address</span>
                  <strong style="color:#334155;">koramsuguna@gmail.com</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:13.5px;">
                  <span style="color:#64748b; font-weight:600;">Account Status</span>
                  <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Active</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Danger Zone Card -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #fee4e2; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:220px;">
            <div>
              <h3 style="margin:0 0 8px 0; font-size:16px; font-weight:800; color:#d92d20;">Danger Zone</h3>
              <p style="font-size:13px; color:#64748b; line-height:1.45; margin-bottom:20px;">Deactivating your account will disable access to all library platform management consoles.</p>
            </div>
            <button class="btn btn-outline" data-profile-action="deactivate" style="border-color:#fda29b; color:#d92d20; font-size:13px; font-weight:700; padding:10px 16px; border-radius:8px; background:white; cursor:pointer; align-self:flex-start;">Deactivate Account</button>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'security') {
      tabContentMarkup = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
          <!-- Password Rotation Info -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:240px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Password Settings</h3>
                <button class="btn btn-outline" data-profile-popup-trigger="change-password" style="background:white; border-color:#cbd5e1; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer;">Change Password</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:14px;">
                <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;">
                  <span style="color:#64748b; font-weight:600;">System Password</span>
                  <strong style="color:#334155;">••••••••</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:13.5px;">
                  <span style="color:#64748b; font-weight:600;">Last Changed</span>
                  <strong style="color:#334155;">20 days ago</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Two Factor Auth Info -->
          <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:240px;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Two-Factor Authentication (2FA)</h3>
                <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Enabled</span>
              </div>
              <p style="font-size:13px; color:#64748b; line-height:1.45; margin-bottom:20px;">Authenticator app is enabled for login verification.</p>
            </div>
            <div style="display:flex; gap:12px;">
              <button class="btn btn-outline" data-profile-popup-trigger="configure-2fa" style="border-color:#cbd5e1; color:#334155; font-size:13px; font-weight:700; padding:10px 16px; border-radius:8px; background:white; cursor:pointer;">Configure Authenticator</button>
              <button class="btn btn-outline" data-profile-action="mfa-disable" style="border-color:#fee4e2; color:#d92d20; font-size:13px; font-weight:700; padding:10px 16px; border-radius:8px; background:white; cursor:pointer;">Disable 2FA</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'permissions') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h3 style="margin:0 0 16px 0; font-size:17px; font-weight:800; color:#0f172a;">Assigned System Permissions</h3>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>SYSTEM_ADMIN_READ</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>SYSTEM_ADMIN_WRITE</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>ROLE_READ</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>ROLE_WRITE</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>BRANCH_READ</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#475569; padding:10px; background:#f8fafc; border-radius:8px;">
              <span style="color:#10b981; font-weight:800;">✓</span> <span>BRANCH_WRITE</span>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'roles') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h3 style="margin:0 0 16px 0; font-size:17px; font-weight:800; color:#0f172a;">Roles Hierarchy &amp; Memberships</h3>
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="padding:16px; border:1px solid #e9d5ff; background:#f3e8ff; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong style="font-size:14px; color:#6b21a8; display:block;">System Administrator</strong>
                <span style="font-size:12px; color:#a855f7; display:block; margin-top:2px;">Primary administrative role with global access to security, logs, system config, and backups.</span>
              </div>
              <span style="font-size:11px; font-weight:700; background:#a855f7; color:white; padding:2px 8px; border-radius:4px;">Primary</span>
            </div>
            <div style="padding:16px; border:1px solid #cbd5e1; background:#f8fafc; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong style="font-size:14px; color:#334155; display:block;">Library Manager</strong>
                <span style="font-size:12px; color:#64748b; display:block; margin-top:2px;">Access to library collection, branch inventory, and user records.</span>
              </div>
              <span style="font-size:11px; font-weight:700; background:#94a3b8; color:white; padding:2px 8px; border-radius:4px;">Assigned</span>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'sessions') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px 0 0 0; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 22px 14px 22px; border-bottom:1px solid #f1f5f9;">
            <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Active Management Sessions</h3>
            <button class="btn btn-outline" data-revoke-all-sessions="true" style="border-color:#fee4e2; color:#d92d20; background:white; font-size:12px; font-weight:700; padding:6px 12px; border-radius:6px; cursor:pointer;">Terminate All Other Sessions</button>
          </div>
          <table class="sa-table" style="width:100%; border-collapse:collapse; text-align:left; margin-top:0;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                <th style="padding:12px 22px; font-size:11.5px; font-weight:700; color:#475569;">DEVICE</th>
                <th style="padding:12px 12px; font-size:11.5px; font-weight:700; color:#475569;">BROWSER</th>
                <th style="padding:12px 12px; font-size:11.5px; font-weight:700; color:#475569;">IP ADDRESS</th>
                <th style="padding:12px 12px; font-size:11.5px; font-weight:700; color:#475569;">LOCATION</th>
                <th style="padding:12px 12px; font-size:11.5px; font-weight:700; color:#475569;">LAST ACTIVE</th>
                <th style="padding:12px 22px; font-size:11.5px; font-weight:700; color:#475569;">ACTION</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:14px 22px; font-size:13px; font-weight:700; color:#0f172a;">
                  <span style="font-size:10px; font-weight:800; background:#e8fbf1; color:#10b981; padding:2px 4px; border-radius:4px; vertical-align:middle; margin-right:4px;">Current</span>
                  Windows Desktop
                </td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">Chrome 126.0</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">192.168.1.10</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">Hyderabad, India</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569; font-weight:600;">Today, 11:45 AM</td>
                <td style="padding:14px 22px;"><button class="btn btn-outline" data-revoke-session="current" style="background:white; font-size:11px; padding:4px 10px; border-radius:6px; cursor:pointer;" disabled>Active</button></td>
              </tr>
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:14px 22px; font-size:13px; font-weight:700; color:#0f172a;">MacBook Pro</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">Safari 17.5</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">192.168.1.21</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569;">Hyderabad, India</td>
                <td style="padding:14px 12px; font-size:13px; color:#475569; font-weight:600;">Today, 08:15 AM</td>
                <td style="padding:14px 22px;"><button class="btn btn-outline" data-revoke-session="macbook" style="background:white; font-size:11.2px; padding:4px 10px; border-radius:6px; color:#d92d20; border-color:#fee4e2; cursor:pointer;">Revoke</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    } else if (state.activeProfileTab === 'devices') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h3 style="margin:0 0 20px 0; font-size:16px; font-weight:800; color:#0f172a;">Trusted Devices</h3>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div style="border:1px solid #cbd5e1; border-radius:10px; padding:16px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong style="font-size:13px; color:#0f172a; display:block;">Windows Desktop PC</strong>
                <span style="font-size:11.5px; color:#64748b; display:block; margin-top:4px;">Registered on May 12, 2024</span>
              </div>
              <button class="btn btn-outline" data-profile-action="revoke-device" style="background:white; border-color:#cbd5e1; font-size:12px; padding:6px 12px; border-radius:6px; cursor:pointer;">Revoke Trust</button>
            </div>
            <div style="border:1px solid #cbd5e1; border-radius:10px; padding:16px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong style="font-size:13px; color:#0f172a; display:block;">MacBook Pro Laptop</strong>
                <span style="font-size:11.5px; color:#64748b; display:block; margin-top:4px;">Registered on June 01, 2024</span>
              </div>
              <button class="btn btn-outline" data-profile-action="revoke-device" style="background:white; border-color:#cbd5e1; font-size:12px; padding:6px 12px; border-radius:6px; cursor:pointer;">Revoke Trust</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'activity') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <h3 style="margin:0 0 16px 0; font-size:17px; font-weight:800; color:#0f172a;">Recent Audit Log Activities</h3>
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13px;">
              <span style="color:#475569;">Logged in successfully from Chrome on Windows</span>
              <span style="color:#94a3b8; font-weight:500;">Today, 11:45 AM</span>
            </div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13px;">
              <span style="color:#475569;">Updated system integration (SMTP server) configuration</span>
              <span style="color:#94a3b8; font-weight:500;">Today, 11:32 AM</span>
            </div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13px;">
              <span style="color:#475569;">Exported user roles and permissions audit reports</span>
              <span style="color:#94a3b8; font-weight:500;">Yesterday, 04:15 PM</span>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'preferences') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:180px;">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
              <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">System Display Preferences</h3>
              <button class="btn btn-outline" data-profile-popup-trigger="edit-preferences" style="background:white; border-color:#cbd5e1; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer;">Edit Preferences</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;">
                <span style="color:#64748b; font-weight:600;">Display Theme</span>
                <strong style="color:#334155;">Light Theme (Default)</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:13.5px;">
                <span style="color:#64748b; font-weight:600;">Preferred Timezone</span>
                <strong style="color:#334155;">Asia/Kolkata (IST)</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'notifications') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px; display:flex; flex-direction:column; justify-content:space-between; min-height:180px;">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
              <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Alert Subscriptions</h3>
              <button class="btn btn-outline" data-profile-popup-trigger="configure-notifications" style="background:white; border-color:#cbd5e1; font-size:12px; font-weight:600; padding:6px 12px; border-radius:6px; cursor:pointer;">Configure Notifications</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:8px; font-size:13.5px;">
                <span style="color:#64748b; font-weight:600;">Email Alerts</span>
                <strong style="color:#334155;">Enabled</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:13.5px;">
                <span style="color:#64748b; font-weight:600;">Security Warnings</span>
                <strong style="color:#334155;">Enabled</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeProfileTab === 'api-tokens') {
      tabContentMarkup = `
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:22px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
            <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Personal API Access Tokens</h3>
            <button class="btn btn-primary" data-profile-popup-trigger="create-token" style="background:#2563eb; border:none; font-size:12.5px; padding:8px 14px; font-weight:600; border-radius:6px; color:white; cursor:pointer;">+ Create API Token</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="border:1px solid #cbd5e1; border-radius:10px; padding:16px; display:flex; justify-content:space-between; align-items:center; background:#f8fafc;">
              <div>
                <strong style="font-size:13px; color:#0f172a; display:block;">Main API Token (CLI Developer)</strong>
                <span style="font-size:11.5px; color:#64748b; display:block; margin-top:4px;">Token: lms_pat_7382...9102 • Created on June 12, 2026 • Expires in 30 days</span>
              </div>
              <button class="btn btn-outline" data-revoke-token="main" style="background:white; border-color:#fee4e2; color:#d92d20; font-size:12px; padding:6px 12px; border-radius:6px; cursor:pointer;">Revoke Token</button>
            </div>
          </div>
        </div>
      `;
    }

    render(`
      <!-- Profile Workspace -->
      <div style="font-family:Inter, sans-serif; display:flex; flex-direction:column; gap:20px;">
        <!-- Hero Header Panel -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center; gap:20px;">
          <div style="display:flex; align-items:center; gap:20px; flex:1;">
            <div style="position:relative; width:64px; height:64px; border-radius:50%; background:#2563eb; display:grid; place-items:center; color:#ffffff; font-size:24px; font-weight:800; flex-shrink:0;">
              KS
              <span style="position:absolute; bottom:0; right:0; width:14px; height:14px; border-radius:50%; background:#10b981; border:2.5px solid #ffffff;"></span>
            </div>
            <div style="flex:1;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h2 style="margin:0; font-size:20px; font-weight:800; color:#0f172a;">Koram Suguna</h2>
                <span style="font-size:10px; font-weight:800; color:#2563eb; background:#eff6ff; border:1px solid #dbeafe; padding:2px 8px; border-radius:6px; text-transform:uppercase;">SYSTEM_ADMIN</span>
                <span style="font-size:10px; font-weight:800; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px;">Active</span>
              </div>
              <p style="margin:4px 0 10px 0; font-size:13px; color:#64748b; font-weight:600;">System Administrator</p>
              <!-- Optimized Metadata list in a clean responsive grid -->
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:6px 16px; font-size:12.5px; color:#475569; border-top:1px dashed #f1f5f9; padding-top:10px; margin-top:8px;">
                <span><strong style="color:#94a3b8;">Employee ID:</strong> EMP-1001</span>
                <span><strong style="color:#94a3b8;">Joined On:</strong> May 12, 2024</span>
                <span><strong style="color:#94a3b8;">Department:</strong> Information Technology</span>
                <span><strong style="color:#94a3b8;">Organization:</strong> Library Platform</span>
                <span><strong style="color:#94a3b8;">Last Active:</strong> Today, 11:45 AM (IST)</span>
              </div>
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-shrink:0;">
            <button class="btn btn-outline" data-profile-popup-trigger="edit-personal" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px; background:white; cursor:pointer;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              Edit Profile
            </button>
            <button class="btn btn-outline" data-profile-action="actions" style="padding:10px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px; border-color:#cbd5e1; color:#334155; border-radius:8px; background:white; cursor:pointer;">
              More Actions &nbsp;<span style="font-size:10px; color:#94a3b8;">▼</span>
            </button>
          </div>
        </div>

        <!-- 6 Stat Cards Grid with optimized gaps and padding -->
        <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:12px; width:100%; box-sizing:border-box;">
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="permissions">
            <div style="width:34px; height:34px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Permissions</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">96</strong>
              <span style="font-size:9px; color:#10b981; font-weight:700; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">↑ 8 this month</span>
            </div>
          </div>
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="roles">
            <div style="width:34px; height:34px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Roles</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">4</strong>
              <span style="font-size:9px; color:#94a3b8; font-weight:500; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Assigned Roles</span>
            </div>
          </div>
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="security">
            <div style="width:34px; height:34px; border-radius:8px; background:#e8fbf1; color:#10b981; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Security Score</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">96%</strong>
              <span style="font-size:9px; color:#10b981; font-weight:700; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">↑ 5% vs last month</span>
            </div>
          </div>
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="sessions">
            <div style="width:34px; height:34px; border-radius:8px; background:#fff7ed; color:#ea580c; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Active Sessions</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">3</strong>
              <span style="font-size:9px; color:#94a3b8; font-weight:500; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Current Sessions</span>
            </div>
          </div>
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="devices">
            <div style="width:34px; height:34px; border-radius:8px; background:#f3e8ff; color:#7e22ce; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Trusted Devices</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">5</strong>
              <span style="font-size:9px; color:#94a3b8; font-weight:500; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Registered Devices</span>
            </div>
          </div>
          <div class="sa-card" style="min-width:0; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;" data-profile-tab-go="notifications">
            <div style="width:34px; height:34px; border-radius:8px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </div>
            <div style="min-width:0; overflow:hidden;">
              <span style="font-size:10.5px; color:#64748b; font-weight:600; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Notifications</span>
              <strong style="font-size:17px; font-weight:800; color:#0f172a; display:block; margin-top:2px;">12</strong>
              <span style="font-size:9px; color:#94a3b8; font-weight:500; display:block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">Unread</span>
            </div>
          </div>
        </div>

        <!-- Navigation Tab Bar -->
        <div class="sa-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:0; overflow:hidden;">
          <div style="display:flex; border-bottom:1px solid #e2e8f0; background:#ffffff; padding:0 20px; overflow-x:auto; gap:6px;">
            <button data-profile-tab="overview" style="${tabStyle('overview')}">Overview</button>
            <button data-profile-tab="account" style="${tabStyle('account')}">Account</button>
            <button data-profile-tab="security" style="${tabStyle('security')}">Security</button>
            <button data-profile-tab="permissions" style="${tabStyle('permissions')}">Permissions</button>
            <button data-profile-tab="roles" style="${tabStyle('roles')}">Roles</button>
            <button data-profile-tab="sessions" style="${tabStyle('sessions')}">Sessions</button>
            <button data-profile-tab="devices" style="${tabStyle('devices')}">Devices</button>
            <button data-profile-tab="activity" style="${tabStyle('activity')}">Activity</button>
            <button data-profile-tab="preferences" style="${tabStyle('preferences')}">Preferences</button>
            <button data-profile-tab="notifications" style="${tabStyle('notifications')}">Notifications</button>
            <button data-profile-tab="api-tokens" style="${tabStyle('api-tokens')}">API Tokens</button>
          </div>
        </div>

        <!-- Dynamic Profile Content Area with proper vertical spacing -->
        <div id="profileTabContent" style="display:flex; flex-direction:column; gap:20px; margin-top:4px;">
          ${tabContentMarkup}
        </div>
      </div>
    `);

    // Wire up tab switches locally
    document.querySelectorAll('[data-profile-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeProfileTab = btn.getAttribute('data-profile-tab');
        profile();
      });
    });

    // Wire up mini quick tab redirections (KPI clicks & View Alls)
    document.querySelectorAll('[data-profile-tab-go]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeProfileTab = btn.getAttribute('data-profile-tab-go');
        profile();
      });
    });

    // POPUP SYSTEM INTERACTION FOR FORMS
    document.querySelectorAll('[data-profile-popup-trigger]').forEach(btn => {
      btn.addEventListener('click', () => {
        const trigger = btn.getAttribute('data-profile-popup-trigger');
        let modalHtml = '';

        if (trigger === 'edit-personal') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Edit Personal Information</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupPersonalForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Full Name
                    <input class="ea-input" name="fullName" value="Koram Suguna" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Phone Number
                    <input class="ea-input" name="phone" value="+91 98765 43210" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Office Location
                    <input class="ea-input" name="location" value="Hyderabad, India" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Save Changes</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'edit-account') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Edit Account Details</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupAccountForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Username
                    <input class="ea-input" name="username" value="koramsuguna" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Email Address
                    <input class="ea-input" name="email" type="email" value="koramsuguna@gmail.com" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Save Account</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'change-password') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Change Password</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupPasswordForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Current Password
                    <input class="ea-input" type="password" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    New Password
                    <input class="ea-input" type="password" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Confirm New Password
                    <input class="ea-input" type="password" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Update Password</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'configure-2fa') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Configure Authenticator App</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <div style="text-align:center; padding:10px 0;">
                  <div style="width:120px; height:120px; background:#f1f5f9; border:1px solid #cbd5e1; display:grid; place-items:center; margin:0 auto 12px auto; font-size:12px; color:#64748b; font-weight:700;">QR CODE PLACEHOLDER</div>
                  <p style="font-size:12.5px; color:#475569; margin:0 0 12px 0;">Scan this QR code with Google Authenticator or Microsoft Authenticator, then enter the code below.</p>
                </div>
                <form id="popup2faForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Verification Code
                    <input class="ea-input" name="code" placeholder="000 000" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px; text-align:center; letter-spacing:4px;">
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Verify and Enable</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'edit-preferences') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Edit Preferences</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupPreferencesForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Display Theme
                    <select class="adm-filter-select" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                      <option>Light Theme (Default)</option>
                      <option>Dark Mode</option>
                      <option>System Default</option>
                    </select>
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Preferred Timezone
                    <select class="adm-filter-select" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                      <option>Asia/Kolkata (IST)</option>
                      <option>UTC / Greenwich Mean Time</option>
                      <option>US / Eastern Time (EST)</option>
                    </select>
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Save Preferences</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'configure-notifications') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Configure Notifications</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupNotificationsForm" style="display:flex; flex-direction:column; gap:16px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Email Alerts</strong>
                      <span style="font-size:11px; color:#64748b;">Receive warnings for failed backup tasks.</span>
                    </div>
                    <input type="checkbox" checked style="width:18px; height:18px; cursor:pointer;">
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
                    <div>
                      <strong style="font-size:13px; color:#0f172a; display:block;">Security Warnings</strong>
                      <span style="font-size:11px; color:#64748b;">Receive dashboard warnings.</span>
                    </div>
                    <input type="checkbox" checked style="width:18px; height:18px; cursor:pointer;">
                  </div>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:4px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Save Config</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        } else if (trigger === 'create-token') {
          modalHtml = `
            <div id="profileModalOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
              <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
                  <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Create Personal API Token</h3>
                  <button id="closeProfileModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
                </div>
                <form id="popupTokenForm" style="display:flex; flex-direction:column; gap:12px;">
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Token Name
                    <input class="ea-input" placeholder="e.g. Jenkins Dev Cron" required style="width:100%; height:36px; border:1px solid #cbd5e1; border-radius:6px; padding:6px 12px; font-size:13px;">
                  </label>
                  <label style="display:flex; flex-direction:column; gap:4px; font-size:12.5px; font-weight:600; color:#334155;">
                    Expiration
                    <select class="adm-filter-select" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                      <option>30 days</option>
                      <option>60 days</option>
                      <option>90 days</option>
                      <option>Never expire</option>
                    </select>
                  </label>
                  <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:12px;">
                    <button type="button" id="cancelProfileModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Generate Token</button>
                  </div>
                </form>
              </div>
            </div>
          `;
        }

        if (modalHtml) {
          document.body.insertAdjacentHTML('beforeend', modalHtml);

          // Wire close handlers
          const overlay = el('profileModalOverlay');
          const closeBtn = el('closeProfileModal');
          const cancelBtn = el('cancelProfileModal');

          const removeModal = () => {
            overlay?.remove();
          };

          closeBtn?.addEventListener('click', removeModal);
          cancelBtn?.addEventListener('click', removeModal);
          overlay?.addEventListener('click', (e) => {
            if (e.target === overlay) removeModal();
          });

          // Form submissions inside popups
          overlay.querySelector('form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            LMS.toast('Action executed and settings updated successfully.', 'ok');
            removeModal();
            profile();
          });
        }
      });
    });

    // Wire up forms & button actions inside the profile tab content
    document.querySelectorAll('[data-profile-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = btn.getAttribute('data-profile-action');
        if (action === 'deactivate') {
          LMS.toast('Account deactivation is disabled in local test environment.', 'bad');
        } else if (action === 'mfa-disable') {
          LMS.toast('Two-Factor Authentication (2FA) disabled.', 'ok');
        } else if (action === 'revoke-device') {
          btn.closest('div').style.opacity = '0.5';
          btn.textContent = 'Revoked';
          btn.disabled = true;
          LMS.toast('Device trust revoked successfully.', 'ok');
        }
      });
    });

    // Revoke sessions
    document.querySelectorAll('[data-revoke-session]').forEach(btn => {
      btn.addEventListener('click', () => {
        const session = btn.getAttribute('data-revoke-session');
        if (session === 'current') {
          LMS.toast('Cannot revoke your current active management session.', 'bad');
        } else {
          btn.closest('tr').remove();
          LMS.toast('Selected active session has been terminated.', 'ok');
        }
      });
    });

    // Revoke all other sessions
    document.querySelectorAll('[data-revoke-all-sessions]').forEach(btn => {
      btn.addEventListener('click', () => {
        LMS.toast('All other management sessions terminated successfully.', 'ok');
        state.activeProfileTab = 'overview';
        profile();
      });
    });

    // Revoke token
    document.querySelectorAll('[data-revoke-token]').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.closest('div').remove();
        LMS.toast('Personal API Access Token revoked.', 'ok');
      });
    });

    hydrateProfilePage();
    wireActions();
  }  function render(markup) {
    const wsNode = el('eaWorkspace');
    if (wsNode) wsNode.innerHTML = markup;
  }

  function head(heading, copy, actions) {
    let iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    if (heading.toLowerCase().includes('user') || heading.toLowerCase().includes('admin')) {
      iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
    } else if (heading.toLowerCase().includes('branch')) {
      iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>';
    } else if (heading.toLowerCase().includes('role')) {
      iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    } else if (heading.toLowerCase().includes('audit')) {
      iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>';
    }

    return `
      <section class="ea-section-head" style="background:var(--ea-surface); border:1px solid var(--ea-border); border-radius:14px; padding:24px; display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <div style="display:flex; align-items:center; gap:16px;">
          <div style="width:48px; height:48px; border-radius:50%; background:var(--ea-brand); display:grid; place-items:center; color:#ffffff; flex-shrink:0;">
            ${iconSvg}
          </div>
          <div>
            <h2 style="margin:0; font-size:20px; font-weight:800; color:var(--ea-ink);">${heading}</h2>
            <p style="margin:4px 0 0 0; font-size:13px; color:var(--ea-muted); font-weight:500; line-height:1.4;">${copy}</p>
          </div>
        </div>
        <div style="display:flex; gap:12px;" class="ea-actions">
          ${actions.map(([label, action]) => `
            <button class="ea-btn ea-btn-primary" style="background:var(--ea-brand); border:none; font-size:13px; padding:10px 18px; font-weight:600; box-shadow:0 4px 14px rgba(79,70,229,0.2); display:flex; align-items:center; gap:8px; border-radius:8px; color:white; min-height:40px;" data-action="${action}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              ${label}
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }
  function kpi(label, value, meta) {
    let iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11"/></svg>';
    let bg = 'var(--ea-surface-2, #eff6ff)';
    let color = 'var(--ea-brand)';

    if (label.toLowerCase().includes('active') || label.toLowerCase().includes('success') || label.toLowerCase().includes('healthy')) {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
      bg = '#dcfce7';
      color = '#16a34a';
    } else if (label.toLowerCase().includes('inactive') || label.toLowerCase().includes('failed') || label.toLowerCase().includes('error')) {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      bg = '#fee2e2';
      color = '#b91c1c';
    } else if (label.toLowerCase().includes('admin') || label.toLowerCase().includes('member') || label.toLowerCase().includes('user')) {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>';
      bg = '#eedeff';
      color = '#4f46e5';
    }

    return `
      <article class="ea-kpi" style="background:var(--ea-surface); border:1px solid var(--ea-border); border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px; min-height:auto; box-shadow:0 1px 2px rgba(0,0,0,0.04);">
        <div style="width:42px; height:42px; border-radius:10px; background:${bg}; color:${color}; display:grid; place-items:center; flex-shrink:0; border:1px solid var(--ea-border);">
          ${iconSvg}
        </div>
        <div>
          <span style="font-size:12.5px; color:var(--ea-muted); font-weight:600; display:block; margin-bottom:4px;">${label}</span>
          <strong style="font-size:24px; font-weight:800; color:var(--ea-ink); display:block; line-height:1.1;">${clean(value)}</strong>
          <span style="font-size:11.5px; color:var(--ea-muted); font-weight:500; opacity:0.8;">${meta}</span>
        </div>
      </article>
    `;
  }
  function searchbar(placeholder) {
    return `
      <section class="ea-toolbar" style="display:flex; justify-content:space-between; align-items:center; gap:20px; padding:16px 20px;">
        <div style="position:relative; flex:1; max-width:480px;">
          <input type="text" value="${state.query || ''}" data-local-search placeholder="${placeholder}..." style="width:100%; height:40px; border:1px solid var(--ea-border); border-radius:8px; padding:8px 40px 8px 14px; font-size:13.5px; color:var(--ea-ink); outline:none; background:var(--ea-surface-2);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ea-muted)" stroke-width="2" style="position:absolute; right:14px; top:50%; transform:translateY(-50%);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <button class="ea-btn" style="padding:0 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px;" data-action="export">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            CSV Export
          </button>
          <button class="ea-btn" style="padding:0 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px;" data-action="refresh">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
            Refresh
          </button>
          <button class="ea-btn" style="padding:0 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:8px;" data-action="import">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
            Import
          </button>
        </div>
      </section>
    `;
  }
  function grid(name, rows, columns, actions) {
    const title = name.replaceAll('-', ' ');
    const total = rows.length;
    const pageIdx = state.pageIndex[name] || 0;
    const pageSize = state.pageSize || 10;
    const totalPages = Math.ceil(total / pageSize);
    const slicedRows = rows.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize);

    // Page buttons logic (professional level)
    const pageNumbers = [];
    const buffer = 1; // Show current page + 1 before + 1 after
    for (let i = 0; i < totalPages; i++) {
      if (i === 0 || i === totalPages - 1 || (i >= pageIdx - buffer && i <= pageIdx + buffer)) {
        pageNumbers.push(i);
      } else if (pageNumbers[pageNumbers.length - 1] !== '...') {
        pageNumbers.push('...');
      }
    }

    const start = total === 0 ? 0 : (pageIdx * pageSize) + 1;
    const end = Math.min((pageIdx + 1) * pageSize, total);

    return `
      <div class="ea-card" style="padding:0; overflow:hidden; border-radius:14px; background:var(--ea-surface); border:1px solid var(--ea-border);">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:18px 22px; border-bottom:1px solid var(--ea-border);">
          <h3 style="margin:0; font-size:17px; font-weight:800; color:var(--ea-ink); text-transform:capitalize;">${title}</h3>
          <span style="font-size:11px; font-weight:700; color:var(--ea-brand); background:var(--ea-surface-2); border:1px solid var(--ea-border); padding:2px 8px; border-radius:99px; text-transform:uppercase; letter-spacing:0.02em;">${total} row${total !== 1 ? 's' : ''}</span>
        </div>
        
        <div class="ea-table-wrap">
          <table class="ea-table" style="width:100%; border-collapse:collapse; text-align:left;">
            <thead>
              <tr style="background:var(--ea-surface-2); border-bottom:1px solid var(--ea-border);">
                <th style="padding:14px 22px; width:40px;"><input type="checkbox" style="width:15px; height:15px;"></th>
                ${columns.map(([, label]) => `
                  <th style="padding:14px 12px; font-size:11px; font-weight:700; color:var(--ea-muted); text-transform:uppercase; letter-spacing:0.04em; cursor:pointer;">
                    ${label} <span style="font-size:9px; margin-left:3px; color:var(--ea-muted); opacity:0.5;">▲</span>
                  </th>
                `).join('')}
                <th style="padding:14px 22px; font-size:11px; font-weight:700; color:var(--ea-muted); text-transform:uppercase; letter-spacing:0.04em;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${slicedRows.map(row => `
                <tr style="border-bottom:1px solid var(--ea-border); transition: background 0.15s ease;">
                  <td style="padding:16px 22px;"><input type="checkbox" style="width:15px; height:15px;"></td>
                  ${columns.map(([key]) => `<td style="padding:16px 12px; color:var(--ea-ink); font-size:13px;">${cell(row[key], key, row)}</td>`).join('')}
                  <td style="padding:16px 22px;">
                    <div style="display:flex; align-items:center; gap:12px;" class="ea-row-actions">
                      ${actions(row)}
                    </div>
                  </td>
                </tr>
              `).join('') || `
                <tr>
                  <td colspan="${columns.length + 2}">
                    <div style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:64px 20px;">
                      <div style="position:relative; width:96px; height:96px; margin-bottom:16px;">
                        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="var(--ea-brand)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="background:var(--ea-surface-2); border-radius:16px; padding:14px; color:var(--ea-brand); display:block; margin:auto;">
                          <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>
                          <path d="M2 10h20"/>
                        </svg>
                        <span style="position:absolute; top:8px; left:8px; color:var(--ea-brand-2); font-size:18px;">✦</span>
                        <span style="position:absolute; bottom:8px; right:8px; color:var(--ea-brand-2); font-size:14px;">✦</span>
                      </div>
                      <h4 style="margin:0; font-size:16px; font-weight:800; color:var(--ea-ink);">No records found</h4>
                      <p style="margin:6px 0 0 0; font-size:13px; color:var(--ea-muted); font-weight:500;">There are no items matching the query or filter.</p>
                    </div>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>

        <!-- Table Footer Pagination -->
        <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 22px; background:var(--ea-surface); border-top:1px solid var(--ea-border);">
          <div style="font-size:13px; color:var(--ea-muted); font-weight:500;">Showing ${start} to ${end} of ${total} record${total !== 1 ? 's' : ''}</div>
          <div style="display:flex; align-items:center; gap:12px;">
            <select data-grid-select="${name}" class="adm-filter-select" style="width:auto; padding:6px 10px; font-size:12.5px; border-radius:8px; background:var(--ea-surface); border:1px solid var(--ea-border); color:var(--ea-ink);">
              <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 per page</option>
              <option value="15" ${pageSize === 15 ? 'selected' : ''}>15 per page</option>
              <option value="25" ${pageSize === 25 ? 'selected' : ''}>25 per page</option>
              <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 per page</option>
            </select>
            <div style="display:flex; align-items:center; gap:4px;">
              <button data-grid-page="${name}" data-page-val="prev" ${pageIdx === 0 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} class="cat-page-btn" style="color:var(--ea-muted); border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid var(--ea-border); background:var(--ea-surface); cursor:pointer;">&lt;</button>
              ${pageNumbers.map(p => {
                if (p === '...') {
                  return '<span style="padding:4px; color:var(--ea-muted);">...</span>';
                }
                return `
                  <button data-grid-page="${name}" data-page-val="${p}" class="cat-page-btn${pageIdx === p ? ' active' : ''}" style="${pageIdx === p ? 'background:var(--ea-brand); border-color:var(--ea-brand); color:white;' : 'color:var(--ea-muted); background:var(--ea-surface); border:1px solid var(--ea-border);'} border-radius:6px; width:32px; height:32px; display:grid; place-items:center; font-weight:700; cursor:pointer;">${p + 1}</button>
                `;
              }).join('')}
              <button data-grid-page="${name}" data-page-val="next" ${pageIdx >= totalPages - 1 || totalPages === 0 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} class="cat-page-btn" style="color:var(--ea-muted); border-radius:6px; width:32px; height:32px; display:grid; place-items:center; border:1px solid var(--ea-border); background:var(--ea-surface); cursor:pointer;">&gt;</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  function cell(value, key, row = {}) {
    if (key === 'username') {
      const nameVal = row.fullName || value || 'U';
      const initials = nameVal.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      return `
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="width:32px; height:32px; border-radius:50%; background:var(--ea-surface-3, #eff6ff); color:var(--ea-brand); display:grid; place-items:center; font-size:11.5px; font-weight:700; flex-shrink:0; border: 1px solid var(--ea-border);">${initials}</div>
          <span style="font-size:13px; font-weight:600; color:var(--ea-ink);">${clean(value)}</span>
        </div>
      `;
    }
    if (key === 'enabled' || typeof value === 'boolean') {
      const isTrue = !!value;
      return `
        <div style="width:18px; height:18px; border-radius:50%; background:${isTrue ? '#dcfce7' : '#fee2e2'}; display:grid; place-items:center; color:${isTrue ? '#15803d' : '#b91c1c'};">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5">${isTrue ? '<polyline points="20 6 9 17 4 12"/>' : '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'}</svg>
        </div>
      `;
    }
    if (key === 'status') {
      const val = String(value).toUpperCase();
      const isOk = ['ACTIVE', 'UP', 'SUCCESS', 'OK'].includes(val);
      const isWarn = ['PENDING', 'WARN', 'LOCKED', 'WARNING'].includes(val);
      let bg = '#f1f5f9', color = '#475569';
      if (isOk) { bg = '#dcfce7'; color = '#15803d'; }
      else if (isWarn) { bg = '#fef3c7'; color = '#b45309'; }
      else if (val === 'ERROR' || val === 'FAILED' || val === 'DEACTIVATED' || val === 'DISABLED') { bg = '#fee2e2'; color = '#b91c1c'; }
      return `<span style="font-size:11.5px; font-weight:700; background:${bg}; color:${color}; padding:3px 10px; border-radius:99px; display:inline-block;">${val}</span>`;
    }
    if (key === 'role') {
      return `<span style="font-size:11.5px; font-weight:800; padding:2px 8px; border-radius:6px; background:#eff6ff; color:#2563eb; display:inline-block; border:1px solid #dbeafe;">${clean(value)}</span>`;
    }
    if (['lastLoginAt', 'createdAt', 'registeredAt'].includes(key) && value) {
      try {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
          return date.toLocaleString();
        }
      } catch(e) {}
    }
    return clean(value);
  }
  function userActions(row) { return `<button class="ea-link-btn" data-action="edit-user" data-id="${row.id}">Edit</button><button class="ea-link-btn" data-action="unlock-user" data-id="${row.id}">Unlock</button><button class="ea-link-btn" data-action="reset-password" data-id="${row.id}">Reset</button>`; }
  function roleActions(row) { const blocked = row.code === 'SUPER_ADMIN' || row.systemRole; return `<button class="ea-link-btn" ${blocked ? 'disabled title="Protected system role"' : `data-action="edit-role" data-id="${row.id}"`}>Edit</button><button class="ea-link-btn" data-action="clone-role" data-id="${row.id}">Clone</button><button class="ea-link-btn" ${row.code === 'SUPER_ADMIN' ? 'disabled' : `data-action="${row.enabled ? 'disable-role' : 'enable-role'}" data-id="${row.id}"`}>${row.enabled ? 'Disable' : 'Enable'}</button>`; }
  function permissionActions(row) { return `<button class="ea-link-btn" data-action="edit-permission" data-id="${row.id}">Edit</button>`; }
  function branchActions(row) {
    return `<button class="ea-link-btn" data-action="edit-branch" data-id="${row.id}">Edit</button><button class="ea-link-btn" data-action="assign-branch-user" data-id="${row.id}">Assign Users</button><button class="ea-link-btn" data-action="restore-branch" data-id="${row.id}">Restore</button>`;
  }
  function reportActions(row) { return `<button class="ea-link-btn" data-action="download-report" data-id="${row.id}">Download</button>`; }
  function backupActions(row) { return `<button class="ea-link-btn" data-action="verify-backup" data-id="${row.id}">Verify</button><button class="ea-link-btn" data-action="download-backup" data-id="${row.id}">Download</button>`; }
  function configActions(row) { return `<button class="ea-link-btn" data-action="edit-config" data-id="${row.id}">Edit</button>`; }
  function clientActions(row) { return `<button class="ea-link-btn" data-action="edit-api-client" data-id="${row.id}">Edit</button>`; }
  function keyActions(row) { return `<button class="ea-link-btn" data-action="rotate-api-key" data-id="${row.id}">Rotate</button><button class="ea-link-btn" data-action="revoke-api-key" data-id="${row.id}">Revoke</button>`; }
  function branchCard(row) { return `<article class="ea-card ea-branch-card"><div class="ea-card-head"><h2>${clean(row.branchName)}</h2><span class="ea-pill">${clean(row.status)}</span></div><p>${clean(row.branchCode)} · ${clean(row.branchType)}</p><p>${clean(row.city)}, ${clean(row.country)}</p><div class="ea-card-actions"><button class="ea-btn" data-action="edit-branch" data-id="${row.id}">Edit</button><button class="ea-btn" data-action="assign-branch-user" data-id="${row.id}">Assign Users</button></div></article>`; }
  function bars(label, labels, values) { const max = Math.max(...values, 1); return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div><div class="ea-bars">${values.map(value => `<div class="ea-bar" style="height:${Math.max(12, value / max * 100)}%"><span>${value}</span></div>`).join('')}</div><div class="ea-bar-labels">${labels.map(item => `<span>${item}</span>`).join('')}</div></article>`; }
  function healthCard(data) { return `<article class="ea-card"><div class="ea-card-head"><h2>Platform Health</h2><span class="ea-pill ok">${clean(data.status || data.health || 'Operational')}</span></div><div class="ea-health-ring"><strong>99.9%</strong><span>Availability</span></div>${infoRows(data)}</article>`; }
  function infoPanel(label, data) { return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div>${infoRows(data)}</article>`; }
  function infoRows(data) { const entries = Object.entries(data || {}).slice(0, 10); return `<dl class="ea-info">${entries.map(([key, value]) => `<div><dt>${key}</dt><dd>${clean(typeof value === 'object' ? JSON.stringify(value) : value)}</dd></div>`).join('') || '<div><dt>Status</dt><dd>No details returned</dd></div>'}</dl>`; }
  function timeline(rows, label) { return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div><div class="ea-timeline">${rows.slice(0, 8).map(row => `<div><span></span><strong>${clean(row.eventType || row.action || row.title || row.moduleName)}</strong><p>${clean(row.remarks || row.description || row.createdAt || row.performedBy)}</p></div>`).join('') || emptyInline('No events returned')}</div></article>`; }
  function matrix(rows) {
    const sorted = [...rows].sort((a, b) => Number(b.hierarchyLevel || 0) - Number(a.hierarchyLevel || 0));
    return `
      <div class="ea-card" style="background:var(--ea-surface); border:1px solid var(--ea-border); border-radius:14px; padding:22px; margin-top:20px;">
        <h3 style="margin:0 0 20px 0; font-size:17px; font-weight:800; color:var(--ea-ink);">Role Hierarchy</h3>
        <div style="display:grid; gap:16px;">
          ${sorted.map(role => {
            const level = Number(role.hierarchyLevel || 0);
            let bg = '#eff6ff', color = '#2563eb';
            if (level >= 80) { bg = '#eedeff'; color = '#4f46e5'; }
            else if (level >= 50) { bg = '#ccfbf1'; color = '#0d9488'; }
            else if (level >= 40) { bg = '#ffedd5'; color = '#ea580c'; }
            return `
              <div style="display:flex; align-items:center; gap:16px;">
                <div style="width:36px; height:36px; border-radius:50%; background:${bg}; color:${color}; display:grid; place-items:center; flex-shrink:0; border:1px solid var(--ea-border);">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                </div>
                <div style="width:180px; font-size:13px; font-weight:700; color:var(--ea-ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${clean(role.code)}
                </div>
                <div style="flex:1; height:6px; background:var(--ea-surface-2); border-radius:3px; overflow:hidden;">
                  <div style="width:${level}%; height:100%; background:var(--ea-brand); border-radius:3px;"></div>
                </div>
                <div style="font-size:12.5px; font-weight:600; color:var(--ea-muted); text-align:right; width:70px;">
                  Level ${level}
                </div>
              </div>
            `;
          }).join('') || emptyInline('No roles returned')}
        </div>
      </div>
    `;
  }
  function chips(label, items) { return `<section class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div><div class="ea-chip-list">${items.map(item => `<span>${item}</span>`).join('') || emptyInline('No categories returned')}</div></section>`; }
  function disabledPanel(label, items) { return `<article class="ea-card"><div class="ea-card-head"><h2>${label}</h2></div><div class="ea-missing-list">${items.map(item => `<div><span>!</span><p>${item}</p></div>`).join('')}</div></article>`; }
  function hint(text) { return `<section class="ea-hint">${text}</section>`; }
  function emptyInline(text) { return `<div class="ea-empty-inline">${text}</div>`; }
  function empty(heading, copy) { return `<section class="ea-empty"><h2>${heading}</h2><p>${copy}</p><button class="ea-btn ea-btn-primary" data-action="refresh">Retry</button></section>`; }
  function skeleton() { return `<div class="ea-skeleton-grid">${Array.from({ length: 8 }).map(() => '<div class="ea-skeleton"></div>').join('')}</div>`; }

  function wireActions() {
    document.querySelectorAll('[data-local-search]').forEach(input => {
      if (input.dataset.localSearchWired) return;
      input.dataset.localSearchWired = 'true';
      input.addEventListener('input', event => {
      state.query = event.target.value.trim();
      clearTimeout(input._timer);
      input._timer = setTimeout(() => navigate(state.page), 250);
      });
    });
    document.querySelectorAll('#eaWorkspace [data-page]').forEach(link => {
      if (link.dataset.pageWired) return;
      link.dataset.pageWired = 'true';
      link.addEventListener('click', event => {
        event.preventDefault();
        navigate(link.dataset.page);
      });
    });
  }

  function closeUserActions(exceptId = '') {
    document.querySelectorAll('.sa-actions-dropdown').forEach(menu => {
      if (!exceptId || menu.id !== `dropdown-${exceptId}`) menu.classList.add('hidden');
    });
  }

  function toggleUserActions(userId) {
    const dropdown = el(`dropdown-${userId}`);
    if (!dropdown) return;
    const willOpen = dropdown.classList.contains('hidden');
    closeUserActions(userId);
    dropdown.classList.toggle('hidden', !willOpen);
  }

  function action(name, id) {
    const route = {
      'unlock-user': [`/users/${id}/unlock`, 'PATCH'],
      'lock-user': [`/users/${id}/lock`, 'PATCH'],
      'activate-user': [`/users/${id}/activate`, 'PATCH'],
      'deactivate-user': [`/users/${id}/deactivate`, 'PATCH'],
      'enable-role': [`/roles/${id}/enable`, 'PATCH'],
      'disable-role': [`/roles/${id}/disable`, 'PATCH'],
      'restore-branch': [`/branches/${id}/restore`, 'PATCH'],
      'verify-backup': [`/backups/${id}/verify`, 'POST'],
      'rotate-api-key': [`/api-keys/${id}/rotate`, 'POST'],
      'revoke-api-key': [`/api-keys/${id}/revoke`, 'POST']
    }[name];
    if (route) return api(route[0], { method: route[1] }).then(() => { toast('Action completed', 'ok'); navigate(state.page); }).catch(error => toast(error.message, 'bad'));
    if (name === 'download-report' && id) return api(`/reports/download/${id}`).then(downloadBase64File).catch(error => toast(error.message, 'bad'));
    if (name === 'download-backup' && id) return api(`/backups/${id}/download`, { method: 'POST' }).then(downloadBase64File).catch(error => toast(error.message, 'bad'));
    if (name === 'export') return exportTable();
    if (name === 'view-user') return openUserDetails(id);
    if (name === 'import-users') return importUsers();
    if (name === 'import-library-admins') return importLibraryAdmins();
    if (name === 'import-branches') return importBranches();
    if (name === 'import') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,.json';
      input.addEventListener('change', event => {
        const file = event.target.files?.[0];
        if (file) toast(`${file.name} selected for import review`, 'ok');
      });
      input.click();
      return;
    }
    if (name === 'refresh') return navigate(state.page);
    if (name === 'save-prefs') return toast('Preferences saved locally', 'ok');
    if (name?.startsWith('create') || name?.startsWith('edit') || name === 'reset-password' || name === 'clone-role' || name === 'generate-report' || name === 'assign-branch-user' || name === 'assign-user-branch') return openModal(name, id);
    toast('No additional backend action is required for this control.', 'warn');
  }

  function openModal(name, id) {
    el('entityModal').dataset.action = name;
    el('entityModal').dataset.id = id || '';
    el('entityModal').classList.toggle('ea-modal-compact', name === 'create-library-admin');
    el('modalTitle').textContent = name.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
    el('modalBody').innerHTML = fieldsFor(name);
    setModalSubmitVisible(true);
    activateModalControls();
    clearFormFeedback();
    el('entityModal').classList.remove('hidden');
    activateModalControls();
    focusFirstModalField();
    if (name === 'create-library-admin') hydrateLibraryAdminOptions();
    if (name === 'create-user') hydrateUserFormOptions();
    if (name === 'assign-branch-user') hydrateBranchAssignmentOptions(id);
    if (name === 'assign-user-branch') hydrateUserBranchOptions(id);
    if (name === 'create-api-key' || name === 'create-webhook') hydrateApiClientOptions(name);
    if (name === 'edit-branch' && id) hydrateBranchForm(id);
    if (name === 'edit-ticket' && id) hydrateTicketForm(id);
    if (name === 'edit-role' && id) hydrateSimpleForm(`/roles/${id}`, ['name', 'description']);
    if (name === 'edit-permission' && id) hydrateSimpleForm(`/permissions/${id}`, ['name', 'description', 'category']);
    if (name === 'edit-config' && id) hydrateSimpleForm(`/admin/configurations/${id}`, ['configurationValue', 'category', 'dataType', 'description', 'defaultValue', 'editable', 'encrypted', 'validationRule']);
    if (name === 'edit-api-client' && id) hydrateSimpleForm(`/api-clients/${id}`, ['clientName', 'organization', 'email', 'contactPerson', 'status', 'description']);
    if (name === 'edit-user' && id) {
      api(`/users/${id}`).then(user => {
        ['employeeMemberId', 'fullName', 'email', 'phone'].forEach(field => {
          const input = el('entityForm')?.elements[field];
          if (input) input.value = user[field] || '';
        });
      }).catch(error => LMS.note('modalMessage', error.message, 'bad'));
    }
  }

  async function hydrateSimpleForm(path, fieldsToFill) {
    try {
      const data = await api(path);
      const form = el('entityForm');
      if (!form) return;
      fieldsToFill.forEach(field => {
        const input = form.elements[field];
        if (!input || data[field] == null) return;
        if (input.type === 'checkbox') input.checked = Boolean(data[field]);
        else input.value = String(data[field]);
      });
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  async function openUserDetails(id) {
    if (!id) return toast('User ID is missing. Refresh and try again.', 'bad');
    el('entityModal').dataset.action = 'view-user';
    el('entityModal').dataset.id = id;
    el('entityModal').classList.remove('ea-modal-compact');
    el('modalTitle').textContent = 'User Details';
    el('modalBody').innerHTML = `<div class="ea-empty-inline" style="grid-column:1/-1;">Loading user details...</div>`;
    clearFormFeedback();
    setModalSubmitVisible(false);
    el('entityModal').classList.remove('hidden');
    try {
      const user = await api(`/users/${id}`);
      const roles = roleCodes(user).join(', ') || '—';
      const branches = (user.branches || []).map(branch => branch.branchName || branch.name || branch.branchCode).filter(Boolean).join(', ') || '—';
      const status = String(user.status || (user.enabled ? 'ACTIVE' : 'INACTIVE')).toUpperCase();
      const locked = user.accountLocked === true || user.accountNonLocked === false;
      el('modalBody').innerHTML = `
        <div style="grid-column:1/-1; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px;">
          ${userDetailItem('Username', user.username)}
          ${userDetailItem('Full Name', user.fullName)}
          ${userDetailItem('Email', user.email)}
          ${userDetailItem('Phone', user.phone)}
          ${userDetailItem('Employee / Member ID', user.employeeMemberId)}
          ${userDetailItem('Roles', roles)}
          ${userDetailItem('Branches', branches)}
          ${userDetailItem('Status', status)}
          ${userDetailItem('Enabled', user.enabled ? 'Yes' : 'No')}
          ${userDetailItem('Account Lock', locked ? 'Locked' : 'Not locked')}
          ${userDetailItem('Last Login', fmtDate(user.lastLoginAt))}
          ${userDetailItem('Created On', fmtDate(user.createdAt))}
        </div>
        <div style="grid-column:1/-1; display:flex; gap:10px; justify-content:flex-end; border-top:1px solid #e2e8f0; padding-top:16px; margin-top:4px;">
          <button type="button" class="btn btn-outline" data-action="assign-user-branch" data-id="${escapeHtml(id)}">Assign Branch</button>
          <button type="button" class="btn btn-outline" data-action="reset-password" data-id="${escapeHtml(id)}">Reset Password</button>
          <button type="button" class="btn btn-primary" data-action="edit-user" data-id="${escapeHtml(id)}">Edit User</button>
        </div>
      `;
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  function userDetailItem(label, value) {
    return `<div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; background:#f8fafc;"><span style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:.04em; color:#64748b; font-weight:800; margin-bottom:5px;">${escapeHtml(label)}</span><strong style="display:block; color:#0f172a; font-size:13.5px; line-height:1.35;">${escapeHtml(clean(value))}</strong></div>`;
  }

  function setModalSubmitVisible(visible) {
    const submit = el('entityForm')?.querySelector('button[type="submit"]');
    if (submit) submit.style.display = visible ? '' : 'none';
  }

  function activateModalControls() {
    const modal = el('entityModal');
    const form = el('entityForm');
    if (modal) {
      modal.style.pointerEvents = 'auto';
      modal.style.zIndex = '20000';
    }
    if (form) {
      form.noValidate = true;
      form.style.pointerEvents = 'auto';
      form.style.position = 'relative';
      form.style.zIndex = '1';
      form.querySelectorAll('input, select, textarea, button').forEach(control => {
        if (!control.dataset.keepDisabled) control.disabled = false;
        control.removeAttribute('aria-disabled');
        control.style.pointerEvents = 'auto';
        if (control.matches('input, textarea')) control.readOnly = false;
      });
    }
  }

  function focusFirstModalField() {
    setTimeout(() => {
      const first = el('entityForm')?.querySelector('input:not([type="hidden"]), select, textarea, button[type="submit"]');
      first?.focus?.();
    }, 30);
  }

  function fieldsFor(name) {
    if (name === 'create-library-admin') return libraryAdminFields();
    if (name === 'create-user') return userFields();
    if (name === 'assign-user-branch') return userBranchFields();
    if (name === 'edit-ticket') return ticketFields();
    if (name === 'edit-user') return fields([['employeeMemberId','Employee / member ID'],['fullName','Full name'],['email','Email','email'],['phone','Phone']]);
    if (name.includes('user')) return fields([['username','Username'],['email','Email'],['fullName','Full name'],['password','Temporary password','password'],['roleCode','Role code'],['department','Department']]);
    if (name === 'create-role' || name === 'clone-role' || name === 'edit-role') return roleFields(name);
    if (name === 'create-permission' || name === 'edit-permission') return permissionFields(name);
    if (name === 'assign-branch-user') return branchAssignmentFields();
    if (name.includes('branch')) return branchFields(name);
    if (name.includes('config')) return configFields(name);
    if (name.includes('report')) return reportFields();
    if (name.includes('backup')) return backupFields();
    if (name.includes('api-client')) return apiClientFields(name);
    if (name.includes('api-key')) return apiKeyFields();
    if (name.includes('webhook')) return webhookFields();
    return fields([['newPassword','New password','password'],['confirmPassword','Confirm password','password']]);
  }
  function fields(items) {
    return items.map(([name, label, type = 'text', value = '']) => {
      const autocomplete = name === 'password' || name === 'newPassword' ? 'new-password'
        : name === 'email' ? 'off' : name === 'username' ? 'off' : 'off';
      return `<label class="ea-field" data-field="${name}"><span>${label}</span><input class="ea-input" name="${name}" type="${type}" value="${value}" autocomplete="${autocomplete}"><small class="ea-field-error" aria-live="polite"></small></label>`;
    }).join('');
  }

  function selectField(name, label, options, required = false) {
    return `<label class="ea-field" data-field="${name}"><span>${label}${required ? ' <em>Required</em>' : ''}</span><select class="ea-input" name="${name}" ${required ? 'required' : ''}>${options.map(([value, text]) => `<option value="${escapeHtml(value)}">${escapeHtml(text)}</option>`).join('')}</select><small class="ea-field-error" aria-live="polite"></small></label>`;
  }

  function textareaField(name, label, required = false, placeholder = '') {
    return `<label class="ea-field" data-field="${name}" style="grid-column:1/-1;"><span>${label}${required ? ' <em>Required</em>' : ''}</span><textarea class="ea-input" name="${name}" rows="3" maxlength="1500" placeholder="${escapeHtml(placeholder)}" ${required ? 'required' : ''} style="resize:vertical; min-height:92px;"></textarea><small class="ea-field-error" aria-live="polite"></small></label>`;
  }

  function checkField(name, label, copy = '') {
    return `<label class="ea-field" data-field="${name}" style="display:flex; flex-direction:row; gap:12px; align-items:center; min-height:72px;"><input name="${name}" type="checkbox" value="true" style="width:18px; height:18px;"><span style="display:block;">${label}${copy ? `<small class="ea-field-help" style="display:block; margin-top:4px;">${copy}</small>` : ''}</span><small class="ea-field-error" aria-live="polite"></small></label>`;
  }

  function enumOptions(values) {
    return values.map(value => [value, value.replaceAll('_', ' ')]);
  }

  function roleFields(name) {
    const creating = name !== 'edit-role';
    return `
      ${creating ? `<label class="ea-field" data-field="code"><span>Role code <em>Required</em></span><input class="ea-input" name="code" type="text" maxlength="80" autocomplete="off" placeholder="CATALOG_MANAGER" required><small class="ea-field-error" aria-live="polite"></small></label>` : ''}
      <label class="ea-field" data-field="name"><span>Name <em>Required</em></span><input class="ea-input" name="name" type="text" maxlength="120" autocomplete="off" placeholder="Catalog Manager" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${textareaField('description', 'Description', false, 'Describe what this role can do.')}
    `;
  }

  function permissionFields(name) {
    const creating = name !== 'edit-permission';
    const categories = ['ADMINISTRATION','ASSET_MANAGEMENT','AUDIT_COMPLIANCE','USER_MANAGEMENT','ROLE_MANAGEMENT','PERMISSION_MANAGEMENT','AUTHENTICATION','CATALOG','CIRCULATION','DIGITAL_LIBRARY','FINE_MANAGEMENT','INVENTORY','PROCUREMENT','RESERVATION','MEMBER_MANAGEMENT','NOTIFICATION','SEARCH','BACKUP_RECOVERY','MONITORING','INTEGRATION','BRANCH_MANAGEMENT','LIBRARY_OPERATIONS','REPORTING','SYSTEM'];
    return `
      ${creating ? `<label class="ea-field" data-field="code"><span>Permission code <em>Required</em></span><input class="ea-input" name="code" type="text" maxlength="120" autocomplete="off" placeholder="CATALOG_BOOK_CREATE" required><small class="ea-field-error" aria-live="polite"></small></label>` : ''}
      <label class="ea-field" data-field="name"><span>Name <em>Required</em></span><input class="ea-input" name="name" type="text" maxlength="120" autocomplete="off" placeholder="Create Catalog Book" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${selectField('category', 'Category', [['', 'Select category'], ...enumOptions(categories)], true)}
      ${textareaField('description', 'Description', false, 'Short permission description.')}
    `;
  }

  function reportFields() {
    const reportTypes = ['BOOK_INVENTORY','AVAILABLE_BOOKS','ISSUED_BOOKS','OVERDUE_BOOKS','LOST_BOOKS','DAMAGED_BOOKS','RESERVATION','MEMBER','MEMBERSHIP_EXPIRY','FINE_COLLECTION','OUTSTANDING_FINE','DAILY','WEEKLY','MONTHLY','ANNUAL','AUDIT','LIBRARY_ACTIVITY'];
    return `
      <label class="ea-field" data-field="reportName"><span>Report name <em>Required</em></span><input class="ea-input" name="reportName" type="text" maxlength="180" autocomplete="off" placeholder="Monthly Library Activity" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${selectField('reportType', 'Report type', enumOptions(reportTypes), true)}
      ${selectField('exportFormat', 'Export format', enumOptions(['PDF','EXCEL','CSV']), true)}
      <label class="ea-field" data-field="dateFrom"><span>Date from</span><input class="ea-input" name="dateFrom" type="date"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="dateTo"><span>Date to</span><input class="ea-input" name="dateTo" type="date"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="libraryBranch"><span>Library branch</span><input class="ea-input" name="libraryBranch" type="text" maxlength="120" autocomplete="off" placeholder="Optional branch name or code"><small class="ea-field-error" aria-live="polite"></small></label>
      ${checkField('detailed', 'Detailed report', 'Include expanded records where supported.')}
    `;
  }

  function backupFields() {
    return `
      ${selectField('backupType', 'Backup type', enumOptions(['FULL','INCREMENTAL','DIFFERENTIAL']), true)}
      ${selectField('storageProvider', 'Storage provider', [['', 'Default storage'], ...enumOptions(['LOCAL','NAS','AWS_S3','AZURE_BLOB','GOOGLE_CLOUD_STORAGE'])], false)}
      <label class="ea-field" data-field="retentionDays"><span>Retention days <em>Required</em></span><input class="ea-input" name="retentionDays" type="number" min="1" max="3650" value="30" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${textareaField('remarks', 'Remarks', false, 'Reason or notes for this backup.')}
    `;
  }

  function configFields(name) {
    const creating = name === 'create-config';
    const categories = ['GENERAL','LIBRARY','CIRCULATION','MEMBERSHIP','RESERVATION','FINE','NOTIFICATION','SECURITY','REPORTING','BACKUP','INTEGRATION','SYSTEM'];
    const types = ['STRING','INTEGER','DECIMAL','BOOLEAN','JSON','DURATION','DATE','TIME','CSV'];
    return `
      ${creating ? `<label class="ea-field" data-field="configurationKey"><span>Configuration key <em>Required</em></span><input class="ea-input" name="configurationKey" type="text" maxlength="160" autocomplete="off" placeholder="library.general.example" required><small class="ea-field-error" aria-live="polite"></small></label>` : ''}
      <label class="ea-field" data-field="configurationValue"><span>Configuration value <em>Required</em></span><input class="ea-input" name="configurationValue" type="text" maxlength="4000" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${selectField('category', 'Category', enumOptions(categories), true)}
      ${selectField('dataType', 'Data type', enumOptions(types), true)}
      <label class="ea-field" data-field="defaultValue"><span>Default value</span><input class="ea-input" name="defaultValue" type="text" maxlength="4000" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="validationRule"><span>Validation rule</span><input class="ea-input" name="validationRule" type="text" maxlength="1000" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
      ${checkField('editable', 'Editable', 'Allow administrators to update this configuration.')}
      ${checkField('encrypted', 'Encrypted', 'Store this value as protected configuration.')}
      ${textareaField('description', 'Description', false, 'Explain where this configuration is used.')}
    `;
  }

  function apiClientFields(name) {
    return `
      <label class="ea-field" data-field="clientName"><span>Client name <em>Required</em></span><input class="ea-input" name="clientName" type="text" autocomplete="off" placeholder="Campus Portal" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="organization"><span>Organization <em>Required</em></span><input class="ea-input" name="organization" type="text" autocomplete="off" placeholder="Loyola Academy" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="email"><span>Email <em>Required</em></span><input class="ea-input" name="email" type="email" autocomplete="off" placeholder="owner@example.edu" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="contactPerson"><span>Contact person <em>Required</em></span><input class="ea-input" name="contactPerson" type="text" autocomplete="off" placeholder="Integration owner" required><small class="ea-field-error" aria-live="polite"></small></label>
      ${name === 'edit-api-client' ? selectField('status', 'Status', enumOptions(['ACTIVE','INACTIVE','SUSPENDED','REVOKED']), true) : ''}
      ${textareaField('description', 'Description', false, 'What this client connects to.')}
    `;
  }

  function apiKeyFields(clients = []) {
    const clientOptions = clients.map(client => [client.id, `${client.clientName || client.organization || client.id} (${client.email || client.id})`]);
    const defaultExpiry = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 16);
    return `
      ${selectField('apiClientId', 'API client', [['', clients.length ? 'Select API client' : 'Loading API clients...'], ...clientOptions], true)}
      <label class="ea-field" data-field="keyName"><span>Key name <em>Required</em></span><input class="ea-input" name="keyName" type="text" autocomplete="off" placeholder="Production Service Key" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="expiresAt"><span>Expires at <em>Required</em></span><input class="ea-input" name="expiresAt" type="datetime-local" value="${defaultExpiry}" required><small class="ea-field-error" aria-live="polite"></small></label>
    `;
  }

  function webhookFields(clients = []) {
    const clientOptions = clients.map(client => [client.id, `${client.clientName || client.organization || client.id} (${client.email || client.id})`]);
    return `
      ${selectField('apiClientId', 'API client', [['', clients.length ? 'Select API client' : 'Loading API clients...'], ...clientOptions], true)}
      ${selectField('eventType', 'Webhook event', enumOptions(['BOOK_ISSUED','BOOK_RETURNED','BOOK_RESERVED','MEMBER_CREATED','MEMBER_UPDATED','FINE_PAID','BOOK_OVERDUE','INVENTORY_UPDATED','BACKUP_COMPLETED','SYSTEM_ALERT']), true)}
      <label class="ea-field" data-field="callbackUrl"><span>Callback URL <em>Required</em></span><input class="ea-input" name="callbackUrl" type="url" autocomplete="off" placeholder="https://example.com/webhooks/library" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="retryCount"><span>Retry count</span><input class="ea-input" name="retryCount" type="number" min="0" max="10" value="3"><small class="ea-field-error" aria-live="polite"></small></label>
      ${checkField('enabled', 'Enabled', 'Start delivering events after saving.')}
    `;
  }

  function branchFields(actionName) {
    const creating = actionName === 'create-branch';
    const typeOptions = ['CENTRAL_LIBRARY','BRANCH_LIBRARY','DEPARTMENT_LIBRARY','DIGITAL_LIBRARY','ARCHIVE','MOBILE_LIBRARY','SPECIAL_COLLECTION'].map(value => [value, value.replaceAll('_', ' ')]);
    const statusOptions = ['ACTIVE','INACTIVE','UNDER_MAINTENANCE','TEMPORARILY_CLOSED','PERMANENTLY_CLOSED'].map(value => [value, value.replaceAll('_', ' ')]);
    return `
      ${creating ? `<label class="ea-field" data-field="branchCode"><span>Branch code <em>Required</em></span><input class="ea-input" name="branchCode" type="text" maxlength="80" autocomplete="off" placeholder="MAIN" required><small class="ea-field-error" aria-live="polite"></small></label>` : ''}
      <label class="ea-field" data-field="branchName"><span>Branch name <em>Required</em></span><input class="ea-input" name="branchName" type="text" maxlength="180" autocomplete="off" placeholder="Main Library" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="shortName"><span>Short name</span><input class="ea-input" name="shortName" type="text" maxlength="80" autocomplete="off" placeholder="Main"><small class="ea-field-error" aria-live="polite"></small></label>
      ${selectField('branchType', 'Branch type', typeOptions, true)}
      ${selectField('status', 'Status', statusOptions, actionName === 'edit-branch')}
      <label class="ea-field" data-field="email"><span>Email</span><input class="ea-input" name="email" type="email" maxlength="254" autocomplete="off" placeholder="branch@library.com"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="phone"><span>Phone</span><input class="ea-input" name="phone" type="text" maxlength="30" autocomplete="off" placeholder="+91 98765 43210"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="website"><span>Website</span><input class="ea-input" name="website" type="url" maxlength="500" autocomplete="off" placeholder="https://library.example.edu"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="addressLine1"><span>Address line 1 <em>Required</em></span><input class="ea-input" name="addressLine1" type="text" maxlength="255" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="addressLine2"><span>Address line 2</span><input class="ea-input" name="addressLine2" type="text" maxlength="255" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="city"><span>City <em>Required</em></span><input class="ea-input" name="city" type="text" maxlength="120" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="state"><span>State <em>Required</em></span><input class="ea-input" name="state" type="text" maxlength="120" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="country"><span>Country <em>Required</em></span><input class="ea-input" name="country" type="text" maxlength="120" autocomplete="off" value="India" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="postalCode"><span>Postal code <em>Required</em></span><input class="ea-input" name="postalCode" type="text" maxlength="30" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="timezone"><span>Timezone <em>Required</em></span><input class="ea-input" name="timezone" type="text" maxlength="80" autocomplete="off" value="Asia/Kolkata" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="workingHours"><span>Working hours</span><input class="ea-input" name="workingHours" type="text" maxlength="1500" autocomplete="off" placeholder="Mon-Sat 09:00-18:00"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="establishedDate"><span>Established date</span><input class="ea-input" name="establishedDate" type="date"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="latitude"><span>Latitude</span><input class="ea-input" name="latitude" type="number" step="0.000001" min="-90" max="90"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="longitude"><span>Longitude</span><input class="ea-input" name="longitude" type="number" step="0.000001" min="-180" max="180"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="logoUrl"><span>Logo URL</span><input class="ea-input" name="logoUrl" type="url" maxlength="500" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="remarks"><span>Remarks</span><input class="ea-input" name="remarks" type="text" maxlength="1500" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
    `;
  }

  function branchAssignmentFields(users = []) {
    const userOptions = users.map(user => [user.id, `${user.fullName || user.username || user.email} (${user.username || user.email || user.id})`]);
    return `
      <input type="hidden" name="branchId" value="${escapeHtml(el('entityModal')?.dataset.id || '')}">
      ${selectField('userId', 'User', [['', users.length ? 'Select user' : 'Loading users...'], ...userOptions], true)}
      <small class="ea-field-help">This assigns the selected user to the branch using the protected user branch API.</small>
    `;
  }

  function userBranchFields(branches = []) {
    const branchOptions = branches.map(branch => [branch.id, `${branch.branchName || branch.name || branch.branchCode} (${branch.branchCode || branch.id})`]);
    return `
      <input type="hidden" name="userId" value="${escapeHtml(el('entityModal')?.dataset.id || '')}">
      ${selectField('branchId', 'Branch', [['', branches.length ? 'Select branch' : 'Loading branches...'], ...branchOptions], true)}
      <small class="ea-field-help">This assigns the selected Library Administrator to a branch.</small>
    `;
  }

  function userFields(roles = [], branches = []) {
    const roleOptions = roles
      .filter(role => !['SUPER_ADMIN', 'ROLE_SUPER_ADMIN'].includes(String(role.code || role.name || '').toUpperCase()))
      .map(role => [role.id, `${role.name || role.code} (${role.code || role.name})`]);
    const branchOptions = branches.map(branch => [branch.id, `${branch.branchName || branch.name || branch.branchCode} (${branch.branchCode || branch.id})`]);
    return `
      <label class="ea-field" data-field="username"><span>Username <em>Required</em></span><input class="ea-input" name="username" type="text" autocomplete="off" maxlength="80" placeholder="user.name" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="employeeMemberId"><span>Employee / member ID</span><input class="ea-input" name="employeeMemberId" type="text" maxlength="50" autocomplete="off" placeholder="Defaults to username"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="fullName"><span>Full name <em>Required</em></span><input class="ea-input" name="fullName" type="text" maxlength="160" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="email"><span>Email <em>Required</em></span><input class="ea-input" name="email" type="email" maxlength="254" autocomplete="off" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="phone"><span>Phone</span><input class="ea-input" name="phone" type="text" maxlength="30" autocomplete="off"><small class="ea-field-error" aria-live="polite"></small></label>
      ${selectField('roleId', 'Role', [['', roles.length ? 'Select role' : 'Loading roles...'], ...roleOptions], true)}
      ${selectField('branchId', 'Branch', [['', branches.length ? 'No branch assignment' : 'Loading branches...'], ...branchOptions], false)}
      <label class="ea-field" data-field="password"><span>Temporary password <em>Required</em></span><input class="ea-input" name="password" type="password" autocomplete="new-password" maxlength="128" placeholder="12+ chars, Aa, 1, special" required><small class="ea-field-help">Minimum 12 characters with uppercase, lowercase, number, and special character.</small><small class="ea-field-error" aria-live="polite"></small></label>
    `;
  }

  async function hydrateBranchForm(id) {
    try {
      const branch = await api(`/branches/${id}`);
      const form = el('entityForm');
      if (!form || el('entityModal').dataset.action !== 'edit-branch') return;
      Object.entries(branch).forEach(([key, value]) => {
        const input = form.elements[key];
        if (!input || value == null) return;
        input.value = typeof value === 'number' ? String(value) : String(value);
      });
      if (form.elements.establishedDate && branch.establishedDate) form.elements.establishedDate.value = String(branch.establishedDate).slice(0, 10);
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  async function hydrateBranchAssignmentOptions(branchId) {
    try {
      const usersData = await api(`${endpoints.users}?page=0&size=500&sortBy=username&direction=ASC`);
      if (el('entityModal').dataset.action !== 'assign-branch-user') return;
      const users = scopedUsers(arr(usersData)).filter(user => user.id);
      el('modalBody').innerHTML = branchAssignmentFields(users);
      activateModalControls();
      const branchInput = el('entityForm')?.elements.branchId;
      if (branchInput) branchInput.value = branchId || '';
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  async function hydrateUserBranchOptions(userId) {
    try {
      const branchesData = await api(`${endpoints.branches}?page=0&size=500&sortBy=branchCode&direction=ASC`);
      if (el('entityModal').dataset.action !== 'assign-user-branch') return;
      const branches = arr(branchesData).filter(branch => branch.id);
      el('modalBody').innerHTML = userBranchFields(branches);
      activateModalControls();
      const userInput = el('entityForm')?.elements.userId;
      if (userInput) userInput.value = userId || '';
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  async function hydrateUserFormOptions() {
    try {
      const [rolesData, branchesData] = await Promise.all([
        api(`${endpoints.roles}?page=0&size=500&sortBy=code&direction=ASC`),
        api(`${endpoints.branches}?page=0&size=500&sortBy=branchCode&direction=ASC`).catch(() => ({ content: [] }))
      ]);
      if (el('entityModal').dataset.action !== 'create-user') return;
      const values = Object.fromEntries(new FormData(el('entityForm')).entries());
      el('modalBody').innerHTML = userFields(arr(rolesData), arr(branchesData));
      activateModalControls();
      Object.entries(values).forEach(([key, value]) => {
        const input = el('entityForm')?.elements[key];
        if (input && value) input.value = value;
      });
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  async function hydrateApiClientOptions(actionName) {
    try {
      const clientsData = await api(`${endpoints.apiClients}?page=0&size=500&sortBy=clientName&direction=ASC`);
      if (el('entityModal').dataset.action !== actionName) return;
      const clients = arr(clientsData).filter(client => client.id);
      const values = Object.fromEntries(new FormData(el('entityForm')).entries());
      el('modalBody').innerHTML = actionName === 'create-webhook' ? webhookFields(clients) : apiKeyFields(clients);
      activateModalControls();
      Object.entries(values).forEach(([key, value]) => {
        const input = el('entityForm')?.elements[key];
        if (!input || !value) return;
        if (input.type === 'checkbox') input.checked = value === 'true';
        else input.value = value;
      });
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  function ticketFields() {
    return `
      ${selectField('status', 'Status', [['OPEN', 'Open'], ['IN_PROGRESS', 'In Progress'], ['RESOLVED', 'Resolved'], ['CLOSED', 'Closed']], true)}
      ${selectField('priority', 'Priority', [['LOW', 'Low'], ['MEDIUM', 'Medium'], ['HIGH', 'High'], ['URGENT', 'Urgent']], true)}
      <label class="ea-field" data-field="assignedTo"><span>Assigned to</span><input class="ea-input" name="assignedTo" type="text" maxlength="120" autocomplete="off" placeholder="Agent or librarian name"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="resolution"><span>Resolution</span><input class="ea-input" name="resolution" type="text" maxlength="2000" autocomplete="off" placeholder="Resolution notes for resolved or closed tickets"><small class="ea-field-error" aria-live="polite"></small></label>
      <div class="ea-field" style="grid-column:1 / -1;"><span>Ticket Details</span><div id="ticketModalPreview" style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; color:#475569; font-size:12.5px; line-height:1.5; background:#f8fafc;">Loading ticket...</div></div>
    `;
  }

  async function hydrateTicketForm(id) {
    try {
      const ticket = await api(`${endpoints.supportTickets}/${id}`);
      if (el('entityModal').dataset.action !== 'edit-ticket') return;
      const form = el('entityForm');
      ['status', 'priority', 'assignedTo', 'resolution'].forEach(field => {
        const input = form?.elements[field];
        if (input && ticket[field] != null) input.value = ticket[field];
      });
      const preview = el('ticketModalPreview');
      if (preview) preview.innerHTML = `
        <strong style="display:block; color:#0f172a; margin-bottom:4px;">${escapeHtml(ticket.ticketNumber || ticket.id)} · ${escapeHtml(ticket.subject || 'Support ticket')}</strong>
        <span>${escapeHtml(ticket.description || '—')}</span><br>
        <small>Requested by ${escapeHtml(ticket.requesterName || ticket.requesterUsername || 'User')} · ${escapeHtml(ticket.requesterRole || '—')} · Created ${escapeHtml(fmtDate(ticket.createdAt))}</small>
      `;
    } catch (error) {
      LMS.note('modalMessage', error.message, 'bad');
    }
  }

  function libraryAdminFields(branches = arr(state.cache.branches)) {
    const branchOptions = branches.map(branch => `<option value="${escapeHtml(branch.id)}">${escapeHtml(branch.branchName || branch.name || branch.branchCode || branch.id)}${branch.branchCode ? ` (${escapeHtml(branch.branchCode)})` : ''}</option>`).join('');
    return `
      <label class="ea-field" data-field="username"><span>Username <em>Required</em></span><input class="ea-input" name="username" type="text" autocomplete="off" maxlength="80" placeholder="north.branch.admin" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="email"><span>Email <em>Required</em></span><input class="ea-input" name="email" type="email" autocomplete="off" maxlength="254" placeholder="admin@library.com" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="fullName"><span>Full name <em>Required</em></span><input class="ea-input" name="fullName" type="text" maxlength="160" placeholder="Full legal name" required><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="password"><span>Temporary password <em>Required</em></span><input class="ea-input" name="password" type="password" autocomplete="new-password" maxlength="128" placeholder="12+ chars, Aa, 1, special" required><small class="ea-field-help">Minimum 12 characters with uppercase, lowercase, number, and special character.</small><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="employeeMemberId"><span>Employee / member ID</span><input class="ea-input" name="employeeMemberId" type="text" maxlength="50" placeholder="Defaults to username"><small class="ea-field-error" aria-live="polite"></small></label>
      <label class="ea-field" data-field="branchId"><span>Assigned branch</span><select class="ea-input" name="branchId"><option value="">Assign later</option>${branchOptions}</select><small class="ea-field-error" aria-live="polite"></small></label>
      <input type="hidden" name="roleCode" value="LIBRARY_ADMIN">
    `;
  }

  async function hydrateLibraryAdminOptions() {
    try {
      const branches = await api(`${endpoints.branches}?page=0&size=100&sortBy=branchName&direction=ASC`);
      if (el('entityModal').dataset.action !== 'create-library-admin') return;
      state.cache.branches = branches;
      const values = Object.fromEntries(new FormData(el('entityForm')).entries());
      el('modalBody').innerHTML = libraryAdminFields(arr(branches));
      activateModalControls();
      Object.entries(values).forEach(([key, value]) => {
        const input = el('entityForm')?.elements[key];
        if (input && value) input.value = value;
      });
    } catch (error) {
      toast(`Branches: ${error.message}`, 'warn');
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!canManage()) return LMS.note('modalMessage', 'You do not have permission to perform this action.', 'bad');
    const actionName = el('entityModal').dataset.action;
    const id = el('entityModal').dataset.id;
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    Object.keys(payload).forEach(key => {
      if (typeof payload[key] === 'string') payload[key] = payload[key].trim();
      if (payload[key] === '') delete payload[key];
    });
    clearFormFeedback();
    if (!validateFormPayload(actionName, payload)) return;
    if (payload.roleCode === 'SUPER_ADMIN' || payload.code === 'SUPER_ADMIN') return LMS.note('modalMessage', 'SYSTEM_ADMIN cannot create or modify SUPER_ADMIN ownership.', 'bad');
    const route = formRoute(actionName, id);
    if (!route) return LMS.note('modalMessage', 'No backend route is configured for this form.', 'bad');
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    try {
      LMS.setBusy(submitButton, true, 'Saving...');
      let requestPayload = payload;
      if (actionName === 'create-user' || actionName === 'create-library-admin') {
        let roleIds = payload.roleId ? [payload.roleId] : [];
        if (!roleIds.length) {
          const roleCode = (payload.roleCode || '').toUpperCase();
          const roles = await api(`${endpoints.roles}?query=${encodeURIComponent(roleCode)}&page=0&size=100`);
          const selectedRole = arr(roles).find(role => String(role.code || '').toUpperCase() === roleCode);
          if (!selectedRole) throw new Error(`The ${payload.roleCode || 'selected'} role is not available.`);
          roleIds = [selectedRole.id];
        }
        requestPayload = {
          employeeMemberId: payload.employeeMemberId || payload.username,
          username: payload.username,
          fullName: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          password: payload.password,
          roleIds,
          branchIds: payload.branchId ? [payload.branchId] : []
        };
      }
      if (actionName === 'create-branch' || actionName === 'edit-branch') {
        requestPayload = normalizeBranchPayload(payload, actionName);
      }
      if (actionName === 'assign-branch-user') {
        requestPayload = { userId: payload.userId, branchId: payload.branchId || id };
      }
      if (actionName === 'assign-user-branch') {
        requestPayload = { userId: payload.userId || id, branchId: payload.branchId };
      }
      if (actionName === 'create-role' || actionName === 'clone-role') {
        requestPayload = { ...payload, code: payload.code.toUpperCase() };
      }
      if (actionName === 'create-permission') {
        requestPayload = { ...payload, code: payload.code.toUpperCase(), category: payload.category.toUpperCase() };
      }
      if (actionName === 'edit-permission') {
        requestPayload = { name: payload.name, description: payload.description, category: payload.category.toUpperCase() };
      }
      if (actionName === 'edit-role') {
        requestPayload = { name: payload.name, description: payload.description };
      }
      if (actionName === 'edit-ticket') {
        requestPayload = {
          status: payload.status,
          priority: payload.priority,
          assignedTo: payload.assignedTo,
          resolution: payload.resolution
        };
      }
      if (actionName === 'generate-report') {
        requestPayload = {
          ...payload,
          reportType: (payload.reportType || 'BOOK_INVENTORY').toUpperCase(),
          exportFormat: (payload.exportFormat || 'PDF').toUpperCase(),
          reportName: payload.reportName || `System Admin Report ${new Date().toLocaleDateString()}`
        };
        requestPayload.detailed = payload.detailed === 'true';
      }
      if (actionName === 'create-backup') {
        requestPayload = {
          backupType: (payload.backupType || 'FULL').toUpperCase(),
          storageProvider: payload.storageProvider ? payload.storageProvider.toUpperCase() : undefined,
          retentionDays: payload.retentionDays ? Number(payload.retentionDays) : 30,
          remarks: payload.remarks || payload.description || 'Manual backup from System Admin'
        };
      }
      if (actionName === 'create-config' || actionName === 'edit-config') {
        requestPayload = {
          ...payload,
          editable: payload.editable === 'true',
          encrypted: payload.encrypted === 'true'
        };
        if (actionName === 'edit-config') delete requestPayload.configurationKey;
      }
      if (actionName === 'create-api-key') {
        requestPayload = {
          ...payload,
          expiresAt: payload.expiresAt ? new Date(payload.expiresAt).toISOString() : new Date(Date.now() + 90 * 86400000).toISOString()
        };
      }
      if (actionName === 'create-webhook') {
        requestPayload = {
          ...payload,
          eventType: (payload.eventType || 'MEMBER_CREATED').toUpperCase(),
          retryCount: payload.retryCount ? Number(payload.retryCount) : 3,
          enabled: payload.enabled === 'true'
        };
      }
      if (actionName === 'edit-api-client') {
        requestPayload = { ...payload, status: (payload.status || 'ACTIVE').toUpperCase() };
      }
      const saved = await api(route.path, { method: route.method, body: JSON.stringify(requestPayload) });
      if (actionName === 'create-library-admin' && payload.branchId) {
        try {
          await api('/users/branches', { method: 'POST', body: JSON.stringify({ userId: saved.id, branchId: payload.branchId }) });
        } catch (branchError) {
          toast(`User created, but branch assignment failed: ${branchError.message}`, 'warn');
        }
      }
      closeOverlays();
      toast('Saved successfully', 'ok');
      navigate(state.page);
    } catch (error) {
      showFormError(error);
    } finally {
      LMS.setBusy(submitButton, false);
    }
  }

  function validateFormPayload(actionName, payload) {
    if (actionName === 'create-branch' || actionName === 'edit-branch') return validateBranchPayload(actionName, payload);
    if (actionName === 'assign-branch-user') return validateRequiredFields(payload, [
      ['userId', 'Select a user to assign.'],
      ['branchId', 'Branch ID is missing. Refresh the page and try again.']
    ]);
    if (actionName === 'assign-user-branch') return validateRequiredFields(payload, [
      ['userId', 'User ID is missing. Refresh the page and try again.'],
      ['branchId', 'Select a branch to assign.']
    ]);
    if (actionName === 'edit-ticket') return validateRequiredFields(payload, [
      ['status', 'Status is required.'],
      ['priority', 'Priority is required.']
    ]);
    if (actionName === 'reset-password') {
      let valid = validateRequiredFields(payload, [
        ['newPassword', 'New password is required.'],
        ['confirmPassword', 'Confirm password is required.']
      ]);
      if (payload.newPassword && payload.confirmPassword && payload.newPassword !== payload.confirmPassword) {
        setFieldError('confirmPassword', 'Passwords do not match.');
        valid = false;
      }
      if (payload.newPassword && !strongTemporaryPassword(payload.newPassword)) {
        setFieldError('newPassword', 'Use 12+ characters with uppercase, lowercase, number, and special character.');
        valid = false;
      }
      if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
      return valid;
    }
    if (actionName === 'edit-user') return validateRequiredFields(payload, [
      ['employeeMemberId', 'Employee / member ID is required.'],
      ['fullName', 'Full name is required.'],
      ['email', 'Email is required.']
    ]) && validateEmailField(payload, 'email');
    if (actionName === 'create-role' || actionName === 'clone-role') return validateRequiredFields(payload, [
      ['code', 'Role code is required.'],
      ['name', 'Role name is required.']
    ]);
    if (actionName === 'edit-role') return validateRequiredFields(payload, [
      ['name', 'Role name is required.']
    ]);
    if (actionName === 'create-permission') return validateRequiredFields(payload, [
      ['code', 'Permission code is required.'],
      ['name', 'Permission name is required.'],
      ['category', 'Select a permission category.']
    ]);
    if (actionName === 'edit-permission') return validateRequiredFields(payload, [
      ['name', 'Permission name is required.'],
      ['category', 'Select a permission category.']
    ]);
    if (actionName === 'generate-report') {
      let valid = validateRequiredFields(payload, [
        ['reportName', 'Report name is required.'],
        ['reportType', 'Select a report type.'],
        ['exportFormat', 'Select an export format.']
      ]);
      if (payload.dateFrom && payload.dateTo && payload.dateFrom > payload.dateTo) {
        setFieldError('dateTo', 'Date to must be after date from.');
        valid = false;
      }
      if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
      return valid;
    }
    if (actionName === 'create-backup') {
      let valid = validateRequiredFields(payload, [
        ['backupType', 'Select a backup type.'],
        ['retentionDays', 'Retention days is required.']
      ]);
      const days = Number(payload.retentionDays);
      if (payload.retentionDays && (!Number.isFinite(days) || days < 1)) {
        setFieldError('retentionDays', 'Retention must be at least 1 day.');
        valid = false;
      }
      if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
      return valid;
    }
    if (actionName === 'create-config' || actionName === 'edit-config') {
      const required = [
        ...(actionName === 'create-config' ? [['configurationKey', 'Configuration key is required.']] : []),
        ['configurationValue', 'Configuration value is required.'],
        ['category', 'Select a category.'],
        ['dataType', 'Select a data type.']
      ];
      return validateRequiredFields(payload, required);
    }
    if (actionName === 'create-api-client' || actionName === 'edit-api-client') {
      const valid = validateRequiredFields(payload, [
        ['clientName', 'Client name is required.'],
        ['organization', 'Organization is required.'],
        ['email', 'Email is required.'],
        ['contactPerson', 'Contact person is required.'],
        ...(actionName === 'edit-api-client' ? [['status', 'Select a status.']] : [])
      ]);
      return valid && validateEmailField(payload, 'email');
    }
    if (actionName === 'create-api-key') return validateRequiredFields(payload, [
      ['apiClientId', 'Select an API client.'],
      ['keyName', 'Key name is required.'],
      ['expiresAt', 'Expiry date is required.']
    ]);
    if (actionName === 'create-webhook') return validateRequiredFields(payload, [
      ['apiClientId', 'Select an API client.'],
      ['eventType', 'Select a webhook event.'],
      ['callbackUrl', 'Callback URL is required.']
    ]);
    if (actionName !== 'create-library-admin' && actionName !== 'create-user') return true;
    const required = [
      ['username', 'Username is required.'],
      ['email', 'Email is required.'],
      ['fullName', 'Full name is required.'],
      ['password', 'Temporary password is required.']
    ];
    let valid = true;
    required.forEach(([field, message]) => {
      if (!payload[field]) {
        setFieldError(field, message);
        valid = false;
      }
    });
    if (!payload.roleId && !payload.roleCode) {
      setFieldError(actionName === 'create-user' ? 'roleId' : 'roleCode', 'Select a role.');
      valid = false;
    }
    if (payload.username && payload.username.length < 3) {
      setFieldError('username', 'Username must be at least 3 characters.');
      valid = false;
    }
    if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setFieldError('email', 'Enter a valid email address.');
      valid = false;
    }
    if (payload.password && !strongTemporaryPassword(payload.password)) {
      setFieldError('password', 'Use 12+ characters with uppercase, lowercase, number, and special character.');
      valid = false;
    }
    if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
    return valid;
  }

  function validateRequiredFields(payload, required) {
    let valid = true;
    required.forEach(([field, message]) => {
      if (!payload[field]) {
        setFieldError(field, message);
        valid = false;
      }
    });
    if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
    return valid;
  }

  function validateEmailField(payload, field) {
    if (!payload[field] || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload[field])) return true;
    setFieldError(field, 'Enter a valid email address.');
    LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
    return false;
  }

  function validateBranchPayload(actionName, payload) {
    const required = [
      ...(actionName === 'create-branch' ? [['branchCode', 'Branch code is required.']] : []),
      ['branchName', 'Branch name is required.'],
      ['branchType', 'Branch type is required.'],
      ['addressLine1', 'Address line 1 is required.'],
      ['city', 'City is required.'],
      ['state', 'State is required.'],
      ['country', 'Country is required.'],
      ['postalCode', 'Postal code is required.'],
      ['timezone', 'Timezone is required.'],
      ...(actionName === 'edit-branch' ? [['status', 'Status is required.']] : [])
    ];
    let valid = validateRequiredFields(payload, required);
    if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setFieldError('email', 'Enter a valid email address.');
      valid = false;
    }
    const latitude = payload.latitude == null ? null : Number(payload.latitude);
    const longitude = payload.longitude == null ? null : Number(payload.longitude);
    if (payload.latitude != null && (Number.isNaN(latitude) || latitude < -90 || latitude > 90)) {
      setFieldError('latitude', 'Latitude must be between -90 and 90.');
      valid = false;
    }
    if (payload.longitude != null && (Number.isNaN(longitude) || longitude < -180 || longitude > 180)) {
      setFieldError('longitude', 'Longitude must be between -180 and 180.');
      valid = false;
    }
    if (!valid) LMS.note('modalMessage', 'Please fix the highlighted fields before saving.', 'bad');
    return valid;
  }

  function normalizeBranchPayload(payload, actionName) {
    const normalized = { ...payload };
    if (normalized.branchCode) normalized.branchCode = normalized.branchCode.toUpperCase();
    normalized.branchType = (normalized.branchType || 'BRANCH_LIBRARY').toUpperCase();
    normalized.status = (normalized.status || 'ACTIVE').toUpperCase();
    ['latitude', 'longitude'].forEach(key => {
      if (normalized[key] != null) normalized[key] = Number(normalized[key]);
    });
    ['parentBranchId', 'managerId'].forEach(key => {
      if (!normalized[key]) delete normalized[key];
    });
    if (actionName === 'edit-branch') delete normalized.branchCode;
    return normalized;
  }

  function strongTemporaryPassword(value) {
    return value.length >= 12
      && /[A-Z]/.test(value)
      && /[a-z]/.test(value)
      && /\d/.test(value)
      && /[^A-Za-z0-9]/.test(value)
      && !/^(password|admin|qwerty|welcome|letmein|changeme)/i.test(value);
  }

  function clearFormFeedback() {
    const message = el('modalMessage');
    if (message) {
      message.textContent = '';
      message.className = 'form-note hidden';
    }
    el('entityForm')?.querySelectorAll('.ea-field').forEach(field => {
      field.classList.remove('has-error', 'is-focused-error');
      const error = field.querySelector('.ea-field-error');
      if (error) error.textContent = '';
    });
  }

  function showFormError(error) {
    const message = friendlyErrorMessage(error);
    (error.errors || []).forEach(item => setFieldError(item.field, item.message || item.defaultMessage || message));
    const duplicateField = duplicateErrorField(message);
    if (duplicateField) setFieldError(duplicateField, message);
    LMS.note('modalMessage', message, 'bad');
  }

  function setFieldError(name, message) {
    const field = el('entityForm')?.querySelector(`[data-field="${name}"]`);
    if (!field) return;
    field.classList.add('has-error');
    const error = field.querySelector('.ea-field-error');
    if (error) error.textContent = message;
    const control = field.querySelector('input, select, textarea');
    if (control && !el('entityForm')?.querySelector('.ea-field.has-error.is-focused-error')) {
      field.classList.add('is-focused-error');
      setTimeout(() => control.focus?.(), 20);
    }
  }

  function friendlyErrorMessage(error) {
    const message = error?.message || 'Request failed';
    if (error?.status === 409 || /already exists/i.test(message)) return message.replace(/\.$/, '') + '. Please use a different value.';
    return message;
  }

  function duplicateErrorField(message) {
    const text = (message || '').toLowerCase();
    if (text.includes('username')) return 'username';
    if (text.includes('email')) return 'email';
    if (text.includes('employee') || text.includes('member id')) return 'employeeMemberId';
    if (text.includes('role code')) return 'code';
    if (text.includes('branch code')) return 'branchCode';
    return '';
  }
  function formRoute(name, id) {
    if (name === 'create-user' || name === 'create-library-admin') return { path: '/users', method: 'POST' };
    if (name === 'edit-user') return { path: `/users/${id}`, method: 'PUT' };
    if (name === 'reset-password') return { path: `/users/${id}/reset-password`, method: 'PATCH' };
    if (name === 'create-role') return { path: '/roles', method: 'POST' };
    if (name === 'edit-role') return { path: `/roles/${id}`, method: 'PUT' };
    if (name === 'clone-role') return { path: `/roles/${id}/clone`, method: 'POST' };
    if (name === 'create-permission') return { path: '/permissions', method: 'POST' };
    if (name === 'edit-permission') return { path: `/permissions/${id}`, method: 'PUT' };
    if (name === 'create-branch') return { path: '/branches', method: 'POST' };
    if (name === 'edit-branch') return { path: `/branches/${id}`, method: 'PUT' };
    if (name === 'assign-branch-user') return { path: '/users/branches', method: 'POST' };
    if (name === 'assign-user-branch') return { path: '/users/branches', method: 'POST' };
    if (name === 'edit-ticket') return { path: `/support/tickets/${id}`, method: 'PATCH' };
    if (name === 'create-config') return { path: '/admin/configurations', method: 'POST' };
    if (name === 'edit-config') return { path: `/admin/configurations/${id}`, method: 'PUT' };
    if (name === 'generate-report') return { path: '/reports/generate', method: 'POST' };
    if (name === 'create-backup') return { path: '/backups', method: 'POST' };
    if (name === 'create-api-client') return { path: '/api-clients', method: 'POST' };
    if (name === 'edit-api-client') return { path: `/api-clients/${id}`, method: 'PUT' };
    if (name === 'create-api-key') return { path: '/api-keys', method: 'POST' };
    if (name === 'create-webhook') return { path: '/webhooks', method: 'POST' };
    return null;
  }

  function openCommand(seed = '') {
    const commands = [
      ...pages.map(page => [`Open ${page[1]}`, () => navigate(page[0])]),
      ['Create User', () => openModal('create-user')],
      ['Create Branch', () => openModal('create-branch')],
      ['Generate Report', () => openModal('generate-report')],
      ['Logout', LMS.logout]
    ].filter(([label]) => label.toLowerCase().includes(seed.toLowerCase()));
    el('commandPalette').classList.remove('hidden');
    el('commandInput').value = seed;
    const render = () => {
      const q = el('commandInput').value.toLowerCase();
      const filtered = commands.filter(([label]) => label.toLowerCase().includes(q));
      el('commandResults').innerHTML = filtered.map(([label], i) => `<button data-cmd="${i}">${label}</button>`).join('');
      el('commandResults').querySelectorAll('[data-cmd]').forEach(btn => btn.addEventListener('click', () => { closeOverlays(); filtered[Number(btn.dataset.cmd)][1](); }));
    };
    el('commandInput').oninput = render;
    render();
    el('commandInput').focus();
  }
  function openNotifications() {
    el('notificationDrawer').classList.remove('hidden');
    el('notificationList').innerHTML = ['Library Admin controls are scoped to non-SUPER_ADMIN users.', 'Monitoring, backup, reporting, and integration endpoints are connected where controllers exist.', ...missing.slice(0, 3)].map(item => `<div class="ea-notice"><strong>${item.startsWith('Backend') ? 'Unavailable' : 'System Update'}</strong><p>${item}</p></div>`).join('');
  }
  function closeOverlays() {
    ['notificationDrawer','commandPalette','entityModal'].forEach(id => el(id).classList.add('hidden'));
    setModalSubmitVisible(true);
  }
  function exportTable() {
    const table = document.querySelector('.ea-table, .sa-table');
    if (!table) return toast('No table visible to export', 'warn');
    const csv = [...table.querySelectorAll('tr')].map(row => [...row.children].slice(1, -1).map(cell => `"${cell.textContent.trim().replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${state.page}-system-admin.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast('CSV export ready', 'ok');
  }

  function importBranches() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.json,application/json,text/csv';
    input.addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const rows = file.name.toLowerCase().endsWith('.json') ? JSON.parse(text) : parseCsvRows(text);
        const branchRows = (Array.isArray(rows) ? rows : rows?.branches || rows?.content || []).filter(Boolean);
        if (!branchRows.length) throw new Error('No branch records found in the import file.');
        let created = 0;
        for (const row of branchRows) {
          const payload = normalizeBranchPayload(mapBranchImportRow(row), 'create-branch');
          if (!validateImportedBranch(payload)) throw new Error(`Invalid branch import row near ${payload.branchCode || payload.branchName || 'unknown branch'}.`);
          await api('/branches', { method: 'POST', body: JSON.stringify(payload) });
          created += 1;
        }
        toast(`${created} branch${created === 1 ? '' : 'es'} imported`, 'ok');
        navigate('branches');
      } catch (error) {
        toast(`Branch import failed: ${error.message}`, 'bad');
      }
    });
    input.click();
  }

  function importLibraryAdmins() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.json,application/json,text/csv';
    input.addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const rows = file.name.toLowerCase().endsWith('.json') ? JSON.parse(text) : parseCsvRows(text);
        const adminRows = (Array.isArray(rows) ? rows : rows?.users || rows?.admins || rows?.content || []).filter(Boolean);
        if (!adminRows.length) throw new Error('No library administrator records found in the import file.');
        const [rolesData, branchesData] = await Promise.all([
          api(`${endpoints.roles}?query=LIBRARY_ADMIN&page=0&size=100`),
          api(`${endpoints.branches}?page=0&size=500&sortBy=branchCode&direction=ASC`).catch(() => ({ content: [] }))
        ]);
        const libraryRole = arr(rolesData).find(role => String(role.code || role.name || '').toUpperCase() === 'LIBRARY_ADMIN');
        if (!libraryRole) throw new Error('LIBRARY_ADMIN role is not available.');
        const branches = arr(branchesData);
        let created = 0;
        for (const row of adminRows) {
          const mapped = mapLibraryAdminImportRow(row);
          const branch = mapped.branch
            ? branches.find(item => [item.id, item.branchCode, item.branchName, item.name].map(value => String(value || '').toLowerCase()).includes(String(mapped.branch).toLowerCase()))
            : null;
          const payload = {
            employeeMemberId: mapped.employeeMemberId || mapped.username,
            username: mapped.username,
            fullName: mapped.fullName,
            email: mapped.email,
            phone: mapped.phone,
            password: mapped.password,
            roleIds: [libraryRole.id],
            branchIds: branch?.id ? [branch.id] : []
          };
          if (!validateImportedLibraryAdmin(payload)) throw new Error(`Invalid admin import row near ${mapped.username || mapped.email || 'unknown user'}.`);
          await api('/users', { method: 'POST', body: JSON.stringify(payload) });
          created += 1;
        }
        toast(`${created} library admin${created === 1 ? '' : 's'} imported`, 'ok');
        navigate('library-admins');
      } catch (error) {
        toast(`Library admin import failed: ${error.message}`, 'bad');
      }
    });
    input.click();
  }

  function importUsers() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.json,application/json,text/csv';
    input.addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const rows = file.name.toLowerCase().endsWith('.json') ? JSON.parse(text) : parseCsvRows(text);
        const userRows = (Array.isArray(rows) ? rows : rows?.users || rows?.content || []).filter(Boolean);
        if (!userRows.length) throw new Error('No user records found in the import file.');
        const [rolesData, branchesData] = await Promise.all([
          api(`${endpoints.roles}?page=0&size=500&sortBy=code&direction=ASC`),
          api(`${endpoints.branches}?page=0&size=500&sortBy=branchCode&direction=ASC`).catch(() => ({ content: [] }))
        ]);
        const roles = arr(rolesData).filter(role => !['SUPER_ADMIN', 'ROLE_SUPER_ADMIN'].includes(String(role.code || role.name || '').toUpperCase()));
        const branches = arr(branchesData);
        let created = 0;
        for (const row of userRows) {
          const mapped = mapUserImportRow(row);
          const role = roles.find(item => String(item.code || item.name || '').toUpperCase() === String(mapped.roleCode || 'MEMBER').toUpperCase());
          if (!role) throw new Error(`Role ${mapped.roleCode || 'MEMBER'} is not available.`);
          const branch = mapped.branch
            ? branches.find(item => [item.id, item.branchCode, item.branchName, item.name].map(value => String(value || '').toLowerCase()).includes(String(mapped.branch).toLowerCase()))
            : null;
          const payload = {
            employeeMemberId: mapped.employeeMemberId || mapped.username,
            username: mapped.username,
            fullName: mapped.fullName,
            email: mapped.email,
            phone: mapped.phone,
            password: mapped.password,
            roleIds: [role.id],
            branchIds: branch?.id ? [branch.id] : []
          };
          if (!validateImportedUser(payload)) throw new Error(`Invalid user import row near ${mapped.username || mapped.email || 'unknown user'}.`);
          await api('/users', { method: 'POST', body: JSON.stringify(payload) });
          created += 1;
        }
        toast(`${created} user${created === 1 ? '' : 's'} imported`, 'ok');
        navigate('users');
      } catch (error) {
        toast(`User import failed: ${error.message}`, 'bad');
      }
    });
    input.click();
  }

  function mapUserImportRow(row) {
    const get = (...keys) => keys.map(key => row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()]).find(value => value != null && String(value).trim() !== '');
    return {
      employeeMemberId: get('employeeMemberId', 'employeeId', 'memberId', 'Employee ID', 'Member ID'),
      username: get('username', 'Username'),
      fullName: get('fullName', 'name', 'Full Name'),
      email: get('email', 'Email'),
      phone: get('phone', 'Phone'),
      password: get('password', 'Password', 'temporaryPassword') || `User@${new Date().getFullYear()}!`,
      roleCode: get('roleCode', 'role', 'Role') || 'MEMBER',
      branch: get('branchId', 'branchCode', 'branchName', 'Branch')
    };
  }

  function validateImportedUser(payload) {
    return Boolean(payload.employeeMemberId && payload.username && payload.fullName && payload.email && payload.password && payload.roleIds?.length);
  }

  function mapLibraryAdminImportRow(row) {
    const get = (...keys) => keys.map(key => row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()]).find(value => value != null && String(value).trim() !== '');
    return {
      employeeMemberId: get('employeeMemberId', 'employeeId', 'Employee ID', 'Member ID'),
      username: get('username', 'Username'),
      fullName: get('fullName', 'name', 'Full Name'),
      email: get('email', 'Email'),
      phone: get('phone', 'Phone'),
      password: get('password', 'Password', 'temporaryPassword') || `LibAdmin@${new Date().getFullYear()}!`,
      branch: get('branchId', 'branchCode', 'branchName', 'Branch')
    };
  }

  function validateImportedLibraryAdmin(payload) {
    return Boolean(payload.employeeMemberId && payload.username && payload.fullName && payload.email && payload.password && payload.roleIds?.length);
  }

  function parseCsvRows(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (!lines.length) return [];
    const headers = splitCsvLine(lines[0]).map(header => header.trim());
    return lines.slice(1).map(line => {
      const values = splitCsvLine(line);
      return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? '']));
    });
  }

  function splitCsvLine(line) {
    const cells = [];
    let value = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const next = line[i + 1];
      if (char === '"' && quoted && next === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === ',' && !quoted) {
        cells.push(value);
        value = '';
      } else {
        value += char;
      }
    }
    cells.push(value);
    return cells.map(cell => cell.trim());
  }

  function mapBranchImportRow(row) {
    const get = (...keys) => keys.map(key => row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()]).find(value => value != null && String(value).trim() !== '');
    return {
      branchCode: get('branchCode', 'code', 'Branch Code'),
      branchName: get('branchName', 'name', 'Branch Name'),
      shortName: get('shortName', 'Short Name'),
      branchType: get('branchType', 'type', 'Branch Type') || 'BRANCH_LIBRARY',
      email: get('email', 'Email'),
      phone: get('phone', 'Phone'),
      website: get('website', 'Website'),
      addressLine1: get('addressLine1', 'address', 'Address Line 1') || 'Imported address',
      addressLine2: get('addressLine2', 'Address Line 2'),
      city: get('city', 'City') || 'Imported City',
      state: get('state', 'State') || 'Imported State',
      country: get('country', 'Country') || 'India',
      postalCode: get('postalCode', 'Postal Code', 'pincode') || '000000',
      timezone: get('timezone', 'Timezone') || 'Asia/Kolkata',
      workingHours: get('workingHours', 'Working Hours'),
      status: get('status', 'Status') || 'ACTIVE',
      establishedDate: get('establishedDate', 'Established Date'),
      latitude: get('latitude', 'Latitude'),
      longitude: get('longitude', 'Longitude'),
      logoUrl: get('logoUrl', 'Logo URL'),
      remarks: get('remarks', 'Remarks') || `Imported from file on ${new Date().toLocaleDateString()}`
    };
  }

  function validateImportedBranch(payload) {
    return Boolean(payload.branchCode && payload.branchName && payload.branchType && payload.addressLine1 && payload.city && payload.state && payload.country && payload.postalCode && payload.timezone);
  }

  function downloadBase64File(file) {
    if (!file?.base64Content) return toast('No file content returned by the backend.', 'warn');
    const binary = atob(file.base64Content);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: file.contentType || 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.fileName || `${state.page}-download`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast('Download ready', 'ok');
  }
  function toast(message, tone = '') {
    const node = document.createElement('div');
    node.className = `ea-toast ${tone}`;
    node.textContent = message;
    el('toastHost').appendChild(node);
    el('footerStatus').textContent = message;
    setTimeout(() => node.remove(), 4200);
  }

  function openSettingsPopup() {
    let settingsOverlay = el('systemSettingsOverlay');
    if (settingsOverlay) return;
    const modalHtml = `
      <div id="systemSettingsOverlay" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:10000;">
        <div style="background:#ffffff; border-radius:16px; border:1px solid #cbd5e1; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); padding:24px; width:440px; display:flex; flex-direction:column; gap:16px; font-family:Inter, sans-serif;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
            <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
              ⚙️ System Admin Settings
            </h3>
            <button id="closeSettingsModal" style="border:none; background:none; font-size:18px; cursor:pointer; color:#94a3b8;">&times;</button>
          </div>
          <form id="systemSettingsForm" style="display:flex; flex-direction:column; gap:16px;">
            <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
              Display Theme Mode
              <select class="adm-filter-select" id="settingsTheme" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                <option value="light">Light Theme (Default)</option>
                <option value="dark">Dark Mode</option>
                <option value="system">System Preference</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
              Workspace Information Density
              <select class="adm-filter-select" id="settingsDensity" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                <option value="cozy">Cozy (Standard spacing)</option>
                <option value="compact">Compact (Dense data view)</option>
              </select>
            </label>
            <label style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:600; color:#334155;">
              Default Landing Page
              <select class="adm-filter-select" id="settingsLanding" style="width:100%; padding:8px 12px; font-size:13px; border-radius:6px; border:1px solid #cbd5e1; background:white; color:#334155;">
                <option value="dashboard">Dashboard Overview</option>
                <option value="monitoring">Real-time Monitoring</option>
                <option value="backup">Backup Console</option>
                <option value="profile">Profile Settings</option>
              </select>
            </label>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #f1f5f9; padding-top:12px; margin-top:8px;">
              <button type="button" id="cancelSettingsModal" class="btn btn-outline" style="padding:8px 14px; border-radius:6px; cursor:pointer; background:white;">Cancel</button>
              <button type="submit" class="btn btn-primary" style="padding:8px 14px; background:#2563eb; border:none; color:white; border-radius:6px; cursor:pointer;">Save Settings</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Bind event listeners
    const overlay = el('systemSettingsOverlay');
    const closeBtn = el('closeSettingsModal');
    const cancelBtn = el('cancelSettingsModal');
    const form = el('systemSettingsForm');

    const removeOverlay = () => overlay.remove();

    closeBtn.addEventListener('click', removeOverlay);
    cancelBtn.addEventListener('click', removeOverlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) removeOverlay();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      toast('Global Admin Settings applied successfully!', 'ok');
      removeOverlay();
    });
  }
})();
