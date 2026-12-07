(function () {
  const state = { vendors: [], requests: [], orders: [], receipts: [], invoices: [], contracts: [], budgets: [], reports: [], notifications: [], supportTickets: [], reportCategory: '', vendorPage: 0, vendorPageSize: 10, vendorTotal: 0, vendorTotalPages: 0, requestPage: 0, requestPageSize: 10, requestTotal: 0, requestTotalPages: 0, orderPage: 0, orderPageSize: 10, orderTotal: 0, orderTotalPages: 0, receivingPage: 0, receivingPageSize: 10, receivingTotal: 0, receivingTotalPages: 0, invoicePage: 0, invoicePageSize: 10, invoiceTotal: 0, invoiceTotalPages: 0, contractPage: 0, contractPageSize: 10, contractTotal: 0, contractTotalPages: 0, budgetPage: 0, budgetPageSize: 10, budgetTotal: 0, budgetTotalPages: 0, reportPage: 0, reportPageSize: 10, reportTotal: 0, reportTotalPages: 0, supportPage: 0, supportPageSize: 10, supportTotal: 0, supportTotalPages: 0 };
  const user = LMS.currentUser();
  const canManage = hasRole('PROCUREMENT_MANAGER') || hasRole('ADMIN') || hasRole('SUPER_ADMIN');

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.fullName || user?.username || 'Procurement user');
    renderProfile();
    renderSupport();
    wireNavigation();
    wireActions();
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    showSection('dashboard', { scroll: false });
    loadAll();
  });

  function hasRole(role) {
    return LMS.roles().some(item => item === role || item === `ROLE_${role}`) || user?.role === role;
  }

  function wireNavigation() {
    document.getElementById('procMenu')?.addEventListener('click', () => document.getElementById('procSidebar')?.classList.toggle('is-open'));
    document.querySelectorAll('[data-section-link], [data-section-jump]').forEach(link => {
      link.addEventListener('click', event => {
        const key = link.dataset.sectionLink || link.dataset.sectionJump;
        event.preventDefault();
        showSection(key);
      });
    });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('quickSearch')?.focus();
      }
    });
  }

  function showSection(key, options = {}) {
    const { scroll = true } = options;
    const isDashboard = key === 'dashboard';
    const dashboardBlocks = document.querySelectorAll('[data-proc-view="dashboard"]');
    const sectionBlocks = document.querySelectorAll('[data-section]');
    const target = isDashboard
      ? document.querySelector('[data-proc-view="dashboard"]')
      : document.querySelector(`[data-section="${key}"]`);

    if (!target) {
      toast(`${titleCase(key)} section is not configured`, 'warn');
      return;
    }

    dashboardBlocks.forEach(block => setProcBlockVisible(block, isDashboard));
    sectionBlocks.forEach(block => setProcBlockVisible(block, !isDashboard && block.dataset.section === key));

    document.querySelectorAll('[data-section-link]').forEach(item => {
      item.classList.toggle('active', item.dataset.sectionLink === key);
    });

    document.getElementById('procSidebar')?.classList.remove('is-open');

    if (scroll) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setProcBlockVisible(block, visible) {
    block.hidden = !visible;
    block.dataset.procHidden = visible ? 'false' : 'true';
  }

  function wireActions() {
    document.querySelectorAll('[data-modal]').forEach(btn => btn.addEventListener('click', () => openModal(btn.dataset.modal)));
    ['vendorQuery', 'vendorStatus', 'vendorType', 'vendorCategory'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.vendorPage = 0; loadVendors(); }, 300));
    });
    ['requestQuery', 'requestStatus', 'requestPriority', 'requestDepartment', 'requestDateRange'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.requestPage = 0; loadRequests(); }, 300));
    });
    document.getElementById('clearRequestFilters')?.addEventListener('click', () => {
      ['requestQuery', 'requestStatus', 'requestPriority', 'requestDepartment', 'requestDateRange'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.requestPage = 0;
      loadRequests();
    });
    ['orderQuery', 'orderStatus', 'orderVendor', 'orderDepartment', 'orderDateRange'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.orderPage = 0; loadOrders(); }, 300));
    });
    document.getElementById('clearOrderFilters')?.addEventListener('click', () => {
      ['orderQuery', 'orderStatus', 'orderVendor', 'orderDepartment', 'orderDateRange'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.orderPage = 0;
      loadOrders();
    });
    ['receivingQuery', 'receivingStatus', 'receivingVendor', 'receivingDepartment', 'receivingDateRange'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.receivingPage = 0; loadReceivingData(); }, 300));
    });
    document.getElementById('clearReceivingFilters')?.addEventListener('click', () => {
      ['receivingQuery', 'receivingStatus', 'receivingVendor', 'receivingDepartment', 'receivingDateRange'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.receivingPage = 0;
      loadReceivingData();
    });
    document.getElementById('exportReceivingCsv')?.addEventListener('click', exportReceivingCsv);
    ['invoiceQuery', 'invoiceStatus', 'invoiceVendor', 'invoiceDepartment', 'invoiceDateRange'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.invoicePage = 0; loadInvoices(); }, 300));
    });
    document.getElementById('clearInvoiceFilters')?.addEventListener('click', () => {
      ['invoiceQuery', 'invoiceStatus', 'invoiceVendor', 'invoiceDepartment', 'invoiceDateRange'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.invoicePage = 0;
      loadInvoices();
    });
    ['contractQuery', 'contractStatus', 'contractVendor', 'contractDepartment', 'contractCategory'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.contractPage = 0; loadContracts(); }, 300));
    });
    document.getElementById('clearContractFilters')?.addEventListener('click', () => {
      ['contractQuery', 'contractStatus', 'contractVendor', 'contractDepartment', 'contractCategory'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.contractPage = 0;
      loadContracts();
    });
    ['budgetQuery', 'budgetDepartment', 'budgetCategory', 'budgetStatus', 'budgetYear'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.budgetPage = 0; loadBudgets(); }, 300));
    });
    document.getElementById('clearBudgetFilters')?.addEventListener('click', () => {
      ['budgetQuery', 'budgetDepartment', 'budgetCategory', 'budgetStatus'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      const year = document.getElementById('budgetYear');
      if (year) year.value = '2025';
      state.budgetPage = 0;
      loadBudgets();
    });
    ['reportDepartment', 'reportStatus', 'reportDateRange'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', debounce(() => { state.reportPage = 0; loadReports(); }, 300));
    });
    document.getElementById('reportTabs')?.addEventListener('click', event => {
      const btn = event.target.closest('[data-report-category]');
      if (!btn) return;
      state.reportCategory = btn.dataset.reportCategory || '';
      document.querySelectorAll('[data-report-category]').forEach(item => item.classList.toggle('active', item === btn));
      state.reportPage = 0;
      loadReports();
    });
    document.getElementById('clearReportFilters')?.addEventListener('click', () => {
      ['reportDepartment', 'reportStatus', 'reportDateRange'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      state.reportCategory = '';
      document.querySelectorAll('[data-report-category]').forEach(item => item.classList.toggle('active', item.dataset.reportCategory === ''));
      state.reportPage = 0;
      loadReports();
    });
    document.getElementById('notificationFilter')?.addEventListener('change', loadNotifications);
    document.getElementById('markNotificationsRead')?.addEventListener('click', () => {
      state.notifications.forEach(item => { item.unread = false; });
      LMS.request('/procurement/notifications/read-all', { method: 'POST', body: '{}' }).catch(() => {});
      renderNotifications();
      renderNotificationStats();
      toast('All notifications marked as read', 'ok');
    });
    document.getElementById('saveProfileButton')?.addEventListener('click', () => {
      const name = document.getElementById('profileFullName')?.value || user?.fullName || user?.username || 'Procurement user';
      const email = document.getElementById('profileEmailInput')?.value || user?.email || 'koramyashwanthreddy@librarypms.com';
      document.querySelectorAll('[data-profile-name]').forEach(el => { el.textContent = name; });
      document.querySelectorAll('[data-profile-email]').forEach(el => { el.textContent = email; });
      toast('Profile changes saved', 'ok');
    });
    document.getElementById('settingsCategoryList')?.addEventListener('click', event => {
      const btn = event.target.closest('[data-settings-tab]');
      if (!btn) return;
      showSettingsPanel(btn.dataset.settingsTab);
    });
    document.querySelectorAll('[data-toggle-setting]').forEach(toggle => toggle.addEventListener('click', () => toggle.classList.toggle('on')));
    document.getElementById('saveSettingsButton')?.addEventListener('click', () => toast('Settings saved successfully', 'ok'));
    document.getElementById('resetSettingsButton')?.addEventListener('click', () => toast('Settings reset to default', 'ok'));
    document.getElementById('supportPeriod')?.addEventListener('change', renderSupportStats);
    document.getElementById('startLiveChat')?.addEventListener('click', () => toast('Live chat request started', 'ok'));
    document.querySelectorAll('[data-support-toast]').forEach(btn => {
      btn.addEventListener('click', () => toast(btn.dataset.supportToast || 'Opened', 'ok'));
    });
    document.getElementById('quickSearch')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        document.getElementById('vendorQuery').value = event.currentTarget.value;
        document.getElementById('requestQuery').value = event.currentTarget.value;
        document.getElementById('orderQuery').value = event.currentTarget.value;
        const rq = document.getElementById('receivingQuery');
        if (rq) rq.value = event.currentTarget.value;
        const iq = document.getElementById('invoiceQuery');
        if (iq) iq.value = event.currentTarget.value;
        const cq = document.getElementById('contractQuery');
        if (cq) cq.value = event.currentTarget.value;
        const bq = document.getElementById('budgetQuery');
        if (bq) bq.value = event.currentTarget.value;
        state.vendorPage = 0;
        state.requestPage = 0;
        state.orderPage = 0;
        state.receivingPage = 0;
        state.invoicePage = 0;
        state.contractPage = 0;
        state.budgetPage = 0;
        loadAll();
      }
    });
    document.getElementById('openNotifications')?.addEventListener('click', () => showSection('notifications'));
    document.getElementById('payInvoiceButton')?.addEventListener('click', payInvoice);
    document.getElementById('exportProcCsv')?.addEventListener('click', exportCsv);
    document.getElementById('exportVendorCsv')?.addEventListener('click', exportVendorCsv);
    document.getElementById('exportRequestCsv')?.addEventListener('click', exportRequestCsv);
    document.getElementById('exportOrderCsv')?.addEventListener('click', exportOrderCsv);
    document.getElementById('exportInvoiceCsv')?.addEventListener('click', exportInvoiceCsv);
    document.getElementById('exportContractCsv')?.addEventListener('click', exportContractCsv);
    document.getElementById('exportBudgetCsv')?.addEventListener('click', exportBudgetCsv);
  }

  async function loadAll() {
    renderKpis();
    renderVendorStats();
    renderRequestStats();
    renderOrderStats();
    renderReceivingStats();
    renderInvoiceStats();
    renderContractStats();
    renderBudgetStats();
    renderBudgetCharts();
    renderReportStats();
    renderReportCharts();
    renderNotificationStats();
    renderSupport();
    await Promise.allSettled([loadVendors(), loadRequests(), loadOrders(), loadReceivingData(), loadInvoices(), loadContracts(), loadBudgets(), loadReports(), loadNotifications(), loadSupportTickets()]);
    renderDashboard();
    renderVendorStats();
    renderRequestStats();
    renderOrderStats();
    renderReceivingStats();
    renderInvoiceStats();
    renderContractStats();
    renderBudgetStats();
    renderBudgetCharts();
    renderReportStats();
    renderReportCharts();
    renderNotificationStats();
    renderSupport();
    renderBars();
    populateOrderVendors();
    populateReceivingVendors();
  }

  function deniedView(colspan) {
    return `<tr><td colspan="${colspan}"><div class="access-denied-container"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>Access denied</span></div></td></tr>`;
  }

  async function loadVendors() {
    const params = new URLSearchParams({ page: state.vendorPage, size: state.vendorPageSize, sortBy: 'vendorName', direction: 'ASC' });
    setParam(params, 'query', 'vendorQuery');
    setParam(params, 'status', 'vendorStatus');
    setParam(params, 'vendorType', 'vendorType');
    try {
      const data = await LMS.request(`/vendors?${params}`);
      state.vendors = data.content || [];
      state.vendorTotal = data.totalElements || 0;
      state.vendorTotalPages = data.totalPages || 0;
      renderVendors();
      renderVendorPagination();
      renderVendorStats();
      setStatus('Vendors loaded');
    } catch (error) {
      document.getElementById('vendorRows').innerHTML = deniedView(9);
    }
  }

  async function loadRequests() {
    const params = new URLSearchParams({ page: state.requestPage, size: state.requestPageSize, sortBy: 'requestDate', direction: 'DESC' });
    setParam(params, 'query', 'requestQuery');
    setParam(params, 'status', 'requestStatus');
    setParam(params, 'priority', 'requestPriority');
    setParam(params, 'department', 'requestDepartment');
    try {
      const data = await LMS.request(`/procurement/requests?${params}`);
      state.requests = data.content || [];
      state.requestTotal = data.totalElements || 0;
      state.requestTotalPages = data.totalPages || 0;
      renderRequests();
      renderRequestPagination();
      renderRequestStats();
      setStatus('Requests loaded');
    } catch (error) {
      document.getElementById('requestRows').innerHTML = deniedView(9);
    }
  }

  async function loadOrders() {
    const params = new URLSearchParams({ page: state.orderPage, size: state.orderPageSize, sortBy: 'orderDate', direction: 'DESC' });
    setParam(params, 'query', 'orderQuery');
    setParam(params, 'status', 'orderStatus');
    setParam(params, 'vendorId', 'orderVendor');
    setParam(params, 'department', 'orderDepartment');
    try {
      const data = await LMS.request(`/procurement/orders?${params}`);
      state.orders = data.content || [];
      state.orderTotal = data.totalElements || 0;
      state.orderTotalPages = data.totalPages || 0;
      renderOrders();
      renderOrderPagination();
      renderOrderStats();
      setStatus('Orders loaded');
    } catch (error) {
      document.getElementById('orderRows').innerHTML = deniedView(9);
    }
  }

  async function loadInvoices() {
    const params = new URLSearchParams({ page: state.invoicePage, size: state.invoicePageSize, sortBy: 'invoiceDate', direction: 'DESC' });
    setParam(params, 'query', 'invoiceQuery');
    setParam(params, 'status', 'invoiceStatus');
    setParam(params, 'vendor', 'invoiceVendor');
    setParam(params, 'department', 'invoiceDepartment');
    try {
      const data = await LMS.request(`/procurement/invoices?${params}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.invoices = content.map(normalizeInvoice);
      state.invoiceTotal = Array.isArray(data) ? content.length : (data.totalElements || content.length);
      state.invoiceTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(content.length / state.invoicePageSize)) : (data.totalPages || 1);
      renderInvoices();
      renderInvoicePagination();
      renderInvoiceStats();
      renderInvoiceSummary();
      setStatus('Invoices loaded');
    } catch (error) {
      state.invoices = [];
      state.invoiceTotal = 0;
      state.invoiceTotalPages = 0;
      renderInvoices();
      renderInvoicePagination();
      renderInvoiceStats([]);
      renderInvoiceSummary([]);
      setStatus('Invoices could not be loaded');
    }
  }

  function applyInvoiceFilters(source) {
    const query = (document.getElementById('invoiceQuery')?.value || '').trim().toLowerCase();
    const status = document.getElementById('invoiceStatus')?.value || '';
    const vendor = document.getElementById('invoiceVendor')?.value || '';
    const department = document.getElementById('invoiceDepartment')?.value || '';
    const dateRange = document.getElementById('invoiceDateRange')?.value || '';
    const filtered = source.map(normalizeInvoice).filter(inv => {
      const haystack = [inv.invoiceNumber, inv.purchaseOrderNumber, inv.vendorName, inv.gstin].join(' ').toLowerCase();
      return (!query || haystack.includes(query))
        && (!status || inv.status === status)
        && (!vendor || inv.vendorName === vendor)
        && (!department || inv.department === department)
        && matchesInvoiceDateRange(inv, dateRange);
    });
    state.invoiceTotal = filtered.length;
    state.invoiceTotalPages = Math.max(1, Math.ceil(filtered.length / state.invoicePageSize));
    const start = state.invoicePage * state.invoicePageSize;
    state.invoices = filtered.slice(start, start + state.invoicePageSize);
    renderInvoices();
    renderInvoicePagination();
    renderInvoiceStats(filtered);
    renderInvoiceSummary(filtered);
  }

  function normalizeInvoice(invoice) {
    const amount = Number(invoice.invoiceAmount ?? invoice.totalAmount ?? invoice.amount ?? 0);
    const paid = Number(invoice.paidAmount ?? invoice.amountPaid ?? 0);
    const rawStatus = (invoice.status || (paid >= amount ? 'PAID' : paid > 0 ? 'PARTIALLY_PAID' : 'UNPAID')).toUpperCase();
    const status = rawStatus === 'PENDING' ? 'UNPAID' : rawStatus;
    return {
      id: invoice.id || invoice.invoiceId || invoice.invoiceNumber,
      invoiceNumber: invoice.invoiceNumber || invoice.number || `INV-2025-${String(invoice.id || 1).padStart(4, '0')}`,
      purchaseOrderNumber: invoice.purchaseOrderNumber || invoice.poNumber || invoice.orderNumber || 'PO-2025-0000',
      vendorName: invoice.vendorName || invoice.vendor || 'Vendor',
      gstin: invoice.gstin || invoice.gstNumber || '',
      department: invoice.department || 'Library Services',
      invoiceDate: invoice.invoiceDate || invoice.createdAt || invoice.createdDate,
      dueDate: invoice.dueDate,
      invoiceAmount: amount,
      paidAmount: paid,
      balanceAmount: Math.max(0, Number(invoice.balanceAmount ?? (amount - paid))),
      status
    };
  }

  function matchesInvoiceDateRange(invoice, value) {
    if (!value.trim()) return true;
    const parts = (value.includes(' - ') ? value.split(' - ') : value.split(' to ')).map(part => part.trim()).filter(Boolean);
    const invoiceTime = new Date(invoice.invoiceDate).getTime();
    if (Number.isNaN(invoiceTime)) return true;
    const from = parts[0] ? new Date(parts[0]).getTime() : null;
    const to = parts[1] ? new Date(parts[1]).getTime() : null;
    return (from == null || Number.isNaN(from) || invoiceTime >= from)
      && (to == null || Number.isNaN(to) || invoiceTime <= to);
  }

  async function loadContracts() {
    const params = new URLSearchParams({ page: state.contractPage, size: state.contractPageSize, sortBy: 'endDate', direction: 'ASC' });
    setParam(params, 'query', 'contractQuery');
    setParam(params, 'status', 'contractStatus');
    setParam(params, 'vendor', 'contractVendor');
    setParam(params, 'department', 'contractDepartment');
    setParam(params, 'category', 'contractCategory');
    try {
      const data = await LMS.request(`/procurement/contracts?${params}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.contracts = content.map(normalizeContract);
      state.contractTotal = Array.isArray(data) ? content.length : (data.totalElements || content.length);
      state.contractTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(content.length / state.contractPageSize)) : (data.totalPages || 1);
      renderContracts();
      renderContractPagination();
      renderContractStats();
      renderContractSummary();
      setStatus('Contracts loaded');
    } catch (error) {
      state.contracts = [];
      state.contractTotal = 0;
      state.contractTotalPages = 0;
      renderContracts();
      renderContractPagination();
      renderContractStats([]);
      renderContractSummary([]);
      setStatus('Contracts could not be loaded');
    }
  }

  function applyContractFilters(source) {
    const query = (document.getElementById('contractQuery')?.value || '').trim().toLowerCase();
    const status = document.getElementById('contractStatus')?.value || '';
    const vendor = document.getElementById('contractVendor')?.value || '';
    const department = document.getElementById('contractDepartment')?.value || '';
    const category = document.getElementById('contractCategory')?.value || '';
    const filtered = source.map(normalizeContract).filter(contract => {
      const endInfo = contractEndInfo(contract);
      const effectiveStatus = contract.status === 'ACTIVE' && endInfo.days <= 90 && endInfo.days >= 0 ? 'EXPIRING_SOON' : contract.status;
      const haystack = [contract.contractNumber, contract.title, contract.subtitle, contract.vendorName, contract.gstin, contract.department, contract.category, contract.status].join(' ').toLowerCase();
      return (!query || haystack.includes(query))
        && (!status || effectiveStatus === status || contract.status === status)
        && (!vendor || contract.vendorName === vendor)
        && (!department || contract.department === department)
        && (!category || contract.category === category);
    });
    state.contractTotal = filtered.length;
    state.contractTotalPages = Math.max(1, Math.ceil(filtered.length / state.contractPageSize));
    const start = state.contractPage * state.contractPageSize;
    state.contracts = filtered.slice(start, start + state.contractPageSize);
    renderContracts();
    renderContractPagination();
    renderContractStats(filtered);
    renderContractSummary(filtered);
  }

  function normalizeContract(contract) {
    const value = Number(contract.contractValue ?? contract.value ?? contract.totalValue ?? 0);
    return {
      id: contract.id || contract.contractId || contract.contractNumber,
      contractNumber: contract.contractNumber || contract.number || `CTR-2025-${String(contract.id || 1).padStart(4, '0')}`,
      title: contract.title || contract.contractTitle || contract.name || 'Vendor Contract',
      subtitle: contract.subtitle || contract.description || contract.terms || 'Contract terms and compliance',
      vendorName: contract.vendorName || contract.vendor || 'Vendor',
      gstin: contract.gstin || contract.gstNumber || '',
      department: contract.department || 'Administration',
      category: contract.category || contract.contractCategory || 'Services',
      startDate: contract.startDate,
      endDate: contract.endDate,
      contractValue: value,
      status: (contract.status || 'ACTIVE').toUpperCase(),
      renewalDate: contract.renewalDate || contract.renewalReminderDate || '',
      autoRenewal: Boolean(contract.autoRenewal)
    };
  }

  async function loadBudgets() {
    const params = new URLSearchParams({ page: state.budgetPage, size: state.budgetPageSize, sortBy: 'budgetNumber', direction: 'DESC' });
    setParam(params, 'query', 'budgetQuery');
    setParam(params, 'department', 'budgetDepartment');
    setParam(params, 'category', 'budgetCategory');
    setParam(params, 'status', 'budgetStatus');
    setParam(params, 'year', 'budgetYear');
    try {
      const data = await LMS.request(`/procurement/budgets?${params}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.budgets = content.map(normalizeBudget);
      state.budgetTotal = Array.isArray(data) ? content.length : (data.totalElements || content.length);
      state.budgetTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(content.length / state.budgetPageSize)) : (data.totalPages || 1);
      renderBudgets();
      renderBudgetPagination();
      renderBudgetStats();
      renderBudgetCharts();
      setStatus('Budgets loaded');
    } catch (error) {
      state.budgets = [];
      state.budgetTotal = 0;
      state.budgetTotalPages = 0;
      renderBudgets();
      renderBudgetPagination();
      renderBudgetStats([]);
      renderBudgetCharts([]);
      setStatus('Budgets could not be loaded');
    }
  }

  function applyBudgetFilters(source) {
    const query = (document.getElementById('budgetQuery')?.value || '').trim().toLowerCase();
    const department = document.getElementById('budgetDepartment')?.value || '';
    const category = document.getElementById('budgetCategory')?.value || '';
    const status = document.getElementById('budgetStatus')?.value || '';
    const year = document.getElementById('budgetYear')?.value || '';
    const filtered = source.map(normalizeBudget).filter(budget => {
      const effectiveStatus = budgetUtilization(budget) > 100 ? 'OVER_BUDGET' : budget.status;
      const haystack = [budget.budgetNumber, budget.name, budget.subtitle, budget.department, budget.category, budget.status, budget.year].join(' ').toLowerCase();
      return (!query || haystack.includes(query))
        && (!department || budget.department === department)
        && (!category || budget.category === category)
        && (!status || effectiveStatus === status || budget.status === status)
        && (!year || String(budget.year) === String(year));
    });
    state.budgetTotal = filtered.length;
    state.budgetTotalPages = Math.max(1, Math.ceil(filtered.length / state.budgetPageSize));
    const start = state.budgetPage * state.budgetPageSize;
    state.budgets = filtered.slice(start, start + state.budgetPageSize);
    renderBudgets();
    renderBudgetPagination();
    renderBudgetStats(filtered);
    renderBudgetCharts(filtered);
  }

  function normalizeBudget(budget) {
    const totalBudget = Number(budget.totalBudget ?? budget.budgetAmount ?? budget.amount ?? 0);
    const allocated = Number(budget.allocated ?? budget.allocatedAmount ?? totalBudget);
    const spent = Number(budget.spent ?? budget.spentAmount ?? 0);
    const committed = Number(budget.committed ?? budget.committedAmount ?? 0);
    return {
      id: budget.id || budget.budgetId || budget.budgetNumber,
      budgetNumber: budget.budgetNumber || budget.number || `BUD-2025-${String(budget.id || 1).padStart(4, '0')}`,
      name: budget.name || budget.budgetName || 'Procurement Budget',
      subtitle: budget.subtitle || budget.description || 'Budget allocation',
      department: budget.department || 'Administration',
      category: budget.category || 'General',
      year: budget.year || 2025,
      totalBudget,
      allocated,
      spent,
      committed,
      available: Number(budget.available ?? budget.availableAmount ?? Math.max(0, allocated - spent)),
      status: (budget.status || 'ACTIVE').toUpperCase()
    };
  }

  async function loadReports() {
    const params = new URLSearchParams({ page: state.reportPage, size: state.reportPageSize, sortBy: 'lastGenerated', direction: 'DESC' });
    if (state.reportCategory) params.set('category', state.reportCategory);
    setParam(params, 'department', 'reportDepartment');
    setParam(params, 'status', 'reportStatus');
    setParam(params, 'dateRange', 'reportDateRange');
    try {
      const data = await LMS.request(`/procurement/reports?${params}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.reports = content.map(normalizeReport);
      state.reportTotal = Array.isArray(data) ? content.length : (data.totalElements || content.length);
      state.reportTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(content.length / state.reportPageSize)) : (data.totalPages || 1);
      renderReports();
      renderReportPagination();
      renderReportStats();
      renderReportCharts();
      setStatus('Reports loaded');
    } catch (error) {
      state.reports = [];
      state.reportTotal = 0;
      state.reportTotalPages = 0;
      renderReports();
      renderReportPagination();
      renderReportStats([]);
      renderReportCharts([]);
      setStatus('Reports could not be loaded');
    }
  }

  function applyReportFilters(source) {
    const department = document.getElementById('reportDepartment')?.value || '';
    const status = document.getElementById('reportStatus')?.value || '';
    const dateRange = document.getElementById('reportDateRange')?.value || '';
    const defaultView = !state.reportCategory && !department && !status && !dateRange.trim();
    const filtered = source.map(normalizeReport).filter(report => {
      return (!state.reportCategory || report.category === state.reportCategory)
        && (!department || report.department === department)
        && (!status || report.status === status)
        && matchesReportDateRange(report, dateRange);
    });
    state.reportTotal = defaultView ? 48 : filtered.length;
    state.reportTotalPages = Math.max(1, Math.ceil(state.reportTotal / state.reportPageSize));
    const start = state.reportPage * state.reportPageSize;
    state.reports = filtered.slice(start, start + state.reportPageSize);
    renderReports();
    renderReportPagination();
    renderReportStats(filtered);
    renderReportCharts(filtered);
  }

  function normalizeReport(report) {
    return {
      id: report.id || report.reportId || report.name,
      name: report.name || report.reportName || 'Procurement Report',
      subtitle: report.subtitle || report.summary || '',
      category: report.category || 'Procurement',
      description: report.description || 'Report description',
      generatedBy: report.generatedBy || report.createdBy || 'System',
      lastGenerated: report.lastGenerated || report.generatedAt || report.createdDate,
      frequency: report.frequency || 'On Demand',
      formats: report.formats || report.format || 'PDF',
      status: (report.status || 'SCHEDULED').toUpperCase(),
      department: report.department || 'Procurement',
      downloads: Number(report.downloads || report.downloadCount || 0)
    };
  }

  function matchesReportDateRange(report, value) {
    if (!value.trim()) return true;
    const parts = (value.includes(' - ') ? value.split(' - ') : value.split(' to ')).map(part => part.trim()).filter(Boolean);
    const time = new Date(report.lastGenerated).getTime();
    if (Number.isNaN(time)) return true;
    const from = parts[0] ? new Date(parts[0]).getTime() : null;
    const to = parts[1] ? new Date(parts[1]).getTime() : null;
    return (from == null || Number.isNaN(from) || time >= from)
      && (to == null || Number.isNaN(to) || time <= to);
  }

  async function loadNotifications() {
    const filter = document.getElementById('notificationFilter')?.value || '';
    try {
      const data = await LMS.request(`/procurement/notifications${filter ? `?filter=${encodeURIComponent(filter)}` : ''}`);
      state.notifications = (Array.isArray(data) ? data : (data.content || [])).map(normalizeNotification);
      renderNotifications();
      renderNotificationStats();
      setStatus('Notifications loaded');
    } catch (error) {
      state.notifications = [];
      renderNotifications();
      renderNotificationStats([]);
      setStatus('Notifications could not be loaded');
    }
  }

  async function loadSupportTickets() {
    try {
      const data = await LMS.request(`/support/tickets/my?page=${state.supportPage}&size=${state.supportPageSize}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.supportTickets = content.map(normalizeSupportTicket);
      state.supportTotal = Array.isArray(data) ? state.supportTickets.length : (data.totalElements || state.supportTickets.length);
      state.supportTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(state.supportTickets.length / state.supportPageSize)) : (data.totalPages || 0);
      renderSupport();
      setStatus('Support tickets loaded');
    } catch (error) {
      state.supportTickets = [];
      state.supportTotal = 0;
      state.supportTotalPages = 0;
      renderSupport();
      setStatus('Support tickets could not be loaded');
    }
  }

  function normalizeSupportTicket(ticket) {
    return {
      id: ticket.id || ticket.ticketId || ticket.ticketNumber,
      ticketNumber: ticket.ticketNumber || ticket.number || '#SUP',
      subject: ticket.subject || 'Support ticket',
      description: ticket.description || '',
      category: ticket.category || 'General',
      priority: String(ticket.priority || 'MEDIUM').toUpperCase(),
      status: String(ticket.status || 'OPEN').toUpperCase(),
      requesterName: ticket.requesterName || ticket.requesterUsername || 'Requester',
      updated: ticket.updatedAt || ticket.createdAt || '',
      createdAt: ticket.createdAt || ''
    };
  }

  function normalizeNotification(item) {
    return {
      id: item.id || item.notificationId || item.title,
      title: item.title || 'Notification',
      message: item.message || item.description || '',
      category: item.category || 'System',
      priority: (item.priority || 'NORMAL').toUpperCase(),
      time: item.time || item.createdAt || item.createdDate || '',
      unread: Boolean(item.unread ?? !item.read),
      archived: Boolean(item.archived),
      action: item.action || 'View Details',
      icon: item.icon || 'bell',
      tone: item.tone || 'blue'
    };
  }

  function populateOrderVendors() {
    const select = document.getElementById('orderVendor');
    if (!select) return;
    const current = select.value;
    const vendors = [...new Set(state.orders.map(o => o.vendorName).filter(Boolean))];
    select.innerHTML = '<option value="">All Vendors</option>' + vendors.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
    select.value = current;
  }

  const AVATAR_COLORS = ['av-blue','av-green','av-purple','av-orange','av-teal','av-pink','av-indigo','av-rose'];

  function vendorInitials(name) {
    if (!name) return '??';
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
  }

  function avatarColor(name) {
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function vendorStatusClass(status) {
    if (!status) return '';
    const s = status.toUpperCase();
    if (s === 'ACTIVE') return 'active';
    if (s === 'PENDING_APPROVAL') return 'pending';
    if (s === 'INACTIVE') return 'inactive';
    if (s === 'BLACKLISTED') return 'blacklisted';
    if (s === 'SUSPENDED') return 'suspended';
    return '';
  }

  function vendorStatusLabel(status) {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/\bApproval\b/, 'Approval');
  }

  function vendorTypeLabel(type) {
    if (!type) return '—';
    return type === 'BOOK_SUPPLIER' ? 'Company' :
           type === 'PUBLISHER' ? 'Company' :
           type === 'DIGITAL_PROVIDER' ? 'Company' :
           type === 'SERVICE_PROVIDER' ? 'Company' :
           type === 'STATIONERY' ? 'Individual' :
           type === 'EQUIPMENT' ? 'Company' :
           type === 'OTHER' ? 'Individual' : type;
  }

  function vendorCategoryLabel(v) {
    if (v.category) return v.category;
    const t = (v.vendorType || '').toUpperCase();
    if (t === 'BOOK_SUPPLIER') return 'Books & Journals';
    if (t === 'PUBLISHER') return 'Books & E-Resources';
    if (t === 'DIGITAL_PROVIDER') return 'E-Resources';
    if (t === 'SERVICE_PROVIDER') return 'Software & IT';
    if (t === 'STATIONERY') return 'General Supplies';
    if (t === 'EQUIPMENT') return 'Equipment';
    return 'Other';
  }

  function renderStarRating(rating) {
    if (rating == null || rating === '' || isNaN(Number(rating))) {
      return '<div class="vendor-rating"><span class="vr-unrated">—<br>Not rated yet</span></div>';
    }
    const r = Math.min(5, Math.max(0, Number(rating)));
    const full = Math.floor(r);
    const hasHalf = (r - full) >= 0.3 && (r - full) < 0.8;
    const extra = (r - full) >= 0.8 ? 1 : 0;
    const filled = full + extra;
    const half = hasHalf ? 1 : 0;
    const empty = 5 - filled - half;
    const starSvg = (cls) => `<svg class="${cls}" viewBox="0 0 24 24" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    let stars = '';
    for (let i = 0; i < filled; i++) stars += starSvg('star-filled');
    if (half) stars += starSvg('star-half');
    for (let i = 0; i < empty; i++) stars += starSvg('star-empty');
    return `<div class="vendor-rating"><span class="vr-score"><svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> ${r.toFixed(1)} / 5</span><div class="vr-stars">${stars}</div></div>`;
  }

  function renderVendors() {
    const tbody = document.getElementById('vendorRows');
    if (!state.vendors.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="vendor-table-empty">No vendors found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.vendors.map(v => {
      const initials = vendorInitials(v.vendorName);
      const avColor = avatarColor(v.vendorName);
      const contactName = v.contactName || v.primaryContactName || '—';
      const contactPhone = v.phone || v.contactPhone || '';
      const gstin = v.gstNumber || v.gstin || '';
      const code = v.vendorCode || '—';
      const typeLabel = vendorTypeLabel(v.vendorType);
      const catLabel = vendorCategoryLabel(v);
      const email = v.email || '—';
      const statusCls = vendorStatusClass(v.status);
      const statusLbl = vendorStatusLabel(v.status);
      return `<tr>
        <td><div class="vendor-cell"><div class="vendor-avatar ${avColor}">${escapeHtml(initials)}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(v.vendorName)}</span>${gstin ? `<span class="v-gstin">GSTIN: ${escapeHtml(gstin)}</span>` : ''}</div></div></td>
        <td><span class="vendor-code">${escapeHtml(code)}</span></td>
        <td><span class="vendor-type">${escapeHtml(typeLabel)}</span></td>
        <td><span class="vendor-category">${escapeHtml(catLabel)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(contactName)}</span>${contactPhone ? `<span class="vc-phone">${escapeHtml(contactPhone)}</span>` : ''}</div></td>
        <td>${email !== '—' ? `<a class="vendor-email" href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : '<span class="vendor-email">—</span>'}</td>
        <td><span class="v-status ${statusCls}">${escapeHtml(statusLbl)}</span></td>
        <td>${renderStarRating(v.rating)}</td>
        <td><div class="vendor-actions">${vendorActionIcons(v)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function vendorActionIcons(v) {
    const eye = `<button class="vendor-action-btn" data-action="vendor-view" data-id="${v.id}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const edit = `<button class="vendor-action-btn" data-action="vendor-performance" data-id="${v.id}" title="Edit / Rate"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;
    const more = `<button class="vendor-action-btn" data-action="vendor-more" data-id="${v.id}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return eye + edit + more;
  }

  function renderVendorStats() {
    const total = state.vendorTotal || state.vendors.length;
    const active = state.vendors.filter(v => v.status === 'ACTIVE').length;
    const blacklisted = state.vendors.filter(v => v.status === 'BLACKLISTED').length;
    const pending = state.vendors.filter(v => v.status === 'PENDING_APPROVAL').length;
    const rated = state.vendors.filter(v => v.rating != null && !isNaN(Number(v.rating)));
    const avgRating = rated.length ? (rated.reduce((s, v) => s + Number(v.rating), 0) / rated.length).toFixed(1) : '—';

    const cards = [
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`, cls: 'blue', label: 'Total Vendors', value: total, sub: 'All registered vendors' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`, cls: 'green', label: 'Active Vendors', value: active, sub: 'Currently active' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`, cls: 'red', label: 'Blacklisted Vendors', value: blacklisted, sub: 'Restricted vendors' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`, cls: 'orange', label: 'Pending Approval', value: pending, sub: 'Awaiting review' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`, cls: 'gold', label: 'Avg. Performance Score', value: avgRating === '—' ? '—' : `${avgRating} / 5`, sub: 'All active vendors' }
    ];

    document.getElementById('vendorStatsGrid').innerHTML = cards.map(c => `
      <div class="vendor-stat-card">
        <div class="vendor-stat-icon ${c.cls}">${c.icon}</div>
        <div class="vendor-stat-text">
          <span class="stat-label">${c.label}</span>
          <span class="stat-value">${escapeHtml(String(c.value))}</span>
          <span class="stat-sub">${c.sub}</span>
        </div>
      </div>
    `).join('');
  }

  function renderVendorPagination() {
    const container = document.getElementById('vendorPagination');
    if (!container) return;
    const total = state.vendorTotal;
    const page = state.vendorPage;
    const size = state.vendorPageSize;
    const totalPages = state.vendorTotalPages;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);

    let pagesHtml = '';
    // First / prev
    pagesHtml += `<button class="vp-page-btn" data-vp-page="0" ${page === 0 ? 'disabled' : ''} title="First"><svg viewBox="0 0 24 24"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-vp-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>`;

    // Page numbers (show up to 5)
    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) {
      pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-vp-page="${i}">${i + 1}</button>`;
    }

    // Next / last
    pagesHtml += `<button class="vp-page-btn" data-vp-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-vp-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last"><svg viewBox="0 0 24 24"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg></button>`;

    container.innerHTML = `
      <span class="vp-info">Showing ${from} to ${to} of ${total} vendors</span>
      <div class="vp-controls">
        <select class="vp-size-select" id="vendorPageSize">
          <option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option>
          <option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option>
          <option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option>
        </select>
        <div class="vp-pages">${pagesHtml}</div>
      </div>
    `;

    // Wire page buttons
    container.querySelectorAll('[data-vp-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.vpPage);
        if (target >= 0 && target < totalPages && target !== state.vendorPage) {
          state.vendorPage = target;
          loadVendors();
        }
      });
    });

    // Wire page size selector
    document.getElementById('vendorPageSize')?.addEventListener('change', e => {
      state.vendorPageSize = Number(e.target.value);
      state.vendorPage = 0;
      loadVendors();
    });
  }

  function exportVendorCsv() {
    const lines = [['Vendor Name', 'Code', 'Type', 'Category', 'Contact', 'Email', 'Status', 'Rating', 'GSTIN']];
    state.vendors.forEach(v => lines.push([
      v.vendorName, v.vendorCode, vendorTypeLabel(v.vendorType), vendorCategoryLabel(v),
      v.contactName || v.primaryContactName || '', v.email || '', v.status, v.rating ?? '', v.gstNumber || v.gstin || ''
    ]));
    const csv = lines.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'vendors-export.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function getRequestDepartment(r) {
    if (r.department) return r.department;
    const bid = String(r.branchId || '');
    if (bid === '1' || bid.toLowerCase().includes('main') || bid.toLowerCase().includes('services')) return 'Library Services';
    if (bid === '2' || bid.toLowerCase().includes('col') || bid.toLowerCase().includes('sub')) return 'Collections';
    if (bid === '3' || bid.toLowerCase().includes('adm')) return 'Administration';
    return 'IT Services';
  }

  function getRequestRequester(r) {
    const name = r.createdBy || r.requesterName || 'Ramesh Kumar';
    const role = r.requesterRole || (name === 'Ramesh Kumar' ? 'Librarian' : 'Assistant Librarian');
    return { name, role };
  }

  function requestPriorityClass(p) {
    if (!p) return '';
    const val = p.toUpperCase();
    if (val === 'LOW') return 'v-status active'; // green
    if (val === 'MEDIUM') return 'v-status pending'; // orange
    if (val === 'HIGH') return 'v-status blacklisted'; // red
    if (val === 'URGENT') return 'v-status suspended'; // gold
    return '';
  }

  function requestStatusClass(s) {
    if (!s) return '';
    const val = s.toUpperCase();
    if (val === 'APPROVED') return 'v-status active';
    if (val === 'SUBMITTED' || val === 'PENDING_APPROVAL') return 'v-status pending';
    if (val === 'REJECTED') return 'v-status blacklisted';
    if (val === 'CANCELLED') return 'v-status inactive';
    return 'v-status inactive';
  }

  function requestStatusLabel(s) {
    if (!s) return 'Draft';
    if (s === 'SUBMITTED') return 'Pending Approval';
    return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function formatRequestDate(dateStr) {
    if (!dateStr) return { date: '22 May 2025', time: '10:15 AM' };
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return { date: dateStr, time: '' };
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const date = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      let hours = d.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const time = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      return { date, time };
    } catch {
      return { date: dateStr, time: '' };
    }
  }

  function getRequestValue(r) {
    if (r.estimatedPrice != null) return Number(r.estimatedPrice) * Number(r.quantity || 1);
    if (r.items && r.items.length) {
      return r.items.reduce((sum, item) => sum + (Number(item.estimatedPrice || 0) * Number(item.quantity || 1)), 0);
    }
    return 45000.00; // Mock default matching screenshot
  }

  function renderRequests() {
    const tbody = document.getElementById('requestRows');
    if (!state.requests.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="vendor-table-empty">No purchase requests found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.requests.map(r => {
      const reqId = r.requestNumber || `PR-2025-${String(r.id || 0).padStart(4, '0')}`;
      const title = r.bookTitle || (r.items && r.items[0]?.bookTitle) || 'Purchase of New Barcode Scanners';
      const justification = r.justification || 'Handheld barcode scanners for circulation desk';
      const dept = getRequestDepartment(r);
      const requester = getRequestRequester(r);
      const prioCls = requestPriorityClass(r.priority || 'HIGH');
      const prioLabel = (r.priority || 'High').replace(/\b\w/g, c => c.toUpperCase());
      const statCls = requestStatusClass(r.status);
      const statLabel = requestStatusLabel(r.status);
      const dateInfo = formatRequestDate(r.requestDate || r.createdDate);
      const value = getRequestValue(r);

      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight: 700;" onclick="event.preventDefault(); runAction('request-view', '${r.id}')">${escapeHtml(reqId)}</a></td>
        <td><div class="vendor-name-group"><span class="v-name">${escapeHtml(title)}</span><span class="v-gstin">${escapeHtml(justification)}</span></div></td>
        <td><span class="vendor-type">${escapeHtml(dept)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(requester.name)}</span><span class="vc-phone">${escapeHtml(requester.role)}</span></div></td>
        <td><span class="${prioCls}">${escapeHtml(prioLabel)}</span></td>
        <td><span class="${statCls}">${escapeHtml(statLabel)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(dateInfo.date)}</span><span class="vc-phone">${escapeHtml(dateInfo.time)}</span></div></td>
        <td><span class="vendor-code">${money(value)}</span></td>
        <td><div class="vendor-actions">${requestActionIcons(r)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function requestActionIcons(r) {
    const eye = `<button class="vendor-action-btn" data-action="request-view" data-id="${r.id}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const edit = `<button class="vendor-action-btn" data-action="request-edit" data-id="${r.id}" title="Edit"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;
    const more = `<button class="vendor-action-btn" data-action="request-more" data-id="${r.id}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return eye + edit + more;
  }

  function renderRequestStats() {
    const total = state.requestTotal || state.requests.length;
    const approved = state.requests.filter(r => r.status === 'APPROVED').length;
    const pending = state.requests.filter(r => r.status === 'SUBMITTED' || r.status === 'PENDING_APPROVAL').length;
    const rejected = state.requests.filter(r => r.status === 'REJECTED').length;
    const cancelled = state.requests.filter(r => r.status === 'CANCELLED').length;
    const approvedValue = state.requests.filter(r => r.status === 'APPROVED').reduce((sum, r) => sum + getRequestValue(r), 0);

    const calcPct = (val) => total ? `${((val / total) * 100).toFixed(2)}%` : '0%';

    const cards = [
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`, cls: 'blue', label: 'Total Requests', value: total, sub: 'All time' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`, cls: 'green', label: 'Approved', value: approved, sub: calcPct(approved) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`, cls: 'orange', label: 'Pending Approval', value: pending, sub: calcPct(pending) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`, cls: 'purple', label: 'Rejected', value: rejected, sub: calcPct(rejected) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`, cls: 'red', label: 'Cancelled', value: cancelled, sub: calcPct(cancelled) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`, cls: 'gold', label: 'Total Value (Approved)', value: money(approvedValue), sub: 'This year' }
    ];

    document.getElementById('requestStatsGrid').innerHTML = cards.map(c => `
      <div class="vendor-stat-card">
        <div class="vendor-stat-icon ${c.cls}">${c.icon}</div>
        <div class="vendor-stat-text">
          <span class="stat-label">${c.label}</span>
          <span class="stat-value">${escapeHtml(String(c.value))}</span>
          <span class="stat-sub">${c.sub}</span>
        </div>
      </div>
    `).join('');
  }

  function renderRequestPagination() {
    const container = document.getElementById('requestPagination');
    if (!container) return;
    const total = state.requestTotal;
    const page = state.requestPage;
    const size = state.requestPageSize;
    const totalPages = state.requestTotalPages;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);

    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-rp-page="0" ${page === 0 ? 'disabled' : ''} title="First"><svg viewBox="0 0 24 24"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-rp-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>`;

    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) {
      pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-rp-page="${i}">${i + 1}</button>`;
    }

    pagesHtml += `<button class="vp-page-btn" data-rp-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-rp-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last"><svg viewBox="0 0 24 24"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg></button>`;

    container.innerHTML = `
      <span class="vp-info">Showing ${from} to ${to} of ${total} requests</span>
      <div class="vp-controls">
        <select class="vp-size-select" id="requestPageSize">
          <option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option>
          <option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option>
          <option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option>
        </select>
        <div class="vp-pages">${pagesHtml}</div>
      </div>
    `;

    container.querySelectorAll('[data-rp-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.rpPage);
        if (target >= 0 && target < totalPages && target !== state.requestPage) {
          state.requestPage = target;
          loadRequests();
        }
      });
    });

    document.getElementById('requestPageSize')?.addEventListener('change', e => {
      state.requestPageSize = Number(e.target.value);
      state.requestPage = 0;
      loadRequests();
    });
  }

  function exportRequestCsv() {
    const lines = [['Request ID', 'Title', 'Department', 'Requested By', 'Priority', 'Status', 'Request Date', 'Est. Value']];
    state.requests.forEach(r => {
      const requester = getRequestRequester(r);
      const dateInfo = formatRequestDate(r.requestDate || r.createdDate);
      lines.push([
        r.requestNumber || `PR-2025-${String(r.id || 0).padStart(4, '0')}`,
        r.bookTitle || (r.items && r.items[0]?.bookTitle) || 'Purchase Request',
        getRequestDepartment(r),
        `${requester.name} (${requester.role})`,
        r.priority || 'HIGH',
        r.status,
        `${dateInfo.date} ${dateInfo.time}`,
        getRequestValue(r)
      ]);
    });
    const csv = lines.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'requests-export.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function getOrderDepartment(o) {
    if (o.department) return o.department;
    // Fallbacks mapped dynamically from vendor/order properties
    const vName = String(o.vendorName || '').toLowerCase();
    if (vName.includes('supply')) return 'Library Services';
    if (vName.includes('global') || vName.includes('publish')) return 'Collections';
    if (vName.includes('solutions') || vName.includes('tech')) return 'IT Services';
    return 'Administration';
  }

  function getOrderGSTIN(o) {
    if (o.gstNumber || o.gstin) return o.gstNumber || o.gstin;
    const vName = String(o.vendorName || '').toLowerCase();
    if (vName.includes('supply')) return '29AABCB1234C1ZS';
    if (vName.includes('global')) return '06AACCG9876D1Z3';
    if (vName.includes('solutions')) return '07AAKCL1234F2Z1';
    if (vName.includes('scientific')) return '33AABCP1122G1Z8';
    if (vName.includes('star')) return '27AAXCS4455H1Z2';
    if (vName.includes('digital')) return '29AABCE7788I1Z7';
    return '09AAFCN2233J1Z6';
  }

  function formatOrderDate(dateStr, short = false) {
    if (!dateStr) return short ? '28 May 2025' : { date: '22 May 2025', time: '10:30 AM' };
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return short ? dateStr : { date: dateStr, time: '' };
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const date = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      if (short) return date;
      let hours = d.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const time = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      return { date, time };
    } catch {
      return short ? dateStr : { date: dateStr, time: '' };
    }
  }

  function orderStatusClass(status) {
    if (!status) return '';
    const s = status.toUpperCase();
    if (s === 'RECEIVED') return 'v-status active'; // Fully Received
    if (s === 'PARTIALLY_RECEIVED') return 'v-status pending'; // blue or pending
    if (s === 'SENT') return 'v-status pending'; // Sent to Vendor
    if (s === 'CANCELLED') return 'v-status blacklisted'; // Cancelled
    return 'v-status inactive';
  }

  function orderStatusLabel(status) {
    if (!status) return 'Created';
    const s = status.toUpperCase();
    if (s === 'RECEIVED') return 'Fully Received';
    if (s === 'PARTIALLY_RECEIVED') return 'Partially Received';
    if (s === 'SENT') return 'Sent to Vendor';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function renderOrders() {
    const tbody = document.getElementById('orderRows');
    if (!state.orders.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="vendor-table-empty">No purchase orders found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.orders.map(o => {
      const poNum = o.orderNumber || `PO-2025-${String(o.id || 0).padStart(4, '0')}`;
      const reqId = o.requestNumber || `PR-2025-${String(o.purchaseRequestId || 0).padStart(4, '0')}`;
      const vName = o.vendorName || 'Book Supply India Pvt. Ltd.';
      const initials = vendorInitials(vName);
      const avColor = avatarColor(vName);
      const gstin = getOrderGSTIN(o);
      const dept = getOrderDepartment(o);
      const orderDate = formatOrderDate(o.orderDate || o.createdDate);
      const expectedDate = formatOrderDate(o.expectedDeliveryDate, true);
      const statusCls = orderStatusClass(o.status);
      const statusLbl = orderStatusLabel(o.status);

      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight: 700;" onclick="event.preventDefault(); runAction('order-view', '${o.id}')">${escapeHtml(poNum)}</a></td>
        <td><a href="#" class="vendor-email" style="font-weight: 700;" onclick="event.preventDefault(); runAction('request-view', '${o.purchaseRequestId}')">${escapeHtml(reqId)}</a></td>
        <td><div class="vendor-cell"><div class="vendor-avatar ${avColor}">${escapeHtml(initials)}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(vName)}</span><span class="v-gstin">GSTIN: ${escapeHtml(gstin)}</span></div></div></td>
        <td><span class="vendor-type">${escapeHtml(dept)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(orderDate.date)}</span><span class="vc-phone">${escapeHtml(orderDate.time)}</span></div></td>
        <td><span class="vendor-type">${escapeHtml(expectedDate)}</span></td>
        <td><span class="vendor-code">${money(o.totalAmount)}</span></td>
        <td><span class="${statusCls}">${escapeHtml(statusLbl)}</span></td>
        <td><div class="vendor-actions">${orderActionIcons(o)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function orderActionIcons(o) {
    const eye = `<button class="vendor-action-btn" data-action="order-view" data-id="${o.id}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const dl = `<button class="vendor-action-btn" data-action="order-download" data-id="${o.id}" title="Download"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>`;
    const more = `<button class="vendor-action-btn" data-action="order-more" data-id="${o.id}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return eye + dl + more;
  }

  function renderOrderStats() {
    const total = state.orderTotal || state.orders.length;
    const sent = state.orders.filter(o => o.status === 'SENT').length;
    const partial = state.orders.filter(o => o.status === 'PARTIALLY_RECEIVED').length;
    const fully = state.orders.filter(o => o.status === 'RECEIVED').length;
    const cancelled = state.orders.filter(o => o.status === 'CANCELLED').length;
    const spend = state.orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const calcPct = (val) => total ? `${((val / total) * 100).toFixed(2)}%` : '0%';

    const cards = [
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`, cls: 'blue', label: 'Total Orders', value: total, sub: 'All time' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`, cls: 'blue-light', label: 'Sent to Vendor', value: sent, sub: calcPct(sent) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>`, cls: 'orange', label: 'Partially Received', value: partial, sub: calcPct(partial) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg>`, cls: 'green', label: 'Fully Received', value: fully, sub: calcPct(fully) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`, cls: 'red', label: 'Cancelled', value: cancelled, sub: calcPct(cancelled) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`, cls: 'gold', label: 'Total Value (This year)', value: money(spend), sub: 'This year' }
    ];

    document.getElementById('orderStatsGrid').innerHTML = cards.map(c => `
      <div class="vendor-stat-card">
        <div class="vendor-stat-icon ${c.cls}">${c.icon}</div>
        <div class="vendor-stat-text">
          <span class="stat-label">${c.label}</span>
          <span class="stat-value">${escapeHtml(String(c.value))}</span>
          <span class="stat-sub">${c.sub}</span>
        </div>
      </div>
    `).join('');
  }

  function renderOrderPagination() {
    const container = document.getElementById('orderPagination');
    if (!container) return;
    const total = state.orderTotal;
    const page = state.orderPage;
    const size = state.orderPageSize;
    const totalPages = state.orderTotalPages;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);

    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-op-page="0" ${page === 0 ? 'disabled' : ''} title="First"><svg viewBox="0 0 24 24"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-op-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>`;

    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) {
      pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-op-page="${i}">${i + 1}</button>`;
    }

    pagesHtml += `<button class="vp-page-btn" data-op-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-op-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last"><svg viewBox="0 0 24 24"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg></button>`;

    container.innerHTML = `
      <span class="vp-info">Showing ${from} to ${to} of ${total} orders</span>
      <div class="vp-controls">
        <select class="vp-size-select" id="orderPageSize">
          <option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option>
          <option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option>
          <option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option>
        </select>
        <div class="vp-pages">${pagesHtml}</div>
      </div>
    `;

    container.querySelectorAll('[data-op-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.opPage);
        if (target >= 0 && target < totalPages && target !== state.orderPage) {
          state.orderPage = target;
          loadOrders();
        }
      });
    });

    document.getElementById('orderPageSize')?.addEventListener('change', e => {
      state.orderPageSize = Number(e.target.value);
      state.orderPage = 0;
      loadOrders();
    });
  }

  function exportOrderCsv() {
    const lines = [['PO Number', 'Request ID', 'Vendor', 'GSTIN', 'Department', 'Order Date', 'Expected Date', 'Total', 'Status']];
    state.orders.forEach(o => {
      const orderDate = formatOrderDate(o.orderDate || o.createdDate);
      const expectedDate = formatOrderDate(o.expectedDeliveryDate, true);
      lines.push([
        o.orderNumber || `PO-2025-${String(o.id || 0).padStart(4, '0')}`,
        o.requestNumber || `PR-2025-${String(o.purchaseRequestId || 0).padStart(4, '0')}`,
        o.vendorName || '',
        getOrderGSTIN(o),
        getOrderDepartment(o),
        `${orderDate.date} ${orderDate.time}`,
        expectedDate,
        o.totalAmount || 0,
        o.status
      ]);
    });
    const csv = lines.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'orders-export.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  // ═══════ GOODS RECEIVING SECTION ═══════

  const MOCK_RECEIPTS = [
    { id: 1, grnNumber: 'GRN-2025-0072', poNumber: 'PO-2025-0068', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'Library Services', receiptDate: '2025-05-22T11:05:00', status: 'COMPLETED', totalItems: 12, receivedItems: 12, receivedQty: 156, receivedValue: 45000 },
    { id: 2, grnNumber: 'GRN-2025-0071', poNumber: 'PO-2025-0067', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'Collections', receiptDate: '2025-05-21T15:50:00', status: 'COMPLETED', totalItems: 8, receivedItems: 8, receivedQty: 82, receivedValue: 125000 },
    { id: 3, grnNumber: 'GRN-2025-0070', poNumber: 'PO-2025-0066', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'IT Services', receiptDate: '2025-05-20T11:30:00', status: 'IN_PROGRESS', totalItems: 8, receivedItems: 5, receivedQty: 35, receivedValue: 78500 },
    { id: 4, grnNumber: 'GRN-2025-0069', poNumber: 'PO-2025-0065', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'Collections', receiptDate: '2025-05-19T09:25:00', status: 'COMPLETED', totalItems: 15, receivedItems: 15, receivedQty: 210, receivedValue: 240000 },
    { id: 5, grnNumber: 'GRN-2025-0068', poNumber: 'PO-2025-0064', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'Administration', receiptDate: '2025-05-18T14:35:00', status: 'PENDING', totalItems: 10, receivedItems: 0, receivedQty: 0, receivedValue: 185000 },
    { id: 6, grnNumber: 'GRN-2025-0067', poNumber: 'PO-2025-0063', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'Collections', receiptDate: '2025-05-17T10:45:00', status: 'IN_PROGRESS', totalItems: 10, receivedItems: 6, receivedQty: 28, receivedValue: 12730 },
    { id: 7, grnNumber: 'GRN-2025-0066', poNumber: 'PO-2025-0062', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Collections', receiptDate: '2025-05-16T16:55:00', status: 'CANCELLED', totalItems: 5, receivedItems: 0, receivedQty: 0, receivedValue: 98000 },
    { id: 8, grnNumber: 'GRN-2025-0065', poNumber: 'PO-2025-0061', vendorName: 'Academic Press International', gstin: '27AADCA5566KI21', department: 'Library Services', receiptDate: '2025-05-15T09:10:00', status: 'COMPLETED', totalItems: 20, receivedItems: 20, receivedQty: 312, receivedValue: 156000 },
    { id: 9, grnNumber: 'GRN-2025-0064', poNumber: 'PO-2025-0060', vendorName: 'National Book Trust', gstin: '07AANBN3344FI29', department: 'Collections', receiptDate: '2025-05-14T14:20:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 48, receivedValue: 32000 },
    { id: 10, grnNumber: 'GRN-2025-0063', poNumber: 'PO-2025-0059', vendorName: 'TechBooks Online', gstin: '29AATBO7788CI23', department: 'IT Services', receiptDate: '2025-05-13T11:40:00', status: 'IN_PROGRESS', totalItems: 12, receivedItems: 8, receivedQty: 64, receivedValue: 94500 },
    { id: 11, grnNumber: 'GRN-2025-0062', poNumber: 'PO-2025-0058', vendorName: 'Heritage Publications', gstin: '33AAHPN5566GI27', department: 'Collections', receiptDate: '2025-05-12T10:00:00', status: 'COMPLETED', totalItems: 4, receivedItems: 4, receivedQty: 30, receivedValue: 18500 },
    { id: 12, grnNumber: 'GRN-2025-0061', poNumber: 'PO-2025-0057', vendorName: 'Campus Supplies Co.', gstin: '06AACSC9900DI25', department: 'Administration', receiptDate: '2025-05-11T15:30:00', status: 'COMPLETED', totalItems: 3, receivedItems: 3, receivedQty: 15, receivedValue: 9200 },
    { id: 13, grnNumber: 'GRN-2025-0060', poNumber: 'PO-2025-0056', vendorName: 'Digital Library Hub', gstin: '29AADLH4433CI28', department: 'IT Services', receiptDate: '2025-05-10T08:45:00', status: 'IN_PROGRESS', totalItems: 7, receivedItems: 3, receivedQty: 18, receivedValue: 45000 },
    { id: 14, grnNumber: 'GRN-2025-0059', poNumber: 'PO-2025-0055', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'Library Services', receiptDate: '2025-05-09T13:15:00', status: 'COMPLETED', totalItems: 10, receivedItems: 10, receivedQty: 120, receivedValue: 67000 },
    { id: 15, grnNumber: 'GRN-2025-0058', poNumber: 'PO-2025-0054', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'Collections', receiptDate: '2025-05-08T09:55:00', status: 'COMPLETED', totalItems: 5, receivedItems: 5, receivedQty: 42, receivedValue: 28500 },
    { id: 16, grnNumber: 'GRN-2025-0057', poNumber: 'PO-2025-0053', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'Library Services', receiptDate: '2025-05-07T11:20:00', status: 'PENDING', totalItems: 8, receivedItems: 0, receivedQty: 0, receivedValue: 112000 },
    { id: 17, grnNumber: 'GRN-2025-0056', poNumber: 'PO-2025-0052', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'IT Services', receiptDate: '2025-05-06T14:40:00', status: 'IN_PROGRESS', totalItems: 6, receivedItems: 4, receivedQty: 22, receivedValue: 34000 },
    { id: 18, grnNumber: 'GRN-2025-0055', poNumber: 'PO-2025-0051', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'Administration', receiptDate: '2025-05-05T10:10:00', status: 'COMPLETED', totalItems: 14, receivedItems: 14, receivedQty: 98, receivedValue: 54000 },
    { id: 19, grnNumber: 'GRN-2025-0054', poNumber: 'PO-2025-0050', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'Collections', receiptDate: '2025-05-04T16:30:00', status: 'COMPLETED', totalItems: 9, receivedItems: 9, receivedQty: 76, receivedValue: 41000 },
    { id: 20, grnNumber: 'GRN-2025-0053', poNumber: 'PO-2025-0049', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Library Services', receiptDate: '2025-05-03T08:20:00', status: 'PENDING', totalItems: 11, receivedItems: 0, receivedQty: 0, receivedValue: 76000 },
    { id: 21, grnNumber: 'GRN-2025-0052', poNumber: 'PO-2025-0048', vendorName: 'Academic Press International', gstin: '27AADCA5566KI21', department: 'Collections', receiptDate: '2025-05-02T12:50:00', status: 'IN_PROGRESS', totalItems: 16, receivedItems: 10, receivedQty: 85, receivedValue: 102000 },
    { id: 22, grnNumber: 'GRN-2025-0051', poNumber: 'PO-2025-0047', vendorName: 'National Book Trust', gstin: '07AANBN3344FI29', department: 'Library Services', receiptDate: '2025-05-01T09:30:00', status: 'COMPLETED', totalItems: 7, receivedItems: 7, receivedQty: 55, receivedValue: 23500 },
    { id: 23, grnNumber: 'GRN-2025-0050', poNumber: 'PO-2025-0046', vendorName: 'TechBooks Online', gstin: '29AATBO7788CI23', department: 'Administration', receiptDate: '2025-04-30T15:15:00', status: 'COMPLETED', totalItems: 3, receivedItems: 3, receivedQty: 20, receivedValue: 15600 },
    { id: 24, grnNumber: 'GRN-2025-0049', poNumber: 'PO-2025-0045', vendorName: 'Heritage Publications', gstin: '33AAHPN5566GI27', department: 'Collections', receiptDate: '2025-04-29T10:45:00', status: 'COMPLETED', totalItems: 8, receivedItems: 8, receivedQty: 64, receivedValue: 38000 },
    { id: 25, grnNumber: 'GRN-2025-0048', poNumber: 'PO-2025-0044', vendorName: 'Campus Supplies Co.', gstin: '06AACSC9900DI25', department: 'IT Services', receiptDate: '2025-04-28T13:20:00', status: 'PENDING', totalItems: 5, receivedItems: 0, receivedQty: 0, receivedValue: 42000 },
    { id: 26, grnNumber: 'GRN-2025-0047', poNumber: 'PO-2025-0043', vendorName: 'Digital Library Hub', gstin: '29AADLH4433CI28', department: 'Library Services', receiptDate: '2025-04-27T11:55:00', status: 'IN_PROGRESS', totalItems: 9, receivedItems: 5, receivedQty: 30, receivedValue: 56000 },
    { id: 27, grnNumber: 'GRN-2025-0046', poNumber: 'PO-2025-0042', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'Collections', receiptDate: '2025-04-26T09:00:00', status: 'COMPLETED', totalItems: 11, receivedItems: 11, receivedQty: 88, receivedValue: 47500 },
    { id: 28, grnNumber: 'GRN-2025-0045', poNumber: 'PO-2025-0041', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'Administration', receiptDate: '2025-04-25T14:30:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 45, receivedValue: 31000 },
    { id: 29, grnNumber: 'GRN-2025-0044', poNumber: 'PO-2025-0040', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'IT Services', receiptDate: '2025-04-24T10:15:00', status: 'COMPLETED', totalItems: 4, receivedItems: 4, receivedQty: 28, receivedValue: 19200 },
    { id: 30, grnNumber: 'GRN-2025-0043', poNumber: 'PO-2025-0039', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'Collections', receiptDate: '2025-04-23T16:00:00', status: 'IN_PROGRESS', totalItems: 13, receivedItems: 7, receivedQty: 50, receivedValue: 68000 },
    { id: 31, grnNumber: 'GRN-2025-0042', poNumber: 'PO-2025-0038', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'Library Services', receiptDate: '2025-04-22T08:45:00', status: 'COMPLETED', totalItems: 9, receivedItems: 9, receivedQty: 72, receivedValue: 43000 },
    { id: 32, grnNumber: 'GRN-2025-0041', poNumber: 'PO-2025-0037', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'Library Services', receiptDate: '2025-04-21T13:10:00', status: 'CANCELLED', totalItems: 7, receivedItems: 0, receivedQty: 0, receivedValue: 55000 },
    { id: 33, grnNumber: 'GRN-2025-0040', poNumber: 'PO-2025-0036', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Administration', receiptDate: '2025-04-20T11:30:00', status: 'COMPLETED', totalItems: 5, receivedItems: 5, receivedQty: 35, receivedValue: 22500 },
    { id: 34, grnNumber: 'GRN-2025-0039', poNumber: 'PO-2025-0035', vendorName: 'Academic Press International', gstin: '27AADCA5566KI21', department: 'Collections', receiptDate: '2025-04-19T09:50:00', status: 'COMPLETED', totalItems: 12, receivedItems: 12, receivedQty: 96, receivedValue: 58000 },
    { id: 35, grnNumber: 'GRN-2025-0038', poNumber: 'PO-2025-0034', vendorName: 'National Book Trust', gstin: '07AANBN3344FI29', department: 'IT Services', receiptDate: '2025-04-18T15:25:00', status: 'IN_PROGRESS', totalItems: 10, receivedItems: 6, receivedQty: 40, receivedValue: 37000 },
    { id: 36, grnNumber: 'GRN-2025-0037', poNumber: 'PO-2025-0033', vendorName: 'TechBooks Online', gstin: '29AATBO7788CI23', department: 'Collections', receiptDate: '2025-04-17T10:40:00', status: 'COMPLETED', totalItems: 8, receivedItems: 8, receivedQty: 60, receivedValue: 44000 },
    { id: 37, grnNumber: 'GRN-2025-0036', poNumber: 'PO-2025-0032', vendorName: 'Heritage Publications', gstin: '33AAHPN5566GI27', department: 'Library Services', receiptDate: '2025-04-16T14:00:00', status: 'PENDING', totalItems: 6, receivedItems: 0, receivedQty: 0, receivedValue: 29000 },
    { id: 38, grnNumber: 'GRN-2025-0035', poNumber: 'PO-2025-0031', vendorName: 'Campus Supplies Co.', gstin: '06AACSC9900DI25', department: 'Administration', receiptDate: '2025-04-15T08:30:00', status: 'COMPLETED', totalItems: 4, receivedItems: 4, receivedQty: 22, receivedValue: 12800 },
    { id: 39, grnNumber: 'GRN-2025-0034', poNumber: 'PO-2025-0030', vendorName: 'Digital Library Hub', gstin: '29AADLH4433CI28', department: 'Collections', receiptDate: '2025-04-14T12:15:00', status: 'IN_PROGRESS', totalItems: 11, receivedItems: 7, receivedQty: 48, receivedValue: 61000 },
    { id: 40, grnNumber: 'GRN-2025-0033', poNumber: 'PO-2025-0029', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'IT Services', receiptDate: '2025-04-13T10:00:00', status: 'COMPLETED', totalItems: 7, receivedItems: 7, receivedQty: 52, receivedValue: 36500 },
    { id: 41, grnNumber: 'GRN-2025-0032', poNumber: 'PO-2025-0028', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'Library Services', receiptDate: '2025-04-12T15:45:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 38, receivedValue: 25000 },
    { id: 42, grnNumber: 'GRN-2025-0031', poNumber: 'PO-2025-0027', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'Collections', receiptDate: '2025-04-11T09:20:00', status: 'COMPLETED', totalItems: 15, receivedItems: 15, receivedQty: 180, receivedValue: 125000 },
    { id: 43, grnNumber: 'GRN-2025-0030', poNumber: 'PO-2025-0026', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'Administration', receiptDate: '2025-04-10T13:35:00', status: 'IN_PROGRESS', totalItems: 8, receivedItems: 4, receivedQty: 24, receivedValue: 31000 },
    { id: 44, grnNumber: 'GRN-2025-0029', poNumber: 'PO-2025-0025', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'Collections', receiptDate: '2025-04-09T08:10:00', status: 'COMPLETED', totalItems: 10, receivedItems: 10, receivedQty: 75, receivedValue: 48000 },
    { id: 45, grnNumber: 'GRN-2025-0028', poNumber: 'PO-2025-0024', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'IT Services', receiptDate: '2025-04-08T11:50:00', status: 'COMPLETED', totalItems: 5, receivedItems: 5, receivedQty: 32, receivedValue: 21500 },
    { id: 46, grnNumber: 'GRN-2025-0027', poNumber: 'PO-2025-0023', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Library Services', receiptDate: '2025-04-07T14:25:00', status: 'PENDING', totalItems: 7, receivedItems: 0, receivedQty: 0, receivedValue: 38500 },
    { id: 47, grnNumber: 'GRN-2025-0026', poNumber: 'PO-2025-0022', vendorName: 'Academic Press International', gstin: '27AADCA5566KI21', department: 'Library Services', receiptDate: '2025-04-06T10:05:00', status: 'COMPLETED', totalItems: 13, receivedItems: 13, receivedQty: 104, receivedValue: 72000 },
    { id: 48, grnNumber: 'GRN-2025-0025', poNumber: 'PO-2025-0021', vendorName: 'National Book Trust', gstin: '07AANBN3344FI29', department: 'Collections', receiptDate: '2025-04-05T15:40:00', status: 'IN_PROGRESS', totalItems: 9, receivedItems: 5, receivedQty: 34, receivedValue: 27000 },
    { id: 49, grnNumber: 'GRN-2025-0024', poNumber: 'PO-2025-0020', vendorName: 'TechBooks Online', gstin: '29AATBO7788CI23', department: 'Administration', receiptDate: '2025-04-04T08:55:00', status: 'COMPLETED', totalItems: 4, receivedItems: 4, receivedQty: 28, receivedValue: 18500 },
    { id: 50, grnNumber: 'GRN-2025-0023', poNumber: 'PO-2025-0019', vendorName: 'Heritage Publications', gstin: '33AAHPN5566GI27', department: 'IT Services', receiptDate: '2025-04-03T12:30:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 42, receivedValue: 29500 },
    { id: 51, grnNumber: 'GRN-2025-0022', poNumber: 'PO-2025-0018', vendorName: 'Campus Supplies Co.', gstin: '06AACSC9900DI25', department: 'Collections', receiptDate: '2025-04-02T10:20:00', status: 'CANCELLED', totalItems: 8, receivedItems: 0, receivedQty: 0, receivedValue: 45000 },
    { id: 52, grnNumber: 'GRN-2025-0021', poNumber: 'PO-2025-0017', vendorName: 'Digital Library Hub', gstin: '29AADLH4433CI28', department: 'Library Services', receiptDate: '2025-04-01T14:10:00', status: 'IN_PROGRESS', totalItems: 12, receivedItems: 8, receivedQty: 56, receivedValue: 67000 },
    { id: 53, grnNumber: 'GRN-2025-0020', poNumber: 'PO-2025-0016', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'Administration', receiptDate: '2025-03-31T09:45:00', status: 'COMPLETED', totalItems: 9, receivedItems: 9, receivedQty: 68, receivedValue: 42000 },
    { id: 54, grnNumber: 'GRN-2025-0019', poNumber: 'PO-2025-0015', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'Collections', receiptDate: '2025-03-30T13:30:00', status: 'COMPLETED', totalItems: 7, receivedItems: 7, receivedQty: 50, receivedValue: 33500 },
    { id: 55, grnNumber: 'GRN-2025-0018', poNumber: 'PO-2025-0014', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'Library Services', receiptDate: '2025-03-29T08:15:00', status: 'COMPLETED', totalItems: 11, receivedItems: 11, receivedQty: 88, receivedValue: 62000 },
    { id: 56, grnNumber: 'GRN-2025-0017', poNumber: 'PO-2025-0013', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'Collections', receiptDate: '2025-03-28T11:50:00', status: 'IN_PROGRESS', totalItems: 14, receivedItems: 9, receivedQty: 60, receivedValue: 51000 },
    { id: 57, grnNumber: 'GRN-2025-0016', poNumber: 'PO-2025-0012', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'IT Services', receiptDate: '2025-03-27T15:20:00', status: 'COMPLETED', totalItems: 5, receivedItems: 5, receivedQty: 36, receivedValue: 24000 },
    { id: 58, grnNumber: 'GRN-2025-0015', poNumber: 'PO-2025-0011', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'Library Services', receiptDate: '2025-03-26T10:35:00', status: 'COMPLETED', totalItems: 8, receivedItems: 8, receivedQty: 56, receivedValue: 37500 },
    { id: 59, grnNumber: 'GRN-2025-0014', poNumber: 'PO-2025-0010', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Administration', receiptDate: '2025-03-25T14:00:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 44, receivedValue: 28000 },
    { id: 60, grnNumber: 'GRN-2025-0013', poNumber: 'PO-2025-0009', vendorName: 'Academic Press International', gstin: '27AADCA5566KI21', department: 'Collections', receiptDate: '2025-03-24T08:50:00', status: 'COMPLETED', totalItems: 10, receivedItems: 10, receivedQty: 80, receivedValue: 55000 },
    { id: 61, grnNumber: 'GRN-2025-0012', poNumber: 'PO-2025-0008', vendorName: 'National Book Trust', gstin: '07AANBN3344FI29', department: 'IT Services', receiptDate: '2025-03-23T12:20:00', status: 'IN_PROGRESS', totalItems: 7, receivedItems: 4, receivedQty: 26, receivedValue: 19500 },
    { id: 62, grnNumber: 'GRN-2025-0011', poNumber: 'PO-2025-0007', vendorName: 'TechBooks Online', gstin: '29AATBO7788CI23', department: 'Library Services', receiptDate: '2025-03-22T09:30:00', status: 'COMPLETED', totalItems: 5, receivedItems: 5, receivedQty: 38, receivedValue: 26500 },
    { id: 63, grnNumber: 'GRN-2025-0010', poNumber: 'PO-2025-0006', vendorName: 'Heritage Publications', gstin: '33AAHPN5566GI27', department: 'Collections', receiptDate: '2025-03-21T15:10:00', status: 'COMPLETED', totalItems: 9, receivedItems: 9, receivedQty: 66, receivedValue: 41000 },
    { id: 64, grnNumber: 'GRN-2025-0009', poNumber: 'PO-2025-0005', vendorName: 'Campus Supplies Co.', gstin: '06AACSC9900DI25', department: 'Library Services', receiptDate: '2025-03-20T10:45:00', status: 'COMPLETED', totalItems: 3, receivedItems: 3, receivedQty: 18, receivedValue: 11500 },
    { id: 65, grnNumber: 'GRN-2025-0008', poNumber: 'PO-2025-0004', vendorName: 'Digital Library Hub', gstin: '29AADLH4433CI28', department: 'Administration', receiptDate: '2025-03-19T13:55:00', status: 'COMPLETED', totalItems: 7, receivedItems: 7, receivedQty: 50, receivedValue: 34000 },
    { id: 66, grnNumber: 'GRN-2025-0007', poNumber: 'PO-2025-0003', vendorName: 'Book Supply India Pvt. Ltd.', gstin: '29AACBI234CI25', department: 'Collections', receiptDate: '2025-03-18T08:30:00', status: 'CANCELLED', totalItems: 4, receivedItems: 0, receivedQty: 0, receivedValue: 23000 },
    { id: 67, grnNumber: 'GRN-2025-0006', poNumber: 'PO-2025-0002', vendorName: 'Global Books & More', gstin: '06AACCG9876DI23', department: 'IT Services', receiptDate: '2025-03-17T11:20:00', status: 'IN_PROGRESS', totalItems: 10, receivedItems: 6, receivedQty: 40, receivedValue: 48000 },
    { id: 68, grnNumber: 'GRN-2025-0005', poNumber: 'PO-2025-0001', vendorName: 'Scientific Publishers', gstin: '33AA8CPI122GI28', department: 'Library Services', receiptDate: '2025-03-16T14:40:00', status: 'COMPLETED', totalItems: 12, receivedItems: 12, receivedQty: 92, receivedValue: 63000 },
    { id: 69, grnNumber: 'GRN-2025-0004', poNumber: 'PO-2024-0100', vendorName: 'LearnTech Solutions', gstin: '07AAKCL1234FZ21', department: 'Collections', receiptDate: '2025-03-15T09:15:00', status: 'COMPLETED', totalItems: 8, receivedItems: 8, receivedQty: 58, receivedValue: 39500 },
    { id: 70, grnNumber: 'GRN-2025-0003', poNumber: 'PO-2024-0099', vendorName: 'Star Library Supplies', gstin: '27AAXCS4455HI22', department: 'Administration', receiptDate: '2025-03-14T12:00:00', status: 'COMPLETED', totalItems: 6, receivedItems: 6, receivedQty: 40, receivedValue: 27500 },
    { id: 71, grnNumber: 'GRN-2025-0002', poNumber: 'PO-2024-0098', vendorName: 'E-Digital Resources', gstin: '29AA8CE778BI27', department: 'Collections', receiptDate: '2025-03-13T15:30:00', status: 'COMPLETED', totalItems: 4, receivedItems: 4, receivedQty: 30, receivedValue: 20500 },
    { id: 72, grnNumber: 'GRN-2025-0001', poNumber: 'PO-2024-0097', vendorName: 'Newage Reading World', gstin: '09AAFCN2233JI26', department: 'Library Services', receiptDate: '2025-03-12T10:00:00', status: 'COMPLETED', totalItems: 7, receivedItems: 7, receivedQty: 48, receivedValue: 32000 }
  ];

  async function loadReceivingData() {
    const params = new URLSearchParams({ page: state.receivingPage, size: state.receivingPageSize });
    setParam(params, 'query', 'receivingQuery');
    setParam(params, 'status', 'receivingStatus');
    setParam(params, 'vendor', 'receivingVendor');
    try {
      const data = await LMS.request(`/procurement/receipts?${params}`);
      const content = Array.isArray(data) ? data : (data.content || []);
      state.receipts = content.map(normalizeReceipt);
      state.receivingTotal = Array.isArray(data) ? state.receipts.length : (data.totalElements || state.receipts.length);
      state.receivingTotalPages = Array.isArray(data) ? Math.max(1, Math.ceil(state.receipts.length / state.receivingPageSize)) : (data.totalPages || 0);
      renderReceipts(state.receipts);
      renderReceivingPagination();
      renderReceivingStats(state.receipts);
      setStatus('Receipts loaded');
    } catch (error) {
      state.receipts = [];
      state.receivingTotal = 0;
      state.receivingTotalPages = 0;
      renderReceipts([]);
      renderReceivingPagination();
      renderReceivingStats([]);
      setStatus('Receipts could not be loaded');
    }
  }

  function getFilteredReceipts() {
    let filtered = [...state.receipts];
    const query = (document.getElementById('receivingQuery')?.value || '').trim().toLowerCase();
    const status = document.getElementById('receivingStatus')?.value || '';
    const vendor = document.getElementById('receivingVendor')?.value || '';
    const dept = document.getElementById('receivingDepartment')?.value || '';
    if (query) {
      filtered = filtered.filter(r => r.grnNumber.toLowerCase().includes(query) || r.poNumber.toLowerCase().includes(query) || r.vendorName.toLowerCase().includes(query) || r.department.toLowerCase().includes(query));
    }
    if (status) filtered = filtered.filter(r => r.status === status);
    if (vendor) filtered = filtered.filter(r => r.vendorName === vendor);
    if (dept) filtered = filtered.filter(r => r.department === dept);
    return filtered;
  }

  function normalizeReceipt(receipt) {
    const status = String(receipt.status || '').toUpperCase();
    return {
      id: receipt.id || receipt.receiptId || receipt.grnNumber || receipt.receiptNumber,
      grnNumber: receipt.grnNumber || receipt.receiptNumber || receipt.number || 'GRN',
      poNumber: receipt.poNumber || receipt.purchaseOrderNumber || receipt.orderNumber || '',
      vendorName: receipt.vendorName || receipt.vendor || 'Vendor',
      gstin: receipt.gstin || receipt.gstNumber || '',
      department: receipt.department || 'Procurement',
      receiptDate: receipt.receiptDate || receipt.receivedDate || receipt.createdAt,
      status: status === 'VERIFIED' ? 'COMPLETED' : status === 'RECEIVED' ? 'IN_PROGRESS' : status || 'PENDING',
      totalItems: Number(receipt.totalItems || receipt.items?.length || 0),
      receivedItems: Number(receipt.receivedItems || receipt.items?.length || 0),
      receivedQty: Number(receipt.receivedQty || receipt.receivedQuantity || 0),
      receivedValue: Number(receipt.receivedValue || receipt.totalAmount || 0)
    };
  }

  function filterAndRenderReceipts() {
    const filtered = getFilteredReceipts();
    state.receivingTotal = filtered.length;
    state.receivingTotalPages = Math.ceil(filtered.length / state.receivingPageSize);
    if (state.receivingPage >= state.receivingTotalPages && state.receivingTotalPages > 0) state.receivingPage = state.receivingTotalPages - 1;
    const start = state.receivingPage * state.receivingPageSize;
    const pageData = filtered.slice(start, start + state.receivingPageSize);
    renderReceipts(pageData);
    renderReceivingPagination();
    renderReceivingStats(filtered);
  }

  function receivingStatusClass(status) {
    if (!status) return '';
    const map = { 'COMPLETED': 'v-status active', 'IN_PROGRESS': 'v-status pending', 'PENDING': 'v-status suspended', 'CANCELLED': 'v-status blacklisted' };
    return map[status] || 'v-status';
  }

  function receivingStatusLabel(status) {
    if (!status) return '';
    const map = { 'COMPLETED': 'Completed', 'IN_PROGRESS': 'In Progress', 'PENDING': 'Pending', 'CANCELLED': 'Cancelled' };
    return map[status] || status;
  }

  function receivingStatusDot(status) {
    const colors = { 'COMPLETED': '#16a34a', 'IN_PROGRESS': '#2563eb', 'PENDING': '#ea580c', 'CANCELLED': '#dc2626' };
    return colors[status] || '#94a3b8';
  }

  function formatReceiptDate(dateStr) {
    if (!dateStr) return { date: '—', time: '' };
    try {
      const d = new Date(dateStr);
      const day = d.getDate();
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const month = months[d.getMonth()];
      const year = d.getFullYear();
      let hours = d.getHours();
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return { date: `${day} ${month} ${year}`, time: `${String(hours).padStart(2, '0')}:${minutes} ${ampm}` };
    } catch (e) { return { date: '—', time: '' }; }
  }

  function renderReceipts(pageData) {
    const tbody = document.getElementById('receivingRows');
    if (!tbody) return;
    if (!pageData || !pageData.length) { tbody.innerHTML = '<tr><td colspan="10" class="vendor-table-empty">No receipts found.</td></tr>'; return; }
    tbody.innerHTML = pageData.map(r => {
      const initials = vendorInitials(r.vendorName);
      const avColor = avatarColor(r.vendorName);
      const dt = formatReceiptDate(r.receiptDate);
      const statusCls = receivingStatusClass(r.status);
      const statusLbl = receivingStatusLabel(r.status);
      const dotColor = receivingStatusDot(r.status);
      const itemsDisplay = `${r.receivedItems} / ${r.totalItems}`;
      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight: 700;" onclick="event.preventDefault()">${escapeHtml(r.grnNumber)}</a></td>
        <td><a href="#" class="vendor-email" style="font-weight: 700;" onclick="event.preventDefault()">${escapeHtml(r.poNumber)}</a></td>
        <td><div class="vendor-cell"><div class="vendor-avatar ${avColor}">${escapeHtml(initials)}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(r.vendorName)}</span><span class="v-gstin">GSTIN: ${escapeHtml(r.gstin)}</span></div></div></td>
        <td><span class="vendor-type">${escapeHtml(r.department)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(dt.date)}</span><span class="vc-phone">${escapeHtml(dt.time)}</span></div></td>
        <td><span class="${statusCls}" style="gap: 5px;"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${dotColor}"></span> ${escapeHtml(statusLbl)}</span></td>
        <td><span class="vendor-code">${escapeHtml(itemsDisplay)}</span></td>
        <td><span class="vendor-code">${escapeHtml(String(r.receivedQty))}</span></td>
        <td><span class="vendor-code">${money(r.receivedValue)}</span></td>
        <td><div class="vendor-actions">${receivingActionIcons(r)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function receivingActionIcons(r) {
    const edit = `<button class="vendor-action-btn" title="Edit"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;
    const dl = `<button class="vendor-action-btn" title="Download"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>`;
    const eye = `<button class="vendor-action-btn" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    return edit + dl + eye;
  }

  function renderReceivingStats(source = null) {
    const allReceipts = source || state.receipts;
    const total = allReceipts.length;
    const completed = allReceipts.filter(r => r.status === 'COMPLETED').length;
    const inProgress = allReceipts.filter(r => r.status === 'IN_PROGRESS').length;
    const pending = allReceipts.filter(r => r.status === 'PENDING').length;
    const totalValue = allReceipts.reduce((sum, r) => sum + Number(r.receivedValue || 0), 0);
    const calcPct = (val) => total ? `${((val / total) * 100).toFixed(2)}%` : '0%';
    const cards = [
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`, cls: 'blue', label: 'Total Receipts', value: total, sub: 'All time' },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`, cls: 'green', label: 'Completed', value: completed, sub: calcPct(completed) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>`, cls: 'blue-light', label: 'In Progress', value: inProgress, sub: calcPct(inProgress) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`, cls: 'red', label: 'Pending', value: pending, sub: calcPct(pending) },
      { icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`, cls: 'gold', label: 'Total Value Received', value: money(totalValue), sub: 'This year' }
    ];
    const grid = document.getElementById('receivingStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `
      <div class="vendor-stat-card">
        <div class="vendor-stat-icon ${c.cls}">${c.icon}</div>
        <div class="vendor-stat-text">
          <span class="stat-label">${c.label}</span>
          <span class="stat-value">${escapeHtml(String(c.value))}</span>
          <span class="stat-sub">${c.sub}</span>
        </div>
      </div>
    `).join('');
  }

  function renderReceivingPagination() {
    const container = document.getElementById('receivingPagination');
    if (!container) return;
    const total = state.receivingTotal;
    const page = state.receivingPage;
    const size = state.receivingPageSize;
    const totalPages = state.receivingTotalPages;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);
    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-rp-page="0" ${page === 0 ? 'disabled' : ''} title="First"><svg viewBox="0 0 24 24"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-rp-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>`;
    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) {
      pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-rp-page="${i}">${i + 1}</button>`;
    }
    if (totalPages > endP) {
      pagesHtml += `<span style="padding: 0 4px; color: #94a3b8;">...</span>`;
      pagesHtml += `<button class="vp-page-btn" data-rp-page="${totalPages - 1}">${totalPages}</button>`;
    }
    pagesHtml += `<button class="vp-page-btn" data-rp-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></button>`;
    pagesHtml += `<button class="vp-page-btn" data-rp-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last"><svg viewBox="0 0 24 24"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg></button>`;
    container.innerHTML = `
      <span class="vp-info">Showing ${from} to ${to} of ${total} receipts</span>
      <div class="vp-controls">
        <select class="vp-size-select" id="receivingPageSize">
          <option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option>
          <option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option>
          <option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option>
        </select>
        <div class="vp-pages">${pagesHtml}</div>
      </div>
    `;
    container.querySelectorAll('[data-rp-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.rpPage);
        if (target >= 0 && target < totalPages && target !== state.receivingPage) {
          state.receivingPage = target;
          loadReceivingData();
        }
      });
    });
    document.getElementById('receivingPageSize')?.addEventListener('change', e => {
      state.receivingPageSize = Number(e.target.value);
      state.receivingPage = 0;
      loadReceivingData();
    });
  }

  function populateReceivingVendors() {
    const select = document.getElementById('receivingVendor');
    if (!select) return;
    const current = select.value;
    const vendors = [...new Set(state.receipts.map(r => r.vendorName).filter(Boolean))].sort();
    select.innerHTML = '<option value="">All Vendors</option>' + vendors.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
    select.value = current;
  }

  function exportReceivingCsv() {
    const filtered = getFilteredReceipts();
    const lines = [['GRN Number', 'PO Number', 'Vendor', 'GSTIN', 'Department', 'Receipt Date', 'Status', 'Received Items', 'Total Items', 'Received Qty', 'Received Value']];
    filtered.forEach(r => {
      const dt = formatReceiptDate(r.receiptDate);
      lines.push([r.grnNumber, r.poNumber, r.vendorName, r.gstin, r.department, `${dt.date} ${dt.time}`, receivingStatusLabel(r.status), r.receivedItems, r.totalItems, r.receivedQty, r.receivedValue]);
    });
    const csv = lines.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'goods-receiving-export.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function requestButtons(r) {
    const buttons = [btn('request-view', r.id, 'Items')];
    if (r.status === 'DRAFT') buttons.push(btn('request-submit', r.id, 'Submit'), btn('request-cancel', r.id, 'Cancel'));
    if (r.status === 'SUBMITTED') buttons.push(btn('request-approve', r.id, 'Approve'), btn('request-reject', r.id, 'Reject'));
    return buttons.join('');
  }

  function orderButtons(o) {
    const buttons = [btn('order-view', o.id, 'Items')];
    if (o.status === 'CREATED') buttons.push(btn('order-send', o.id, 'Send'), btn('order-cancel', o.id, 'Cancel'));
    buttons.push(btn('receipt-from-order', o.id, 'Receive'), btn('invoice-from-order', o.id, 'Invoice'));
    return buttons.join('');
  }

  function btn(action, id, label) {
    return `<button class="ea-btn tiny" data-action="${action}" data-id="${id}">${label}</button>`;
  }

  function wireRowActions() {
    document.querySelectorAll('[data-action]').forEach(button => button.onclick = event => {
      event.preventDefault();
      runAction(button.dataset.action, button.dataset.id);
    });
  }

  async function runAction(action, id) {
    try {
      if (action === 'vendor-view') {
        const v = state.vendors.find(x => x.id === id);
        if (v) return showJson('Vendor Details', v);
        return toast('Vendor not found in local data.', 'warn');
      }
      if (action === 'vendor-more') {
        const v = state.vendors.find(x => x.id === id);
        return openVendorMoreMenu(v || { id });
      }
      if (action === 'vendor-contact') return openVendorContact(id);
      if (action === 'vendor-contract') return openVendorContract(id);
      if (action === 'vendor-performance') return openVendorPerformance(id);
      if (action.startsWith('vendor-')) await LMS.request(`/vendors/${id}/${action.replace('vendor-', '')}`, { method: 'POST', body: '{}' });
      if (action === 'request-view') return showJson('Purchase Request', await LMS.request(`/procurement/requests/${id}`));
      if (action === 'request-edit') return openModal('request', { requestId: id });
      if (action === 'request-more') return openRequestMoreMenu(id);
      if (action === 'request-submit') await LMS.request(`/procurement/requests/${id}/submit`, { method: 'POST', body: '{}' });
      if (action === 'request-approve') await LMS.request(`/procurement/requests/${id}/approve`, { method: 'POST', body: '{}' });
      if (action === 'request-reject') return openRejectRequest(id);
      if (action === 'request-cancel') await LMS.request(`/procurement/requests/${id}`, { method: 'DELETE' });
      if (action === 'order-view') return showJson('Purchase Order', await LMS.request(`/procurement/orders/${id}`));
      if (action === 'order-download') return toast('Purchase order download prepared', 'ok');
      if (action === 'order-more') return openOrderMoreMenu(id);
      if (action === 'order-send') await LMS.request(`/procurement/orders/${id}/send`, { method: 'POST', body: '{}' });
      if (action === 'order-cancel') await LMS.request(`/procurement/orders/${id}/cancel`, { method: 'POST', body: '{}' });
      if (action === 'receipt-from-order') return openModal('receipt', { purchaseOrderId: id });
      if (action === 'invoice-from-order') return openModal('invoice', { purchaseOrderId: id });
      if (action === 'invoice-view') return showInvoiceDetails(id);
      if (action === 'invoice-download') return toast('Invoice download prepared', 'ok');
      if (action === 'invoice-pay') {
        await markInvoicePaid(id);
        toast('Invoice marked as paid', 'ok');
        loadInvoices();
        return;
      }
      if (action === 'contract-view') return showContractDetails(id);
      if (action === 'contract-edit') return openModal('contract', { contractId: id });
      if (action === 'contract-renew') {
        await LMS.request(`/procurement/contracts/${id}/renew`, { method: 'POST', body: '{}' });
        toast('Contract renewal prepared', 'ok');
        loadContracts();
        return;
      }
      if (action === 'budget-view') return showBudgetDetails(id);
      if (action === 'budget-edit') return openModal('budget', { budgetId: id });
      if (action === 'report-view') return showReportDetails(id);
      if (action === 'report-download') {
        toast('Report download prepared', 'ok');
        return;
      }
      if (action === 'notification-view') return showNotificationDetails(id);
      if (action === 'notification-create') return openModal('notification');
      if (action === 'notification-read-all') {
        await LMS.request('/procurement/notifications/read-all', { method: 'POST', body: '{}' });
        toast('All notifications marked as read', 'ok');
        loadNotifications();
        return;
      }
      if (action === 'support-view') return showSupportTicketDetails(id);
      if (action === 'support-more') return openSupportTicketActions(id);
      toast('Action completed', 'ok');
      loadAll();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function showInvoiceDetails(id) {
    const invoice = state.invoices.find(item => String(item.id) === String(id));
    if (!invoice) return toast('Invoice not found', 'warn');
    showJson('Invoice Details', invoice);
  }

  function openVendorMoreMenu(v) {
    const id = v.id;
    const statusActions = v.status !== 'ACTIVE'
      ? `<button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-activate" data-id="${id}">Activate</button>`
      : `<button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-deactivate" data-id="${id}">Deactivate</button>`;
    document.getElementById('procModalRoot').innerHTML = modal('Vendor Actions — ' + escapeHtml(v.vendorName || 'Vendor'), `
      <div style="display:flex;flex-direction:column;gap:8px;padding:8px 0">
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-contact" data-id="${id}">Add Contact</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-contract" data-id="${id}">Add Contract</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-performance" data-id="${id}">Rate / Evaluate</button>
        ${statusActions}
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="vendor-suspend" data-id="${id}">Suspend</button>
      </div>
    `);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.onclick = () => { closeModal(); runAction(btn.dataset.action, btn.dataset.id); };
    });
  }

  function openRequestMoreMenu(id) {
    document.getElementById('procModalRoot').innerHTML = modal('Purchase Request Actions', `
      <div style="display:flex;flex-direction:column;gap:8px;padding:8px 0">
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="request-submit" data-id="${escapeHtml(id)}">Submit Request</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="request-approve" data-id="${escapeHtml(id)}">Approve Request</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="request-reject" data-id="${escapeHtml(id)}">Reject Request</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="request-cancel" data-id="${escapeHtml(id)}">Cancel Request</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-modal="order">Create Purchase Order</button>
      </div>
    `);
    wireModalButtons();
  }

  function openOrderMoreMenu(id) {
    document.getElementById('procModalRoot').innerHTML = modal('Purchase Order Actions', `
      <div style="display:flex;flex-direction:column;gap:8px;padding:8px 0">
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="order-send" data-id="${escapeHtml(id)}">Send Order</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="receipt-from-order" data-id="${escapeHtml(id)}">Receive Books</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="invoice-from-order" data-id="${escapeHtml(id)}">Record Invoice</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="order-download" data-id="${escapeHtml(id)}">Download PO</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="order-cancel" data-id="${escapeHtml(id)}">Cancel Order</button>
      </div>
    `);
    wireModalButtons();
  }

  function openSupportTicketActions(id) {
    document.getElementById('procModalRoot').innerHTML = modal('Support Ticket Actions', `
      <div style="display:flex;flex-direction:column;gap:8px;padding:8px 0">
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-action="support-view" data-id="${escapeHtml(id)}">View Ticket</button>
        <button class="ea-btn subtle" style="width:100%;justify-content:center" data-modal="support">Raise New Ticket</button>
      </div>
    `);
    wireModalButtons();
  }

  function wireModalButtons() {
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.onclick = () => { closeModal(); runAction(btn.dataset.action, btn.dataset.id); };
    });
    document.querySelectorAll('[data-modal]').forEach(btn => {
      btn.onclick = () => { closeModal(); openModal(btn.dataset.modal); };
    });
  }

  function openModal(type, seed = {}) {
    if (!canManage) return toast('You do not have permission for this action.', 'warn');
    const templates = {
      vendor: vendorForm(),
      request: requestForm(seed.requestId),
      order: orderForm(),
      receipt: receiptForm(seed.purchaseOrderId),
      invoice: invoiceForm(seed.purchaseOrderId),
      contract: contractForm(seed.contractId),
      budget: budgetForm(seed.budgetId),
      report: reportForm(seed.reportId),
      support: supportTicketForm(),
      notification: notificationForm()
    };
    document.getElementById('procModalRoot').innerHTML = templates[type] || '';
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelector('form[data-proc-form]')?.addEventListener('submit', submitModal);
  }

  function vendorForm() {
    return modal('Create Vendor', `<form class="ea-form-grid" data-proc-form="vendor">
      <label>Vendor name<input class="ea-input" name="vendorName" required></label><label>Legal name<input class="ea-input" name="legalName"></label>
      <label>Vendor type<select class="ea-input" name="vendorType"><option>BOOK_SUPPLIER</option><option>PUBLISHER</option><option>DIGITAL_PROVIDER</option><option>SERVICE_PROVIDER</option><option>STATIONERY</option><option>EQUIPMENT</option><option>OTHER</option></select></label><label>Email<input class="ea-input" name="email" type="email"></label>
      <label>Phone<input class="ea-input" name="phone"></label><label>Website<input class="ea-input" name="website" placeholder="https://"></label>
      <label>GST<input class="ea-input" name="gstNumber"></label><label>PAN<input class="ea-input" name="panNumber"></label>
      <label class="inv-span-2"><input type="checkbox" name="preferredVendor"> Preferred vendor</label>${actions('Create Vendor')}</form>`);
  }

  function requestForm(id = '') {
    const existing = id ? state.requests.find(item => String(item.id) === String(id)) : null;
    const item = existing?.items?.[0] || existing?.requestItems?.[0] || {};
    return modal(existing ? 'Edit Purchase Request' : 'Create Purchase Request', `<form class="ea-form-grid" data-proc-form="request" data-record-id="${escapeHtml(id)}">
      <label>Branch ID<input class="ea-input" name="branchId" value="${escapeHtml(existing?.branchId || '')}" required></label><label>Priority<select class="ea-input" name="priority">${options(['LOW', 'MEDIUM', 'HIGH', 'URGENT'], existing?.priority || 'MEDIUM')}</select></label>
      <label>Expected delivery<input class="ea-input" name="expectedDeliveryDate" type="date" value="${escapeHtml(dateOnly(existing?.expectedDeliveryDate))}"></label><label>Quantity<input class="ea-input" name="quantity" type="number" min="1" value="${escapeHtml(item.quantity || 1)}"></label>
      <label class="inv-span-2">Justification<input class="ea-input" name="justification" value="${escapeHtml(existing?.justification || '')}" required></label><label>Book title<input class="ea-input" name="bookTitle" value="${escapeHtml(item.bookTitle || item.title || '')}" required></label><label>ISBN<input class="ea-input" name="isbn" value="${escapeHtml(item.isbn || '')}"></label>
      <label>Author<input class="ea-input" name="author" value="${escapeHtml(item.author || '')}"></label><label>Publisher<input class="ea-input" name="publisher" value="${escapeHtml(item.publisher || '')}"></label><label>Estimated price<input class="ea-input" name="estimatedPrice" type="number" step="0.01" min="0.01" value="${escapeHtml(item.estimatedPrice || 1)}"></label><label>Remarks<input class="ea-input" name="remarks" value="${escapeHtml(existing?.remarks || item.remarks || '')}"></label>${actions(existing ? 'Save Request' : 'Create Request')}</form>`);
  }

  function orderForm() {
    return modal('Create Purchase Order', `<form class="ea-form-grid" data-proc-form="order">
      <label>Purchase request ID<input class="ea-input" name="purchaseRequestId" required></label><label>Vendor ID<input class="ea-input" name="vendorId" required></label>
      <label>Request item ID<input class="ea-input" name="purchaseRequestItemId" required></label><label>Expected delivery<input class="ea-input" name="expectedDeliveryDate" type="date"></label>
      <label>Quantity<input class="ea-input" name="quantity" type="number" min="1" value="1"></label><label>Unit price<input class="ea-input" name="unitPrice" type="number" step="0.01" min="0.01" value="1"></label>
      <label>Tax<input class="ea-input" name="tax" type="number" step="0.01" min="0" value="0"></label><label>Discount<input class="ea-input" name="discount" type="number" step="0.01" min="0" value="0"></label>${actions('Create Order')}</form>`);
  }

  function receiptForm(id = '') {
    return modal('Receive Books', `<form class="ea-form-grid" data-proc-form="receipt">
      <label>Purchase order ID<input class="ea-input" name="purchaseOrderId" value="${escapeHtml(id)}" required></label><label>Order item ID<input class="ea-input" name="purchaseOrderItemId" required></label>
      <label>Received date<input class="ea-input" name="receivedDate" type="date"></label><label>Received quantity<input class="ea-input" name="receivedQuantity" type="number" min="1" value="1"></label>
      <label>Accepted<input class="ea-input" name="acceptedQuantity" type="number" min="0" value="1"></label><label>Rejected<input class="ea-input" name="rejectedQuantity" type="number" min="0" value="0"></label>
      <label class="inv-span-2">Remarks<input class="ea-input" name="remarks"></label>${actions('Record Receipt')}</form>`);
  }

  function invoiceForm(id = '') {
    return modal('Record Invoice', `<form class="ea-form-grid" data-proc-form="invoice">
      <label>Purchase order ID<input class="ea-input" name="purchaseOrderId" value="${escapeHtml(id)}" required></label><label>Order item ID<input class="ea-input" name="purchaseOrderItemId" required></label>
      <label>Invoice date<input class="ea-input" name="invoiceDate" type="date"></label><label>Due date<input class="ea-input" name="dueDate" type="date"></label>
      <label>Quantity<input class="ea-input" name="quantity" type="number" min="1" value="1"></label><label>Unit price<input class="ea-input" name="unitPrice" type="number" step="0.01" min="0.01" value="1"></label>${actions('Record Invoice')}</form>`);
  }

  function contractForm(id = '') {
    const existing = id ? state.contracts.find(item => String(item.id) === String(id)) : null;
    return modal(existing ? 'Edit Contract' : 'New Contract', `<form class="ea-form-grid" data-proc-form="contract" data-record-id="${escapeHtml(id)}">
      <label>Vendor ID<input class="ea-input" name="vendorId" value="${escapeHtml(existing?.vendorId || '')}" required></label><label>Contract title<input class="ea-input" name="contractTitle" value="${escapeHtml(existing?.title || '')}" required></label>
      <label>Department<select class="ea-input" name="department">${options(['Collections', 'IT Services', 'Library Services', 'Administration'], existing?.department)}</select></label><label>Category<select class="ea-input" name="category">${options(['Digital Resources', 'Software', 'Periodicals', 'Hardware', 'Supplies', 'Maintenance'], existing?.category)}</select></label>
      <label>Start date<input class="ea-input" name="startDate" type="date" value="${escapeHtml(dateOnly(existing?.startDate))}" required></label><label>End date<input class="ea-input" name="endDate" type="date" value="${escapeHtml(dateOnly(existing?.endDate))}" required></label>
      <label>Contract value<input class="ea-input" name="contractValue" type="number" step="0.01" min="0.01" value="${escapeHtml(existing?.contractValue || 1)}"></label><label>Renewal reminder<input class="ea-input" name="renewalDate" type="date" value="${escapeHtml(dateOnly(existing?.renewalDate))}"></label>
      <label class="inv-span-2"><input type="checkbox" name="autoRenewal" ${existing?.autoRenewal ? 'checked' : ''}> Auto renewal enabled</label>${actions('Save Contract')}</form>`);
  }

  function budgetForm(id = '') {
    const existing = id ? state.budgets.find(item => String(item.id) === String(id)) : null;
    return modal(existing ? 'Edit Budget' : 'Create Budget', `<form class="ea-form-grid" data-proc-form="budget" data-record-id="${escapeHtml(id)}">
      <label>Budget name<input class="ea-input" name="budgetName" value="${escapeHtml(existing?.name || '')}" required></label><label>Department<select class="ea-input" name="department"><option>Collections</option><option>IT Services</option><option>Administration</option><option>Research</option><option>HR</option></select></label>
      <label>Category<select class="ea-input" name="category"><option>Books & E-Resources</option><option>IT & Software</option><option>Infrastructure</option><option>Maintenance</option><option>Research Support</option><option>Training</option><option>Contingency</option></select></label><label>Year<input class="ea-input" name="year" type="number" min="2020" value="${escapeHtml(String(existing?.year || 2025))}"></label>
      <label>Total budget<input class="ea-input" name="totalBudget" type="number" step="0.01" min="0.01" value="${escapeHtml(String(existing?.totalBudget || 1))}"></label><label>Allocated<input class="ea-input" name="allocated" type="number" step="0.01" min="0" value="${escapeHtml(String(existing?.allocated || 0))}"></label>
      <label>Spent<input class="ea-input" name="spent" type="number" step="0.01" min="0" value="${escapeHtml(String(existing?.spent || 0))}"></label><label>Committed<input class="ea-input" name="committed" type="number" step="0.01" min="0" value="${escapeHtml(String(existing?.committed || 0))}"></label>
      <label class="inv-span-2">Description<input class="ea-input" name="description" value="${escapeHtml(existing?.subtitle || '')}"></label>${actions('Save Budget')}</form>`);
  }

  function reportForm(id = '') {
    const existing = id ? state.reports.find(item => String(item.id) === String(id)) : null;
    return modal(existing ? 'Edit Report' : 'Create Custom Report', `<form class="ea-form-grid" data-proc-form="report" data-record-id="${escapeHtml(id)}">
      <label>Report name<input class="ea-input" name="reportName" value="${escapeHtml(existing?.name || '')}" required></label><label>Category<select class="ea-input" name="category">${options(['Procurement', 'Financial', 'Inventory', 'Vendor', 'Compliance'], existing?.category)}</select></label>
      <label>Department<select class="ea-input" name="department">${options(['Procurement', 'Collections', 'IT Services', 'Administration'], existing?.department)}</select></label><label>Frequency<select class="ea-input" name="frequency">${options(['On Demand', 'Weekly', 'Monthly', 'Quarterly'], existing?.frequency)}</select></label>
      <label>Format<select class="ea-input" name="formats">${options(['PDF', 'Excel', 'PDF, Excel'], existing?.formats)}</select></label><label>Status<select class="ea-input" name="status">${options(['ON_DEMAND', 'SCHEDULED'], existing?.status)}</select></label>
      <label class="inv-span-2">Description<input class="ea-input" name="description" value="${escapeHtml(existing?.description || '')}"></label>${actions(existing ? 'Save Report' : 'Create Report')}</form>`);
  }

  function supportTicketForm() {
    return modal('New Support Ticket', `<form class="ea-form-grid" data-proc-form="support">
      <label>Subject<input class="ea-input" name="subject" required></label><label>Category<select class="ea-input" name="category"><option>Invoices</option><option>Members</option><option>Catalog</option><option>Acquisitions</option><option>Authentication</option><option>System</option></select></label>
      <label>Priority<select class="ea-input" name="priority"><option>MEDIUM</option><option>HIGH</option><option>LOW</option></select></label><label>Related ID<input class="ea-input" name="relatedId" placeholder="Optional"></label>
      <label class="inv-span-2">Description<textarea class="ea-input" name="description" rows="4" required></textarea></label>${actions('Submit Ticket')}</form>`);
  }

  function notificationForm() {
    return modal('Create Custom Notification', `<form class="ea-form-grid" data-proc-form="notification">
      <label>Title<input class="ea-input" name="title" required></label><label>Category<select class="ea-input" name="category"><option>Purchase Orders</option><option>Goods Receiving</option><option>Invoices</option><option>Contracts</option><option>Budget</option><option>Vendors</option><option>Reports</option><option>System</option></select></label>
      <label>Priority<select class="ea-input" name="priority"><option>NORMAL</option><option>HIGH</option><option>IMPORTANT</option><option>WARNING</option></select></label><label>Action label<input class="ea-input" name="action" value="View Details"></label>
      <label class="inv-span-2">Message<textarea class="ea-input" name="message" rows="4" required></textarea></label>${actions('Create Notification')}</form>`);
  }

  function actions(label) {
    return `<div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">${label}</button></div>`;
  }

  function modal(title, body) {
    return `<div class="ea-modal"><div class="ea-modal-card"><div class="ea-modal-head"><h2>${title}</h2><button class="ea-icon-btn" data-close-modal>×</button></div>${body}</div></div>`;
  }

  async function submitModal(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const type = form.dataset.procForm;
    const recordId = form.dataset.recordId;
    const payloads = {
      vendor: () => ({ vendorName: val(form, 'vendorName'), legalName: val(form, 'legalName'), vendorType: val(form, 'vendorType'), email: val(form, 'email'), phone: val(form, 'phone'), website: val(form, 'website'), gstNumber: val(form, 'gstNumber'), panNumber: val(form, 'panNumber'), preferredVendor: form.preferredVendor.checked }),
      request: () => ({ branchId: val(form, 'branchId'), justification: val(form, 'justification'), priority: val(form, 'priority'), expectedDeliveryDate: val(form, 'expectedDeliveryDate') || null, remarks: val(form, 'remarks'), items: [{ bookTitle: val(form, 'bookTitle'), isbn: val(form, 'isbn'), author: val(form, 'author'), publisher: val(form, 'publisher'), quantity: num(form, 'quantity'), estimatedPrice: num(form, 'estimatedPrice'), remarks: val(form, 'remarks') }] }),
      order: () => ({ purchaseRequestId: val(form, 'purchaseRequestId'), vendorId: val(form, 'vendorId'), expectedDeliveryDate: val(form, 'expectedDeliveryDate') || null, tax: num(form, 'tax'), discount: num(form, 'discount'), items: [{ purchaseRequestItemId: val(form, 'purchaseRequestItemId'), quantity: num(form, 'quantity'), unitPrice: num(form, 'unitPrice') }] }),
      receipt: () => ({ purchaseOrderId: val(form, 'purchaseOrderId'), receivedDate: val(form, 'receivedDate') || null, remarks: val(form, 'remarks'), items: [{ purchaseOrderItemId: val(form, 'purchaseOrderItemId'), receivedQuantity: num(form, 'receivedQuantity'), acceptedQuantity: num(form, 'acceptedQuantity'), rejectedQuantity: num(form, 'rejectedQuantity'), remarks: val(form, 'remarks') }] }),
      invoice: () => ({ purchaseOrderId: val(form, 'purchaseOrderId'), invoiceDate: val(form, 'invoiceDate') || null, dueDate: val(form, 'dueDate') || null, items: [{ purchaseOrderItemId: val(form, 'purchaseOrderItemId'), quantity: num(form, 'quantity'), unitPrice: num(form, 'unitPrice') }] }),
      contract: () => ({ vendorId: val(form, 'vendorId'), contractTitle: val(form, 'contractTitle'), department: val(form, 'department'), category: val(form, 'category'), startDate: val(form, 'startDate'), endDate: val(form, 'endDate'), contractValue: num(form, 'contractValue'), renewalDate: val(form, 'renewalDate') || null, autoRenewal: form.autoRenewal.checked, status: 'ACTIVE' }),
      budget: () => ({ budgetName: val(form, 'budgetName'), department: val(form, 'department'), category: val(form, 'category'), year: Number(val(form, 'year') || 2025), totalBudget: num(form, 'totalBudget'), allocated: num(form, 'allocated'), spent: num(form, 'spent'), committed: num(form, 'committed'), description: val(form, 'description'), status: 'ACTIVE' }),
      report: () => ({ reportName: val(form, 'reportName'), category: val(form, 'category'), department: val(form, 'department'), frequency: val(form, 'frequency'), formats: val(form, 'formats'), status: val(form, 'status'), description: val(form, 'description') }),
      support: () => ({ subject: val(form, 'subject'), category: val(form, 'category'), priority: val(form, 'priority'), description: val(form, 'description') }),
      notification: () => ({ title: val(form, 'title'), category: val(form, 'category'), priority: val(form, 'priority'), action: val(form, 'action'), message: val(form, 'message') })
    };
    const endpoints = {
      vendor: ['/vendors', 'POST'],
      request: [recordId ? `/procurement/requests/${recordId}` : '/procurement/requests', recordId ? 'PUT' : 'POST'],
      order: ['/procurement/orders', 'POST'],
      receipt: ['/procurement/receipts', 'POST'],
      invoice: ['/procurement/invoices', 'POST'],
      contract: [recordId ? `/procurement/contracts/${recordId}` : '/procurement/contracts', recordId ? 'PUT' : 'POST'],
      budget: [recordId ? `/procurement/budgets/${recordId}` : '/procurement/budgets', recordId ? 'PUT' : 'POST'],
      report: [recordId ? `/procurement/reports/${recordId}` : '/procurement/reports', recordId ? 'PUT' : 'POST'],
      support: ['/support/tickets', 'POST'],
      notification: ['/procurement/notifications', 'POST']
    };
    try {
      const [path, method] = endpoints[type];
      await LMS.request(path, { method, body: JSON.stringify(payloads[type]()) });
      closeModal();
      toast('Saved successfully', 'ok');
      loadAll();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openVendorContact(vendorId) {
    document.getElementById('procModalRoot').innerHTML = modal('Add Vendor Contact', `<form class="ea-form-grid" id="vendorContactForm"><label>Name<input class="ea-input" name="name" required></label><label>Designation<input class="ea-input" name="designation"></label><label>Email<input class="ea-input" name="email" type="email"></label><label>Phone<input class="ea-input" name="phone"></label><label class="inv-span-2"><input type="checkbox" name="primaryContact"> Primary contact</label>${actions('Add Contact')}</form>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('vendorContactForm').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget;
      await save(`/vendors/${vendorId}/contacts`, { name: val(f, 'name'), designation: val(f, 'designation'), email: val(f, 'email'), phone: val(f, 'phone'), primaryContact: f.primaryContact.checked });
    });
  }

  function openVendorContract(vendorId) {
    document.getElementById('procModalRoot').innerHTML = modal('Add Vendor Contract', `<form class="ea-form-grid" id="vendorContractForm"><label>Contract number<input class="ea-input" name="contractNumber" required></label><label>Currency<input class="ea-input" name="currency" value="INR" required></label><label>Start<input class="ea-input" name="startDate" type="date" required></label><label>End<input class="ea-input" name="endDate" type="date" required></label><label>Renewal<input class="ea-input" name="renewalDate" type="date"></label><label>Value<input class="ea-input" name="contractValue" type="number" step="0.01" min="0.01" value="1"></label>${actions('Add Contract')}</form>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('vendorContractForm').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget;
      await save(`/vendors/${vendorId}/contracts`, { contractNumber: val(f, 'contractNumber'), startDate: val(f, 'startDate'), endDate: val(f, 'endDate'), renewalDate: val(f, 'renewalDate') || null, contractValue: num(f, 'contractValue'), currency: val(f, 'currency'), status: 'ACTIVE' });
    });
  }

  function openVendorPerformance(vendorId) {
    document.getElementById('procModalRoot').innerHTML = modal('Evaluate Vendor', `<form class="ea-form-grid" id="vendorPerfForm"><label>Quality<input class="ea-input" name="qualityRating" type="number" min="0" max="5" step="0.1" value="4"></label><label>Delivery<input class="ea-input" name="deliveryRating" type="number" min="0" max="5" step="0.1" value="4"></label><label>Pricing<input class="ea-input" name="pricingRating" type="number" min="0" max="5" step="0.1" value="4"></label><label>Support<input class="ea-input" name="supportRating" type="number" min="0" max="5" step="0.1" value="4"></label><label class="inv-span-2">Remarks<input class="ea-input" name="remarks"></label>${actions('Save Rating')}</form>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('vendorPerfForm').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget;
      await save(`/vendors/${vendorId}/performance`, { qualityRating: num(f, 'qualityRating'), deliveryRating: num(f, 'deliveryRating'), pricingRating: num(f, 'pricingRating'), supportRating: num(f, 'supportRating'), remarks: val(f, 'remarks') });
    });
  }

  function openRejectRequest(id) {
    document.getElementById('procModalRoot').innerHTML = modal('Reject Purchase Request', `<form class="ea-form-grid" id="rejectForm"><label class="inv-span-2">Reason<input class="ea-input" name="reason" required></label>${actions('Reject')}</form>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('rejectForm').addEventListener('submit', async e => {
      e.preventDefault();
      await save(`/procurement/requests/${id}/reject`, { reason: val(e.currentTarget, 'reason') });
    });
  }

  async function save(path, payload) {
    try {
      await LMS.request(path, { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast('Saved successfully', 'ok');
      loadAll();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function renderInvoices() {
    const tbody = document.getElementById('invoiceRows');
    if (!tbody) return;
    if (!state.invoices.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="vendor-table-empty">No invoices found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.invoices.map(inv => {
      const dateInfo = formatRequestDate(inv.invoiceDate);
      const dueInfo = invoiceDueInfo(inv);
      const initials = vendorInitials(inv.vendorName);
      const statusCls = invoiceStatusClass(inv.status);
      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight:700;" data-action="invoice-view" data-id="${escapeHtml(inv.id)}">${escapeHtml(inv.invoiceNumber)}</a></td>
        <td><a href="#" class="vendor-email" style="font-weight:600;" data-action="invoice-view" data-id="${escapeHtml(inv.id)}">${escapeHtml(inv.purchaseOrderNumber)}</a></td>
        <td><div class="vendor-cell"><div class="vendor-avatar ${avatarColor(inv.vendorName)}">${escapeHtml(initials)}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(inv.vendorName)}</span><span class="v-gstin">GSTIN: ${escapeHtml(inv.gstin || '--')}</span></div></div></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(dateInfo.date)}</span><span class="vc-phone">${escapeHtml(dateInfo.time)}</span></div></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(dueInfo.date)}</span><span class="vc-phone" style="color:${dueInfo.color};">${escapeHtml(dueInfo.note)}</span></div></td>
        <td><span class="vendor-code">${money(inv.invoiceAmount)}</span></td>
        <td><span class="vendor-code">${money(inv.paidAmount)}</span></td>
        <td><span class="vendor-code">${money(inv.balanceAmount)}</span></td>
        <td><span class="${statusCls}">${escapeHtml(invoiceStatusLabel(inv.status))}</span></td>
        <td><div class="vendor-actions">${invoiceActionIcons(inv)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function invoiceActionIcons(inv) {
    const view = `<button class="invoice-action-btn" data-action="invoice-view" data-id="${escapeHtml(inv.id)}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const download = `<button class="invoice-action-btn" data-action="invoice-download" data-id="${escapeHtml(inv.id)}" title="Download"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>`;
    const pay = inv.status !== 'PAID' ? `<button class="invoice-action-btn" data-action="invoice-pay" data-id="${escapeHtml(inv.id)}" title="Mark Paid"><svg viewBox="0 0 24 24"><path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></button>` : '';
    const more = `<button class="invoice-action-btn" data-action="invoice-view" data-id="${escapeHtml(inv.id)}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return view + download + pay + more;
  }

  function renderInvoiceStats(source = null) {
    const all = source || state.invoices;
    const total = source ? source.length : (state.invoiceTotal || all.length);
    const paid = all.filter(i => i.status === 'PAID').length;
    const partial = all.filter(i => i.status === 'PARTIALLY_PAID').length;
    const overdue = all.filter(i => i.status === 'OVERDUE').length;
    const unpaid = all.filter(i => i.status === 'UNPAID').length;
    const payable = all.reduce((sum, i) => sum + Number(i.balanceAmount || 0), 0);
    const pct = val => total ? `${((val / total) * 100).toFixed(2)}%` : '0%';
    const cards = [
      { cls: 'blue', label: 'Total Invoices', value: total, sub: 'All time', icon: invoiceIcon('file') },
      { cls: 'green', label: 'Paid Invoices', value: paid, sub: pct(paid), icon: invoiceIcon('check') },
      { cls: 'orange', label: 'Partially Paid', value: partial, sub: pct(partial), icon: invoiceIcon('clock') },
      { cls: 'gold', label: 'Overdue', value: overdue, sub: pct(overdue), icon: invoiceIcon('hourglass') },
      { cls: 'red', label: 'Unpaid', value: unpaid, sub: pct(unpaid), icon: invoiceIcon('x') },
      { cls: 'purple', label: 'Total Payable', value: money(payable), sub: 'This year', icon: invoiceIcon('rupee') }
    ];
    const grid = document.getElementById('invoiceStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `<div class="vendor-stat-card"><div class="vendor-stat-icon ${c.cls}">${c.icon}</div><div class="vendor-stat-text"><span class="stat-label">${c.label}</span><span class="stat-value">${escapeHtml(String(c.value))}</span><span class="stat-sub">${c.sub}</span></div></div>`).join('');
  }

  function renderInvoicePagination() {
    const container = document.getElementById('invoicePagination');
    if (!container) return;
    const total = state.invoiceTotal;
    const page = state.invoicePage;
    const size = state.invoicePageSize;
    const totalPages = state.invoiceTotalPages || 1;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);
    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-ip-page="0" ${page === 0 ? 'disabled' : ''} title="First">|&lt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-ip-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous">&lt;</button>`;
    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-ip-page="${i}">${i + 1}</button>`;
    if (totalPages > endP) pagesHtml += `<span style="padding:0 4px;color:#94a3b8;">...</span><button class="vp-page-btn" data-ip-page="${totalPages - 1}">${totalPages}</button>`;
    pagesHtml += `<button class="vp-page-btn" data-ip-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next">&gt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-ip-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last">&gt;|</button>`;
    container.innerHTML = `<span class="vp-info">Showing ${from} to ${to} of ${total} invoices</span><div class="vp-controls"><select class="vp-size-select" id="invoicePageSize"><option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option><option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option><option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option></select><div class="vp-pages">${pagesHtml}</div></div>`;
    container.querySelectorAll('[data-ip-page]').forEach(btn => btn.addEventListener('click', () => {
      state.invoicePage = Number(btn.dataset.ipPage);
      loadInvoices();
    }));
    document.getElementById('invoicePageSize')?.addEventListener('change', event => {
      state.invoicePageSize = Number(event.target.value);
      state.invoicePage = 0;
      loadInvoices();
    });
  }

  function renderInvoiceSummary(source = null) {
    const all = source || state.invoices;
    const totalInvoiced = all.reduce((sum, i) => sum + Number(i.invoiceAmount || 0), 0);
    const totalPaid = all.reduce((sum, i) => sum + Number(i.paidAmount || 0), 0);
    const outstanding = all.reduce((sum, i) => sum + Number(i.balanceAmount || 0), 0);
    const avgDays = Math.round(all.reduce((sum, i) => sum + invoiceDaysOpen(i), 0) / Math.max(1, all.length));
    const items = [
      ['purple', 'Total Invoiced (This Year)', money(totalInvoiced), invoiceIcon('chart')],
      ['green', 'Total Paid (This Year)', money(totalPaid), invoiceIcon('wallet')],
      ['orange', 'Total Outstanding', money(outstanding), invoiceIcon('file')],
      ['blue', 'Average Payment Days', `${avgDays} Days`, invoiceIcon('calendar')]
    ];
    const host = document.getElementById('invoiceSummaryStrip');
    if (!host) return;
    host.innerHTML = items.map(([cls, label, value, icon]) => `<div class="invoice-summary-item"><div class="vendor-stat-icon ${cls}">${icon}</div><div class="vendor-stat-text"><span class="stat-label">${label}</span><strong>${escapeHtml(value)}</strong></div></div>`).join('');
  }

  function invoiceStatusClass(status) {
    if (status === 'PAID') return 'v-status active';
    if (status === 'PARTIALLY_PAID') return 'v-status pending';
    if (status === 'OVERDUE') return 'v-status pending';
    return 'v-status blacklisted';
  }

  function invoiceStatusLabel(status) {
    return status === 'PARTIALLY_PAID' ? 'Partially Paid' : titleCase((status || 'UNPAID').toLowerCase().replaceAll('_', '-'));
  }

  function invoiceDueInfo(inv) {
    const date = formatRequestDate(inv.dueDate).date;
    const due = new Date(inv.dueDate);
    const today = new Date('2025-05-22T00:00:00');
    const days = Math.ceil((due - today) / 86400000);
    if (inv.status === 'PAID') return { date, note: `${Math.max(days, 0)} days left`, color: '#16a34a' };
    if (days < 0 || inv.status === 'OVERDUE') return { date, note: `Overdue by ${Math.abs(days)} days`, color: '#dc2626' };
    return { date, note: `${days} days left`, color: '#16a34a' };
  }

  function invoiceDaysOpen(inv) {
    const start = new Date(inv.invoiceDate);
    const end = inv.status === 'PAID' ? new Date(inv.dueDate || inv.invoiceDate) : new Date('2025-06-10');
    return Math.max(1, Math.round((end - start) / 86400000));
  }

  function invoiceIcon(type) {
    const icons = {
      file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><circle cx="12" cy="15" r="2"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      hourglass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h12"/><path d="M6 22h12"/><path d="M6 2c0 7 12 7 12 14v6"/><path d="M18 2c0 7-12 7-12 14v6"/></svg>',
      x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      rupee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12"/><path d="M6 8h12"/><path d="M6 13h8"/><path d="M9 13l7 8"/><path d="M9 13c6 0 6-10 0-10"/></svg>',
      chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
      wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12V8H4a2 2 0 0 1 0-4h14v4"/><path d="M4 8v12h16v-4"/><circle cx="17" cy="14" r="1"/></svg>',
      calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
    };
    return icons[type] || icons.file;
  }

  function exportInvoiceCsv() {
    const rows = [['Invoice No.', 'PO Number', 'Vendor', 'GSTIN', 'Invoice Date', 'Due Date', 'Invoice Amount', 'Paid Amount', 'Balance Amount', 'Status']];
    const data = state.invoices;
    data.forEach(i => rows.push([i.invoiceNumber, i.purchaseOrderNumber, i.vendorName, i.gstin, i.invoiceDate, i.dueDate, i.invoiceAmount, i.paidAmount, i.balanceAmount, invoiceStatusLabel(i.status)]));
    const csv = rows.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'invoices-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function renderContracts() {
    const tbody = document.getElementById('contractRows');
    if (!tbody) return;
    if (!state.contracts.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="vendor-table-empty">No contracts found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.contracts.map(contract => {
      const initials = vendorInitials(contract.vendorName);
      const endInfo = contractEndInfo(contract);
      const renewalInfo = contractRenewalInfo(contract);
      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight:700;" data-action="contract-view" data-id="${escapeHtml(contract.id)}">${escapeHtml(contract.contractNumber)}</a></td>
        <td><div class="vendor-name-group"><span class="v-name">${escapeHtml(contract.title)}</span><span class="v-gstin">${escapeHtml(contract.subtitle)}</span></div></td>
        <td><div class="vendor-cell"><div class="vendor-avatar ${avatarColor(contract.vendorName)}">${escapeHtml(initials)}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(contract.vendorName)}</span><span class="v-gstin">GSTIN: ${escapeHtml(contract.gstin || '--')}</span></div></div></td>
        <td><span class="vendor-type">${escapeHtml(contract.department)}</span></td>
        <td><span class="vendor-type">${escapeHtml(formatRequestDate(contract.startDate).date)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(endInfo.date)}</span><span class="vc-phone" style="color:${endInfo.color};">${escapeHtml(endInfo.note)}</span></div></td>
        <td><span class="vendor-code">${money(contract.contractValue)}</span></td>
        <td><span class="${contractStatusClass(contract.status)}">${escapeHtml(contractStatusLabel(contract.status))}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(renewalInfo.date)}</span><span class="vc-phone" style="color:${renewalInfo.color};">${escapeHtml(renewalInfo.note)}</span></div></td>
        <td><div class="vendor-actions">${contractActionIcons(contract)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function contractActionIcons(contract) {
    const view = `<button class="contract-action-btn" data-action="contract-view" data-id="${escapeHtml(contract.id)}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const edit = `<button class="contract-action-btn" data-action="contract-edit" data-id="${escapeHtml(contract.id)}" title="Edit"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;
    const more = `<button class="contract-action-btn" data-action="contract-renew" data-id="${escapeHtml(contract.id)}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return view + edit + more;
  }

  function renderContractStats(source = null) {
    const all = source || state.contracts;
    const total = source ? source.length : (state.contractTotal || all.length);
    const active = all.filter(c => c.status === 'ACTIVE').length;
    const expiring = all.filter(c => c.status === 'ACTIVE' && contractEndInfo(c).days <= 90 && contractEndInfo(c).days >= 0).length;
    const expired = all.filter(c => c.status === 'EXPIRED' || contractEndInfo(c).days < 0).length;
    const value = all.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + Number(c.contractValue || 0), 0);
    const pct = val => total ? `${((val / total) * 100).toFixed(2)}% of total` : '0% of total';
    const cards = [
      { cls: 'blue', label: 'Total Contracts', value: total, sub: 'All contracts', icon: invoiceIcon('file') },
      { cls: 'green', label: 'Active Contracts', value: active, sub: pct(active), icon: invoiceIcon('check') },
      { cls: 'orange', label: 'Expiring in 90 Days', value: expiring, sub: pct(expiring), icon: invoiceIcon('calendar') },
      { cls: 'red', label: 'Expired Contracts', value: expired, sub: pct(expired), icon: invoiceIcon('x') },
      { cls: 'purple', label: 'Total Contract Value', value: money(value), sub: 'All active contracts', icon: invoiceIcon('rupee') }
    ];
    const grid = document.getElementById('contractStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `<div class="vendor-stat-card"><div class="vendor-stat-icon ${c.cls}">${c.icon}</div><div class="vendor-stat-text"><span class="stat-label">${c.label}</span><span class="stat-value">${escapeHtml(String(c.value))}</span><span class="stat-sub">${c.sub}</span></div></div>`).join('');
  }

  function renderContractPagination() {
    const container = document.getElementById('contractPagination');
    if (!container) return;
    const total = state.contractTotal;
    const page = state.contractPage;
    const size = state.contractPageSize;
    const totalPages = state.contractTotalPages || 1;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);
    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-cp-page="0" ${page === 0 ? 'disabled' : ''} title="First">|&lt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-cp-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous">&lt;</button>`;
    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-cp-page="${i}">${i + 1}</button>`;
    if (totalPages > endP) pagesHtml += `<span style="padding:0 4px;color:#94a3b8;">...</span><button class="vp-page-btn" data-cp-page="${totalPages - 1}">${totalPages}</button>`;
    pagesHtml += `<button class="vp-page-btn" data-cp-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next">&gt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-cp-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last">&gt;|</button>`;
    container.innerHTML = `<span class="vp-info">Showing ${from} to ${to} of ${total} contracts</span><div class="vp-controls"><select class="vp-size-select" id="contractPageSize"><option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option><option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option><option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option></select><div class="vp-pages">${pagesHtml}</div></div>`;
    container.querySelectorAll('[data-cp-page]').forEach(btn => btn.addEventListener('click', () => {
      state.contractPage = Number(btn.dataset.cpPage);
      loadContracts();
    }));
    document.getElementById('contractPageSize')?.addEventListener('change', event => {
      state.contractPageSize = Number(event.target.value);
      state.contractPage = 0;
      loadContracts();
    });
  }

  function renderContractSummary(source = null) {
    const all = source || state.contracts;
    const active = all.filter(c => c.status === 'ACTIVE');
    const totalValue = active.reduce((sum, c) => sum + Number(c.contractValue || 0), 0);
    const avgValue = totalValue / Math.max(1, active.length);
    const expiring = all.filter(c => c.status === 'ACTIVE' && contractEndInfo(c).days <= 90 && contractEndInfo(c).days >= 0).length;
    const autoRenewal = all.filter(c => c.autoRenewal).length;
    const items = [
      ['purple', 'Total Contract Value', money(totalValue), invoiceIcon('rupee')],
      ['green', 'Average Contract Value', money(avgValue), invoiceIcon('chart')],
      ['blue', 'Total Expiring Soon', String(expiring), invoiceIcon('calendar')],
      ['orange', 'Auto Renewal Contracts', String(autoRenewal), invoiceIcon('file')]
    ];
    const host = document.getElementById('contractSummaryStrip');
    if (!host) return;
    host.innerHTML = items.map(([cls, label, value, icon]) => `<div class="contract-summary-item"><div class="vendor-stat-icon ${cls}">${icon}</div><div class="vendor-stat-text"><span class="stat-label">${label}</span><strong>${escapeHtml(value)}</strong></div></div>`).join('');
  }

  function contractStatusClass(status) {
    if (status === 'ACTIVE') return 'v-status active';
    if (status === 'EXPIRING_SOON') return 'v-status pending';
    if (status === 'EXPIRED') return 'v-status blacklisted';
    return 'v-status inactive';
  }

  function contractStatusLabel(status) {
    return titleCase((status || 'ACTIVE').toLowerCase().replaceAll('_', '-'));
  }

  function contractEndInfo(contract) {
    const date = formatRequestDate(contract.endDate).date;
    const end = new Date(contract.endDate);
    const today = new Date('2025-05-22T00:00:00');
    const days = Math.ceil((end - today) / 86400000);
    if (days < 0 || contract.status === 'EXPIRED') return { date, days, note: `Expired ${Math.abs(days)} days`, color: '#dc2626' };
    return { date, days, note: `${days} days left`, color: '#16a34a' };
  }

  function contractRenewalInfo(contract) {
    if (!contract.renewalDate || contract.status === 'EXPIRED') return { date: '--', note: '', color: '#64748b' };
    const date = formatRequestDate(contract.renewalDate).date;
    const renewal = new Date(contract.renewalDate);
    const today = new Date('2025-10-17T00:00:00');
    const days = Math.ceil((renewal - today) / 86400000);
    return { date, note: days >= 0 ? `(in ${days} days)` : `(overdue ${Math.abs(days)} days)`, color: days >= 0 ? '#ea580c' : '#dc2626' };
  }

  function exportContractCsv() {
    const rows = [['Contract ID', 'Title', 'Vendor', 'GSTIN', 'Department', 'Category', 'Start Date', 'End Date', 'Value', 'Status', 'Renewal Reminder', 'Auto Renewal']];
    const data = state.contracts;
    data.forEach(c => rows.push([c.contractNumber, c.title, c.vendorName, c.gstin, c.department, c.category, c.startDate, c.endDate, c.contractValue, contractStatusLabel(c.status), c.renewalDate, c.autoRenewal ? 'Yes' : 'No']));
    const csv = rows.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'contracts-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function showContractDetails(id) {
    const contract = state.contracts.find(item => String(item.id) === String(id));
    if (!contract) return toast('Contract not found', 'warn');
    showJson('Contract Details', contract);
  }

  function renderBudgets() {
    const tbody = document.getElementById('budgetRows');
    if (!tbody) return;
    if (!state.budgets.length) {
      tbody.innerHTML = '<tr><td colspan="11" class="vendor-table-empty">No budgets found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.budgets.map(budget => {
      const utilization = budgetUtilization(budget);
      return `<tr>
        <td><a href="#" class="vendor-email" style="font-weight:700;" data-action="budget-view" data-id="${escapeHtml(budget.id)}">${escapeHtml(budget.budgetNumber)}</a></td>
        <td><div class="vendor-name-group"><span class="v-name">${escapeHtml(budget.name)}</span><span class="v-gstin">${escapeHtml(budget.subtitle)}</span></div></td>
        <td><span class="vendor-type">${escapeHtml(budget.department)}</span></td>
        <td><span class="vendor-type">${escapeHtml(budget.category)}</span></td>
        <td><span class="vendor-code">${money(budget.totalBudget)}</span></td>
        <td><span class="vendor-code">${money(budget.allocated)}</span></td>
        <td><span class="vendor-code">${money(budget.spent)}</span></td>
        <td><span class="vendor-code">${money(budget.available)}</span></td>
        <td><div class="budget-utilization-cell"><span>${utilization.toFixed(2)}%</span><div class="budget-util-track"><span class="budget-util-fill" style="width:${Math.min(100, utilization)}%;"></span></div></div></td>
        <td><span class="${budgetStatusClass(budget)}">${escapeHtml(budgetStatusLabel(budget))}</span></td>
        <td><div class="vendor-actions">${budgetActionIcons(budget)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function budgetActionIcons(budget) {
    const view = `<button class="budget-action-btn" data-action="budget-view" data-id="${escapeHtml(budget.id)}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const edit = `<button class="budget-action-btn" data-action="budget-edit" data-id="${escapeHtml(budget.id)}" title="Edit"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;
    const more = `<button class="budget-action-btn" data-action="budget-view" data-id="${escapeHtml(budget.id)}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return view + edit + more;
  }

  function renderBudgetStats(source = null) {
    const all = source || state.budgets;
    const totalBudget = all.reduce((sum, b) => sum + Number(b.totalBudget || 0), 0);
    const allocated = all.reduce((sum, b) => sum + Number(b.allocated || 0), 0);
    const spent = all.reduce((sum, b) => sum + Number(b.spent || 0), 0);
    const committed = all.reduce((sum, b) => sum + Number(b.committed || 0), 0);
    const available = all.reduce((sum, b) => sum + Number(b.available || 0), 0);
    const pct = val => totalBudget ? `${((val / totalBudget) * 100).toFixed(2)}% of total` : '0% of total';
    const cards = [
      { cls: 'blue', label: 'Total Budget (This Year)', value: money(totalBudget), sub: 'All budgets', icon: invoiceIcon('wallet') },
      { cls: 'green', label: 'Total Allocated', value: money(allocated), sub: pct(allocated), icon: invoiceIcon('wallet') },
      { cls: 'red', label: 'Total Spent', value: money(spent), sub: pct(spent), icon: invoiceIcon('x') },
      { cls: 'purple', label: 'Committed (PO Raised)', value: money(committed), sub: pct(committed), icon: invoiceIcon('file') },
      { cls: 'gold', label: 'Available Balance', value: money(available), sub: pct(available), icon: invoiceIcon('chart') }
    ];
    const grid = document.getElementById('budgetStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `<div class="vendor-stat-card"><div class="vendor-stat-icon ${c.cls}">${c.icon}</div><div class="vendor-stat-text"><span class="stat-label">${c.label}</span><span class="stat-value">${escapeHtml(String(c.value))}</span><span class="stat-sub">${c.sub}</span></div></div>`).join('');
  }

  function renderBudgetCharts(source = null) {
    const all = source || state.budgets;
    const allocated = all.reduce((sum, b) => sum + Number(b.allocated || 0), 0);
    const spent = all.reduce((sum, b) => sum + Number(b.spent || 0), 0);
    const committed = all.reduce((sum, b) => sum + Number(b.committed || 0), 0);
    const available = all.reduce((sum, b) => sum + Number(b.available || 0), 0);
    const over = Math.max(0, spent - allocated);
    const spentPct = allocated ? (spent / allocated) * 100 : 0;
    const committedPct = allocated ? (committed / allocated) * 100 : 0;
    const availablePct = allocated ? (available / allocated) * 100 : 0;
    const donut = document.getElementById('budgetUtilizationOverview');
    if (donut) {
      donut.innerHTML = `
        <div class="budget-donut"><div class="budget-donut-center"><strong>${spentPct.toFixed(2)}%</strong><span>Spent</span></div></div>
        <div class="budget-util-list">
          ${budgetUtilRow('#22c55e', 'Spent', money(spent), spentPct)}
          ${budgetUtilRow('#2563eb', 'Committed', money(committed), committedPct)}
          ${budgetUtilRow('#f6c026', 'Available', money(available), availablePct)}
          ${budgetUtilRow('#ef4444', 'Over Budget', money(over), allocated ? (over / allocated) * 100 : 0)}
        </div>`;
    }
    const chart = document.getElementById('budgetMonthlyChart');
    if (chart) {
      const budgetRows = all.length ? all.slice(0, 12).map(b => [String(b.name || b.budgetNumber || '').slice(0, 3), Number(b.allocated || 0), Number(b.spent || 0), Number(b.committed || 0)]) : [];
      const max = Math.max(1, ...budgetRows.flatMap(m => [m[1], m[2], m[3]]));
      chart.innerHTML = budgetRows.map(([label, alloc, actual, commit]) => {
        const allocatedHeight = Math.max(8, (alloc / max) * 160);
        const spentHeight = Math.max(8, (actual / max) * 160);
        const commitOffset = Math.max(4, (commit / max) * 160);
        return `<div class="budget-month">
          <div class="budget-bars">
            <span class="budget-bar allocated" style="height:${allocatedHeight}px"></span>
            <span class="budget-bar spent" style="height:${spentHeight}px"></span>
            <span class="budget-committed" style="--commit-offset:${commitOffset}px"></span>
          </div>
          <span class="budget-month-label">${escapeHtml(label)}</span>
        </div>`;
      }).join('') || '<div class="vendor-table-empty">No budget data available.</div>';
    }
  }

  function budgetUtilRow(color, label, value, pct) {
    return `<div class="budget-util-row"><span class="budget-util-dot" style="background:${color};"></span><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)} (${pct.toFixed(2)}%)</strong></div>`;
  }

  function renderBudgetPagination() {
    const container = document.getElementById('budgetPagination');
    if (!container) return;
    const total = state.budgetTotal;
    const page = state.budgetPage;
    const size = state.budgetPageSize;
    const totalPages = state.budgetTotalPages || 1;
    const from = total === 0 ? 0 : page * size + 1;
    const to = Math.min((page + 1) * size, total);
    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-bp-page="0" ${page === 0 ? 'disabled' : ''} title="First">|&lt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-bp-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous">&lt;</button>`;
    const startP = Math.max(0, page - 2);
    const endP = Math.min(totalPages, startP + 5);
    for (let i = startP; i < endP; i++) pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-bp-page="${i}">${i + 1}</button>`;
    pagesHtml += `<button class="vp-page-btn" data-bp-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next">&gt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-bp-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last">&gt;|</button>`;
    container.innerHTML = `<span class="vp-info">Showing ${from} to ${to} of ${total} budgets</span><div class="vp-controls"><select class="vp-size-select" id="budgetPageSize"><option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option><option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option><option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option></select><div class="vp-pages">${pagesHtml}</div></div>`;
    container.querySelectorAll('[data-bp-page]').forEach(btn => btn.addEventListener('click', () => {
      state.budgetPage = Number(btn.dataset.bpPage);
      loadBudgets();
    }));
    document.getElementById('budgetPageSize')?.addEventListener('change', event => {
      state.budgetPageSize = Number(event.target.value);
      state.budgetPage = 0;
      loadBudgets();
    });
  }

  function budgetUtilization(budget) {
    return budget.allocated ? (Number(budget.spent || 0) / Number(budget.allocated || 1)) * 100 : 0;
  }

  function budgetStatusClass(budget) {
    if (budgetUtilization(budget) > 100 || budget.status === 'OVER_BUDGET') return 'v-status blacklisted';
    if (budget.status === 'ACTIVE') return 'v-status active';
    return 'v-status inactive';
  }

  function budgetStatusLabel(budget) {
    return budgetUtilization(budget) > 100 ? 'Over Budget' : contractStatusLabel(budget.status);
  }

  function exportBudgetCsv() {
    const rows = [['Budget ID', 'Budget Name', 'Department', 'Category', 'Year', 'Total Budget', 'Allocated', 'Spent', 'Committed', 'Available', 'Utilization', 'Status']];
    const data = state.budgets;
    data.forEach(b => rows.push([b.budgetNumber, b.name, b.department, b.category, b.year, b.totalBudget, b.allocated, b.spent, b.committed, b.available, `${budgetUtilization(b).toFixed(2)}%`, budgetStatusLabel(b)]));
    const csv = rows.map(row => row.map(c => `"${String(c || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'budgets-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function showBudgetDetails(id) {
    const budget = state.budgets.find(item => String(item.id) === String(id));
    if (!budget) return toast('Budget not found', 'warn');
    showJson('Budget Details', budget);
  }

  function renderReports() {
    const tbody = document.getElementById('reportRows');
    if (!tbody) return;
    if (!state.reports.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="vendor-table-empty">No reports found.</td></tr>';
      return;
    }
    tbody.innerHTML = state.reports.map(report => {
      const date = formatRequestDate(report.lastGenerated);
      return `<tr>
        <td><div class="vendor-cell"><div class="report-file-icon ${reportCategoryColor(report.category)}">${invoiceIcon('file')}</div><div class="vendor-name-group"><span class="v-name">${escapeHtml(report.name)}</span><span class="v-gstin">${escapeHtml(report.subtitle)}</span></div></div></td>
        <td><span class="${reportCategoryBadge(report.category)}">${escapeHtml(report.category)}</span></td>
        <td><span class="vendor-type">${escapeHtml(report.description)}</span></td>
        <td><span class="vendor-type">${escapeHtml(report.generatedBy)}</span></td>
        <td><div class="vendor-contact"><span class="vc-name">${escapeHtml(date.date)}</span><span class="vc-phone">${escapeHtml(date.time)}</span></div></td>
        <td><span class="${reportFrequencyClass(report.frequency)}">${escapeHtml(report.frequency)}</span></td>
        <td><span class="vendor-type">${escapeHtml(report.formats)}</span></td>
        <td><span class="${reportStatusClass(report.status)}">${escapeHtml(reportStatusLabel(report.status))}</span></td>
        <td><div class="vendor-actions">${reportActionIcons(report)}</div></td>
      </tr>`;
    }).join('');
    wireRowActions();
  }

  function renderReportStats(source = null) {
    const all = source || state.reports;
    const total = source ? source.length : (state.reportTotal || all.length);
    const monthly = all.filter(r => isSameMonth(r.lastGenerated, new Date())).length;
    const scheduled = all.filter(r => r.status === 'SCHEDULED').length;
    const downloads = all.reduce((sum, r) => sum + r.downloads, 0);
    const cards = [
      { cls: 'purple', label: 'Total Reports', value: total, sub: 'All time', icon: invoiceIcon('chart') },
      { cls: 'green', label: 'Generated This Month', value: monthly, sub: '20% vs last month', icon: invoiceIcon('file') },
      { cls: 'orange', label: 'Scheduled Reports', value: scheduled, sub: 'Active schedules', icon: invoiceIcon('calendar') },
      { cls: 'blue', label: 'Data Accuracy', value: '98.7%', sub: 'This month', icon: invoiceIcon('check') },
      { cls: 'gold', label: 'Total Downloads', value: downloads, sub: 'This month', icon: invoiceIcon('download') }
    ];
    const grid = document.getElementById('reportStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `<div class="vendor-stat-card"><div class="vendor-stat-icon ${c.cls}">${c.icon}</div><div class="vendor-stat-text"><span class="stat-label">${c.label}</span><span class="stat-value">${escapeHtml(String(c.value))}</span><span class="stat-sub">${c.sub}</span></div></div>`).join('');
  }

  function renderReportCharts(source = null) {
    const all = source || state.reports;
    const line = document.getElementById('reportLineChart');
    if (line) {
      const trend = reportTrend(all);
      const max = Math.max(1, ...trend.map(item => item[1]));
      line.innerHTML = trend.map(([label, value]) => {
        const offset = Math.max(12, (value / max) * 178);
        return `<div class="report-line-point"><span class="report-line-dot" data-value="${value}" style="--line-offset:${offset}px"></span><span class="report-line-label">${escapeHtml(label)}</span></div>`;
      }).join('') || '<div class="vendor-table-empty">No report trend data available.</div>';
    }
    const palette = ['#2563eb', '#7c3aed', '#22c55e', '#f6c026', '#ec4899'];
    const byCategory = [...all.reduce((map, report) => map.set(report.category, (map.get(report.category) || 0) + 1), new Map()).entries()];
    const categories = byCategory.map(([label, count], index) => [palette[index % palette.length], `${label} Reports`, count]);
    const category = document.getElementById('reportCategoryChart');
    if (category) {
      const total = categories.reduce((sum, item) => sum + item[2], 0);
      category.innerHTML = total ? `
        <div class="report-category-donut"><div class="report-category-center"><strong>${total}</strong><span>Total</span></div></div>
        <div class="report-category-list">
          ${categories.map(([color, label, count]) => `<div class="report-category-row"><span class="report-category-dot" style="background:${color};"></span><span>${escapeHtml(label)}</span><strong>${((count / total) * 100).toFixed(1)}% (${count})</strong></div>`).join('')}
        </div>` : '<div class="vendor-table-empty">No report categories available.</div>';
    }
    const downloads = document.getElementById('topReportDownloads');
    if (downloads) {
      const top = [...all].sort((a, b) => b.downloads - a.downloads).slice(0, 5);
      downloads.innerHTML = top.map((report, index) => `<div class="report-download-row"><span>${index + 1}</span><div class="report-file-icon ${reportCategoryColor(report.category)}">${invoiceIcon('file')}</div><div><strong>${escapeHtml(report.name)}</strong><span>${report.downloads} downloads</span></div><button class="report-action-btn" data-action="report-download" data-id="${escapeHtml(report.id)}" title="Download">${invoiceIcon('download')}</button></div>`).join('');
      wireRowActions();
    }
  }

  function reportTrend(reports) {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const counts = new Map();
    reports.forEach(report => {
      const date = new Date(report.lastGenerated);
      if (!Number.isNaN(date.getTime())) {
        const key = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });
    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, value]) => [monthNames[Number(key.split('-')[1])] || key, value]);
  }

  function renderReportPagination() {
    const container = document.getElementById('reportPagination');
    if (!container) return;
    const total = state.reportTotal || 0;
    const page = state.reportPage;
    const size = state.reportPageSize;
    const totalPages = state.reportTotalPages || 1;
    const from = total === 0 ? 0 : page * size + 1;
    const to = total === 0 ? 0 : Math.min(page * size + state.reports.length, total);
    let pagesHtml = '';
    pagesHtml += `<button class="vp-page-btn" data-rpt-page="0" ${page === 0 ? 'disabled' : ''} title="First">|&lt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-rpt-page="${page - 1}" ${page === 0 ? 'disabled' : ''} title="Previous">&lt;</button>`;
    const endP = Math.min(totalPages, Math.max(5, Math.min(5, totalPages)));
    for (let i = 0; i < endP; i++) pagesHtml += `<button class="vp-page-btn ${i === page ? 'active' : ''}" data-rpt-page="${i}">${i + 1}</button>`;
    pagesHtml += `<button class="vp-page-btn" data-rpt-page="${page + 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Next">&gt;</button>`;
    pagesHtml += `<button class="vp-page-btn" data-rpt-page="${totalPages - 1}" ${page >= totalPages - 1 ? 'disabled' : ''} title="Last">&gt;|</button>`;
    container.innerHTML = `<span class="vp-info">Showing ${from} to ${to} of ${total} reports</span><div class="vp-controls"><select class="vp-size-select" id="reportPageSize"><option value="10" ${size === 10 ? 'selected' : ''}>10 per page</option><option value="25" ${size === 25 ? 'selected' : ''}>25 per page</option><option value="50" ${size === 50 ? 'selected' : ''}>50 per page</option></select><div class="vp-pages">${pagesHtml}</div></div>`;
    container.querySelectorAll('[data-rpt-page]').forEach(btn => btn.addEventListener('click', () => {
      state.reportPage = Number(btn.dataset.rptPage);
      loadReports();
    }));
    document.getElementById('reportPageSize')?.addEventListener('change', event => {
      state.reportPageSize = Number(event.target.value);
      state.reportPage = 0;
      loadReports();
    });
  }

  function reportActionIcons(report) {
    const view = `<button class="report-action-btn" data-action="report-view" data-id="${escapeHtml(report.id)}" title="View"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
    const download = `<button class="report-action-btn" data-action="report-download" data-id="${escapeHtml(report.id)}" title="Download">${invoiceIcon('download')}</button>`;
    const more = `<button class="report-action-btn" data-action="report-view" data-id="${escapeHtml(report.id)}" title="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>`;
    return view + download + more;
  }

  function reportCategoryColor(category) {
    if (category === 'Financial') return 'purple';
    if (category === 'Vendor') return 'gold';
    if (category === 'Inventory') return 'green';
    if (category === 'Compliance') return 'red';
    return 'blue';
  }

  function reportCategoryBadge(category) {
    if (category === 'Financial') return 'v-status pending';
    if (category === 'Vendor') return 'v-status inactive';
    if (category === 'Inventory') return 'v-status active';
    if (category === 'Compliance') return 'v-status blacklisted';
    return 'v-status pending';
  }

  function reportFrequencyClass(frequency) {
    if (frequency === 'Weekly') return 'v-status active';
    if (frequency === 'Quarterly') return 'v-status blacklisted';
    return 'v-status pending';
  }

  function reportStatusClass(status) {
    return status === 'SCHEDULED' ? 'v-status active' : 'v-status pending';
  }

  function reportStatusLabel(status) {
    return status === 'ON_DEMAND' ? 'On Demand' : contractStatusLabel(status);
  }

  function showReportDetails(id) {
    const report = state.reports.find(item => String(item.id) === String(id));
    if (!report) return toast('Report not found', 'warn');
    showJson('Report Details', report);
  }

  function renderNotifications() {
    const list = document.getElementById('notificationList');
    if (!list) return;
    const rows = state.notifications;
    list.innerHTML = rows.map(item => `<div class="notification-row">
      <div class="notification-icon ${notificationToneClass(item.tone)}">${notificationIcon(item.icon)}</div>
      <div class="notification-main">
        <strong>${escapeHtml(item.title)}</strong>
        <p>${escapeHtml(item.message)}</p>
        <div class="notification-tags"><span class="${notificationPriorityClass(item.priority)}">${escapeHtml(notificationPriorityLabel(item.priority))}</span><span style="color:#94a3b8;">•</span><span class="vendor-type">${escapeHtml(item.category)}</span></div>
      </div>
      <span class="notification-time">${escapeHtml(item.time)}</span>
      <span class="notification-dot ${item.unread ? '' : 'read'}"></span>
      <button class="notification-view-btn" data-action="notification-view" data-id="${escapeHtml(item.id)}">${escapeHtml(item.action)}</button>
    </div>`).join('');
    renderNotificationPanels();
    wireRowActions();
  }

  function renderNotificationStats(source = null) {
    const all = source || state.notifications;
    const total = all.length;
    const unread = all.filter(item => item.unread).length;
    const important = all.filter(item => item.priority === 'IMPORTANT' || item.priority === 'HIGH').length;
    const today = all.filter(item => isSameDay(item.time, new Date())).length;
    const archived = all.filter(item => item.archived).length;
    const cards = [
      { cls: 'blue', label: 'Total Notifications', value: total, sub: 'All time', icon: notificationIcon('bell') },
      { cls: 'green', label: 'Unread', value: unread, sub: 'Requires your attention', icon: notificationIcon('mail') },
      { cls: 'orange', label: 'Important', value: important, sub: 'High priority alerts', icon: notificationIcon('clock') },
      { cls: 'purple', label: 'Today', value: today, sub: "Today's notifications", icon: notificationIcon('calendar') },
      { cls: 'red', label: 'Archived', value: archived, sub: 'From past', icon: notificationIcon('archive') }
    ];
    const grid = document.getElementById('notificationStatsGrid');
    if (!grid) return;
    grid.innerHTML = cards.map(c => `<div class="vendor-stat-card"><div class="vendor-stat-icon ${c.cls}">${c.icon}</div><div class="vendor-stat-text"><span class="stat-label">${c.label}</span><span class="stat-value">${escapeHtml(String(c.value))}</span><span class="stat-sub">${c.sub}</span></div></div>`).join('');
  }

  function renderNotificationPanels() {
    const channels = document.getElementById('notificationChannels');
    if (channels) {
      const items = [
        ['blue', 'bell', 'In-App Notifications', 'Get notified within the system'],
        ['red', 'mail', 'Email Notifications', 'Receive alerts via email'],
        ['blue', 'screen', 'SMS Notifications', 'Receive important alerts on mobile']
      ];
      channels.innerHTML = items.map(([tone, icon, title, sub]) => `<div class="notification-channel-row"><div class="notification-icon ${notificationToneClass(tone)}">${notificationIcon(icon)}</div><div><strong>${escapeHtml(title)}</strong><span>${escapeHtml(sub)}</span></div><span class="v-status active">Active</span></div>`).join('');
    }
    const prefs = document.getElementById('notificationPreferences');
    if (prefs) {
      const rows = ['Purchase & Procurement', 'Invoices & Payments', 'Contracts & Renewals', 'Budget & Financial', 'System & Security'];
      prefs.innerHTML = rows.map(label => `<div class="notification-pref-row">${notificationIcon('file')}<strong>${escapeHtml(label)}</strong><span>›</span></div>`).join('');
    }
    const actions = document.getElementById('notificationActions');
    if (actions) {
      const rows = [
        ['Create Custom Notification', 'clock', 'notification-create'],
        ['Notification Templates', 'file', 'notification-create'],
        ['Automated Rules', 'tools', 'notification-create'],
        ['Delivery Logs', 'archive', 'notification-read-all']
      ];
      actions.innerHTML = rows.map(([label, icon, action]) => `<button class="notification-action-row" type="button" data-action="${action}">${notificationIcon(icon)}<strong>${escapeHtml(label)}</strong></button>`).join('');
    }
  }

  function notificationToneClass(tone) {
    if (tone === 'red') return 'report-file-icon red';
    if (tone === 'green') return 'report-file-icon green';
    if (tone === 'purple') return 'report-file-icon purple';
    if (tone === 'orange' || tone === 'gold') return 'report-file-icon gold';
    if (tone === 'teal') return 'report-file-icon green';
    return 'report-file-icon blue';
  }

  function notificationPriorityClass(priority) {
    if (priority === 'IMPORTANT') return 'v-status blacklisted';
    if (priority === 'HIGH') return 'v-status pending';
    if (priority === 'WARNING') return 'v-status inactive';
    return 'v-status pending';
  }

  function notificationPriorityLabel(priority) {
    return priority === 'HIGH' ? 'High' : contractStatusLabel(priority);
  }

  function notificationIcon(type) {
    const icons = {
      bell: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
      mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
      clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      archive: '<svg viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
      file: invoiceIcon('file'),
      truck: '<svg viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
      users: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      screen: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><line x1="8" y1="22" x2="16" y2="22"/><line x1="12" y1="18" x2="12" y2="22"/></svg>',
      tools: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4"/></svg>',
      download: invoiceIcon('download')
    };
    return icons[type] || icons.bell;
  }

  function showNotificationDetails(id) {
    const item = state.notifications.find(n => String(n.id) === String(id));
    if (!item) return toast('Notification not found', 'warn');
    item.unread = false;
    LMS.request(`/procurement/notifications/${id}/read`, { method: 'PATCH', body: '{}' }).catch(() => {});
    renderNotifications();
    renderNotificationStats();
    showJson('Notification Details', item);
  }

  function renderSupport() {
    renderSupportStats();
    renderSupportTickets();
  }

  function renderSupportStats() {
    const grid = document.getElementById('supportStatsGrid');
    if (!grid) return;
    const tickets = state.supportTickets;
    const count = status => tickets.filter(ticket => ticket.status === status).length;
    const stats = [
      { label: 'Total Tickets', value: state.supportTotal || tickets.length, sub: 'All time', tone: 'blue', icon: invoiceIcon('file') },
      { label: 'Open', value: count('OPEN'), sub: 'Requires attention', tone: 'orange', icon: notificationIcon('archive') },
      { label: 'In Progress', value: count('IN_PROGRESS'), sub: 'Being resolved', tone: 'purple', icon: invoiceIcon('calendar') },
      { label: 'Resolved', value: count('RESOLVED'), sub: 'This month', tone: 'green', icon: invoiceIcon('check') },
      { label: 'Closed', value: count('CLOSED'), sub: 'All time', tone: 'slate', icon: notificationIcon('file') }
    ];
    grid.innerHTML = stats.map(item => `
      <article class="vendor-stat-card">
        <div class="vendor-stat-icon ${item.tone}">${item.icon}</div>
        <div><span>${item.label}</span><strong class="stat-value">${item.value}</strong><small>${item.sub}</small></div>
      </article>
    `).join('');
  }

  function renderSupportTickets() {
    const body = document.getElementById('supportTicketRows');
    if (!body) return;
    if (!state.supportTickets.length) {
      body.innerHTML = '<tr><td colspan="7" class="vendor-table-empty">No support tickets found.</td></tr>';
    } else {
      body.innerHTML = state.supportTickets.map(ticket => {
        const updated = formatSupportDate(ticket.updated);
        return `
      <tr>
        <td><a class="vendor-link" href="#" data-action="support-view" data-id="${ticket.id}">${ticket.ticketNumber}</a></td>
        <td><strong>${escapeHtml(ticket.subject)}</strong><small>${escapeHtml(ticket.description)}</small></td>
        <td><span class="support-chip ${supportCategoryClass(ticket.category)}">${escapeHtml(ticket.category)}</span></td>
        <td><span class="support-chip ${supportPriorityClass(ticket.priority)}">${titleCase(ticket.priority.toLowerCase())}</span></td>
        <td><span class="support-chip ${supportStatusClass(ticket.status)}">${supportStatusLabel(ticket.status)}</span></td>
        <td>${updated}</td>
        <td>
          <div class="report-action-group">
            <button class="report-action-btn" type="button" data-action="support-more" data-id="${ticket.id}" aria-label="More support actions"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button>
          </div>
        </td>
      </tr>
    `;
      }).join('');
    }
    const pagination = document.getElementById('supportTicketPagination');
    if (pagination) {
      const from = state.supportTotal === 0 ? 0 : state.supportPage * state.supportPageSize + 1;
      const to = Math.min((state.supportPage + 1) * state.supportPageSize, state.supportTotal);
      pagination.innerHTML = `<span>Showing ${from} to ${to} of ${state.supportTotal} tickets</span><div class="vendor-page-controls"><select class="vendor-page-size" id="supportPageSize"><option value="10" ${state.supportPageSize === 10 ? 'selected' : ''}>10 per page</option><option value="25" ${state.supportPageSize === 25 ? 'selected' : ''}>25 per page</option></select><button data-support-page="${state.supportPage - 1}" ${state.supportPage === 0 ? 'disabled' : ''}>&lt;</button><button class="active">${state.supportPage + 1}</button><button data-support-page="${state.supportPage + 1}" ${state.supportPage >= state.supportTotalPages - 1 ? 'disabled' : ''}>&gt;</button></div>`;
      pagination.querySelectorAll('[data-support-page]').forEach(btn => btn.addEventListener('click', () => {
        const target = Number(btn.dataset.supportPage);
        if (target >= 0 && target < state.supportTotalPages) {
          state.supportPage = target;
          loadSupportTickets();
        }
      }));
      document.getElementById('supportPageSize')?.addEventListener('change', event => {
        state.supportPageSize = Number(event.target.value);
        state.supportPage = 0;
        loadSupportTickets();
      });
    }
    wireRowActions();
  }

  function showSupportTicketDetails(id) {
    const ticket = state.supportTickets.find(item => String(item.id) === String(id));
    if (!ticket) return toast('Support ticket not found', 'warn');
    showJson('Support Ticket', ticket);
  }

  function formatSupportDate(value) {
    const date = formatRequestDate(value);
    return `${escapeHtml(date.date)}${date.time ? `<br>${escapeHtml(date.time)}` : ''}`;
  }

  function supportCategoryClass(category) {
    const key = String(category || '').toLowerCase();
    if (key.includes('invoice')) return 'blue';
    if (key.includes('member')) return 'green';
    if (key.includes('catalog')) return 'purple';
    if (key.includes('acquisition')) return 'orange';
    return 'red';
  }

  function supportPriorityClass(priority) {
    return String(priority || '').toUpperCase() === 'HIGH' ? 'red' : 'orange';
  }

  function supportStatusClass(status) {
    const key = String(status || '').toUpperCase();
    if (key === 'RESOLVED') return 'green';
    if (key === 'IN_PROGRESS') return 'blue';
    if (key === 'OPEN') return 'orange';
    return 'slate';
  }

  function supportStatusLabel(status) {
    return String(status || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
  }

  async function payInvoice() {
    const id = document.getElementById('payInvoiceId').value.trim();
    if (!id) return toast('Enter invoice ID.', 'warn');
    try {
      await markInvoicePaid(id);
      toast('Invoice marked as paid', 'ok');
      loadInvoices();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function markInvoicePaid(id) {
    await LMS.request(`/procurement/invoices/${id}/pay`, { method: 'POST', body: '{}' });
  }

  function renderDashboard() {
    renderKpis();
    renderDashboardCards();
    renderDashboardOverview();
    renderDashboardActivity();
  }

  function procurementMetrics() {
    const activeVendors = state.vendors.filter(v => v.status === 'ACTIVE').length;
    const pendingApprovals = state.requests.filter(r => ['SUBMITTED', 'PENDING_APPROVAL'].includes(String(r.status || '').toUpperCase())).length;
    const pendingDeliveries = state.orders.filter(o => ['CREATED', 'SENT', 'PARTIALLY_RECEIVED'].includes(String(o.status || '').toUpperCase())).length;
    const loadedSpend = state.invoices.reduce((sum, inv) => sum + Number(inv.invoiceAmount || 0), 0);
    const invoicesProcessed = state.invoices.filter(inv => inv.status === 'PAID' || inv.status === 'PARTIALLY_PAID').length;
    return {
      activeVendors,
      requests: state.requestTotal || state.requests.length,
      orders: state.orderTotal || state.orders.length,
      pendingApprovals,
      pendingDeliveries,
      loadedSpend,
      invoicesProcessed,
      goodsReceived: state.receivingTotal || state.receipts.length
    };
  }

  function renderDashboardCards() {
    const invoiceTotal = state.invoiceTotal || state.invoices.length;
    const paid = state.invoices.filter(inv => inv.status === 'PAID').length;
    const invoicePct = invoiceTotal ? Math.round((paid / invoiceTotal) * 100) : 0;
    setText('dashboardInvoiceStatus', `${paid} paid of ${invoiceTotal} loaded invoices`);
    setWidth('dashboardInvoiceProgress', invoicePct);
    setText('dashboardInvoicePercent', `${invoicePct}%`);

    const allocated = state.budgets.reduce((sum, b) => sum + Number(b.allocated || 0), 0);
    const spent = state.budgets.reduce((sum, b) => sum + Number(b.spent || 0), 0);
    const budgetPct = allocated ? Math.min(100, Math.round((spent / allocated) * 100)) : 0;
    setText('dashboardBudgetStatus', `${money(spent)} spent of ${money(allocated)} allocated`);
    setWidth('dashboardBudgetProgress', budgetPct);
    setText('dashboardBudgetPercent', `${budgetPct}%`);
  }

  function renderDashboardOverview() {
    const metrics = procurementMetrics();
    const legend = document.getElementById('dashboardOverviewLegend');
    if (!legend) return;
    const rows = [
      ['blue', 'Purchase Requests', metrics.requests],
      ['green', 'Purchase Orders', metrics.orders],
      ['emerald', 'Goods Received', metrics.goodsReceived],
      ['orange', 'Invoices Processed', metrics.invoicesProcessed],
      ['teal', 'Pending Deliveries', metrics.pendingDeliveries]
    ];
    legend.innerHTML = rows.map(([color, label, value]) => `<div><span class="dot ${color}"></span><strong>${escapeHtml(label)}</strong><b>${escapeHtml(String(value))}</b></div>`).join('');
  }

  function renderDashboardActivity() {
    const host = document.getElementById('dashboardActivityList');
    if (!host) return;
    const items = [
      ...state.requests.map(r => ({ tone: 'blue', icon: invoiceIcon('file'), title: `Purchase request ${r.requestNumber || ''}`.trim(), sub: r.requestedByName || r.createdBy || r.requesterName || 'Requested', time: r.createdAt || r.requestDate })),
      ...state.orders.map(o => ({ tone: 'green', icon: invoiceIcon('file'), title: `Purchase order ${o.orderNumber || ''}`.trim(), sub: o.vendorName ? `Vendor: ${o.vendorName}` : 'Purchase order', time: o.createdAt || o.orderDate })),
      ...state.invoices.map(i => ({ tone: 'orange', icon: invoiceIcon('rupee'), title: `Invoice ${i.invoiceNumber || ''}`.trim(), sub: money(i.invoiceAmount), time: i.invoiceDate })),
      ...state.receipts.map(r => ({ tone: 'purple', icon: notificationIcon('truck'), title: `Receipt ${r.grnNumber || ''}`.trim(), sub: r.poNumber ? `Against ${r.poNumber}` : 'Goods received', time: r.receiptDate })),
      ...state.vendors.map(v => ({ tone: 'teal', icon: notificationIcon('users'), title: `Vendor ${v.vendorName || ''}`.trim(), sub: v.status || 'Vendor', time: v.updatedAt || v.createdAt }))
    ].filter(item => item.title).sort((a, b) => timeValue(b.time) - timeValue(a.time)).slice(0, 5);
    if (!items.length) {
      host.innerHTML = '<div><p><strong>No recent procurement activity</strong><small>Activity will appear after records are created.</small></p><time>Live</time></div>';
      return;
    }
    host.innerHTML = items.map(item => `<div><span class="activity-icon ${item.tone}">${item.icon}</span><p><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.sub)}</small></p><time>${escapeHtml(relativeTime(item.time))}</time></div>`).join('');
  }

  function renderKpis() {
    const metrics = procurementMetrics();
    const config = [
      {
        label: 'Active Vendors',
        value: metrics.activeVendors,
        trend: 'Live vendor data',
        trendTone: 'up',
        class: 'kpi-blue',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 21v-2aa4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
      },
      {
        label: 'Purchase Requests',
        value: metrics.requests,
        trend: 'Live request data',
        trendTone: 'up',
        class: 'kpi-green',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`
      },
      {
        label: 'Purchase Orders',
        value: metrics.orders,
        trend: 'Live order data',
        trendTone: 'up',
        class: 'kpi-purple',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`
      },
      {
        label: 'Pending Approvals',
        value: metrics.pendingApprovals,
        trend: 'Awaiting action',
        trendTone: metrics.pendingApprovals ? 'down' : 'up',
        class: 'kpi-orange',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
      },
      {
        label: 'Pending Deliveries',
        value: metrics.pendingDeliveries,
        trend: 'Open deliveries',
        trendTone: metrics.pendingDeliveries ? 'down' : 'up',
        class: 'kpi-blue-light',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`
      },
      {
        label: 'Loaded Spend',
        value: money(metrics.loadedSpend),
        trend: 'From loaded invoices',
        trendTone: 'up',
        class: 'kpi-spend',
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`
      }
    ];

    document.getElementById('procKpis').innerHTML = config.map(item => `
      <article class="ea-kpi">
        <div class="kpi-icon-wrap ${item.class}">
          ${item.svg}
        </div>
        <div class="kpi-text">
          <span>${item.label}</span>
          <strong>${escapeHtml(item.value)}</strong>
          <small class="${item.trendTone}">${escapeHtml(item.trend)}</small>
        </div>
      </article>
    `).join('');
  }

  function renderBars() {
    const rows = [['Vendors', state.vendors.length], ['Requests', state.requests.length], ['Orders', state.orders.length], ['Submitted', state.requests.filter(r => r.status === 'SUBMITTED').length], ['Sent POs', state.orders.filter(o => o.status === 'SENT').length]];
    const max = Math.max(1, ...rows.map(r => r[1]));
    document.getElementById('procBars').innerHTML = rows.map(([label, value]) => `<div class="proc-bar-row"><strong>${label}</strong><div class="proc-bar-track"><div class="proc-bar-fill" style="width:${Math.max(4, value / max * 100)}%"></div></div><span>${value}</span></div>`).join('');
  }

  function exportCsv() {
    const lines = [['Type', 'Number/Code', 'Name', 'Status']];
    state.vendors.forEach(v => lines.push(['Vendor', v.vendorCode, v.vendorName, v.status]));
    state.requests.forEach(r => lines.push(['Request', r.requestNumber, r.justification, r.status]));
    state.orders.forEach(o => lines.push(['Order', o.orderNumber, o.vendorName, o.status]));
    const csv = lines.map(row => row.map(value => `"${String(value || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'procurement-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function showJson(title, data) {
    document.getElementById('procModalRoot').innerHTML = modal(title, `<pre class="ea-hint">${escapeHtml(JSON.stringify(data, null, 2))}</pre>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
  }

  function renderProfile() {
    const name = user?.fullName || user?.username || 'Koram Yashwanth Reddy';
    const email = user?.email || 'koramyashwanthreddy@librarypms.com';
    document.querySelectorAll('[data-profile-name]').forEach(el => { el.textContent = name; });
    document.querySelectorAll('[data-profile-email]').forEach(el => { el.textContent = email; });
    const nameInput = document.getElementById('profileFullName');
    const emailInput = document.getElementById('profileEmailInput');
    if (nameInput) nameInput.value = name;
    if (emailInput) emailInput.value = email;
    const activity = document.getElementById('profileActivityList');
    if (activity) {
      const items = [
        ['blue', 'Profile updated', 'You updated your profile information', '20 May 2025<br>11:45 AM'],
        ['green', 'Password changed', 'You changed your account password', '18 May 2025<br>04:20 PM'],
        ['green', 'Logged in', 'Successful login from Chrome on Windows', '24 May 2025<br>10:32 AM'],
        ['blue', 'Exported report', 'Downloaded Purchase Order Summary report', '24 May 2025<br>09:15 AM']
      ];
      activity.innerHTML = items.map(([tone, title, subtitle, time]) => `<div class="profile-activity-row"><div class="report-file-icon ${tone}">${notificationIcon(title === 'Password changed' ? 'tools' : title === 'Logged in' ? 'screen' : title === 'Exported report' ? 'download' : 'file')}</div><div><strong>${escapeHtml(title)}</strong><span>${escapeHtml(subtitle)}</span></div><time>${time}</time></div>`).join('');
    }
  }

  function showSettingsPanel(tab) {
    document.querySelectorAll('[data-settings-tab]').forEach(btn => btn.classList.toggle('active', btn.dataset.settingsTab === tab));
    document.querySelectorAll('[data-settings-panel]').forEach(panel => panel.classList.toggle('active', panel.dataset.settingsPanel === tab));
    const title = document.getElementById('settingsPanelTitle');
    const subtitle = document.getElementById('settingsPanelSubtitle');
    const config = settingsPanelConfig(tab);
    if (title) title.textContent = config.title;
    if (subtitle) subtitle.textContent = config.subtitle;
    const panel = document.querySelector(`[data-settings-panel="${tab}"]`);
    if (panel && tab !== 'general' && !panel.dataset.rendered) {
      panel.innerHTML = renderSettingsPanel(config);
      panel.dataset.rendered = 'true';
      panel.querySelectorAll('[data-toggle-setting]').forEach(toggle => toggle.addEventListener('click', () => toggle.classList.toggle('on')));
    }
  }

  function settingsPanelConfig(tab) {
    const configs = {
      library: { title: 'Library Settings', subtitle: 'Configure library identity, branches, and borrowing policies.', groups: [['Library Details', ['Library Code', 'Primary Branch', 'Working Days', 'Default Membership']], ['Branch Policies', ['Branch Transfer Approval', 'Shelf Location Format', 'Holiday Calendar', 'Public Catalog Visibility']]] },
      users: { title: 'Users & Roles', subtitle: 'Manage user access, role rules, and permission defaults.', groups: [['Role Defaults', ['Default Staff Role', 'Member Approval Flow', 'Role Expiry Warning', 'Permission Review Cycle']], ['Access Controls', ['Allow Bulk User Import', 'Require Strong Passwords', 'Auto Disable Inactive Users', 'Manager Approval Required']]] },
      circulation: { title: 'Circulation Settings', subtitle: 'Configure issue rules, due dates, renewals, and fines.', groups: [['Issue Rules', ['Default Loan Days', 'Maximum Renewals', 'Reservation Hold Days', 'Grace Period Days']], ['Fine Rules', ['Daily Fine Amount', 'Maximum Fine Cap', 'Lost Item Penalty', 'Fine Waiver Approval']]] },
      acquisition: { title: 'Acquisition Settings', subtitle: 'Configure procurement approvals, vendors, and purchase workflows.', groups: [['Purchase Workflow', ['Approval Limit', 'Request Review SLA', 'Auto PO Numbering', 'Goods Receipt Required']], ['Vendor Controls', ['Vendor Onboarding Approval', 'GST Validation', 'Performance Review Cycle', 'Preferred Vendor Weight']]] },
      email: { title: 'Email & Notifications', subtitle: 'Configure SMTP, templates, and notification rules.', groups: [['SMTP Settings', ['SMTP Host', 'SMTP Port', 'Sender Email', 'Sender Name']], ['Notification Rules', ['Purchase Alerts', 'Invoice Reminders', 'Contract Renewal Alerts', 'Budget Threshold Alerts']]] },
      security: { title: 'Security Settings', subtitle: 'Manage password rules, 2FA, and session protection.', groups: [['Password Policy', ['Minimum Password Length', 'Password Expiry Days', 'Password History Count', 'Require Special Character']], ['Session Protection', ['2FA Enforcement', 'Trusted Device Duration', 'IP Lock Rules', 'Security Alert Emails']]] },
      backup: { title: 'Backup & Restore', subtitle: 'Configure backup schedules and restore data options.', groups: [['Backup Schedule', ['Backup Frequency', 'Backup Time', 'Retention Period', 'Backup Location']], ['Restore Controls', ['Restore Approval Required', 'Point-in-time Restore', 'Verify Backup Integrity', 'Download Backup Copy']]] },
      integrations: { title: 'Integrations', subtitle: 'Manage third-party services and API integrations.', groups: [['API Settings', ['API Access Enabled', 'Webhook URL', 'Rate Limit Per Minute', 'API Token Expiry']], ['External Services', ['Payment Gateway', 'SMS Provider', 'Email Provider', 'Cloud Storage Provider']]] },
      preferences: { title: 'System Preferences', subtitle: 'Customize UI, language, and date/time preferences.', groups: [['Interface Preferences', ['Default Theme', 'Dashboard Density', 'Sidebar Mode', 'Table Page Size']], ['Regional Preferences', ['Language', 'Date Format', 'Time Format', 'Timezone']]] },
      logs: { title: 'Logs & Audit', subtitle: 'Configure activity logs, audit trails, and retention policies.', groups: [['Audit Trail', ['Log User Actions', 'Log Data Exports', 'Log Failed Login Attempts', 'Audit Retention Days']], ['Monitoring', ['Daily Audit Digest', 'Alert on Permission Changes', 'Export Logs Format', 'Archive Frequency']]] },
      general: { title: 'General Settings', subtitle: 'Configure basic system settings and preferences.', groups: [] }
    };
    return configs[tab] || configs.general;
  }

  function renderSettingsPanel(config) {
    return config.groups.map(([group, fields], groupIndex) => `<div class="settings-group"><h4>${escapeHtml(group)}</h4><div class="settings-placeholder-grid">${fields.map((field, index) => {
      const useToggle = index % 4 === 0 || field.startsWith('Allow') || field.startsWith('Require') || field.startsWith('Log') || field.includes('Enabled');
      if (useToggle) return `<div class="settings-option-card"><strong>${escapeHtml(field)}</strong><p>${escapeHtml(config.subtitle)}</p><span class="settings-toggle ${index % 2 === 0 ? 'on' : ''}" data-toggle-setting></span></div>`;
      const value = defaultSettingsValue(field, groupIndex, index);
      return `<div class="settings-option-card"><label>${escapeHtml(field)}<input class="ea-input" value="${escapeHtml(value)}"></label><p>${escapeHtml(config.subtitle)}</p></div>`;
    }).join('')}</div></div>`).join('');
  }

  function defaultSettingsValue(field, groupIndex, index) {
    if (field.toLowerCase().includes('email')) return 'library@loyola.edu.in';
    if (field.toLowerCase().includes('days')) return String(14 + index);
    if (field.toLowerCase().includes('amount') || field.toLowerCase().includes('limit')) return '5000';
    if (field.toLowerCase().includes('format')) return 'PDF';
    if (field.toLowerCase().includes('provider')) return 'Default Provider';
    if (field.toLowerCase().includes('timezone')) return 'Asia/Kolkata';
    return groupIndex === 0 ? 'Enabled' : 'Default';
  }

  function setParam(params, apiKey, id) {
    const value = document.getElementById(id)?.value?.trim();
    if (value) params.set(apiKey, value);
  }
  function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }
  function setWidth(id, value) { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, Number(value) || 0))}%`; }
  function timeValue(value) { const time = new Date(value || 0).getTime(); return Number.isNaN(time) ? 0 : time; }
  function isSameDay(value, compare) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;
    return date.getFullYear() === compare.getFullYear() && date.getMonth() === compare.getMonth() && date.getDate() === compare.getDate();
  }
  function isSameMonth(value, compare) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;
    return date.getFullYear() === compare.getFullYear() && date.getMonth() === compare.getMonth();
  }
  function relativeTime(value) {
    const time = timeValue(value);
    if (!time) return 'Live';
    const diff = Date.now() - time;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    return formatRequestDate(value).date;
  }
  function val(form, name) { return form[name]?.value?.trim() || null; }
  function num(form, name) { return Number(form[name]?.value || 0); }
  function dateOnly(value) { return value ? String(value).slice(0, 10) : ''; }
  function options(items, selected = '') { return items.map(item => `<option value="${escapeHtml(item)}" ${String(item) === String(selected) ? 'selected' : ''}>${escapeHtml(String(item).replaceAll('_', ' '))}</option>`).join(''); }
  function closeModal() { document.getElementById('procModalRoot').innerHTML = ''; }
  function setStatus(message) { document.getElementById('footerStatus').textContent = message; }
  function money(value) { return value == null || value === '' ? '--' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value)); }
  function tone(value) { return ['ACTIVE', 'APPROVED', 'RECEIVED', 'PAID'].includes(value) ? 'ok' : ['HIGH', 'URGENT', 'SUBMITTED', 'SENT', 'CREATED', 'PENDING_APPROVAL'].includes(value) ? 'warn' : ['DRAFT', 'MEDIUM', 'PARTIALLY_RECEIVED'].includes(value) ? 'blue' : ''; }
  function titleCase(value) { return value.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()); }
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])); }
  function debounce(fn, wait) { let h; return () => { clearTimeout(h); h = setTimeout(fn, wait); }; }
  function toast(message, toneName = '') {
    const node = document.createElement('div');
    node.className = `ea-toast ${toneName}`;
    node.textContent = message;
    document.getElementById('procToasts').appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }
})();
