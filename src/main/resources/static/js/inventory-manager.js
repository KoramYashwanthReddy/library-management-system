(function () {
  const state = { audits: [], report: {}, page: 0, size: 10 };
  const unsupported = 'Action opened';
  const currentUser = LMS.currentUser();

  const can = {
    auditCreate: hasRole('INVENTORY_MANAGER') || hasRole('ADMIN') || hasRole('SUPER_ADMIN'),
    auditWork: hasRole('INVENTORY_MANAGER') || hasRole('AUDITOR') || hasRole('ADMIN') || hasRole('SUPER_ADMIN'),
    auditApprove: hasRole('ADMIN') || hasRole('SUPER_ADMIN'),
    branchTransfer: hasRole('INVENTORY_MANAGER') || hasRole('LIBRARIAN') || hasRole('BRANCH_ADMIN') || hasRole('SYSTEM_ADMIN') || hasRole('SUPER_ADMIN'),
    branchStats: hasRole('INVENTORY_MANAGER') || hasRole('LIBRARIAN') || hasRole('BRANCH_ADMIN') || hasRole('SYSTEM_ADMIN') || hasRole('SUPER_ADMIN')
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-user-name]').forEach(el => {
      el.textContent = currentUser?.fullName || currentUser?.username || 'Inventory user';
    });
    clearInventoryManagerDemoData();
    updateInventoryManagerMetricCards();
    renderProfile();
    wireNavigation();
    wireActions();
    loadDashboard();
    showSection('dashboard');
    
    renderDashboardKpis();
    renderDonutChart();
    renderLineChart();
    renderRecentActivity();
    renderAlerts();

    // Render local inventory catalog list and sub-items
    renderAllInventory();
    renderCategories();
    renderPublishers();
    renderSuppliers();
    renderTags();
    wireInventoryFilters();

    // Book Copies
    renderBookCopies();
    wireBookCopiesEvents();

    // Barcode Center
    renderBarcodeQueue();
    wireBarcodeCenterEvents();

    // Shelf Management
    renderShelves();
    wireShelfManagementEvents();

    // Stock Verification
    renderStockVerifications();
    wireStockVerificationEvents();

    // Damaged Books
    renderDamagedBooks();
    wireDamagedBooksEvents();

    // Lost Books
    renderLostBooks();
    wireLostBooksEvents();

    // Book Transfers
    renderBookTransfers();
    wireBookTransfersEvents();

    // Inventory Audit Management
    renderInventoryAuditManagement();
    wireInventoryAuditManagementEvents();

    // Reports Management
    renderInventoryReports();
    wireInventoryReportsEvents();

    // Notifications Management
    renderNotificationsManagement();
    wireNotificationsManagementEvents();

    // Profile Management
    renderProfileManagement('personal');
    wireProfileManagementEvents();

    // Settings Management
    renderSettingsManagement('general');
    wireSettingsManagementEvents();

    // Support Management
    renderSupportManagement();
    wireSupportManagementEvents();

    loadInventoryManagerRealData();
  });

  function hasRole(role) {
    return LMS.roles().some(item => item === role || item === `ROLE_${role}`) || currentUser?.role === role;
  }

  const realData = {
    inventory: [],
    inventoryStats: null,
    books: [],
    categories: [],
    publishers: [],
    authors: [],
    audits: [],
    auditReport: null,
    reports: [],
    reportStats: null,
    notifications: [],
    notificationStats: null,
    branches: [],
    branchStats: null,
    transfers: [],
    dashboardCharts: [],
    tickets: [],
    faqs: [],
    supportStatus: null,
    profile: null
  };

  function clearInventoryManagerDemoData() {
    [
      mockInventoryItems, mockCategories, mockPublishers, mockSuppliers, mockTags, mockCopiesData,
      mockBarcodeQueue, mockShelves, mockStockVerifications, mockDamagedBooks, mockLostBooks,
      mockBookTransfers, mockInventoryAudits, mockInventoryReports, mockNotifications,
      mockSupportTickets, mockSupportFaqs
    ].forEach(list => {
      if (Array.isArray(list)) list.length = 0;
    });
  }

  async function loadInventoryManagerRealData() {
    setStatus('Loading real inventory data...');
    const requests = {
      inventory: LMS.request('/inventory?page=0&size=500&sortBy=updatedAt&direction=DESC'),
      inventoryStats: LMS.request('/inventory/statistics'),
      books: LMS.request('/books?page=0&size=500&sortBy=title&direction=ASC'),
      categories: LMS.request('/categories?page=0&size=300&sortBy=displayOrder&direction=ASC'),
      publishers: LMS.request('/publishers?page=0&size=300&sortBy=name&direction=ASC'),
      authors: LMS.request('/authors?page=0&size=300&sortBy=fullName&direction=ASC'),
      audits: LMS.request('/inventory-audits?page=0&size=200&sortBy=scheduledDate&direction=DESC'),
      auditReport: LMS.request('/inventory-audits/report'),
      reports: LMS.request('/reports?page=0&size=200&sortBy=generatedTime&direction=DESC'),
      reportStats: LMS.request('/reports/statistics'),
      notifications: LMS.request('/notifications?page=0&size=200&sortBy=createdAt&direction=DESC'),
      notificationStats: LMS.request('/notifications/statistics'),
      branches: LMS.request('/branches?page=0&size=200&sortBy=branchName&direction=ASC'),
      branchStats: LMS.request('/branches/statistics'),
      transfers: LMS.request('/branches/transfers?page=0&size=200'),
      dashboardCharts: LMS.request('/dashboard/charts'),
      tickets: LMS.request('/support/tickets/my?page=0&size=50'),
      faqs: LMS.request('/support/faqs'),
      supportStatus: LMS.request('/support/status'),
      profile: LMS.request('/auth/me')
    };
    const entries = await Promise.all(Object.entries(requests).map(async ([key, promise]) => {
      try {
        return [key, await promise];
      } catch (error) {
        console.warn(`Inventory Manager real data load failed for ${key}:`, error);
        return [key, null];
      }
    }));
    const data = Object.fromEntries(entries);
    hydrateInventoryManagerData(data);
    rerenderInventoryManagerSections();
    const loaded = realData.inventory.length + realData.books.length + realData.audits.length + realData.reports.length + realData.notifications.length;
    setStatus(`${loaded.toLocaleString()} real records loaded`);
  }

  function hydrateInventoryManagerData(data) {
    realData.inventory = pageRows(data.inventory);
    realData.inventoryStats = data.inventoryStats || {};
    realData.books = pageRows(data.books);
    realData.categories = pageRows(data.categories);
    realData.publishers = pageRows(data.publishers);
    realData.authors = pageRows(data.authors);
    realData.audits = pageRows(data.audits);
    realData.auditReport = data.auditReport || {};
    realData.reports = pageRows(data.reports);
    realData.reportStats = data.reportStats || {};
    realData.notifications = pageRows(data.notifications);
    realData.notificationStats = data.notificationStats || {};
    realData.branches = pageRows(data.branches);
    realData.branchStats = data.branchStats || {};
    realData.transfers = Array.isArray(data.transfers) ? data.transfers : pageRows(data.transfers);
    realData.dashboardCharts = Array.isArray(data.dashboardCharts) ? data.dashboardCharts : [];
    realData.tickets = pageRows(data.tickets);
    realData.faqs = Array.isArray(data.faqs) ? data.faqs : pageRows(data.faqs);
    realData.supportStatus = data.supportStatus || {};
    realData.profile = data.profile || currentUser || {};
    hydrateProfileStaticElements();

    replaceArray(mockCopiesData, realData.inventory.map(copyToCopyRow));
    replaceArray(mockBarcodeQueue, realData.inventory.map(copyToBarcodeRow));
    replaceArray(mockInventoryItems, buildInventoryRows(realData.books, realData.inventory));
    replaceArray(mockCategories, buildCategoryRows(realData.books, realData.inventory));
    replaceArray(mockPublishers, buildPublisherRows(realData.books));
    replaceArray(mockSuppliers, buildSupplierRows(realData.inventory));
    replaceArray(mockTags, buildTagRows(realData.books));
    replaceArray(mockShelves, buildShelfRows(realData.inventory));
    replaceArray(mockStockVerifications, realData.audits.map(auditToStockRow));
    replaceArray(mockInventoryAudits, realData.audits.map(auditToMgmtRow));
    replaceArray(mockDamagedBooks, realData.inventory.filter(isDamagedCopy).map(copyToDamagedRow));
    replaceArray(mockLostBooks, realData.inventory.filter(copy => upper(copy.status) === 'LOST').map(copyToLostRow));
    replaceArray(mockBookTransfers, realData.transfers.map(transferToRow));
    replaceArray(mockInventoryReports, realData.reports.map(reportToRow));
    replaceArray(mockNotifications, realData.notifications.map(notificationToRow));
    replaceArray(mockSupportTickets, realData.tickets.map(ticketToRow));
    replaceArray(mockSupportFaqs, realData.faqs.map(faq => typeof faq === 'string' ? faq : (faq.question || faq.title || faq.subject || 'Support article')));
  }

  function rerenderInventoryManagerSections() {
    updateInventoryManagerMetricCards();
    renderDashboardKpis();
    renderDonutChart();
    renderLineChart();
    renderRecentActivity();
    renderAlerts();
    renderAllInventory();
    renderCategories();
    renderPublishers();
    renderSuppliers();
    renderTags();
    renderBookCopies();
    renderBarcodeQueue();
    renderShelves();
    renderStockVerifications();
    renderDamagedBooks();
    renderLostBooks();
    renderBookTransfers();
    renderInventoryAuditManagement();
    renderInventoryReports();
    renderNotificationsManagement();
    renderSupportManagement();
    renderProfileManagement(document.querySelector('[data-profile-tab].active')?.dataset.profileTab || 'personal');
    updateInventoryManagerMetricCards();
  }

  function updateInventoryManagerMetricCards() {
    const stats = realData.inventoryStats || {};
    const audit = realData.auditReport || {};
    const copyRows = mockCopiesData;
    const invRows = mockInventoryItems;
    const shelfRows = mockShelves;
    const stockRows = mockStockVerifications;
    const damagedRows = mockDamagedBooks;
    const lostRows = mockLostBooks;
    const transferRows = mockBookTransfers;
    const auditRows = mockInventoryAudits;
    const reportRows = mockInventoryReports;
    const notificationRows = mockNotifications;
    const count = (rows, predicate) => rows.filter(predicate).length;
    const statusCount = (rows, status) => count(rows, row => upper(row.status) === upper(status));
    const pct = (part, total) => total ? `${Math.round((part / total) * 1000) / 10}% of total` : '0% of total';
    const monthCount = rows => count(rows, row => row.month || isCurrentMonth(row.date || row.startedOn || row.requestedOn || row.time));
    const n = value => Number(value || 0).toLocaleString();
    const totalCopies = Number(stats.totalCopies ?? copyRows.length);
    const availableCopies = Number(stats.availableCopies ?? statusCount(copyRows, 'Available'));
    const issuedCopies = Number(stats.issuedCopies ?? statusCount(copyRows, 'Issued'));
    const reservedCopies = Number(stats.reservedCopies ?? statusCount(copyRows, 'Reserved'));
    const lostCopies = Number(stats.lostCopies ?? statusCount(copyRows, 'Lost'));
    const damagedCopies = Number(stats.damagedCopies ?? statusCount(copyRows, 'Damaged'));
    const repairedDamaged = statusCount(damagedRows, 'Repaired');
    const pendingDamaged = statusCount(damagedRows, 'Pending Repair');
    const repairDamaged = statusCount(damagedRows, 'Under Repair');
    const withdrawnDamaged = statusCount(damagedRows, 'Withdrawn');
    const unresolvedLost = statusCount(lostRows, 'Unresolved');
    const resolvedLost = statusCount(lostRows, 'Resolved');
    const finePending = lostRows.filter(row => upper(row.status) !== 'RESOLVED').reduce((sum, row) => sum + Number(row.fine || 0), 0);

    updateCardRow('.inv-stat-row', [
      [n(invRows.length), 'Unique titles'],
      [n(totalCopies), 'All physical copies'],
      [n(availableCopies), pct(availableCopies, totalCopies)],
      [n(issuedCopies), pct(issuedCopies, totalCopies)],
      [n(damagedCopies), pct(damagedCopies, totalCopies)],
      [n(lostCopies), pct(lostCopies, totalCopies)]
    ]);
    updateCardRow('[data-section="copies"] .inv-stat-row', [
      [n(totalCopies), 'All physical copies'],
      [n(availableCopies), pct(availableCopies, totalCopies)],
      [n(issuedCopies), pct(issuedCopies, totalCopies)],
      [n(reservedCopies), pct(reservedCopies, totalCopies)],
      [n(lostCopies), pct(lostCopies, totalCopies)],
      [n(damagedCopies), pct(damagedCopies, totalCopies)]
    ]);
    updateCardRow('.bc-stat-row', [
      [n(mockBarcodeQueue.length), 'From loaded copies'],
      [n(mockBarcodeQueue.length), 'Ready to print'],
      [n(mockBarcodeQueue.reduce((sum, row) => sum + Number(row.qty || 0), 0)), 'Generated barcodes'],
      [n(count(mockBarcodeQueue, row => upper(row.status).includes('ERROR'))), 'Needs review']
    ]);
    updateCardRow('.shelf-stat-row', [
      [n(shelfRows.length), 'Loaded shelves'],
      [n(count(shelfRows, row => upper(row.status) === 'ACTIVE')), pct(count(shelfRows, row => upper(row.status) === 'ACTIVE'), shelfRows.length)],
      [n(count(shelfRows, row => Number(row.utilization || 0) > 0)), pct(count(shelfRows, row => Number(row.utilization || 0) > 0), shelfRows.length)],
      [n(count(shelfRows, row => Number(row.utilization || 0) === 0)), pct(count(shelfRows, row => Number(row.utilization || 0) === 0), shelfRows.length)],
      [n(statusCount(shelfRows, 'Maintenance')), pct(statusCount(shelfRows, 'Maintenance'), shelfRows.length)],
      [n(new Set(shelfRows.map(row => row.location).filter(Boolean)).size), 'Library branches']
    ]);
    updateCardRow('.stock-stat-row', [
      [n(stockRows.length), 'Loaded sessions'],
      [n(statusCount(stockRows, 'Completed')), pct(statusCount(stockRows, 'Completed'), stockRows.length)],
      [n(statusCount(stockRows, 'In Progress')), pct(statusCount(stockRows, 'In Progress'), stockRows.length)],
      [n(statusCount(stockRows, 'Pending')), pct(statusCount(stockRows, 'Pending'), stockRows.length)],
      [n(stockRows.reduce((sum, row) => sum + Number(row.discrepancies || 0), 0)), 'From sessions'],
      [n(stockRows.reduce((sum, row) => sum + Number(row.scanned || 0), 0)), 'Items scanned']
    ]);
    updateCardRow('.damaged-stat-row', [
      [n(damagedRows.length), 'Loaded damaged copies'],
      [n(pendingDamaged), pct(pendingDamaged, damagedRows.length)],
      [n(repairDamaged), pct(repairDamaged, damagedRows.length)],
      [n(repairedDamaged), pct(repairedDamaged, damagedRows.length)],
      [n(withdrawnDamaged), pct(withdrawnDamaged, damagedRows.length)]
    ]);
    updateCardRow('.lost-stat-row', [
      [n(lostRows.length), 'Loaded lost copies'],
      [n(monthCount(lostRows)), pct(monthCount(lostRows), lostRows.length)],
      [n(unresolvedLost), pct(unresolvedLost, lostRows.length)],
      [n(resolvedLost), pct(resolvedLost, lostRows.length)],
      [`₹ ${n(finePending)}`, `From ${n(unresolvedLost)} books`],
      [n(count(lostRows, row => row.month && upper(row.status) === 'RESOLVED')), pct(count(lostRows, row => row.month && upper(row.status) === 'RESOLVED'), lostRows.length)]
    ]);
    updateCardRow('.transfer-stat-row', [
      [n(transferRows.length), 'Loaded transfers'],
      [n(statusCount(transferRows, 'Completed')), pct(statusCount(transferRows, 'Completed'), transferRows.length)],
      [n(statusCount(transferRows, 'In Transit')), pct(statusCount(transferRows, 'In Transit'), transferRows.length)],
      [n(statusCount(transferRows, 'Pending')), pct(statusCount(transferRows, 'Pending'), transferRows.length)],
      [n(statusCount(transferRows, 'Cancelled')), pct(statusCount(transferRows, 'Cancelled'), transferRows.length)],
      [n(transferRows.reduce((sum, row) => sum + Number(row.books || 0), 0)), 'Books transferred']
    ]);
    updateCardRow('.audit-mgmt-stat-row', [
      [n(auditRows.length), 'Loaded audits'],
      [n(statusCount(auditRows, 'Completed')), pct(statusCount(auditRows, 'Completed'), auditRows.length)],
      [n(statusCount(auditRows, 'In Progress')), pct(statusCount(auditRows, 'In Progress'), auditRows.length)],
      [n(auditRows.reduce((sum, row) => sum + Number(row.discrepancies || 0), 0) || audit.discrepanciesFound || 0), 'From audits'],
      [n(audit.missingBooks || 0), 'From audit report'],
      [auditRows[0]?.date || '-', auditRows[0]?.location || 'Last loaded audit']
    ]);
    updateCardRow('.reports-mgmt-stat-row', [
      [n(reportRows.length), 'Loaded reports'],
      [n(monthCount(reportRows)), pct(monthCount(reportRows), reportRows.length)],
      [n(count(reportRows, row => upper(row.status).includes('SCHEDULE'))), pct(count(reportRows, row => upper(row.status).includes('SCHEDULE')), reportRows.length)],
      [n(realData.reportStats?.totalDownloads || 0), 'Downloads'],
      [reportRows[0]?.date || '-', reportRows[0]?.name || 'Last generated']
    ]);
    updateCardRow('.notif-mgmt-stat-row', [
      [n(notificationRows.length), `${n(count(notificationRows, row => row.unread))} unread`],
      [n(count(notificationRows, row => row.important)), 'Action required'],
      [n(count(notificationRows, row => upper(row.category).includes('STOCK'))), 'Stock related'],
      [n(count(notificationRows, row => upper(row.category).includes('LOST') || upper(row.category).includes('DAMAGE'))), 'Loss/damage'],
      [n(count(notificationRows, row => upper(row.category).includes('SYSTEM'))), 'System']
    ]);

    updateTabCounts('[data-copies-tab]', {
      '': totalCopies,
      Available: availableCopies,
      Issued: issuedCopies,
      Reserved: reservedCopies,
      Lost: lostCopies,
      Damaged: damagedCopies
    });
    updateTabCounts('[data-stock-tab]', statusCountMap(stockRows, { '': stockRows.length, 'In Progress': 'In Progress', Completed: 'Completed', Pending: 'Pending', Discrepancies: row => Number(row.discrepancies || 0) > 0 }));
    updateTabCounts('[data-transfer-tab]', statusCountMap(transferRows, { '': transferRows.length, Pending: 'Pending', 'In Transit': 'In Transit', Completed: 'Completed', Cancelled: 'Cancelled' }));
    updateTabCounts('[data-damaged-tab]', statusCountMap(damagedRows, { '': damagedRows.length, 'Pending Repair': 'Pending Repair', 'Under Repair': 'Under Repair', Repaired: 'Repaired', Withdrawn: 'Withdrawn' }));
    updateTabCounts('[data-lost-tab]', statusCountMap(lostRows, { '': lostRows.length, Unresolved: 'Unresolved', Resolved: 'Resolved', 'Reported This Month': row => row.month || isCurrentMonth(row.date) }));
    updateTabCounts('[data-audit-mgmt-tab]', statusCountMap(auditRows, { '': auditRows.length, 'In Progress': 'In Progress', Completed: 'Completed', Discrepancies: row => Number(row.discrepancies || 0) > 0, Scheduled: 'Scheduled' }));
    updateNotificationCategoryCounts(notificationRows);
    updateSummaryCards({
      shelfRows, stockRows, damagedRows, lostRows, transferRows, auditRows, reportRows, notificationRows,
      audit, totalCopies, availableCopies, damagedCopies, lostCopies
    });
  }

  function updateSummaryCards(ctx) {
    const setHtml = (selector, html) => {
      const el = document.querySelector(selector);
      if (el) el.innerHTML = html;
    };
    const setText = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };
    const pctText = (part, total) => total ? `${nLocal(part)} (${Math.round((part / total) * 1000) / 10}%)` : '0 (0%)';
    const byStatus = (rows, status) => rows.filter(row => upper(row.status) === upper(status)).length;
    const byCategory = (rows, category) => rows.filter(row => row.category === category).length;
    const byLocation = rows => {
      const map = new Map();
      rows.forEach(row => {
        const key = row.location || row.branch || row.from || 'Unassigned';
        map.set(key, (map.get(key) || 0) + 1);
      });
      return [...map.entries()].sort((a, b) => b[1] - a[1]);
    };

    setHtml('.shelf-donut span', `${nLocal(ctx.shelfRows.length)}<small>Total</small>`);
    setHtml('.stock-donut span', `${nLocal(ctx.stockRows.reduce((sum, row) => sum + Number(row.scanned || 0), 0))}<small>Total Items</small>`);
    setHtml('.transfer-donut span', `${nLocal(ctx.transferRows.length)}<small>Total</small>`);
    setHtml('.damaged-donut span', `${nLocal(ctx.damagedRows.length)}<small>Total</small>`);
    setHtml('.lost-donut span', `${nLocal(ctx.lostRows.length)}<small>Total</small>`);
    setHtml('.audit-mgmt-donut span', `${nLocal(ctx.auditRows.reduce((sum, row) => sum + Number(row.checked || 0), 0))}<small>Items Checked</small>`);
    setHtml('.reports-mgmt-donut span', `${nLocal(ctx.reportRows.length)}<small>Reports</small>`);

    setText('.shelf-legend div:nth-child(1) strong', pctText(byStatus(ctx.shelfRows, 'Active'), ctx.shelfRows.length));
    setText('.shelf-legend div:nth-child(2) strong', pctText(byStatus(ctx.shelfRows, 'Maintenance'), ctx.shelfRows.length));
    setText('.shelf-legend div:nth-child(3) strong', pctText(byStatus(ctx.shelfRows, 'Inactive'), ctx.shelfRows.length));
    setText('.transfer-legend div:nth-child(1) strong', pctText(byStatus(ctx.transferRows, 'Completed'), ctx.transferRows.length));
    setText('.transfer-legend div:nth-child(2) strong', pctText(byStatus(ctx.transferRows, 'In Transit'), ctx.transferRows.length));
    setText('.transfer-legend div:nth-child(3) strong', pctText(byStatus(ctx.transferRows, 'Pending'), ctx.transferRows.length));
    setText('.transfer-legend div:nth-child(4) strong', pctText(byStatus(ctx.transferRows, 'Cancelled'), ctx.transferRows.length));
    setText('.lost-legend div:nth-child(1) strong', pctText(ctx.lostRows.filter(row => row.lossType === 'Lost by Member').length, ctx.lostRows.length));
    setText('.lost-legend div:nth-child(2) strong', pctText(ctx.lostRows.filter(row => row.lossType === 'Lost in Library').length, ctx.lostRows.length));
    setText('.lost-legend div:nth-child(3) strong', pctText(ctx.lostRows.filter(row => !['Lost by Member', 'Lost in Library'].includes(row.lossType)).length, ctx.lostRows.length));
    setText('.audit-mgmt-legend div:nth-child(1) strong', pctText(Math.max(0, ctx.totalCopies - Number(ctx.audit?.missingBooks || 0)), ctx.totalCopies));
    setText('.audit-mgmt-legend div:nth-child(2) strong', pctText(Number(ctx.audit?.missingBooks || 0), ctx.totalCopies));
    setText('.reports-mgmt-legend div:nth-child(1) strong', pctText(byCategory(ctx.reportRows, 'Stock Reports'), ctx.reportRows.length));
    setText('.reports-mgmt-legend div:nth-child(2) strong', pctText(byCategory(ctx.reportRows, 'Transaction Reports'), ctx.reportRows.length));
    setText('.reports-mgmt-legend div:nth-child(3) strong', pctText(byCategory(ctx.reportRows, 'Acquisition Reports'), ctx.reportRows.length));
    setText('.reports-mgmt-legend div:nth-child(4) strong', pctText(byCategory(ctx.reportRows, 'Audit & Compliance'), ctx.reportRows.length));
    setText('.reports-mgmt-legend div:nth-child(5) strong', pctText(byCategory(ctx.reportRows, 'Loss & Damage Reports'), ctx.reportRows.length));

    document.querySelectorAll('.lost-location-list > div, .transfer-location-list > div').forEach((row, index) => {
      const source = row.closest('.lost-location-list') ? byLocation(ctx.lostRows) : byLocation(ctx.transferRows);
      const item = source[index];
      if (!item) return;
      const span = row.querySelector('span');
      const strong = row.querySelector('strong');
      if (span) span.textContent = item[0];
      if (strong) strong.textContent = nLocal(item[1]);
    });
  }

  function updateCardRow(selector, entries) {
    const row = document.querySelector(selector);
    if (!row) return;
    row.querySelectorAll('.inv-stat-card').forEach((card, index) => {
      const entry = entries[index];
      if (!entry) return;
      const valueEl = card.querySelector('.inv-stat-value');
      const detailEl = card.querySelector('.inv-stat-change, .inv-stat-period');
      if (valueEl) valueEl.textContent = entry[0];
      if (detailEl && entry[1] !== undefined) detailEl.textContent = entry[1];
    });
  }

  function statusCountMap(rows, config) {
    return Object.fromEntries(Object.entries(config).map(([key, rule]) => {
      if (typeof rule === 'number') return [key, rule];
      if (typeof rule === 'function') return [key, rows.filter(rule).length];
      return [key, rows.filter(row => upper(row.status) === upper(rule)).length];
    }));
  }

  function updateTabCounts(selector, counts) {
    document.querySelectorAll(selector).forEach(tab => {
      const key = tab.dataset.copiesTab ?? tab.dataset.stockTab ?? tab.dataset.transferTab ?? tab.dataset.damagedTab ?? tab.dataset.lostTab ?? tab.dataset.auditMgmtTab ?? '';
      if (!(key in counts)) return;
      let countEl = tab.querySelector('.copies-tab-count');
      if (!countEl) {
        countEl = document.createElement('span');
        countEl.className = 'copies-tab-count';
        tab.append(' ', countEl);
      }
      countEl.textContent = nLocal(counts[key]);
    });
  }

  function updateNotificationCategoryCounts(rows) {
    document.querySelectorAll('[data-notif-category]').forEach(button => {
      const category = button.dataset.notifCategory || '';
      const count = category ? rows.filter(row => row.category === category).length : rows.length;
      const strong = button.querySelector('strong');
      if (strong) strong.textContent = nLocal(count);
    });
    document.querySelectorAll('[data-notif-tab]').forEach(button => {
      const tab = button.dataset.notifTab || '';
      const count = tab === 'Unread' ? rows.filter(row => row.unread).length
        : tab === 'Important' ? rows.filter(row => row.important).length
          : tab === 'Archived' ? 0
            : rows.length;
      button.textContent = tab ? `${tab} (${nLocal(count)})` : `All (${nLocal(count)})`;
    });
  }

  function nLocal(value) {
    return Number(value || 0).toLocaleString();
  }

  function pageRows(payload) {
    return Array.isArray(payload) ? payload : (payload?.content || payload?.items || payload?.rows || []);
  }

  function replaceArray(target, rows) {
    target.length = 0;
    target.push(...(rows || []));
  }

  function upper(value) {
    return String(value || '').toUpperCase();
  }

  function titleCase(value) {
    return String(value || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase());
  }

  function formatDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return `${formatDate(value)} ${date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  }

  function formatTime(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  function isCurrentMonth(value) {
    if (!value) return false;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }

  function bookAuthor(book) {
    const authors = book?.authors || [];
    if (Array.isArray(authors) && authors.length) return authors.map(a => a.fullName || a.name || a.authorName || String(a)).join(', ');
    return book?.author || 'Unknown author';
  }

  function bookCategory(book) {
    return book?.category?.categoryName || book?.category?.name || book?.categoryName || 'Uncategorized';
  }

  function bookPublisher(book) {
    return book?.publisher?.publisherName || book?.publisher?.name || book?.publisherName || 'Unassigned Publisher';
  }

  function copyBook(copy) {
    return copy?.book || {};
  }

  function branchName(copy) {
    return copy?.branchName || 'Unassigned Branch';
  }

  function floorFromShelf(copy) {
    const shelf = copy?.shelf || '';
    if (/basement/i.test(shelf)) return 'Basement';
    const match = shelf.match(/(\d)(?:st|nd|rd|th)?\s*floor/i);
    return match ? `${match[1]}${match[1] === '1' ? 'st' : match[1] === '2' ? 'nd' : match[1] === '3' ? 'rd' : 'th'} Floor` : (copy?.rack || 'Main Floor');
  }

  function inventoryStatusLabel(status) {
    const raw = upper(status);
    if (raw === 'AVAILABLE') return 'Available';
    if (raw === 'ISSUED') return 'Issued';
    if (raw === 'RESERVED') return 'Reserved';
    if (raw === 'DAMAGED') return 'Damaged';
    if (raw === 'LOST') return 'Lost';
    if (raw === 'UNDER_REPAIR') return 'Under Repair';
    if (raw === 'DISCARDED') return 'Withdrawn';
    return titleCase(status || 'Unknown');
  }

  function copyToCopyRow(copy) {
    const book = copyBook(copy);
    return {
      title: book.title || copy.inventoryNumber || 'Untitled Book',
      author: bookAuthor(book),
      barcode: copy.barcode || '-',
      accession: copy.inventoryNumber || '-',
      status: inventoryStatusLabel(copy.status),
      branch: branchName(copy),
      location: copy.rack || '-',
      shelf: copy.shelf || '-',
      addedOn: formatDate(copy.createdAt || copy.acquisitionDate),
      color: colorFromString(book.title || copy.inventoryNumber || 'Book')
    };
  }

  function copyToBarcodeRow(copy) {
    const row = copyToCopyRow(copy);
    return { ...row, type: copy.qrCode ? 'QR + Barcode' : 'Barcode', generatedOn: row.addedOn };
  }

  function buildInventoryRows(books, copies) {
    const byBookId = new Map();
    copies.forEach(copy => {
      const id = copy.book?.id || copy.bookId || copy.inventoryNumber;
      const group = byBookId.get(id) || { total: 0, available: 0, copies: [] };
      group.total += 1;
      if (copy.available || upper(copy.status) === 'AVAILABLE') group.available += 1;
      group.copies.push(copy);
      byBookId.set(id, group);
    });
    const sourceBooks = books.length ? books : copies.map(copy => copy.book && copy.book.id ? copy.book : {
      id: copy.bookId || copy.inventoryNumber || copy.id,
      title: copy.book?.title || copy.title || copy.inventoryNumber || 'Untitled Book',
      subtitle: copy.book?.subtitle || '',
      author: copy.book?.author,
      isbn13: copy.book?.isbn13 || copy.isbn || copy.barcode,
      category: copy.book?.category,
      categoryName: copy.book?.categoryName,
      status: copy.status,
      createdAt: copy.createdAt,
      shelfLocation: copy.shelf
    }).filter(Boolean);
    return sourceBooks.map(book => {
      const group = byBookId.get(book.id) || { total: 0, available: 0, copies: [] };
      const firstCopy = group.copies[0] || {};
      return {
        title: book.title || 'Untitled Book',
        subtitle: book.subtitle || book.code || '',
        author: bookAuthor(book),
        isbn: book.isbn13 || book.isbn10 || book.code || '-',
        barcode: firstCopy.barcode || '-',
        category: bookCategory(book),
        copies: group.total,
        available: group.available,
        status: titleCase(book.availabilityStatus || book.status || 'ACTIVE'),
        location: `${branchName(firstCopy)} Shelf: ${firstCopy.shelf || book.shelfLocation || '-'}`,
        addedOn: formatDate(book.createdAt || firstCopy.createdAt),
        image: book.bookCoverUrl || book.thumbnailUrl || copiesSvgCover(book.title || 'Book', colorFromString(book.title || 'Book'))
      };
    });
  }

  function buildCategoryRows(books, copies) {
    const groups = new Map();
    books.forEach(book => {
      const name = bookCategory(book);
      const row = groups.get(name) || { name, code: name.slice(0, 3).toUpperCase(), totalItems: 0, totalCopies: 0, availableCopies: 0, status: 'Active' };
      row.totalItems += 1;
      groups.set(name, row);
    });
    copies.forEach(copy => {
      const name = bookCategory(copy.book);
      const row = groups.get(name) || { name, code: name.slice(0, 3).toUpperCase(), totalItems: 0, totalCopies: 0, availableCopies: 0, status: 'Active' };
      row.totalCopies += 1;
      if (copy.available || upper(copy.status) === 'AVAILABLE') row.availableCopies += 1;
      groups.set(name, row);
    });
    return [...groups.values()];
  }

  function buildPublisherRows(books) {
    const groups = new Map();
    books.forEach(book => {
      const name = bookPublisher(book);
      const row = groups.get(name) || { name, contact: '-', email: '-', phone: '-', totalTitles: 0 };
      row.totalTitles += 1;
      row.email = book.publisher?.email || row.email;
      row.phone = book.publisher?.phone || row.phone;
      groups.set(name, row);
    });
    return [...groups.values()];
  }

  function buildSupplierRows(copies) {
    const groups = new Map();
    copies.forEach(copy => {
      const name = copy.vendor || 'Unassigned Supplier';
      const row = groups.get(name) || { name, contact: '-', email: '-', phone: '-', procuredCopies: 0, status: 'Active' };
      row.procuredCopies += 1;
      groups.set(name, row);
    });
    return [...groups.values()];
  }

  function buildTagRows(books) {
    const groups = new Map();
    books.flatMap(book => [...(book.tags || []), ...(book.keywords || [])]).forEach(tag => {
      const name = String(tag);
      const row = groups.get(name) || { name, color: colorFromString(name), totalItems: 0, description: `Books tagged ${name}` };
      row.totalItems += 1;
      groups.set(name, row);
    });
    return [...groups.values()];
  }

  function buildShelfRows(copies) {
    const groups = new Map();
    copies.forEach(copy => {
      const key = `${branchName(copy)}|${copy.shelf || 'Unassigned Shelf'}|${copy.rack || 'Main Floor'}`;
      const row = groups.get(key) || {
        id: `SH-${String(groups.size + 1).padStart(3, '0')}`,
        name: copy.shelf || 'Unassigned Shelf',
        location: branchName(copy),
        floor: floorFromShelf(copy),
        section: copy.rack || bookCategory(copy.book),
        capacity: 0,
        used: 0,
        status: 'Active',
        updated: formatDateTime(copy.updatedAt || copy.createdAt)
      };
      row.capacity += 1;
      row.used += upper(copy.status) === 'AVAILABLE' || upper(copy.status) === 'ISSUED' || upper(copy.status) === 'RESERVED' ? 1 : 0;
      if (upper(copy.status) === 'UNDER_REPAIR') row.status = 'Maintenance';
      groups.set(key, row);
    });
    return [...groups.values()].map(row => ({ ...row, capacity: Math.max(row.capacity, row.used), utilization: row.capacity ? Math.round((row.used / row.capacity) * 100) : 0 }));
  }

  function auditToStockRow(audit) {
    const total = audit.items?.length || 0;
    const discrepancies = audit.discrepancies?.length || 0;
    const status = titleCase(audit.auditStatus || 'Pending');
    const when = audit.startedDate || audit.scheduledDate || audit.createdAt;
    const rate = total ? `${((discrepancies / total) * 100).toFixed(2)}%` : '0%';
    return {
      name: audit.auditName || audit.auditNumber || 'Inventory Verification',
      code: audit.auditNumber || '-',
      location: audit.branchName || '-',
      branch: audit.branchName || '-',
      type: titleCase(audit.auditType || 'Stock'),
      startedBy: audit.createdBy || '-',
      date: formatDate(when),
      time: formatTime(when),
      status,
      scanned: total,
      discrepancies: discrepancies || null,
      discrepancyRate: rate,
      progress: upper(audit.auditStatus) === 'COMPLETED' || upper(audit.auditStatus) === 'APPROVED' ? 100 : total ? Math.max(1, Math.round(((total - discrepancies) / total) * 100)) : 0,
      tone: discrepancies ? 'red' : upper(audit.auditStatus) === 'IN_PROGRESS' ? 'blue' : upper(audit.auditStatus) === 'PENDING' ? 'orange' : 'green'
    };
  }

  function auditToMgmtRow(audit) {
    const stock = auditToStockRow(audit);
    return {
      id: audit.auditNumber || '-',
      name: audit.auditName || '-',
      location: audit.branchName || '-',
      type: titleCase(audit.auditType || '-'),
      auditors: audit.createdBy || '-',
      started: `${stock.date} ${stock.time}`,
      status: stock.status,
      checked: stock.scanned,
      discrepancies: stock.discrepancies
    };
  }

  function isDamagedCopy(copy) {
    return upper(copy.status) === 'DAMAGED' || upper(copy.condition) === 'DAMAGED' || upper(copy.status) === 'UNDER_REPAIR';
  }

  function copyToDamagedRow(copy) {
    const row = copyToCopyRow(copy);
    const when = copy.updatedAt || copy.createdAt;
    return {
      ...row,
      copyNo: copy.inventoryNumber || '-',
      floor: copy.rack || '-',
      damageType: titleCase(copy.condition || copy.status || 'Damaged'),
      date: formatDate(when),
      time: formatTime(when),
      reporter: copy.updatedBy || copy.createdBy || '-',
      role: 'Inventory',
      status: upper(copy.status) === 'UNDER_REPAIR' ? 'Under Repair' : upper(copy.status) === 'DISCARDED' ? 'Withdrawn' : upper(copy.condition) === 'GOOD' ? 'Repaired' : 'Pending Repair'
    };
  }

  function copyToLostRow(copy) {
    const row = copyToCopyRow(copy);
    const when = copy.updatedAt || copy.createdAt;
    return {
      ...row,
      accession: copy.inventoryNumber || '-',
      floor: copy.rack || '-',
      date: formatDate(when),
      time: formatTime(when),
      reporter: copy.updatedBy || copy.createdBy || '-',
      role: 'Inventory',
      lossType: 'Lost in Library',
      status: upper(copy.status) === 'AVAILABLE' ? 'Resolved' : 'Unresolved',
      fine: copy.purchasePrice ? Math.round(Number(copy.purchasePrice)) : 0,
      month: isCurrentMonth(when)
    };
  }

  function transferToRow(transfer) {
    const when = transfer.requestedAt || transfer.receivedAt;
    return {
      id: transfer.transferNumber || transfer.id || '-',
      from: transfer.sourceBranchName || '-',
      to: transfer.destinationBranchName || '-',
      branch: transfer.destinationBranchName || transfer.sourceBranchName || '-',
      type: 'Branch Transfer',
      books: 1,
      status: titleCase(transfer.status || 'Completed'),
      requester: transfer.requestedBy || '-',
      role: 'Inventory',
      date: formatDate(when),
      time: formatTime(when)
    };
  }

  function reportToRow(report) {
    const when = report.generatedTime;
    return {
      name: report.reportName || report.fileName || report.reportNumber || 'Generated Report',
      category: titleCase(report.reportType || 'Inventory'),
      type: titleCase(report.exportFormat || 'Report'),
      description: report.fileName || report.reportNumber || 'Generated from live report service',
      date: formatDate(when),
      time: formatTime(when),
      id: report.id
    };
  }

  function notificationToRow(notification) {
    const priority = upper(notification.priority);
    const type = upper(notification.notificationType);
    const status = upper(notification.status);
    return {
      id: notification.id,
      title: notification.subject || notification.notificationNumber || 'Notification',
      text: notification.message || '',
      category: titleCase(notification.notificationType || 'System'),
      time: formatDateTime(notification.createdAt || notification.sentTime || notification.scheduledTime),
      unread: status !== 'READ' && status !== 'DELIVERED',
      important: priority === 'HIGH' || priority === 'URGENT',
      tone: type.includes('LOST') || type.includes('DAMAGE') ? 'red' : priority === 'HIGH' || priority === 'URGENT' ? 'orange' : type.includes('AUDIT') ? 'purple' : 'blue'
    };
  }

  function ticketToRow(ticket) {
    return {
      id: ticket.ticketNumber || ticket.id || '-',
      subject: ticket.subject || ticket.title || 'Support ticket',
      status: titleCase(ticket.status || 'Open'),
      priority: titleCase(ticket.priority || 'Medium'),
      updated: formatDateTime(ticket.updatedAt || ticket.createdAt)
    };
  }

  function colorFromString(value) {
    const colors = ['#2563eb', '#10b981', '#f97316', '#7c3aed', '#ef4444', '#0f766e', '#6366f1'];
    const hash = String(value || '').split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  function profileUser() {
    return realData.profile || currentUser || {};
  }

  function profileName() {
    const user = profileUser();
    return user.fullName || user.name || user.username || 'Inventory User';
  }

  function profileRole() {
    return titleCase(profileUser().role || currentUser?.role || 'INVENTORY_MANAGER');
  }

  function profileInitials() {
    return profileName().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'IU';
  }

  function hydrateProfileStaticElements() {
    const user = profileUser();
    document.querySelectorAll('[data-user-name]').forEach(el => { el.textContent = profileName(); });
    const avatar = document.querySelector('.profile-mgmt-avatar');
    if (avatar) {
      const button = avatar.querySelector('button');
      avatar.textContent = profileInitials();
      if (button) avatar.appendChild(button);
    }
    const identity = document.querySelector('.profile-mgmt-identity > div:last-child');
    if (identity) {
      identity.innerHTML = `
        <h2>${escapeHtml(profileName())} <span>${escapeHtml(profileRole())}</span></h2>
        <p>✉ ${escapeHtml(user.email || '-')}</p>
        <p>⌕ ${escapeHtml(user.phone || '-')}</p>
        <p>⌖ ${escapeHtml(user.location || 'Main Library')}</p>
        <p>▣ Employee ID : ${escapeHtml(user.id || user.username || '-')}</p>
      `;
    }
    const meta = document.querySelector('.profile-mgmt-meta');
    if (meta) {
      meta.innerHTML = `
        <div><span>Role</span><strong>${escapeHtml(profileRole())}</strong></div>
        <div><span>Department</span><strong>Library Operations</strong></div>
        <div><span>Location</span><strong>Main Library</strong></div>
        <div><span>Member Since</span><strong>${escapeHtml(formatDate(user.createdAt) || '-')}</strong></div>
        <div><span>Last Login</span><strong>◷ ${escapeHtml(formatDateTime(user.lastLogin))}</strong></div>
      `;
    }
  }

  function toast(message, tone = '') {
    const host = document.getElementById('inventoryToasts');
    if (!host) return;
    const node = document.createElement('div');
    node.className = `ea-toast ${tone}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function setStatus(message) {
    const footer = document.getElementById('footerStatus');
    if (footer) footer.textContent = message;
  }

  function showSection(key) {
    document.querySelectorAll('[data-section]').forEach(el => {
      if (el.getAttribute('data-section') === key) {
        el.setAttribute('data-inv-hidden', 'false');
        el.style.display = '';
      } else {
        el.setAttribute('data-inv-hidden', 'true');
      }
    });
    
    const isInventory = key.startsWith('inventory');
    const submenu = document.getElementById('inventorySubmenu');
    if (submenu) {
      submenu.style.display = isInventory ? 'flex' : 'none';
    }
    
    document.querySelectorAll('[data-section-link]').forEach(item => {
      const linkKey = item.dataset.sectionLink;
      if (linkKey === 'inventory') {
        item.classList.toggle('active', isInventory);
      } else {
        item.classList.toggle('active', linkKey === key);
      }
    });

    document.querySelectorAll('.ea-nav-sub-item').forEach(item => {
      item.classList.toggle('active', item.dataset.sectionLink === key);
    });
    
    const breadcrumb = document.getElementById('breadcrumbSection') || document.querySelector('.ea-breadcrumb');
    if (breadcrumb) {
      if (key === 'dashboard') {
        breadcrumb.textContent = 'Inventory / Dashboard';
      } else if (key.startsWith('inventory-')) {
        const sub = key.replace('inventory-', '');
        breadcrumb.textContent = `Inventory / ${titleCase(sub)}`;
      } else {
        breadcrumb.textContent = `Inventory / ${titleCase(key)}`;
      }
    }
  }

  function wireNavigation() {
    document.getElementById('inventoryMenu')?.addEventListener('click', () => {
      document.getElementById('inventorySidebar')?.classList.toggle('is-open');
    });
    document.querySelectorAll('[data-section-link], [data-section-jump]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        let key = link.dataset.sectionLink || link.dataset.sectionJump;
        if (key === 'inventory') {
          key = 'inventory-all';
        }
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

  function wireActions() {
    document.getElementById('refreshAudits')?.addEventListener('click', loadAudits);
    document.getElementById('auditQuery')?.addEventListener('input', debounce(loadAudits, 350));
    document.getElementById('auditStatus')?.addEventListener('change', loadAudits);
    document.getElementById('auditType')?.addEventListener('change', loadAudits);
    document.getElementById('newAuditButton')?.addEventListener('click', openAuditModal);
    document.getElementById('newAuditInline')?.addEventListener('click', openAuditModal);
    document.getElementById('transferButton')?.addEventListener('click', () => document.querySelector('[data-section="transfers"]')?.scrollIntoView({ behavior: 'smooth' }));
    document.getElementById('openNotifications')?.addEventListener('click', () => showSection('notifications'));
    document.getElementById('exportAuditCsv')?.addEventListener('click', exportAuditCsv);
    document.getElementById('scanForm')?.addEventListener('submit', submitScan);
    document.getElementById('transferForm')?.addEventListener('submit', submitTransfer);
    document.getElementById('quickSearch')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        const auditQuery = document.getElementById('auditQuery');
        if (auditQuery) {
          auditQuery.value = event.currentTarget.value;
          loadAudits();
        }
      }
    });
    
    document.getElementById('refreshDashboard')?.addEventListener('click', () => {
      loadDashboard();
      renderDashboardKpis();
      renderDonutChart();
      renderLineChart();
      renderRecentActivity();
      renderAlerts();
    });
    document.getElementById('scanItemBtn')?.addEventListener('click', () => showSection('verification'));
    document.getElementById('viewReportsBtn')?.addEventListener('click', () => showSection('reports'));
  }

  async function loadDashboard() {
    renderKpis();
    await Promise.allSettled([loadReport(), loadAudits()]);
  }

  async function loadReport() {
    try {
      state.report = await LMS.request('/inventory-audits/report');
      renderKpis();
      renderBars();
    } catch (error) {
      toast(error.message, 'bad');
      renderBars();
    }
  }

  async function loadAudits() {
    const params = new URLSearchParams({ page: state.page, size: state.size, sortBy: 'scheduledDate', direction: 'DESC' });
    const query = document.getElementById('auditQuery')?.value.trim();
    const status = document.getElementById('auditStatus')?.value;
    const type = document.getElementById('auditType')?.value;
    if (query) params.set('query', query);
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    try {
      setStatus('Loading audits');
      const data = await LMS.request(`/inventory-audits?${params}`);
      state.audits = data.content || [];
      renderAuditRows();
      renderAuditControls();
      setStatus(`${data.totalElements || state.audits.length} audits loaded`);
    } catch (error) {
      const auditRows = document.getElementById('auditRows');
      if (auditRows) auditRows.innerHTML = `<tr><td colspan="6" class="ea-empty-inline">${escapeHtml(error.message)}</td></tr>`;
      toast(error.message, 'bad');
      setStatus('Audit load failed');
    }
  }

  function renderKpis() {
    const report = state.report || {};
    const kpis = [
      ['Total audits', report.totalAudits ?? '--'],
      ['Completed audits', report.completedAudits ?? '--'],
      ['Missing books', report.missingBooks ?? '--'],
      ['Misplaced books', report.misplacedBooks ?? '--'],
      ['Damaged books', report.damagedBooks ?? '--'],
      ['Duplicate barcodes', report.duplicateBarcodes ?? '--'],
      ['Adjustments', report.adjustments ?? '--'],
      ['Transfer API', can.branchTransfer ? 'Ready' : 'Restricted']
    ];
    const kpiContainer = document.getElementById('inventoryKpis');
    if (kpiContainer) {
      kpiContainer.innerHTML = kpis.map(([label, value]) => `<article class="ea-kpi"><span>${label}</span><strong>${value}</strong></article>`).join('');
    }
  }

  function renderBars() {
    const report = state.report || {};
    const rows = [
      ['Completed', report.completedAudits || 0],
      ['Missing', report.missingBooks || 0],
      ['Misplaced', report.misplacedBooks || 0],
      ['Damaged', report.damagedBooks || 0],
      ['Duplicate codes', report.duplicateBarcodes || 0],
      ['Adjustments', report.adjustments || 0]
    ];
    const max = Math.max(1, ...rows.map(row => row[1]));
    const barContainer = document.getElementById('inventoryBars');
    if (barContainer) {
      barContainer.innerHTML = rows.map(([label, value]) => {
        const width = Math.max(4, Math.round((value / max) * 100));
        return `<div class="inv-bar-row"><strong>${label}</strong><div class="inv-bar-track"><div class="inv-bar-fill" style="width:${width}%"></div></div><span>${value}</span></div>`;
      }).join('');
    }
  }

  function renderAuditRows() {
    const auditRows = document.getElementById('auditRows');
    if (!auditRows) return;
    const rows = state.audits;
    if (!rows.length) {
      auditRows.innerHTML = '<tr><td colspan="6" class="ea-empty-inline">No inventory audits found.</td></tr>';
      return;
    }
    auditRows.innerHTML = rows.map(audit => `
      <tr>
        <td><strong>${escapeHtml(audit.auditName || audit.auditNumber || 'Audit')}</strong><p>${escapeHtml(audit.auditNumber || audit.id || '')}</p></td>
        <td>${escapeHtml(audit.branchName || audit.branchId || 'Branch')}</td>
        <td>${escapeHtml(audit.auditType || '')}</td>
        <td><span class="ea-status ${statusTone(audit.auditStatus)}">${escapeHtml(audit.auditStatus || '')}</span></td>
        <td>${escapeHtml(audit.scheduledDate || '')}</td>
        <td><div class="ea-row-actions">${auditButtons(audit)}</div></td>
      </tr>
    `).join('');
    document.querySelectorAll('[data-audit-action]').forEach(button => {
      button.addEventListener('click', () => auditAction(button.dataset.auditAction, button.dataset.auditId));
    });
  }

  function auditButtons(audit) {
    const buttons = [];
    if (can.auditWork && audit.auditStatus === 'PLANNED') buttons.push(button('start', audit.id, 'Start'));
    if (can.auditWork && audit.auditStatus === 'IN_PROGRESS') buttons.push(button('pause', audit.id, 'Pause'), button('complete', audit.id, 'Complete'));
    if (can.auditWork && audit.auditStatus === 'PAUSED') buttons.push(button('resume', audit.id, 'Resume'));
    buttons.push(button('discrepancies', audit.id, 'Discrepancies'));
    if (can.auditApprove && audit.auditStatus === 'COMPLETED') buttons.push(button('approve', audit.id, 'Approve'));
    return buttons.join('');
  }

  function button(action, id, label) {
    return `<button class="ea-btn tiny" data-audit-action="${action}" data-audit-id="${id}">${label}</button>`;
  }

  function renderAuditControls() {
    const auditControlCards = document.getElementById('auditControlCards');
    if (!auditControlCards) return;
    const cards = state.audits.slice(0, 6).map(audit => `
      <article class="ea-branch-card">
        <h3>${escapeHtml(audit.auditName || 'Inventory audit')}</h3>
        <p>${escapeHtml(audit.branchName || audit.branchId || 'Branch')}</p>
        <p><span class="ea-status ${statusTone(audit.auditStatus)}">${escapeHtml(audit.auditStatus || '')}</span></p>
      </article>
    `);
    auditControlCards.innerHTML = cards.join('') || '<div class="ea-empty-inline">Create an audit to begin stock verification.</div>';
  }

  async function auditAction(action, id) {
    if (action === 'discrepancies') {
      try {
        const items = await LMS.request(`/inventory-audits/${id}/discrepancies`);
        openReadOnlyModal('Audit Discrepancies', items.length ? JSON.stringify(items, null, 2) : 'No discrepancies recorded.');
      } catch (error) {
        toast(error.message, 'bad');
      }
      return;
    }
    try {
      await LMS.request(`/inventory-audits/${id}/${action}`, { method: 'POST', body: JSON.stringify({}) });
      toast(`Audit ${action} completed`, 'ok');
      loadAudits();
      loadReport();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openAuditModal() {
    if (!can.auditCreate) return toast('You do not have backend permission to create inventory audits.', 'warn');
    document.getElementById('inventoryModalRoot').innerHTML = `
      <div class="ea-modal"><div class="ea-modal-card">
        <div class="ea-modal-head"><h2>Create Inventory Audit</h2><button class="ea-icon-btn" data-close-modal>×</button></div>
        <form class="ea-form-grid" id="auditCreateForm">
          <label>Branch ID<input class="ea-input" name="branchId" required></label>
          <label>Audit name<input class="ea-input" name="auditName" required></label>
          <label>Audit type<select class="ea-input" name="auditType" required><option>FULL</option><option>PARTIAL</option><option>CATEGORY</option><option>RANDOM</option><option>EMERGENCY</option></select></label>
          <label>Scheduled date<input class="ea-input" type="date" name="scheduledDate" required></label>
          <label class="inv-span-2">Assigned user IDs<input class="ea-input" name="assignedUserIds" placeholder="Comma separated UUIDs"></label>
          <label class="inv-span-2">Remarks<input class="ea-input" name="remarks"></label>
          <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Create</button></div>
        </form>
      </div></div>`;
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('auditCreateForm').addEventListener('submit', submitAudit);
  }

  async function submitAudit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = {
      branchId: form.branchId.value.trim(),
      auditName: form.auditName.value.trim(),
      auditType: form.auditType.value,
      scheduledDate: form.scheduledDate.value,
      remarks: form.remarks.value.trim() || null,
      assignedUserIds: splitIds(form.assignedUserIds.value)
    };
    try {
      await LMS.request('/inventory-audits', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast('Inventory audit created', 'ok');
      loadAudits();
      loadReport();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function submitScan(event) {
    event.preventDefault();
    if (!can.auditWork) return toast('You do not have backend permission to scan inventory audits.', 'warn');
    const form = event.currentTarget;
    const auditId = form.auditId.value.trim();
    const payload = {
      barcode: form.barcode.value.trim(),
      rfidTag: form.rfidTag.value.trim() || null,
      actualLocation: form.actualLocation.value.trim() || null,
      physicalCondition: form.physicalCondition.value || null,
      remarks: form.remarks.value.trim() || null
    };
    try {
      await LMS.request(`/inventory-audits/${auditId}/scan`, { method: 'POST', body: JSON.stringify(payload) });
      form.reset();
      toast('Inventory item verified', 'ok');
      loadAudits();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function submitTransfer(event) {
    event.preventDefault();
    if (!can.branchTransfer) return toast('You do not have permission to create branch transfers.', 'warn');
    const form = event.currentTarget;
    const payload = {
      sourceBranchId: form.sourceBranchId.value.trim(),
      destinationBranchId: form.destinationBranchId.value.trim(),
      bookCopyIds: splitIds(form.bookCopyIds.value),
      reason: form.reason.value.trim() || null,
      remarks: form.remarks.value.trim() || null
    };
    try {
      await LMS.request('/branches/transfers', { method: 'POST', body: JSON.stringify(payload) });
      form.reset();
      toast('Inventory transfer completed', 'ok');
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openReadOnlyModal(title, content) {
    document.getElementById('inventoryModalRoot').innerHTML = `
      <div class="ea-modal"><div class="ea-modal-card">
        <div class="ea-modal-head"><h2>${escapeHtml(title)}</h2><button class="ea-icon-btn" data-close-modal>×</button></div>
        <pre class="ea-hint">${escapeHtml(content)}</pre>
      </div></div>`;
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
  }

  function closeModal() {
    document.getElementById('inventoryModalRoot').innerHTML = '';
  }

  function modalOptions(rows, labelFn, valueFn = row => row.id) {
    return rows.map(row => `<option value="${escapeHtml(valueFn(row) || '')}">${escapeHtml(labelFn(row))}</option>`).join('');
  }

  function openInventoryFormModal(title, body, onSubmit, submitText = 'Save') {
    const root = document.getElementById('inventoryModalRoot');
    if (!root) return;
    root.innerHTML = `
      <div class="ea-modal profile-mgmt-modal">
        <div class="ea-modal-card profile-mgmt-modal-card">
          <div class="ea-modal-head"><h2>${escapeHtml(title)}</h2><button class="ea-icon-btn" data-close-modal type="button">×</button></div>
          <form class="ea-form-grid profile-mgmt-modal-form" id="inventoryManagerModalForm">
            ${body}
            <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">${escapeHtml(submitText)}</button></div>
          </form>
        </div>
      </div>`;
    root.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('inventoryManagerModalForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      try {
        await onSubmit(event.currentTarget);
        closeModal();
        await loadInventoryManagerRealData();
      } catch (error) {
        toast(error.message || 'Unable to save form', 'bad');
      }
    });
  }

  function formValue(form, name) {
    return String(form.elements[name]?.value || '').trim();
  }

  function optionalNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) && value !== '' ? number : null;
  }

  function selectedValues(form, name) {
    const field = form.elements[name];
    return Array.from(field?.selectedOptions || []).map(option => option.value).filter(Boolean);
  }

  function copyOptions() {
    return realData.inventory.map(copy => `<option value="${escapeHtml(copy.id)}">${escapeHtml(copy.inventoryNumber || copy.barcode || copy.id)} - ${escapeHtml(copy.book?.title || 'Copy')}</option>`).join('');
  }

  function openAddCategoryForm() {
    openInventoryFormModal('Add Category', `
      <label>Code<input class="ea-input" name="code" required></label>
      <label>Name<input class="ea-input" name="name" required></label>
      <label>Display Order<input class="ea-input" name="displayOrder" type="number" min="0" value="0"></label>
      <label>Status<select class="ea-input" name="status"><option>ACTIVE</option><option>INACTIVE</option></select></label>
      <label class="inv-span-2">Description<textarea class="ea-input" name="description"></textarea></label>
    `, async form => {
      await LMS.request('/categories', { method: 'POST', body: JSON.stringify({
        code: formValue(form, 'code'), name: formValue(form, 'name'), description: formValue(form, 'description') || null,
        displayOrder: optionalNumber(formValue(form, 'displayOrder')) || 0, status: formValue(form, 'status') || 'ACTIVE'
      }) });
      toast('Category created', 'ok');
    }, 'Create Category');
  }

  function openAddPublisherForm() {
    openInventoryFormModal('Add Publisher', `
      <label>Code<input class="ea-input" name="code" required></label>
      <label>Name<input class="ea-input" name="name" required></label>
      <label>Email<input class="ea-input" name="email" type="email"></label>
      <label>Phone<input class="ea-input" name="phoneNumber"></label>
      <label>Contact Person<input class="ea-input" name="contactPerson"></label>
      <label>Website<input class="ea-input" name="website"></label>
      <label class="inv-span-2">Address<input class="ea-input" name="addressLine1"></label>
    `, async form => {
      await LMS.request('/publishers', { method: 'POST', body: JSON.stringify({
        code: formValue(form, 'code'), name: formValue(form, 'name'), email: formValue(form, 'email') || null,
        phoneNumber: formValue(form, 'phoneNumber') || null, contactPerson: formValue(form, 'contactPerson') || null,
        website: formValue(form, 'website') || null, addressLine1: formValue(form, 'addressLine1') || null, status: 'ACTIVE'
      }) });
      toast('Publisher created', 'ok');
    }, 'Create Publisher');
  }

  function openAddAuthorForm() {
    openInventoryFormModal('Add Author / Tag Owner', `
      <label>Code<input class="ea-input" name="code" required></label>
      <label>First Name<input class="ea-input" name="firstName" required></label>
      <label>Last Name<input class="ea-input" name="lastName" required></label>
      <label>Email<input class="ea-input" name="email" type="email"></label>
      <label>Nationality<input class="ea-input" name="nationality"></label>
      <label>Status<select class="ea-input" name="status"><option>ACTIVE</option><option>INACTIVE</option></select></label>
      <label class="inv-span-2">Biography<textarea class="ea-input" name="biography"></textarea></label>
    `, async form => {
      await LMS.request('/authors', { method: 'POST', body: JSON.stringify({
        code: formValue(form, 'code'), firstName: formValue(form, 'firstName'), lastName: formValue(form, 'lastName'),
        email: formValue(form, 'email') || null, nationality: formValue(form, 'nationality') || null,
        biography: formValue(form, 'biography') || null, status: formValue(form, 'status') || 'ACTIVE'
      }) });
      toast('Author created', 'ok');
    }, 'Create Author');
  }

  function openAddItemForm() {
    openInventoryFormModal('Add New Item', `
      <label>Book Code<input class="ea-input" name="code" required placeholder="BK-2026-001"></label>
      <label>Title<input class="ea-input" name="title" required></label>
      <label>ISBN 13<input class="ea-input" name="isbn13"></label>
      <label>Publication Year<input class="ea-input" name="publicationYear" type="number" min="1000" max="3000"></label>
      <label>Category<select class="ea-input" name="categoryId" required>${modalOptions(realData.categories, row => row.name || row.categoryName || row.code)}</select></label>
      <label>Publisher<select class="ea-input" name="publisherId"><option value="">None</option>${modalOptions(realData.publishers, row => row.name || row.publisherName || row.code)}</select></label>
      <label class="inv-span-2">Authors<select class="ea-input" name="authorIds" multiple required>${modalOptions(realData.authors, row => row.fullName || row.name || row.code)}</select></label>
      <label>Format<select class="ea-input" name="bookFormat"><option>HARDCOVER</option><option>PAPERBACK</option><option>EBOOK</option><option>AUDIOBOOK</option></select></label>
      <label>Status<select class="ea-input" name="status"><option>ACTIVE</option><option>INACTIVE</option></select></label>
      <label class="inv-span-2">Shelf Location<input class="ea-input" name="shelfLocation" placeholder="Main Library Shelf: CS-01-A"></label>
      <label class="inv-span-2">Description<textarea class="ea-input" name="description"></textarea></label>
    `, async form => {
      const authorIds = selectedValues(form, 'authorIds');
      if (!authorIds.length) throw new Error('Select at least one author');
      await LMS.request('/books', { method: 'POST', body: JSON.stringify({
        code: formValue(form, 'code'), isbn13: formValue(form, 'isbn13') || null, title: formValue(form, 'title'),
        description: formValue(form, 'description') || null, publicationYear: optionalNumber(formValue(form, 'publicationYear')),
        bookFormat: formValue(form, 'bookFormat') || null, categoryId: formValue(form, 'categoryId'),
        publisherId: formValue(form, 'publisherId') || null, authorIds, shelfLocation: formValue(form, 'shelfLocation') || null,
        status: formValue(form, 'status') || 'ACTIVE', availabilityStatus: 'AVAILABLE'
      }) });
      toast('Book item created', 'ok');
    }, 'Create Item');
  }

  function openAddCopyForm() {
    openInventoryFormModal('Add New Copy', `
      <label>Book<select class="ea-input" name="bookId" required>${modalOptions(realData.books, row => row.title || row.code)}</select></label>
      <label>RFID Tag<input class="ea-input" name="rfidTag"></label>
      <label>Acquisition Date<input class="ea-input" name="acquisitionDate" type="date"></label>
      <label>Purchase Price<input class="ea-input" name="purchasePrice" type="number" min="0" step="0.01"></label>
      <label>Vendor<input class="ea-input" name="vendor"></label>
      <label>Shelf<input class="ea-input" name="shelf"></label>
      <label>Rack<input class="ea-input" name="rack"></label>
      <label>Status<select class="ea-input" name="status"><option>AVAILABLE</option><option>RESERVED</option><option>UNDER_REPAIR</option></select></label>
      <label>Condition<select class="ea-input" name="condition"><option>NEW</option><option>EXCELLENT</option><option>GOOD</option><option>FAIR</option><option>POOR</option><option>DAMAGED</option></select></label>
      <label class="inv-span-2">Remarks<textarea class="ea-input" name="remarks"></textarea></label>
    `, async form => {
      await LMS.request('/inventory', { method: 'POST', body: JSON.stringify({
        bookId: formValue(form, 'bookId'), rfidTag: formValue(form, 'rfidTag') || null,
        acquisitionDate: formValue(form, 'acquisitionDate') || null, purchasePrice: optionalNumber(formValue(form, 'purchasePrice')),
        vendor: formValue(form, 'vendor') || null, shelf: formValue(form, 'shelf') || null, rack: formValue(form, 'rack') || null,
        condition: formValue(form, 'condition') || 'GOOD', status: formValue(form, 'status') || 'AVAILABLE',
        remarks: formValue(form, 'remarks') || null
      }) });
      toast('Book copy created', 'ok');
    }, 'Create Copy');
  }

  function openDamageForm() {
    openInventoryFormModal('Report Damage', `
      <label class="inv-span-2">Copy<select class="ea-input" name="copyId" required>${copyOptions()}</select></label>
      <label>Condition<select class="ea-input" name="condition"><option>DAMAGED</option><option>POOR</option><option>FAIR</option></select></label>
      <label>Status<select class="ea-input" name="status"><option>UNDER_REPAIR</option><option>AVAILABLE</option><option>DISCARDED</option></select></label>
      <label class="inv-span-2">Damage Notes<textarea class="ea-input" name="remarks" required></textarea></label>
    `, async form => {
      const id = formValue(form, 'copyId');
      await LMS.request(`/inventory/${id}/condition`, { method: 'PATCH', body: JSON.stringify({ condition: formValue(form, 'condition'), remarks: formValue(form, 'remarks') }) });
      await LMS.request(`/inventory/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: formValue(form, 'status'), remarks: formValue(form, 'remarks') }) });
      toast('Damage reported', 'ok');
    }, 'Report Damage');
  }

  function openLostForm() {
    openInventoryFormModal('Report Lost Book', `
      <label class="inv-span-2">Copy<select class="ea-input" name="copyId" required>${copyOptions()}</select></label>
      <label>Loss Type<select class="ea-input" name="lossType"><option>Lost in Library</option><option>Lost by Member</option></select></label>
      <label>Fine Amount<input class="ea-input" name="fine" type="number" min="0" step="0.01"></label>
      <label class="inv-span-2">Remarks<textarea class="ea-input" name="remarks" required></textarea></label>
    `, async form => {
      await LMS.request(`/inventory/${formValue(form, 'copyId')}/status`, { method: 'PATCH', body: JSON.stringify({
        status: 'LOST',
        remarks: `${formValue(form, 'lossType')}. Fine: ${formValue(form, 'fine') || '0'}. ${formValue(form, 'remarks')}`
      }) });
      toast('Lost book reported', 'ok');
    }, 'Report Lost');
  }

  function openTransferForm() {
    openInventoryFormModal('New Transfer', `
      <label>From Branch<select class="ea-input" name="sourceBranchId" required>${modalOptions(realData.branches, row => row.branchName || row.name || row.code)}</select></label>
      <label>To Branch<select class="ea-input" name="destinationBranchId" required>${modalOptions(realData.branches, row => row.branchName || row.name || row.code)}</select></label>
      <label class="inv-span-2">Copies<select class="ea-input" name="bookCopyIds" multiple required>${copyOptions()}</select></label>
      <label class="inv-span-2">Reason<input class="ea-input" name="reason" value="Inventory manager transfer"></label>
      <label class="inv-span-2">Remarks<textarea class="ea-input" name="remarks"></textarea></label>
    `, async form => {
      const bookCopyIds = selectedValues(form, 'bookCopyIds');
      if (!bookCopyIds.length) throw new Error('Select at least one copy');
      await LMS.request('/branches/transfers', { method: 'POST', body: JSON.stringify({
        sourceBranchId: formValue(form, 'sourceBranchId'), destinationBranchId: formValue(form, 'destinationBranchId'),
        bookCopyIds, reason: formValue(form, 'reason') || null, remarks: formValue(form, 'remarks') || null
      }) });
      toast('Transfer created', 'ok');
    }, 'Create Transfer');
  }

  function openGenerateReportForm() {
    openInventoryFormModal('Generate Report', `
      <label>Report Name<input class="ea-input" name="reportName" required></label>
      <label>Report Type<select class="ea-input" name="reportType"><option>BOOK_INVENTORY</option><option>AVAILABLE_BOOKS</option><option>ISSUED_BOOKS</option><option>LOST_BOOKS</option><option>DAMAGED_BOOKS</option><option>AUDIT</option><option>LIBRARY_ACTIVITY</option></select></label>
      <label>Export Format<select class="ea-input" name="exportFormat"><option>PDF</option><option>CSV</option><option>EXCEL</option></select></label>
      <label>From<input class="ea-input" name="dateFrom" type="date"></label>
      <label>To<input class="ea-input" name="dateTo" type="date"></label>
      <label>Library Branch<input class="ea-input" name="libraryBranch"></label>
      <label class="inv-span-2"><input type="checkbox" name="detailed" checked> Detailed report</label>
    `, async form => {
      await LMS.request('/reports/generate', { method: 'POST', body: JSON.stringify({
        reportName: formValue(form, 'reportName'), reportType: formValue(form, 'reportType'), exportFormat: formValue(form, 'exportFormat'),
        dateFrom: formValue(form, 'dateFrom') || null, dateTo: formValue(form, 'dateTo') || null,
        libraryBranch: formValue(form, 'libraryBranch') || null, detailed: Boolean(form.elements.detailed?.checked)
      }) });
      toast('Report generated', 'ok');
    }, 'Generate Report');
  }

  function exportAuditCsv() {
    if (!state.audits.length) return toast('No audit rows to export.', 'warn');
    const header = ['Audit Number', 'Audit Name', 'Branch', 'Type', 'Status', 'Scheduled'];
    const rows = state.audits.map(audit => [audit.auditNumber, audit.auditName, audit.branchName, audit.auditType, audit.auditStatus, audit.scheduledDate]);
    const csv = [header, ...rows].map(row => row.map(value => `"${String(value || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inventory-audits.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function renderProfile() {
    const profileSummary = document.getElementById('profileSummary');
    if (!profileSummary) return;
    profileSummary.innerHTML = `
      <div class="task"><div><strong>${escapeHtml(currentUser?.fullName || currentUser?.username || 'Inventory user')}</strong><p>${escapeHtml(currentUser?.email || 'No email in session')}</p></div><span class="ea-status blue">Active session</span></div>
      <div class="task"><div><strong>Theme</strong><p>Use the header switch to change light or dark mode.</p></div><span class="ea-status ok">Local</span></div>
      <div class="task"><div><strong>Password</strong><p>Use forgot password from login for OTP-based reset.</p></div><span class="ea-status warn">Auth flow</span></div>`;
  }

  function splitIds(value) {
    return value.split(/[\n,]/).map(item => item.trim()).filter(Boolean);
  }

  function statusTone(status) {
    if (status === 'COMPLETED' || status === 'APPROVED') return 'ok';
    if (status === 'IN_PROGRESS') return 'blue';
    if (status === 'PAUSED' || status === 'PLANNED') return 'warn';
    return '';
  }

  function titleCase(value) {
    return value.replaceAll('-', ' ').replace(/\b\w/g, char => char.toUpperCase());
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
  }

  function debounce(fn, wait) {
    let handle;
    return (...args) => {
      clearTimeout(handle);
      handle = setTimeout(() => fn(...args), wait);
    };
  }

// ═══════ DASHBOARD WIDGETS ═══════

function renderDashboardKpis() {
  const grid = document.getElementById('invKpiGrid');
  if (!grid) return;
  const stats = realData.inventoryStats || {};
  const audit = realData.auditReport || {};
  const transfers = realData.transfers || [];
  const transferredCount = transfers.reduce((sum, transfer) => sum + (Number(transfer.books) || Number(transfer.totalCopies) || 0), 0);
  const n = value => Number(value || 0).toLocaleString();
  
  const cards = [
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>', cls: 'blue', label: 'Total Copies', value: n(stats.totalCopies), trend: 'flat', trendVal: 'Live', sub: 'from inventory' },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>', cls: 'green', label: 'Available Copies', value: n(stats.availableCopies), trend: 'up', trendVal: 'Live', sub: 'ready to issue' },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', cls: 'orange', label: 'Missing Books', value: n(audit.missingBooks), trend: 'down', trendVal: 'Live', sub: 'from audits' },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>', cls: 'purple', label: 'Reserved Copies', value: n(stats.reservedCopies), trend: 'flat', trendVal: 'Live', sub: 'current holds' },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', cls: 'red', label: 'Damaged Copies', value: n(stats.damagedCopies), trend: 'down', trendVal: 'Live', sub: 'needs action' },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>', cls: 'gray', label: 'Transferred Books', value: n(transferredCount), trend: 'flat', trendVal: 'Live', sub: 'transfer history' }
  ];
  
  grid.innerHTML = cards.map(c => {
    return `<div class="inv-kpi-card">
      <div class="inv-kpi-icon ${c.cls}">${c.icon}</div>
      <div class="inv-kpi-content">
        <span class="inv-kpi-label">${c.label}</span>
        <span class="inv-kpi-value">${c.value}</span>
        <div style="display:flex;align-items:center;gap:6px;margin-top:4px">
          <span class="inv-kpi-trend ${c.trend}">${c.trendVal}</span>
          <span style="font-size:0.75rem;color:#94a3b8;font-weight:550">${c.sub}</span>
        </div>
      </div>
    </div>`;
  }).join('');

}

function renderDonutChart() {
  const container = document.getElementById('auditDonutContainer');
  if (!container) return;
  const data = buildAuditWorkQueueData();
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const legend = data.map(d => `
    <div class="inv-donut-legend-item">
      <span class="inv-donut-legend-dot" style="background:${d.color}"></span>
      <span style="flex-grow: 1;">${d.label}</span>
      <span style="font-weight: 700; color: #0f172a;">${d.value.toLocaleString()} (${percent(d.value, total)}%)</span>
    </div>
  `).join('');
  
  container.innerHTML = `
    <div class="inv-donut-container">
      <div class="inv-donut-canvas-wrap">
        <canvas id="auditWorkQueueChart" width="220" height="220" aria-label="Audit work queue chart"></canvas>
        <div class="inv-donut-center">
          <span class="inv-donut-center-value">${total.toLocaleString()}</span>
          <span class="inv-donut-center-label">Total</span>
        </div>
      </div>
      <div class="inv-donut-legend">${legend}</div>
    </div>`;
  requestAnimationFrame(() => drawDonutCanvas('auditWorkQueueChart', data));
}

function renderLineChart() {
  const container = document.getElementById('inventoryLineChart');
  if (!container) return;
  const chart = buildInventoryAnalyticsData();
  const legendHtml = chart.series.map(s => `
    <span class="inv-chart-legend-item"><span class="inv-chart-legend-line" style="background:${s.color}"></span> ${escapeHtml(s.label)}</span>
  `).join('');
  
  container.innerHTML = `
    <canvas id="inventoryAnalyticsChart" class="inv-real-chart" height="260" aria-label="Inventory analytics chart"></canvas>
    <div class="inv-chart-legend">${legendHtml}</div>`;
  requestAnimationFrame(() => drawLineCanvas('inventoryAnalyticsChart', chart.labels, chart.series));
}

function buildAuditWorkQueueData() {
  const today = startOfDay(new Date());
  const weekEnd = addDays(today, 7);
  const monthEnd = addDays(today, 30);
  const counts = { overdue: 0, week: 0, month: 0, unscheduled: 0 };
  (realData.audits || []).forEach(audit => {
    const status = upper(audit.status);
    if (['COMPLETED', 'APPROVED', 'CANCELLED', 'CLOSED'].includes(status)) return;
    const date = parseAnyDate(audit.scheduledDate || audit.dueDate || audit.auditDate || audit.startedAt);
    if (!date) {
      counts.unscheduled += 1;
    } else if (date < today) {
      counts.overdue += 1;
    } else if (date <= weekEnd) {
      counts.week += 1;
    } else if (date <= monthEnd) {
      counts.month += 1;
    } else {
      counts.unscheduled += 1;
    }
  });
  const report = realData.auditReport || {};
  if (!Object.values(counts).some(Boolean) && Object.keys(report).length) {
    counts.overdue = Number(report.overdueAudits || report.pendingAudits || 0);
    counts.week = Number(report.inProgressAudits || 0);
    counts.month = Number(report.scheduledAudits || 0);
    counts.unscheduled = Math.max(0, Number(report.totalAudits || 0) - counts.overdue - counts.week - counts.month);
  }
  return [
    { label: 'Overdue', value: counts.overdue, color: '#ef4444' },
    { label: 'Due This Week', value: counts.week, color: '#f59e0b' },
    { label: 'Due This Month', value: counts.month, color: '#3b82f6' },
    { label: 'Not Scheduled', value: counts.unscheduled, color: '#94a3b8' }
  ];
}

function buildInventoryAnalyticsData() {
  const months = rollingMonthLabels(6);
  const currentStats = realData.inventoryStats || {};
  const rows = realData.inventory || [];
  const totalNow = Number(currentStats.totalCopies ?? rows.length);
  const damagedNow = Number(currentStats.damagedCopies ?? rows.filter(isDamagedCopy).length);
  const missingNow = Number((realData.auditReport || {}).missingBooks ?? rows.filter(copy => upper(copy.status) === 'LOST').length);
  const compliantNow = Math.max(0, Number(currentStats.availableCopies ?? 0) + Number(currentStats.issuedCopies ?? 0) + Number(currentStats.reservedCopies ?? 0) || totalNow - damagedNow - missingNow);
  const monthlyAdds = months.map(({ key }) => rows.filter(copy => monthKey(parseAnyDate(copy.createdAt || copy.acquisitionDate || copy.purchaseDate || copy.addedOn)) === key).length);
  const totalSeries = backfillCumulative(totalNow, monthlyAdds);
  const damagedSeries = distributeCurrentValue(damagedNow, rows.filter(isDamagedCopy), months);
  const missingSeries = distributeCurrentValue(missingNow, rows.filter(copy => upper(copy.status) === 'LOST'), months);
  const compliantRows = rows.filter(copy => ['AVAILABLE', 'ISSUED', 'RESERVED'].includes(upper(copy.status)));
  const compliantSeries = distributeCurrentValue(compliantNow, compliantRows, months)
    .map((value, index) => Math.max(0, Math.min(totalSeries[index], value)));
  const inventoryGrowth = (realData.dashboardCharts || []).find(chart => chart.chartId === 'inventory-growth');
  const apiSeries = normalizeDashboardSeries(inventoryGrowth);
  return {
    labels: apiSeries.labels.length ? apiSeries.labels : months.map(item => item.label),
    series: [
      { label: 'Total Assets', color: '#1e3a5f', data: apiSeries.total.length ? apiSeries.total : totalSeries },
      { label: 'Compliant', color: '#16a34a', data: compliantSeries },
      { label: 'Damaged', color: '#f59e0b', data: damagedSeries },
      { label: 'Missing', color: '#ef4444', data: missingSeries }
    ]
  };
}

function drawDonutCanvas(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const size = 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);
  ctx.lineWidth = 24;
  ctx.lineCap = 'butt';
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (!total) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 72, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  let start = -Math.PI / 2;
  data.forEach(item => {
    const angle = (item.value / total) * Math.PI * 2;
    ctx.strokeStyle = item.color;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 72, start, start + angle);
    ctx.stroke();
    start += angle;
  });
}

function drawLineCanvas(canvasId, labels, series) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(360, Math.floor(rect.width || 640));
  const height = 260;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  const pad = { left: 54, right: 22, top: 18, bottom: 42 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;
  const maxVal = niceMax(Math.max(1, ...series.flatMap(item => item.data)));
  const yTicks = [0, maxVal / 3, (maxVal / 3) * 2, maxVal];
  ctx.font = '12px Inter, sans-serif';
  ctx.textBaseline = 'middle';
  yTicks.forEach(value => {
    const y = pad.top + chartH - (value / maxVal) * chartH;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(formatAxisValue(value), pad.left - 8, y);
  });
  labels.forEach((label, index) => {
    const x = pad.left + (labels.length === 1 ? 0 : index / (labels.length - 1)) * chartW;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, height - 18);
  });
  series.forEach(item => {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    item.data.forEach((value, index) => {
      const x = pad.left + (labels.length === 1 ? 0 : index / (labels.length - 1)) * chartW;
      const y = pad.top + chartH - (Number(value || 0) / maxVal) * chartH;
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    item.data.forEach((value, index) => {
      const x = pad.left + (labels.length === 1 ? 0 : index / (labels.length - 1)) * chartW;
      const y = pad.top + chartH - (Number(value || 0) / maxVal) * chartH;
      ctx.fillStyle = item.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  });
}

function normalizeDashboardSeries(chart) {
  if (!chart || !Array.isArray(chart.labels) || !Array.isArray(chart.series) || !chart.series.length) {
    return { labels: [], total: [] };
  }
  return {
    labels: chart.labels.slice(-6),
    total: (chart.series[0]?.values || []).slice(-6).map(Number)
  };
}

function rollingMonthLabels(count) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - index - 1), 1);
    return { key: monthKey(date), label: date.toLocaleString('en', { month: 'short' }) };
  });
}

function backfillCumulative(currentTotal, monthlyAdds) {
  let running = Math.max(0, currentTotal - monthlyAdds.reduce((sum, value) => sum + value, 0));
  return monthlyAdds.map(adds => {
    running += adds;
    return running;
  });
}

function distributeCurrentValue(currentValue, rows, months) {
  const buckets = months.map(item => rows.filter(row => monthKey(parseAnyDate(row.updatedAt || row.createdAt || row.acquisitionDate || row.date)) === item.key).length);
  if (buckets.some(Boolean)) return backfillCumulative(currentValue, buckets);
  if (!currentValue) return months.map(() => 0);
  return months.map((_, index) => Math.round(currentValue * ((index + 1) / months.length)));
}

function parseAnyDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function monthKey(date) {
  if (!date) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function percent(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}

function niceMax(value) {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
}

function formatAxisValue(value) {
  if (value >= 1000000) return `${Math.round(value / 100000) / 10}M`;
  if (value >= 1000) return `${Math.round(value / 100) / 10}K`;
  return String(Math.round(value));
}

function renderRecentActivity() {
  const container = document.getElementById('recentActivityList');
  if (!container) return;
  
  const activities = [
    { icon: 'blue', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>', title: 'Asset AUD-2024-0001 checked in', location: 'Main Library', time: '2 min ago' },
    { icon: 'green', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/></svg>', title: 'Book copy BK-2024-1123 transferred to West Wing', location: 'West Wing Library', time: '15 min ago' },
    { icon: 'purple', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>', title: 'Stock verification completed: Main Library', location: 'Main Library', time: '1 hr ago' },
    { icon: 'orange', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="7" y1="7" x2="7" y2="17"/><line x1="11" y1="7" x2="11" y2="17"/><line x1="15" y1="7" x2="15" y2="13"/></svg>', title: 'Barcode generated for BK-2024-1124', location: 'Main Library', time: '2 hrs ago' },
    { icon: 'red', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', title: 'Asset DAM-2024-0087 marked as damaged', location: 'Main Library', time: '3 hrs ago' }
  ];
  
  container.innerHTML = activities.map(a => `
    <div class="inv-activity-item">
      <div class="inv-activity-icon ${a.icon}">${a.iconSvg}</div>
      <div class="inv-activity-content">
        <p class="inv-activity-text" style="font-weight: 550; margin: 0 0 2px 0;">${a.title}</p>
        <span class="inv-activity-time" style="color: #64748b; font-size: 0.78rem;">${a.location}</span>
      </div>
      <span class="inv-activity-time" style="white-space: nowrap;">${a.time}</span>
    </div>
  `).join('');
}

function renderAlerts() {
  const container = document.getElementById('alertsList');
  if (!container) return;
  
  const alerts = [
    { severity: 'critical', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', title: '280 audit tasks are overdue', desc: 'Please take immediate action', time: '2 min ago' },
    { severity: 'warning', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', title: '128 assets are missing', desc: 'Verify and update inventory', time: '15 min ago' },
    { severity: 'moderate', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', title: '87 damaged assets require review', desc: 'Inspection and disposition needed', time: '1 hr ago' },
    { severity: 'info', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>', title: '42 assets pending disposal', desc: 'Approval required to proceed', time: '2 hrs ago' },
    { severity: 'low', iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>', title: 'Scanner calibration required', desc: 'Last calibrated 45 days ago', time: '1 day ago' }
  ];
  
  container.innerHTML = alerts.map(a => `
    <div class="inv-alert-item">
      <div class="inv-alert-icon ${a.severity}">${a.iconSvg}</div>
      <div class="inv-alert-content" style="flex-grow: 1;">
        <p class="inv-activity-text" style="font-weight: 550; margin: 0 0 2px 0;">${a.title}</p>
        <span class="inv-activity-time" style="color: #64748b; font-size: 0.78rem;">${a.desc}</span>
      </div>
      <span class="inv-activity-time" style="white-space: nowrap;">${a.time}</span>
    </div>
  `).join('');
}

  // --- INVENTORY MANAGER ALL ITEMS & SUB-SECTIONS LOGIC & DATA ---
  const mockInventoryItems = [
    { title: "Database System Concepts", subtitle: "7th Edition", author: "Abraham Silberschatz", isbn: "978-0078022159", barcode: "BC123456", category: "Computer Science", copies: 8, available: 6, status: "Available", location: "Main Library Shelf: CS-01-A", addedOn: "12 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%232563eb'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>DB</text></svg>" },
    { title: "Clean Code", subtitle: "A Handbook of Agile Software Craftsmanship", author: "Robert C. Martin", isbn: "978-0132350884", barcode: "BC123457", category: "Computer Science", copies: 5, available: 2, status: "Checked Out", location: "East Wing Shelf: CS-02-B", addedOn: "11 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%2310b981'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>CC</text></svg>" },
    { title: "The Intelligent Investor", subtitle: "Revised Edition", author: "Benjamin Graham", isbn: "978-0060555665", barcode: "BC123458", category: "Finance", copies: 4, available: 4, status: "Available", location: "Main Library Shelf: FN-01-C", addedOn: "10 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%23f97316'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>II</text></svg>" },
    { title: "Atomic Habits", subtitle: "An Easy & Proven Way to Build Good Habits", author: "James Clear", isbn: "978-0735211292", barcode: "BC123459", category: "Self Help", copies: 6, available: 5, status: "Available", location: "West Wing Shelf: SH-01-A", addedOn: "09 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%23a855f7'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>AH</text></svg>" },
    { title: "Operating System Concepts", subtitle: "10th Edition", author: "Abraham Silberschatz", isbn: "978-1119452722", barcode: "BC123460", category: "Computer Science", copies: 6, available: 1, status: "Checked Out", location: "Main Library Shelf: CS-03-A", addedOn: "08 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%236366f1'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>OS</text></svg>" },
    { title: "Sapiens", subtitle: "A Brief History of Humankind", author: "Yuval Noah Harari", isbn: "978-0062316110", barcode: "BC123461", category: "History", copies: 7, available: 7, status: "Available", location: "East Wing Shelf: HS-01-B", addedOn: "08 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%23ec4899'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>SP</text></svg>" },
    { title: "Python Crash Course", subtitle: "3rd Edition", author: "Eric Matthes", isbn: "978-1593279288", barcode: "BC123462", category: "Computer Science", copies: 10, available: 8, status: "Available", location: "Main Library Shelf: CS-04-B", addedOn: "07 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%2314b8a6'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>PY</text></svg>" },
    { title: "Rich Dad Poor Dad", subtitle: "What the Rich Teach Their Kids About Money", author: "Robert T. Kiyosaki", isbn: "978-1612680194", barcode: "BC123463", category: "Finance", copies: 5, available: 3, status: "Checked Out", location: "West Wing Shelf: FN-02-A", addedOn: "06 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%23f59e0b'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>RD</text></svg>" },
    { title: "Introduction to Algorithms", subtitle: "4th Edition", author: "Thomas H. Cormen", isbn: "978-0262046305", barcode: "BC123464", category: "Computer Science", copies: 4, available: 2, status: "Checked Out", location: "Main Library Shelf: CS-05-C", addedOn: "05 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%23ef4444'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>AL</text></svg>" },
    { title: "The 5 AM Club", subtitle: "Own Your Morning. Elevate Your Life.", author: "Robin Sharma", isbn: "978-1443456620", barcode: "BC123465", category: "Self Help", copies: 6, available: 6, status: "Available", location: "East Wing Shelf: SH-02-B", addedOn: "04 May 2024", image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' fill='%236b7280'/><text x='50%' y='50%' font-size='8' font-weight='bold' fill='white' text-anchor='middle' alignment-baseline='middle'>5A</text></svg>" }
  ];

  const mockCategories = [
    { name: "Computer Science", code: "CS", totalItems: 245, totalCopies: 1250, availableCopies: 920, status: "Active" },
    { name: "Finance", code: "FN", totalItems: 128, totalCopies: 640, availableCopies: 480, status: "Active" },
    { name: "Self Help", code: "SH", totalItems: 95, totalCopies: 450, availableCopies: 380, status: "Active" },
    { name: "History", code: "HS", totalItems: 84, totalCopies: 380, availableCopies: 310, status: "Active" },
    { name: "Literature", code: "LT", totalItems: 190, totalCopies: 820, availableCopies: 610, status: "Active" }
  ];

  const mockPublishers = [
    { name: "O'Reilly Media", contact: "John Doe", email: "john@oreilly.com", phone: "+1 555-0199", totalTitles: 85 },
    { name: "Pearson Education", contact: "Jane Smith", email: "jane@pearson.com", phone: "+1 555-0182", totalTitles: 120 },
    { name: "MIT Press", contact: "Robert Johnson", email: "robert@mit.edu", phone: "+1 555-0143", totalTitles: 45 },
    { name: "HarperCollins", contact: "Sarah Williams", email: "sarah@harpercollins.com", phone: "+1 555-0167", totalTitles: 95 },
    { name: "Penguin Books", contact: "Michael Brown", email: "michael@penguin.com", phone: "+1 555-0121", totalTitles: 110 }
  ];

  const mockSuppliers = [
    { name: "Academic Press Distributors", contact: "Alan Turing", email: "alan@academicpress.com", phone: "+1 444-1234", procuredCopies: 1200, status: "Active" },
    { name: "Ingram Content Group", contact: "Grace Hopper", email: "grace@ingram.com", phone: "+1 444-5678", procuredCopies: 3400, status: "Active" },
    { name: "Baker & Taylor", contact: "Ada Lovelace", email: "ada@baker-taylor.com", phone: "+1 444-9012", procuredCopies: 2800, status: "Active" },
    { name: "EBSCO Information Services", contact: "Linus Torvalds", email: "linus@ebsco.com", phone: "+1 444-3456", procuredCopies: 1500, status: "Active" }
  ];

  const mockTags = [
    { name: "Best Seller", color: "#ef4444", totalItems: 24, description: "Most popular books ordered frequently" },
    { name: "Reference Only", color: "#3b82f6", totalItems: 42, description: "Cannot be checked out, library use only" },
    { name: "New Arrival", color: "#10b981", totalItems: 18, description: "Acquired in the last 30 days" },
    { name: "Recommended", color: "#f59e0b", totalItems: 35, description: "Curated by the head librarian" },
    { name: "Semester 1", color: "#8b5cf6", totalItems: 50, description: "Required reading for 1st semester courses" }
  ];

  let currentInventoryPage = 1;
  let itemsPerPage = 10;

  function renderAllInventory() {
    const tableBody = document.getElementById('allInventoryTableBody');
    if (!tableBody) return;

    const query = document.getElementById('allSearchInput')?.value.toLowerCase() || "";
    const category = document.getElementById('allCategorySelect')?.value || "";
    const status = document.getElementById('allStatusSelect')?.value || "";
    const branch = document.getElementById('allBranchSelect')?.value || "";
    const location = document.getElementById('allLocationSelect')?.value || "";

    // Filter local items
    const filteredItems = mockInventoryItems.filter(item => {
      const matchQuery = !query || 
        item.title.toLowerCase().includes(query) || 
        item.author.toLowerCase().includes(query) || 
        item.isbn.toLowerCase().includes(query) || 
        item.barcode.toLowerCase().includes(query);
      
      const matchCategory = !category || item.category === category;
      const matchStatus = !status || item.status === status;
      
      let matchBranch = true;
      if (branch) {
        matchBranch = item.location.toLowerCase().includes(branch.toLowerCase());
      }

      let matchLocation = true;
      if (location) {
        matchLocation = item.location.toLowerCase().includes(location.toLowerCase());
      }

      return matchQuery && matchCategory && matchStatus && matchBranch && matchLocation;
    });

    const totalFiltered = filteredItems.length;
    const countEl = document.getElementById('allInventoryTotalCount');
    if (countEl) countEl.textContent = `(${totalFiltered})`;

    // Paginate
    const startIdx = (currentInventoryPage - 1) * itemsPerPage;
    const paginatedItems = filteredItems.slice(startIdx, startIdx + itemsPerPage);

    // Update Showing text
    const entriesInfoText = document.getElementById('entriesInfoText');
    if (entriesInfoText) {
      if (totalFiltered === 0) {
        entriesInfoText.textContent = "Showing 0 to 0 of 0 entries";
      } else {
        const endIdx = Math.min(startIdx + itemsPerPage, totalFiltered);
        entriesInfoText.textContent = `Showing ${startIdx + 1} to ${endIdx} of ${totalFiltered} entries`;
      }
    }

    if (paginatedItems.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="11" class="ea-empty-inline">No inventory items found matching filters</td></tr>`;
      renderPagination(0);
      return;
    }

    tableBody.innerHTML = paginatedItems.map(item => `
      <tr>
        <td><input type="checkbox"></td>
        <td>
          <div class="inv-book-info">
            <img class="inv-book-cover" src="${item.image}" alt="${item.title}">
            <div class="inv-book-text">
              <span class="inv-book-title">${escapeHtml(item.title)}</span>
              <span class="inv-book-subtitle">${escapeHtml(item.subtitle)}</span>
            </div>
          </div>
        </td>
        <td>${escapeHtml(item.author)}</td>
        <td>
          <div style="font-weight: 500;">${escapeHtml(item.isbn)}</div>
          <div style="color: #64748b; font-size: 0.75rem;">${escapeHtml(item.barcode)}</div>
        </td>
        <td>${escapeHtml(item.category)}</td>
        <td style="font-weight: 600;">${item.copies}</td>
        <td style="font-weight: 600;">${item.available}</td>
        <td>
          <span class="inv-badge ${item.status.toLowerCase().replace(' ', '-')}">${item.status}</span>
        </td>
        <td>
          <div style="font-size: 0.8rem; font-weight: 500; color: #334155;">${escapeHtml(item.location.split(' Shelf: ')[0])}</div>
          <div style="font-size: 0.75rem; color: #64748b;">Shelf: ${escapeHtml(item.location.split(' Shelf: ')[1] || '')}</div>
        </td>
        <td>${item.addedOn}</td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>
    `).join('');

    renderPagination(totalFiltered);
  }

  function renderPagination(totalCount) {
    const pagContainer = document.getElementById('allInventoryPagination');
    if (!pagContainer) return;

    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (totalPages <= 1) {
      pagContainer.innerHTML = '';
      return;
    }

    let buttonsHtml = `<button class="inv-page-btn ${currentInventoryPage === 1 ? 'disabled' : ''}" data-page="${currentInventoryPage - 1}">&larr; Previous</button>`;
    
    for (let i = 1; i <= totalPages; i++) {
      buttonsHtml += `<button class="inv-page-btn ${currentInventoryPage === i ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    buttonsHtml += `<button class="inv-page-btn ${currentInventoryPage === totalPages ? 'disabled' : ''}" data-page="${currentInventoryPage + 1}">Next &rarr;</button>`;
    pagContainer.innerHTML = buttonsHtml;

    pagContainer.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        currentInventoryPage = parseInt(btn.dataset.page);
        renderAllInventory();
      });
    });
  }

  function wireInventoryFilters() {
    const searchInput = document.getElementById('allSearchInput');
    const categorySelect = document.getElementById('allCategorySelect');
    const statusSelect = document.getElementById('allStatusSelect');
    const branchSelect = document.getElementById('allBranchSelect');
    const locationSelect = document.getElementById('allLocationSelect');
    const entriesSelect = document.getElementById('entriesPerPageSelect');

    const updateFilter = () => {
      currentInventoryPage = 1;
      renderAllInventory();
    };

    searchInput?.addEventListener('input', debounce(updateFilter, 300));
    categorySelect?.addEventListener('change', updateFilter);
    statusSelect?.addEventListener('change', updateFilter);
    branchSelect?.addEventListener('change', updateFilter);
    locationSelect?.addEventListener('change', updateFilter);
    
    entriesSelect?.addEventListener('change', (e) => {
      itemsPerPage = parseInt(e.target.value);
      currentInventoryPage = 1;
      renderAllInventory();
    });

    document.getElementById('addNewItemBtn')?.addEventListener('click', openAddItemForm);
    
    document.getElementById('exportInventoryBtn')?.addEventListener('click', () => {
      toast("Exporting inventory catalog to CSV...", "ok");
    });
    
    document.getElementById('addNewCategoryBtn')?.addEventListener('click', openAddCategoryForm);
    
    document.getElementById('addNewPublisherBtn')?.addEventListener('click', openAddPublisherForm);
    
    document.getElementById('addNewSupplierBtn')?.addEventListener('click', openAddPublisherForm);
    
    document.getElementById('addNewTagBtn')?.addEventListener('click', openAddAuthorForm);
  }

  function renderCategories() {
    const tableBody = document.getElementById('categoriesTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = mockCategories.map(cat => `
      <tr>
        <td style="font-weight: 700; color: #0f172a;">${escapeHtml(cat.name)}</td>
        <td><code>${escapeHtml(cat.code)}</code></td>
        <td style="font-weight: 600;">${cat.totalItems}</td>
        <td style="font-weight: 600;">${cat.totalCopies}</td>
        <td style="font-weight: 600;">${cat.availableCopies}</td>
        <td><span class="inv-badge available">${cat.status}</span></td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderPublishers() {
    const tableBody = document.getElementById('publishersTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = mockPublishers.map(pub => `
      <tr>
        <td style="font-weight: 700; color: #0f172a;">${escapeHtml(pub.name)}</td>
        <td>${escapeHtml(pub.contact)}</td>
        <td><a href="mailto:${pub.email}" style="color: #2563eb; text-decoration: none;">${escapeHtml(pub.email)}</a></td>
        <td>${escapeHtml(pub.phone)}</td>
        <td style="font-weight: 600;">${pub.totalTitles}</td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderSuppliers() {
    const tableBody = document.getElementById('suppliersTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = mockSuppliers.map(sup => `
      <tr>
        <td style="font-weight: 700; color: #0f172a;">${escapeHtml(sup.name)}</td>
        <td>${escapeHtml(sup.contact)}</td>
        <td><a href="mailto:${sup.email}" style="color: #2563eb; text-decoration: none;">${escapeHtml(sup.email)}</a></td>
        <td>${escapeHtml(sup.phone)}</td>
        <td style="font-weight: 600;">${sup.procuredCopies}</td>
        <td><span class="inv-badge available">${sup.status}</span></td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderTags() {
    const tableBody = document.getElementById('tagsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = mockTags.map(tag => `
      <tr>
        <td style="font-weight: 700; color: #0f172a;">${escapeHtml(tag.name)}</td>
        <td>
          <span style="display: inline-block; width: 14px; height: 14px; background-color: ${tag.color}; border-radius: 50%; vertical-align: middle; margin-right: 6px; border: 1px solid rgba(0,0,0,0.1);"></span>
          <span style="font-weight: 600; color: ${tag.color};">${escapeHtml(tag.name)}</span>
        </td>
        <td style="font-weight: 600;">${tag.totalItems}</td>
        <td style="color: #475569;">${escapeHtml(tag.description)}</td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  // =============================================
  // BOOK COPIES SECTION
  // =============================================
  const mockCopiesData = [
    { title: 'Clean Code', author: 'Robert C. Martin', barcode: 'BC-1000001', accession: 'ACC-23-0001', status: 'Available', branch: 'Main Library', location: 'First Floor', shelf: 'CS-01-A', addedOn: '12 May 2024', color: '#10b981' },
    { title: 'The Intelligent Investor', author: 'Benjamin Graham', barcode: 'BC-1000002', accession: 'ACC-23-0002', status: 'Issued', branch: 'Main Library', location: 'Second Floor', shelf: 'FN-01-C', addedOn: '11 May 2024', color: '#f97316' },
    { title: 'Atomic Habits', author: 'James Clear', barcode: 'BC-1000003', accession: 'ACC-23-0003', status: 'Available', branch: 'West Wing', location: 'First Floor', shelf: 'SH-01-A', addedOn: '10 May 2024', color: '#a855f7' },
    { title: 'Sapiens', author: 'Yuval Noah Harari', barcode: 'BC-1000004', accession: 'ACC-23-0004', status: 'Reserved', branch: 'East Wing', location: 'Second Floor', shelf: 'HS-01-B', addedOn: '10 May 2024', color: '#ec4899' },
    { title: 'Python Crash Course', author: 'Eric Matthes', barcode: 'BC-1000005', accession: 'ACC-23-0005', status: 'Available', branch: 'Main Library', location: 'First Floor', shelf: 'CS-04-B', addedOn: '09 May 2024', color: '#14b8a6' },
    { title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', barcode: 'BC-1000006', accession: 'ACC-23-0006', status: 'Issued', branch: 'West Wing', location: 'Third Floor', shelf: 'FN-02-A', addedOn: '09 May 2024', color: '#f59e0b' },
    { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', barcode: 'BC-1000007', accession: 'ACC-23-0007', status: 'Damaged', branch: 'Main Library', location: 'First Floor', shelf: 'CS-05-C', addedOn: '08 May 2024', color: '#ef4444' },
    { title: 'The 5 AM Club', author: 'Robin Sharma', barcode: 'BC-1000008', accession: 'ACC-23-0008', status: 'Available', branch: 'East Wing', location: 'First Floor', shelf: 'SH-02-B', addedOn: '07 May 2024', color: '#6b7280' },
    { title: 'Database System Concepts', author: 'Abraham Silberschatz', barcode: 'BC-1000009', accession: 'ACC-23-0009', status: 'Lost', branch: 'Main Library', location: '-', shelf: '-', addedOn: '06 May 2024', color: '#2563eb' },
    { title: 'Operating System Concepts', author: 'Abraham Silberschatz', barcode: 'BC-1000010', accession: 'ACC-23-0010', status: 'Available', branch: 'Main Library', location: 'Second Floor', shelf: 'CS-03-A', addedOn: '06 May 2024', color: '#6366f1' }
  ];

  let copiesPage = 1;
  let copiesPerPage = 10;
  let copiesTabFilter = '';

  function getBookInitials(title) {
    return title.split(' ').filter(w => w.length > 2 || title.split(' ').length <= 2).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function copiesSvgCover(title, color) {
    const initials = getBookInitials(title);
    return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' rx='4' fill='${encodeURIComponent(color)}'/><text x='50%25' y='54%25' font-size='10' font-weight='bold' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif'>${initials}</text></svg>`;
  }

  function filteredCopies() {
    const search = (document.getElementById('copiesSearchInput')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('copiesStatusSelect')?.value || '';
    const branchFilter = document.getElementById('copiesBranchSelect')?.value || '';
    const tabFilter = copiesTabFilter;

    return mockCopiesData.filter(c => {
      const matchSearch = !search ||
        c.title.toLowerCase().includes(search) ||
        c.author.toLowerCase().includes(search) ||
        c.barcode.toLowerCase().includes(search) ||
        c.accession.toLowerCase().includes(search);
      const matchStatus = !statusFilter || c.status === statusFilter;
      const matchBranch = !branchFilter || c.branch === branchFilter;
      const matchTab = !tabFilter || c.status === tabFilter;
      return matchSearch && matchStatus && matchBranch && matchTab;
    });
  }

  function renderBookCopies() {
    const tbody = document.getElementById('copiesTableBody');
    if (!tbody) return;

    const items = filteredCopies();
    const total = items.length;
    const startIdx = (copiesPage - 1) * copiesPerPage;
    const page = items.slice(startIdx, startIdx + copiesPerPage);

    // Info text
    const infoText = total === 0
      ? 'Showing 0 to 0 of 0 copies'
      : `Showing ${startIdx + 1} to ${Math.min(startIdx + copiesPerPage, total)} of ${total.toLocaleString()} copies`;
    const infoEl = document.getElementById('copiesEntriesInfo');
    const footerInfoEl = document.getElementById('copiesFooterInfo');
    if (infoEl) infoEl.textContent = infoText;
    if (footerInfoEl) footerInfoEl.textContent = infoText;

    if (page.length === 0) {
      tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 40px; color: #64748b;">No copies found matching your criteria</td></tr>';
      renderCopiesPagination(0);
      return;
    }

    tbody.innerHTML = page.map((c, i) => {
      const num = startIdx + i + 1;
      const statusClass = c.status.toLowerCase().replace(' ', '-');
      const cover = copiesSvgCover(c.title, c.color);
      return `<tr>
        <td><input type="checkbox"></td>
        <td style="color: #64748b; font-weight: 600;">${num}</td>
        <td>
          <div class="inv-book-info">
            <img class="inv-book-cover" src="${cover}" alt="${escapeHtml(c.title)}">
            <div class="inv-book-text">
              <span class="inv-book-title">${escapeHtml(c.title)}</span>
              <span class="inv-book-subtitle">${escapeHtml(c.author)}</span>
            </div>
          </div>
        </td>
        <td style="font-weight: 500;">${escapeHtml(c.barcode)}</td>
        <td style="font-weight: 500;">${escapeHtml(c.accession)}</td>
        <td><span class="inv-badge ${statusClass}">${c.status}</span></td>
        <td>${escapeHtml(c.branch)}</td>
        <td>${escapeHtml(c.location)}</td>
        <td>${escapeHtml(c.shelf)}</td>
        <td>${c.addedOn}</td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>`;
    }).join('');

    renderCopiesPagination(total);
  }

  function renderCopiesPagination(total) {
    const container = document.getElementById('copiesPagination');
    if (!container) return;

    const totalPages = Math.ceil(total / copiesPerPage);
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = '';

    // Prev
    html += `<button class="inv-page-btn ${copiesPage === 1 ? 'disabled' : ''}" data-cpage="${copiesPage - 1}">&lsaquo;</button>`;

    // Page numbers with ellipsis
    const maxVisible = 5;
    let startP = Math.max(1, copiesPage - 2);
    let endP = Math.min(totalPages, startP + maxVisible - 1);
    if (endP - startP < maxVisible - 1) startP = Math.max(1, endP - maxVisible + 1);

    for (let i = startP; i <= endP; i++) {
      html += `<button class="inv-page-btn ${copiesPage === i ? 'active' : ''}" data-cpage="${i}">${i}</button>`;
    }

    if (endP < totalPages) {
      html += `<span style="padding: 0 6px; color: #94a3b8;">...</span>`;
      html += `<button class="inv-page-btn" data-cpage="${totalPages}">${totalPages}</button>`;
    }

    // Next
    html += `<button class="inv-page-btn ${copiesPage === totalPages ? 'disabled' : ''}" data-cpage="${copiesPage + 1}">&rsaquo;</button>`;

    container.innerHTML = html;

    container.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.dataset.cpage);
        if (p >= 1 && p <= totalPages) {
          copiesPage = p;
          renderBookCopies();
        }
      });
    });
  }

  function wireBookCopiesEvents() {
    // Search
    document.getElementById('copiesSearchInput')?.addEventListener('input', debounce(() => {
      copiesPage = 1;
      renderBookCopies();
    }, 300));

    // Filter dropdowns
    ['copiesStatusSelect', 'copiesBranchSelect'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => {
        copiesPage = 1;
        renderBookCopies();
      });
    });

    // Entries per page
    document.getElementById('copiesPerPageSelect')?.addEventListener('change', (e) => {
      copiesPerPage = parseInt(e.target.value);
      copiesPage = 1;
      renderBookCopies();
    });

    // Tab bar
    document.querySelectorAll('[data-copies-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-copies-tab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        copiesTabFilter = tab.dataset.copiesTab;
        copiesPage = 1;
        renderBookCopies();
      });
    });

    // Buttons
    document.getElementById('addNewCopyBtn')?.addEventListener('click', openAddCopyForm);
    document.getElementById('exportCopiesBtn')?.addEventListener('click', () => toast('Exporting copies to CSV...', 'ok'));
  }


  // =============================================
  // BARCODE CENTER SECTION
  // =============================================
  const mockBarcodeQueue = [
    { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', accession: 'ACC-23-0001', barcode: 'BK-10001', type: 'Code 128', status: 'Ready to Print', qty: 1, created: '12 May 2024\n10:24 AM', color: '#10b981' },
    { title: 'The Intelligent Investor', author: 'Benjamin Graham', isbn: '978-0060555665', accession: 'ACC-23-0002', barcode: 'BK-10002', type: 'Code 128', status: 'Ready to Print', qty: 1, created: '12 May 2024\n10:24 AM', color: '#f97316' },
    { title: 'Atomic Habits', author: 'James Clear', isbn: '978-0735211292', accession: 'ACC-23-0003', barcode: 'BK-10003', type: 'Code 128', status: 'Ready to Print', qty: 2, created: '12 May 2024\n10:25 AM', color: '#a855f7' },
    { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316110', accession: 'ACC-23-0004', barcode: 'BK-10004', type: 'Code 128', status: 'Error', qty: 1, created: '12 May 2024\n10:25 AM', color: '#ec4899', errorMsg: 'Invalid data' },
    { title: 'Python Crash Course', author: 'Eric Matthes', isbn: '978-1593279288', accession: 'ACC-23-0005', barcode: 'BK-10005', type: 'Code 128', status: 'Ready to Print', qty: 1, created: '12 May 2024\n10:26 AM', color: '#14b8a6' }
  ];

  let bcPage = 1;
  let bcPerPage = 10;

  function renderBarcodeQueue() {
    const tbody = document.getElementById('barcodeQueueBody');
    if (!tbody) return;

    const items = mockBarcodeQueue;
    const total = items.length;
    const startIdx = (bcPage - 1) * bcPerPage;
    const page = items.slice(startIdx, startIdx + bcPerPage);

    const infoText = total === 0 ? 'Showing 0 entries' : `Showing ${startIdx + 1} to ${Math.min(startIdx + bcPerPage, total)} of ${total} entries`;
    const infoEl = document.getElementById('bcEntriesInfo');
    if (infoEl) infoEl.textContent = infoText;

    if (page.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:40px;color:#64748b;">No barcodes in queue</td></tr>';
      return;
    }

    tbody.innerHTML = page.map((item, i) => {
      const num = startIdx + i + 1;
      const initials = item.title.split(' ').filter(w => w.length > 2 || item.title.split(' ').length <= 2).slice(0, 2).map(w => w[0]).join('').toUpperCase();
      const cover = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'><rect width='36' height='48' rx='4' fill='${encodeURIComponent(item.color)}'/><text x='50%25' y='54%25' font-size='10' font-weight='bold' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif'>${initials}</text></svg>`;
      const statusClass = item.status === 'Ready to Print' ? 'ready-to-print' : item.status.toLowerCase();
      const statusHtml = item.status === 'Error'
        ? `<span class="inv-badge error">${item.status}<span class="bc-error-sub">${item.errorMsg || ''}</span></span>`
        : `<span class="inv-badge ${statusClass}">${item.status}</span>`;
      const createdLines = item.created.split('\n');
      const createdHtml = createdLines.length > 1 ? `${createdLines[0]}<br><span style="color:#64748b;font-size:0.75rem;">${createdLines[1]}</span>` : item.created;

      return `<tr>
        <td><input type="checkbox" class="bc-row-check"></td>
        <td style="color:#64748b;font-weight:600;">${num}</td>
        <td>
          <div class="inv-book-info">
            <img class="inv-book-cover" src="${cover}" alt="${escapeHtml(item.title)}">
            <div class="inv-book-text">
              <span class="inv-book-title">${escapeHtml(item.title)}</span>
              <span class="inv-book-subtitle">${escapeHtml(item.author)}</span>
            </div>
          </div>
        </td>
        <td>
          <div style="font-weight:500;">${escapeHtml(item.isbn)}</div>
          <div style="color:#64748b;font-size:0.75rem;">${escapeHtml(item.accession)}</div>
        </td>
        <td style="font-weight:600;">${escapeHtml(item.barcode)}</td>
        <td>${escapeHtml(item.type)}</td>
        <td>${statusHtml}</td>
        <td style="font-weight:600;text-align:center;">${item.qty}</td>
        <td style="font-size:0.82rem;">${createdHtml}</td>
        <td>
          <button class="inv-actions-btn" title="Actions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
          </button>
        </td>
      </tr>`;
    }).join('');

    // Pagination
    const pagEl = document.getElementById('bcPagination');
    if (pagEl) {
      const totalPages = Math.ceil(total / bcPerPage);
      if (totalPages <= 1) { pagEl.innerHTML = ''; return; }
      let html = `<button class="inv-page-btn ${bcPage === 1 ? 'disabled' : ''}" data-bcpage="${bcPage - 1}">&lsaquo;</button>`;
      const maxVis = 5;
      let sp = Math.max(1, bcPage - 2), ep = Math.min(totalPages, sp + maxVis - 1);
      if (ep - sp < maxVis - 1) sp = Math.max(1, ep - maxVis + 1);
      for (let i = sp; i <= ep; i++) html += `<button class="inv-page-btn ${bcPage === i ? 'active' : ''}" data-bcpage="${i}">${i}</button>`;
      if (ep < totalPages) { html += `<span style="padding:0 6px;color:#94a3b8;">...</span><button class="inv-page-btn" data-bcpage="${totalPages}">${totalPages}</button>`; }
      html += `<button class="inv-page-btn ${bcPage === totalPages ? 'disabled' : ''}" data-bcpage="${bcPage + 1}">&rsaquo;</button>`;
      pagEl.innerHTML = html;
      pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
        btn.addEventListener('click', () => { bcPage = parseInt(btn.dataset.bcpage); renderBarcodeQueue(); });
      });
    }
  }

  function wireBarcodeCenterEvents() {
    // Tab switching
    document.querySelectorAll('[data-bc-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-bc-tab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        // For now only the generate tab has content
        const content = document.getElementById('bcTabGenerate');
        if (content) content.style.display = tab.dataset.bcTab === 'generate' ? '' : 'none';
      });
    });

    // Form submit
    document.getElementById('barcodeGenerateForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const prefix = document.getElementById('bcPrefix')?.value || '';
      const start = document.getElementById('bcStartNumber')?.value || '';
      const qty = document.getElementById('bcQuantity')?.value || '1';
      toast(`Generated ${qty} barcode(s) starting at ${prefix}${start}`, 'ok');
    });

    // Print Selected
    document.getElementById('bcPrintSelectedBtn')?.addEventListener('click', () => {
      const checked = document.querySelectorAll('.bc-row-check:checked').length;
      if (checked === 0) { toast('Select at least one barcode to print', 'warn'); return; }
      toast(`Printing ${checked} barcode(s)...`, 'ok');
    });

    // Quick action links
    ['bcPrintLabels', 'bcPrintSpine', 'bcBulkImport', 'bcExportList', 'bcSettings'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', (e) => {
        e.preventDefault();
        toast(`${id.replace('bc', '').replace(/([A-Z])/g, ' $1').trim()} opened`, 'ok');
      });
    });

    // Update print selected count
    document.getElementById('barcodeQueueBody')?.addEventListener('change', () => {
      const checked = document.querySelectorAll('.bc-row-check:checked').length;
      const btn = document.getElementById('bcPrintSelectedBtn');
      if (btn) btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Print Selected (${checked})`;
    });
  }

  const mockShelves = [
    { id: 'SH-ML-01-001', name: 'Computer Science Shelf 1', location: 'Main Library', floor: '1st Floor', section: 'Computer Science', capacity: 120, utilization: 92, status: 'Active', updatedDate: '12 May 2024', updatedTime: '10:24 AM' },
    { id: 'SH-ML-01-002', name: 'Computer Science Shelf 2', location: 'Main Library', floor: '1st Floor', section: 'Computer Science', capacity: 120, utilization: 85, status: 'Active', updatedDate: '12 May 2024', updatedTime: '10:21 AM' },
    { id: 'SH-ML-02-001', name: 'Electronics Shelf 1', location: 'Main Library', floor: '2nd Floor', section: 'Electronics', capacity: 100, utilization: 78, status: 'Active', updatedDate: '11 May 2024', updatedTime: '04:15 PM' },
    { id: 'SH-EW-01-001', name: 'Fiction Shelf A', location: 'East Wing', floor: '1st Floor', section: 'Fiction', capacity: 150, utilization: 64, status: 'Active', updatedDate: '10 May 2024', updatedTime: '11:30 AM' },
    { id: 'SH-EW-01-002', name: 'Fiction Shelf B', location: 'East Wing', floor: '1st Floor', section: 'Fiction', capacity: 150, utilization: 45, status: 'Active', updatedDate: '10 May 2024', updatedTime: '11:25 AM' },
    { id: 'SH-WW-02-001', name: 'History Shelf 1', location: 'West Wing', floor: '2nd Floor', section: 'History', capacity: 110, utilization: 70, status: 'Active', updatedDate: '09 May 2024', updatedTime: '03:45 PM' },
    { id: 'SH-DL-01-001', name: 'Reference Shelf 1', location: 'Digital Library', floor: '1st Floor', section: 'Reference', capacity: 80, utilization: 95, status: 'Maintenance', updatedDate: '09 May 2024', updatedTime: '01:15 PM' },
    { id: 'SH-WW-03-001', name: 'Language Shelf 1', location: 'West Wing', floor: '3rd Floor', section: 'Languages', capacity: 100, utilization: 88, status: 'Active', updatedDate: '08 May 2024', updatedTime: '02:40 PM' },
    { id: 'SH-ML-03-001', name: 'Management Shelf 1', location: 'Main Library', floor: '3rd Floor', section: 'Management', capacity: 100, utilization: 62, status: 'Active', updatedDate: '08 May 2024', updatedTime: '10:10 AM' },
    { id: 'SH-ML-B1-001', name: 'Storage Shelf 1', location: 'Main Library', floor: 'Basement 1', section: 'Storage', capacity: 200, utilization: 15, status: 'Inactive', updatedDate: '07 May 2024', updatedTime: '05:20 PM' }
  ];

  let shelfPage = 1;
  let shelvesPerPage = 10;
  const shelfCatalogTotal = 1328;

  function getFilteredShelves() {
    const query = document.getElementById('shelfSearchInput')?.value.toLowerCase().trim() || '';
    const location = document.getElementById('shelfLocationSelect')?.value || '';
    const floor = document.getElementById('shelfFloorSelect')?.value || '';
    const section = document.getElementById('shelfSectionSelect')?.value || '';
    const status = document.getElementById('shelfStatusSelect')?.value || '';

    return mockShelves.filter(shelf => {
      const matchesQuery = !query ||
        shelf.id.toLowerCase().includes(query) ||
        shelf.name.toLowerCase().includes(query) ||
        shelf.location.toLowerCase().includes(query) ||
        shelf.section.toLowerCase().includes(query);
      return matchesQuery &&
        (!location || shelf.location === location) &&
        (!floor || shelf.floor === floor) &&
        (!section || shelf.section === section) &&
        (!status || shelf.status === status);
    });
  }

  function renderShelves() {
    const tableBody = document.getElementById('shelvesTableBody');
    if (!tableBody) return;

    const filteredShelves = getFilteredShelves();
    const fullCatalog = false;
    const visibleTotal = filteredShelves.length;
    const totalPages = Math.max(1, Math.ceil(filteredShelves.length / shelvesPerPage));
    if (shelfPage > totalPages) shelfPage = totalPages;

    const startIdx = (shelfPage - 1) * shelvesPerPage;
    const pageShelves = filteredShelves.slice(startIdx, startIdx + shelvesPerPage);
    const countEl = document.getElementById('shelfTotalCount');
    if (countEl) countEl.textContent = `(${visibleTotal.toLocaleString()})`;

    const infoEl = document.getElementById('shelfEntriesInfo');
    if (infoEl) {
      const endIdx = pageShelves.length ? startIdx + pageShelves.length : 0;
      infoEl.textContent = pageShelves.length
        ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} entries`
        : 'Showing 0 to 0 of 0 entries';
    }

    if (!pageShelves.length) {
      tableBody.innerHTML = '<tr><td colspan="11" class="ea-empty-inline">No shelves found matching filters</td></tr>';
      renderShelfPagination(0, false);
      return;
    }

    tableBody.innerHTML = pageShelves.map(shelf => {
      const utilizationTone = shelf.utilization < 25 ? 'low' : shelf.utilization < 55 ? 'warn' : 'ok';
      const statusClass = shelf.status.toLowerCase();
      return `
        <tr>
          <td><input type="checkbox" class="shelf-row-check"></td>
          <td><strong class="shelf-id">${escapeHtml(shelf.id)}</strong></td>
          <td>${escapeHtml(shelf.name)}</td>
          <td>${escapeHtml(shelf.location)}</td>
          <td>${escapeHtml(shelf.floor)}</td>
          <td>${escapeHtml(shelf.section)}</td>
          <td>${shelf.capacity}</td>
          <td>
            <div class="shelf-utilization">
              <div><span class="${utilizationTone}" style="width:${shelf.utilization}%;"></span></div>
              <strong>${shelf.utilization}%</strong>
            </div>
          </td>
          <td><span class="inv-badge shelf-status ${statusClass}">${escapeHtml(shelf.status)}</span></td>
          <td><span class="shelf-updated">${shelf.updatedDate}<small>${shelf.updatedTime}</small></span></td>
          <td>
            <button class="inv-actions-btn" title="Shelf actions">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    renderShelfPagination(totalPages, fullCatalog);
  }

  function renderShelfPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('shelfPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }

    const pageButtons = fullCatalog
      ? [1, 2, 3, 4, 5, 'ellipsis', totalPages]
      : Array.from({ length: totalPages }, (_, index) => index + 1);

    let html = `<button class="inv-page-btn ${shelfPage === 1 ? 'disabled' : ''}" data-shelf-page="${shelfPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => {
      if (page === 'ellipsis') return '<button class="inv-page-btn disabled">...</button>';
      return `<button class="inv-page-btn ${shelfPage === page ? 'active' : ''}" data-shelf-page="${page}">${page}</button>`;
    }).join('');
    html += `<button class="inv-page-btn ${shelfPage === totalPages ? 'disabled' : ''}" data-shelf-page="${shelfPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;

    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        shelfPage = parseInt(btn.dataset.shelfPage, 10);
        renderShelves();
      });
    });
  }

  function wireShelfManagementEvents() {
    const updateShelves = () => {
      shelfPage = 1;
      renderShelves();
    };

    document.getElementById('shelfSearchInput')?.addEventListener('input', debounce(updateShelves, 250));
    document.getElementById('shelfLocationSelect')?.addEventListener('change', updateShelves);
    document.getElementById('shelfFloorSelect')?.addEventListener('change', updateShelves);
    document.getElementById('shelfSectionSelect')?.addEventListener('change', updateShelves);
    document.getElementById('shelfStatusSelect')?.addEventListener('change', updateShelves);
    document.getElementById('shelfPerPageSelect')?.addEventListener('change', event => {
      shelvesPerPage = parseInt(event.target.value, 10);
      shelfPage = 1;
      renderShelves();
    });
    document.getElementById('shelfSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.shelf-row-check').forEach(check => { check.checked = event.target.checked; });
    });

    [
      ['shelfMoreFiltersBtn', 'More shelf filters opened'],
      ['shelfExportBtn', 'Exporting shelf list to CSV...'],
      ['shelfRearrangeBtn', 'Rearrange Shelves workflow opened'],
      ['shelfBulkUpdateBtn', 'Bulk Update workflow opened']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('addNewShelfBtn')?.addEventListener('click', openAddCopyForm);
  }

  const mockStockVerifications = [
    { name: 'Main Library - May 2024', code: 'ML-VF-2024-0128', location: 'Main Library', branch: 'Hyderabad', type: 'Full Stock', startedBy: 'Suguna Koren', date: '12 May 2024', time: '10:15 AM', status: 'Completed', scanned: 2485, discrepancies: 32, discrepancyRate: '1.29%', progress: 100, tone: 'blue' },
    { name: 'Science Section - May 2024', code: 'ML-VF-2024-0127', location: 'Main Library', branch: 'Hyderabad', type: 'Sectional', startedBy: 'Rahul Verma', date: '11 May 2024', time: '02:30 PM', status: 'Completed', scanned: 1245, discrepancies: 18, discrepancyRate: '1.45%', progress: 100, tone: 'blue' },
    { name: 'East Wing - In Progress', code: 'EW-VF-2024-0018', location: 'East Wing', branch: 'Hyderabad', type: 'Wing', startedBy: 'Anita Deshmukh', date: '12 May 2024', time: '09:00 AM', status: 'In Progress', scanned: 1860, discrepancies: null, discrepancyRate: '', progress: 62, tone: 'blue' },
    { name: 'Fiction Section - In Progress', code: 'ML-VF-2024-0126', location: 'Main Library', branch: 'Hyderabad', type: 'Sectional', startedBy: 'Vikram Singh', date: '12 May 2024', time: '11:20 AM', status: 'In Progress', scanned: 890, discrepancies: null, discrepancyRate: '', progress: 45, tone: 'green' },
    { name: 'West Wing - Pending', code: 'WW-VF-2024-0009', location: 'West Wing', branch: 'Hyderabad', type: 'Wing', startedBy: 'Neha Kapoor', date: '13 May 2024', time: '09:00 AM', status: 'Pending', scanned: 0, discrepancies: null, discrepancyRate: '', progress: 0, tone: 'orange' },
    { name: 'Reference Section - Pending', code: 'ML-VF-2024-0125', location: 'Main Library', branch: 'Hyderabad', type: 'Sectional', startedBy: 'Arun Kumar', date: '13 May 2024', time: '10:00 AM', status: 'Pending', scanned: 0, discrepancies: null, discrepancyRate: '', progress: 0, tone: 'orange' },
    { name: 'Old Books Stock Check', code: 'ML-VF-2024-0124', location: 'Main Library', branch: 'Hyderabad', type: 'Category', startedBy: 'Suguna Koren', date: '10 May 2024', time: '03:45 PM', status: 'Completed', scanned: 1120, discrepancies: 45, discrepancyRate: '4.02%', progress: 100, tone: 'blue' },
    { name: 'Digital Library Collection', code: 'ML-VF-2024-0123', location: 'Digital Library', branch: 'Hyderabad', type: 'Category', startedBy: 'Rahul Verma', date: '09 May 2024', time: '01:10 PM', status: 'Completed', scanned: 680, discrepancies: 2, discrepancyRate: '0.29%', progress: 100, tone: 'green' },
    { name: 'Management Section - Discrepancies', code: 'ML-VF-2024-0122', location: 'Main Library', branch: 'Hyderabad', type: 'Sectional', startedBy: 'Vikram Singh', date: '08 May 2024', time: '11:50 AM', status: 'Discrepancies', scanned: 940, discrepancies: 28, discrepancyRate: '2.98%', progress: 100, tone: 'red' },
    { name: 'Children Section - Discrepancies', code: 'WW-VF-2024-0008', location: 'West Wing', branch: 'Hyderabad', type: 'Sectional', startedBy: 'Neha Kapoor', date: '07 May 2024', time: '04:20 PM', status: 'Discrepancies', scanned: 625, discrepancies: 17, discrepancyRate: '2.72%', progress: 100, tone: 'red' }
  ];

  let stockPage = 1;
  let stockPerPage = 10;
  let stockTab = '';
  const stockCatalogTotal = 128;

  function getFilteredStockVerifications() {
    const query = document.getElementById('stockSearchInput')?.value.toLowerCase().trim() || '';
    const location = document.getElementById('stockLocationSelect')?.value || '';
    const branch = document.getElementById('stockBranchSelect')?.value || '';
    const status = document.getElementById('stockStatusSelect')?.value || '';
    const type = document.getElementById('stockTypeSelect')?.value || '';

    return mockStockVerifications.filter(item => {
      const matchesTab = !stockTab || item.status === stockTab;
      const matchesQuery = !query ||
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.startedBy.toLowerCase().includes(query);
      return matchesTab &&
        matchesQuery &&
        (!location || item.location === location) &&
        (!branch || item.branch === branch) &&
        (!status || item.status === status) &&
        (!type || item.type === type);
    });
  }

  function renderStockVerifications() {
    const tableBody = document.getElementById('stockVerificationTableBody');
    if (!tableBody) return;

    const rows = getFilteredStockVerifications();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / stockPerPage));
    if (stockPage > totalPages) stockPage = totalPages;

    const startIdx = (stockPage - 1) * stockPerPage;
    const pageRows = rows.slice(startIdx, startIdx + stockPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const info = pageRows.length
      ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} sessions`
      : 'Showing 0 to 0 of 0 sessions';
    const entriesInfo = document.getElementById('stockEntriesInfo');
    const footerInfo = document.getElementById('stockFooterInfo');
    if (entriesInfo) entriesInfo.textContent = info;
    if (footerInfo) footerInfo.textContent = info;

    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="12" class="ea-empty-inline">No verification sessions found matching filters</td></tr>';
      renderStockPagination(0, false);
      return;
    }

    tableBody.innerHTML = pageRows.map(item => {
      const statusClass = item.status.toLowerCase().replace(/\s+/g, '-');
      const progressTone = item.status === 'Pending' ? 'idle' : item.status === 'In Progress' ? 'progress' : 'done';
      const discrepancyText = item.discrepancies == null ? '--' : `${item.discrepancies} (${item.discrepancyRate})`;
      return `
        <tr>
          <td><input type="checkbox" class="stock-row-check"></td>
          <td><span class="stock-session-icon ${item.tone}">${stockSessionIcon(item.tone)}</span></td>
          <td><strong class="stock-session-name">${escapeHtml(item.name)}</strong><small>${escapeHtml(item.code)}</small></td>
          <td><strong class="stock-location">${escapeHtml(item.location)}</strong><small>${escapeHtml(item.branch)}</small></td>
          <td>${escapeHtml(item.type)}</td>
          <td>${escapeHtml(item.startedBy)}</td>
          <td><span class="stock-date">${item.date}<small>${item.time}</small></span></td>
          <td><span class="inv-badge stock-status ${statusClass}">${escapeHtml(item.status === 'Discrepancies' ? 'Completed with Issues' : item.status)}</span></td>
          <td><strong>${item.scanned.toLocaleString()}</strong></td>
          <td><strong class="${item.discrepancies ? 'stock-bad-text' : 'stock-muted-text'}">${discrepancyText}</strong></td>
          <td><div class="stock-progress"><div><span class="${progressTone}" style="width:${item.progress}%;"></span></div><strong>${item.progress}%</strong></div></td>
          <td><button class="inv-actions-btn" title="Verification actions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
        </tr>
      `;
    }).join('');

    renderStockPagination(totalPages, fullCatalog);
  }

  function stockSessionIcon(tone) {
    if (tone === 'red') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>';
    if (tone === 'orange') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 7h8M8 12h8M8 17h8"/><rect x="4" y="3" width="16" height="18" rx="2"/></svg>';
  }

  function renderStockPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('stockPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }

    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${stockPage === 1 ? 'disabled' : ''}" data-stock-page="${stockPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => {
      if (page === 'ellipsis') return '<button class="inv-page-btn disabled">...</button>';
      return `<button class="inv-page-btn ${stockPage === page ? 'active' : ''}" data-stock-page="${page}">${page}</button>`;
    }).join('');
    html += `<button class="inv-page-btn ${stockPage === totalPages ? 'disabled' : ''}" data-stock-page="${stockPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;

    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        stockPage = parseInt(btn.dataset.stockPage, 10);
        renderStockVerifications();
      });
    });
  }

  function wireStockVerificationEvents() {
    const updateStock = () => {
      stockPage = 1;
      renderStockVerifications();
    };

    document.getElementById('stockSearchInput')?.addEventListener('input', debounce(updateStock, 250));
    document.getElementById('stockLocationSelect')?.addEventListener('change', updateStock);
    document.getElementById('stockBranchSelect')?.addEventListener('change', updateStock);
    document.getElementById('stockStatusSelect')?.addEventListener('change', updateStock);
    document.getElementById('stockTypeSelect')?.addEventListener('change', updateStock);
    document.getElementById('stockPerPageSelect')?.addEventListener('change', event => {
      stockPerPage = parseInt(event.target.value, 10);
      updateStock();
    });
    document.getElementById('stockSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.stock-row-check').forEach(check => { check.checked = event.target.checked; });
    });
    document.querySelectorAll('[data-stock-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-stock-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        stockTab = tab.dataset.stockTab || '';
        updateStock();
      });
    });

    document.getElementById('newStockVerificationBtn')?.addEventListener('click', openAuditModal);
    document.getElementById('stockStartQuickBtn')?.addEventListener('click', event => {
      event.preventDefault();
      openAuditModal();
    });
    [
      ['stockMoreFiltersBtn', 'More verification filters opened'],
      ['stockExportBtn', 'Exporting stock verification sessions...'],
      ['stockReportQuickBtn', 'Opening discrepancy report...'],
      ['stockViewAllDiscrepancies', 'Opening all discrepancies...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
  }

  const mockDamagedBooks = [
    { title: 'The Intelligent Investor', author: 'Benjamin Graham', accession: 'ACC-23-0002', barcode: 'BC-1000002', location: 'Main Library', floor: '2nd Floor', damageType: 'Torn Pages', date: '12 May 2024', time: '10:21 AM', reporter: 'Suguna Koren', role: 'Inventory Manager', status: 'Pending Repair', color: '#991b1b' },
    { title: 'Atomic Habits', author: 'James Clear', accession: 'ACC-23-0003', barcode: 'BC-1000003', location: 'West Wing', floor: '1st Floor', damageType: 'Water Damage', date: '11 May 2024', time: '03:45 PM', reporter: 'Anita Deshmukh', role: 'Librarian', status: 'Under Repair', color: '#f5e6c8' },
    { title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', accession: 'ACC-23-0006', barcode: 'BC-1000006', location: 'West Wing', floor: '3rd Floor', damageType: 'Cover Damaged', date: '10 May 2024', time: '11:30 AM', reporter: 'Rahul Verma', role: 'Librarian', status: 'Pending Repair', color: '#7c3aed' },
    { title: 'Clean Code', author: 'Robert C. Martin', accession: 'ACC-23-0001', barcode: 'BC-1000001', location: 'Main Library', floor: '1st Floor', damageType: 'Spine Broken', date: '09 May 2024', time: '02:10 PM', reporter: 'Vikram Singh', role: 'Assistant Librarian', status: 'Under Repair', color: '#0f172a' },
    { title: 'Sapiens', author: 'Yuval Noah Harari', accession: 'ACC-23-0004', barcode: 'BC-1000004', location: 'East Wing', floor: '2nd Floor', damageType: 'Torn Cover', date: '09 May 2024', time: '10:05 AM', reporter: 'Neha Kapoor', role: 'Librarian', status: 'Repaired', color: '#f97316' },
    { title: 'Python Crash Course', author: 'Eric Matthes', accession: 'ACC-23-0005', barcode: 'BC-1000005', location: 'Main Library', floor: '1st Floor', damageType: 'Loose Pages', date: '08 May 2024', time: '04:20 PM', reporter: 'Suguna Koren', role: 'Inventory Manager', status: 'Pending Repair', color: '#eab308' },
    { title: 'Operating System Concepts', author: 'Abraham Silberschatz', accession: 'ACC-23-0010', barcode: 'BC-1000010', location: 'Main Library', floor: '2nd Floor', damageType: 'Water Damage', date: '07 May 2024', time: '01:15 PM', reporter: 'Arun Kumar', role: 'Librarian', status: 'Withdrawn', color: '#0f172a' },
    { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', accession: 'ACC-23-0007', barcode: 'BC-1000007', location: 'Digital Library', floor: '1st Floor', damageType: 'Cover Damaged', date: '07 May 2024', time: '10:45 AM', reporter: 'Rahul Verma', role: 'Librarian', status: 'Repaired', color: '#38bdf8' },
    { title: 'The 5 AM Club', author: 'Robin Sharma', accession: 'ACC-23-0008', barcode: 'BC-1000008', location: 'East Wing', floor: '1st Floor', damageType: 'Torn Pages', date: '06 May 2024', time: '03:30 PM', reporter: 'Anita Deshmukh', role: 'Librarian', status: 'Under Repair', color: '#f97316' },
    { title: 'Database System Concepts', author: 'Abraham Silberschatz', accession: 'ACC-23-0009', barcode: 'BC-1000009', location: 'Main Library', floor: '2nd Floor', damageType: 'Spine Broken', date: '06 May 2024', time: '11:40 AM', reporter: 'Suguna Koren', role: 'Inventory Manager', status: 'Withdrawn', color: '#0f172a' }
  ];

  let damagedPage = 1;
  let damagedTab = '';
  const damagedPerPage = 10;
  const damagedCatalogTotal = 326;

  function getFilteredDamagedBooks() {
    const query = document.getElementById('damagedSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('damagedStatusSelect')?.value || '';
    const type = document.getElementById('damagedTypeSelect')?.value || '';
    const location = document.getElementById('damagedLocationSelect')?.value || '';
    const reporter = document.getElementById('damagedReporterSelect')?.value || '';

    return mockDamagedBooks.filter(item => {
      const matchesTab = !damagedTab || item.status === damagedTab;
      const matchesQuery = !query ||
        item.title.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.accession.toLowerCase().includes(query) ||
        item.barcode.toLowerCase().includes(query);
      return matchesTab &&
        matchesQuery &&
        (!status || item.status === status) &&
        (!type || item.damageType === type) &&
        (!location || item.location === location) &&
        (!reporter || item.reporter === reporter);
    });
  }

  function renderDamagedBooks() {
    const tableBody = document.getElementById('damagedBooksTableBody');
    if (!tableBody) return;

    const rows = getFilteredDamagedBooks();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / damagedPerPage));
    if (damagedPage > totalPages) damagedPage = totalPages;

    const startIdx = (damagedPage - 1) * damagedPerPage;
    const pageRows = rows.slice(startIdx, startIdx + damagedPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const info = pageRows.length
      ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} items`
      : 'Showing 0 to 0 of 0 items';
    const entriesInfo = document.getElementById('damagedEntriesInfo');
    const footerInfo = document.getElementById('damagedFooterInfo');
    if (entriesInfo) entriesInfo.textContent = info;
    if (footerInfo) footerInfo.textContent = info;

    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="9" class="ea-empty-inline">No damaged books found matching filters</td></tr>';
      renderDamagedPagination(0, false);
      return;
    }

    tableBody.innerHTML = pageRows.map(item => {
      const statusClass = item.status.toLowerCase().replace(/\s+/g, '-');
      const initials = item.title.split(' ').filter(word => word.length > 2).slice(0, 2).map(word => word[0]).join('').toUpperCase() || item.title.slice(0, 2).toUpperCase();
      return `
        <tr>
          <td><input type="checkbox" class="damaged-row-check"></td>
          <td>
            <div class="damaged-book-info">
              <div class="damaged-book-cover" style="background:${item.color};">${escapeHtml(initials)}</div>
              <div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.author)}</small></div>
            </div>
          </td>
          <td><span class="damaged-code">${escapeHtml(item.accession)}<small>${escapeHtml(item.barcode)}</small></span></td>
          <td><span class="damaged-code">${escapeHtml(item.location)}<small>${escapeHtml(item.floor)}</small></span></td>
          <td>${escapeHtml(item.damageType)}</td>
          <td><span class="damaged-code">${item.date}<small>${item.time}</small></span></td>
          <td><span class="damaged-code">${escapeHtml(item.reporter)}<small>${escapeHtml(item.role)}</small></span></td>
          <td><span class="inv-badge damaged-status ${statusClass}">${escapeHtml(item.status)}</span></td>
          <td><button class="inv-actions-btn" title="Damage actions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
        </tr>
      `;
    }).join('');

    renderDamagedPagination(totalPages, fullCatalog);
  }

  function renderDamagedPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('damagedPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }

    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${damagedPage === 1 ? 'disabled' : ''}" data-damaged-page="${damagedPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => {
      if (page === 'ellipsis') return '<button class="inv-page-btn disabled">...</button>';
      return `<button class="inv-page-btn ${damagedPage === page ? 'active' : ''}" data-damaged-page="${page}">${page}</button>`;
    }).join('');
    html += `<button class="inv-page-btn ${damagedPage === totalPages ? 'disabled' : ''}" data-damaged-page="${damagedPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        damagedPage = parseInt(btn.dataset.damagedPage, 10);
        renderDamagedBooks();
      });
    });
  }

  function wireDamagedBooksEvents() {
    const updateDamaged = () => {
      damagedPage = 1;
      renderDamagedBooks();
    };
    document.getElementById('damagedSearchInput')?.addEventListener('input', debounce(updateDamaged, 250));
    document.getElementById('damagedStatusSelect')?.addEventListener('change', updateDamaged);
    document.getElementById('damagedTypeSelect')?.addEventListener('change', updateDamaged);
    document.getElementById('damagedLocationSelect')?.addEventListener('change', updateDamaged);
    document.getElementById('damagedReporterSelect')?.addEventListener('change', updateDamaged);
    document.getElementById('damagedSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.damaged-row-check').forEach(check => { check.checked = event.target.checked; });
    });
    document.querySelectorAll('[data-damaged-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-damaged-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        damagedTab = tab.dataset.damagedTab || '';
        updateDamaged();
      });
    });
    [
      ['damagedMoreFiltersBtn', 'More damaged-book filters opened'],
      ['damagedExportBtn', 'Exporting damaged books...'],
      ['damagedSendRepairBtn', 'Selected books sent for repair'],
      ['damagedMarkRepairedBtn', 'Selected books marked as repaired'],
      ['damagedWithdrawBtn', 'Withdraw damaged book workflow opened'],
      ['damagedDownloadReportBtn', 'Downloading damage report...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('reportDamageBtn')?.addEventListener('click', openDamageForm);
  }

  const mockLostBooks = [
    { title: 'The Intelligent Investor', author: 'Benjamin Graham', accession: 'ACC-23-0002', barcode: 'BC-1000002', location: 'Main Library', floor: '2nd Floor', date: '12 May 2024', time: '10:20 AM', reporter: 'Rahul Verma', role: 'Librarian', lossType: 'Lost by Member', status: 'Unresolved', fine: 500, color: '#991b1b', month: true },
    { title: 'Atomic Habits', author: 'James Clear', accession: 'ACC-23-0003', barcode: 'BC-1000003', location: 'West Wing', floor: '1st Floor', date: '11 May 2024', time: '03:45 PM', reporter: 'Anita Deshmukh', role: 'Librarian', lossType: 'Lost in Library', status: 'Unresolved', fine: 300, color: '#f5e6c8', month: true },
    { title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', accession: 'ACC-23-0006', barcode: 'BC-1000006', location: 'West Wing', floor: '3rd Floor', date: '10 May 2024', time: '11:30 AM', reporter: 'Vikram Singh', role: 'Assistant Librarian', lossType: 'Lost by Member', status: 'Unresolved', fine: 500, color: '#7c3aed', month: true },
    { title: 'Sapiens', author: 'Yuval Noah Harari', accession: 'ACC-23-0004', barcode: 'BC-1000004', location: 'East Wing', floor: '2nd Floor', date: '09 May 2024', time: '10:10 AM', reporter: 'Neha Kapoor', role: 'Librarian', lossType: 'Lost by Member', status: 'Resolved', fine: 450, color: '#f97316', month: true },
    { title: 'Python Crash Course', author: 'Eric Matthes', accession: 'ACC-23-0005', barcode: 'BC-1000005', location: 'Main Library', floor: '1st Floor', date: '08 May 2024', time: '04:20 PM', reporter: 'Suguna Koren', role: 'Inventory Manager', lossType: 'Lost in Library', status: 'Resolved', fine: 450, color: '#eab308', month: true },
    { title: 'Clean Code', author: 'Robert C. Martin', accession: 'ACC-23-0001', barcode: 'BC-1000001', location: 'Main Library', floor: '1st Floor', date: '07 May 2024', time: '11:15 AM', reporter: 'Arun Kumar', role: 'Librarian', lossType: 'Lost by Member', status: 'Unresolved', fine: 500, color: '#0f172a', month: true },
    { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', accession: 'ACC-23-0007', barcode: 'BC-1000007', location: 'Digital Library', floor: '1st Floor', date: '07 May 2024', time: '10:45 AM', reporter: 'Rahul Verma', role: 'Librarian', lossType: 'Lost in Library', status: 'Unresolved', fine: 300, color: '#38bdf8', month: true },
    { title: 'Operating System Concepts', author: 'Abraham Silberschatz', accession: 'ACC-23-0010', barcode: 'BC-1000010', location: 'Main Library', floor: '2nd Floor', date: '06 May 2024', time: '01:15 PM', reporter: 'Anita Deshmukh', role: 'Librarian', lossType: 'Lost by Member', status: 'Resolved', fine: 400, color: '#0f172a', month: true },
    { title: 'Database System Concepts', author: 'Abraham Silberschatz', accession: 'ACC-23-0009', barcode: 'BC-1000009', location: 'Main Library', floor: '2nd Floor', date: '06 May 2024', time: '11:40 AM', reporter: 'Suguna Koren', role: 'Inventory Manager', lossType: 'Lost in Library', status: 'Resolved', fine: 250, color: '#0f172a', month: true },
    { title: 'The 5 AM Club', author: 'Robin Sharma', accession: 'ACC-23-0008', barcode: 'BC-1000008', location: 'East Wing', floor: '1st Floor', date: '05 May 2024', time: '03:30 PM', reporter: 'Neha Kapoor', role: 'Librarian', lossType: 'Lost by Member', status: 'Unresolved', fine: 500, color: '#f97316', month: true }
  ];

  let lostPage = 1;
  let lostTab = '';
  const lostPerPage = 10;
  const lostCatalogTotal = 128;

  function getFilteredLostBooks() {
    const query = document.getElementById('lostSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('lostStatusSelect')?.value || '';
    const reporter = document.getElementById('lostReporterSelect')?.value || '';
    const location = document.getElementById('lostLocationSelect')?.value || '';
    const type = document.getElementById('lostTypeSelect')?.value || '';

    return mockLostBooks.filter(item => {
      const matchesTab = !lostTab || (lostTab === 'Reported This Month' ? item.month : item.status === lostTab);
      const matchesQuery = !query ||
        item.title.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.accession.toLowerCase().includes(query) ||
        item.barcode.toLowerCase().includes(query);
      return matchesTab &&
        matchesQuery &&
        (!status || item.status === status) &&
        (!reporter || item.reporter === reporter) &&
        (!location || item.location === location) &&
        (!type || item.lossType === type);
    });
  }

  function renderLostBooks() {
    const tableBody = document.getElementById('lostBooksTableBody');
    if (!tableBody) return;

    const rows = getFilteredLostBooks();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / lostPerPage));
    if (lostPage > totalPages) lostPage = totalPages;

    const startIdx = (lostPage - 1) * lostPerPage;
    const pageRows = rows.slice(startIdx, startIdx + lostPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const info = pageRows.length ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} books` : 'Showing 0 to 0 of 0 books';
    const entriesInfo = document.getElementById('lostEntriesInfo');
    const footerInfo = document.getElementById('lostFooterInfo');
    if (entriesInfo) entriesInfo.textContent = info;
    if (footerInfo) footerInfo.textContent = info;

    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="10" class="ea-empty-inline">No lost books found matching filters</td></tr>';
      renderLostPagination(0, false);
      return;
    }

    tableBody.innerHTML = pageRows.map(item => {
      const initials = item.title.split(' ').filter(word => word.length > 2).slice(0, 2).map(word => word[0]).join('').toUpperCase() || item.title.slice(0, 2).toUpperCase();
      const typeClass = item.lossType === 'Lost by Member' ? 'member' : 'library';
      const statusClass = item.status.toLowerCase();
      return `
        <tr>
          <td><input type="checkbox" class="lost-row-check"></td>
          <td><div class="lost-book-info"><div class="lost-book-cover" style="background:${item.color};">${escapeHtml(initials)}</div><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.author)}</small></div></div></td>
          <td>${escapeHtml(item.accession)}</td>
          <td>${escapeHtml(item.barcode)}</td>
          <td><span class="lost-code">${escapeHtml(item.location)}<small>${escapeHtml(item.floor)}</small></span></td>
          <td><span class="lost-code">${item.date}<small>${item.time}</small></span></td>
          <td><span class="lost-code">${escapeHtml(item.reporter)}<small>${escapeHtml(item.role)}</small></span></td>
          <td><span class="lost-type ${typeClass}">${escapeHtml(item.lossType)}</span></td>
          <td><span class="inv-badge lost-status ${statusClass}">${escapeHtml(item.status)}</span><strong class="lost-fine">₹ ${item.fine}</strong></td>
          <td><button class="inv-actions-btn" title="Lost book actions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
        </tr>
      `;
    }).join('');

    renderLostPagination(totalPages, fullCatalog);
  }

  function renderLostPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('lostPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }
    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${lostPage === 1 ? 'disabled' : ''}" data-lost-page="${lostPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => page === 'ellipsis' ? '<button class="inv-page-btn disabled">...</button>' : `<button class="inv-page-btn ${lostPage === page ? 'active' : ''}" data-lost-page="${page}">${page}</button>`).join('');
    html += `<button class="inv-page-btn ${lostPage === totalPages ? 'disabled' : ''}" data-lost-page="${lostPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        lostPage = parseInt(btn.dataset.lostPage, 10);
        renderLostBooks();
      });
    });
  }

  function wireLostBooksEvents() {
    const updateLost = () => {
      lostPage = 1;
      renderLostBooks();
    };
    document.getElementById('lostSearchInput')?.addEventListener('input', debounce(updateLost, 250));
    document.getElementById('lostStatusSelect')?.addEventListener('change', updateLost);
    document.getElementById('lostReporterSelect')?.addEventListener('change', updateLost);
    document.getElementById('lostLocationSelect')?.addEventListener('change', updateLost);
    document.getElementById('lostTypeSelect')?.addEventListener('change', updateLost);
    document.getElementById('lostSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.lost-row-check').forEach(check => { check.checked = event.target.checked; });
    });
    document.querySelectorAll('[data-lost-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-lost-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        lostTab = tab.dataset.lostTab || '';
        updateLost();
      });
    });
    [
      ['lostDateRangeBtn', 'Date range picker opened'],
      ['lostMoreFiltersBtn', 'More lost-book filters opened'],
      ['lostExportBtn', 'Exporting lost books...'],
      ['lostReminderBtn', 'Member reminders queued'],
      ['lostCollectFinesBtn', 'Opening pending fines collection'],
      ['lostReportQuickBtn', 'Generating lost book report...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('reportLostBookBtn')?.addEventListener('click', openLostForm);
  }

  const mockBookTransfers = [
    { id: 'TRF-2024-0156', from: 'Main Library', to: 'West Wing', branch: 'Hyderabad', type: 'Internal Transfer', books: 24, status: 'In Transit', requester: 'Suguna Koren', role: 'Inventory Manager', date: '12 May 2024', time: '10:15 AM' },
    { id: 'TRF-2024-0155', from: 'East Wing', to: 'Main Library', branch: 'Hyderabad', type: 'Internal Transfer', books: 18, status: 'Completed', requester: 'Rahul Verma', role: 'Librarian', date: '11 May 2024', time: '03:20 PM' },
    { id: 'TRF-2024-0154', from: 'Main Library', to: 'Digital Library', branch: 'Hyderabad', type: 'Branch Transfer', books: 42, status: 'Pending', requester: 'Anita Deshmukh', role: 'Librarian', date: '11 May 2024', time: '11:05 AM' },
    { id: 'TRF-2024-0153', from: 'West Wing', to: 'East Wing', branch: 'Hyderabad', type: 'Internal Transfer', books: 15, status: 'Completed', requester: 'Vikram Singh', role: 'Assistant Librarian', date: '10 May 2024', time: '04:45 PM' },
    { id: 'TRF-2024-0152', from: 'Digital Library', to: 'Main Library', branch: 'Hyderabad', type: 'Branch Transfer', books: 36, status: 'In Transit', requester: 'Rahul Verma', role: 'Librarian', date: '10 May 2024', time: '01:10 PM' },
    { id: 'TRF-2024-0151', from: 'Main Library', to: 'West Wing', branch: 'Hyderabad', type: 'Internal Transfer', books: 22, status: 'Cancelled', requester: 'Anita Deshmukh', role: 'Librarian', date: '09 May 2024', time: '02:35 PM' },
    { id: 'TRF-2024-0150', from: 'East Wing', to: 'Digital Library', branch: 'Hyderabad', type: 'Branch Transfer', books: 28, status: 'Completed', requester: 'Arun Kumar', role: 'Librarian', date: '09 May 2024', time: '10:30 AM' },
    { id: 'TRF-2024-0149', from: 'West Wing', to: 'Main Library', branch: 'Hyderabad', type: 'Internal Transfer', books: 12, status: 'Pending', requester: 'Neha Kapoor', role: 'Librarian', date: '08 May 2024', time: '03:05 PM' },
    { id: 'TRF-2024-0148', from: 'Digital Library', to: 'East Wing', branch: 'Hyderabad', type: 'Branch Transfer', books: 26, status: 'In Transit', requester: 'Vikram Singh', role: 'Assistant Librarian', date: '08 May 2024', time: '11:40 AM' },
    { id: 'TRF-2024-0147', from: 'Main Library', to: 'East Wing', branch: 'Hyderabad', type: 'Internal Transfer', books: 19, status: 'Completed', requester: 'Suguna Koren', role: 'Inventory Manager', date: '07 May 2024', time: '09:25 AM' }
  ];

  let transferPage = 1;
  let transferTab = '';
  let transferPerPage = 10;
  const transferCatalogTotal = 156;

  function getFilteredBookTransfers() {
    const query = document.getElementById('transferSearchInput')?.value.toLowerCase().trim() || '';
    const from = document.getElementById('transferFromSelect')?.value || '';
    const to = document.getElementById('transferToSelect')?.value || '';
    const status = document.getElementById('transferStatusSelect')?.value || '';
    const type = document.getElementById('transferTypeSelect')?.value || '';
    return mockBookTransfers.filter(item => {
      const matchesQuery = !query ||
        item.id.toLowerCase().includes(query) ||
        item.from.toLowerCase().includes(query) ||
        item.to.toLowerCase().includes(query) ||
        item.requester.toLowerCase().includes(query);
      return (!transferTab || item.status === transferTab) &&
        matchesQuery &&
        (!from || item.from === from) &&
        (!to || item.to === to) &&
        (!status || item.status === status) &&
        (!type || item.type === type);
    });
  }

  function renderBookTransfers() {
    const tableBody = document.getElementById('bookTransfersTableBody');
    if (!tableBody) return;
    const rows = getFilteredBookTransfers();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / transferPerPage));
    if (transferPage > totalPages) transferPage = totalPages;

    const startIdx = (transferPage - 1) * transferPerPage;
    const pageRows = rows.slice(startIdx, startIdx + transferPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const info = pageRows.length ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} transfers` : 'Showing 0 to 0 of 0 transfers';
    const entriesInfo = document.getElementById('transferEntriesInfo');
    const footerInfo = document.getElementById('transferFooterInfo');
    if (entriesInfo) entriesInfo.textContent = info;
    if (footerInfo) footerInfo.textContent = info;

    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="10" class="ea-empty-inline">No transfers found matching filters</td></tr>';
      renderTransferPagination(0, false);
      return;
    }

    tableBody.innerHTML = pageRows.map(item => {
      const statusClass = item.status.toLowerCase().replace(/\s+/g, '-');
      const typeClass = item.type.toLowerCase().replace(/\s+/g, '-');
      return `
        <tr>
          <td><input type="checkbox" class="transfer-row-check"></td>
          <td><strong class="transfer-id">${escapeHtml(item.id)}</strong></td>
          <td><span class="transfer-location">${escapeHtml(item.from)}<small>${escapeHtml(item.branch)}</small></span></td>
          <td><span class="transfer-location">${escapeHtml(item.to)}<small>${escapeHtml(item.branch)}</small></span></td>
          <td><span class="transfer-type ${typeClass}">${escapeHtml(item.type)}</span></td>
          <td><strong>${item.books}</strong></td>
          <td><span class="inv-badge transfer-status ${statusClass}">${escapeHtml(item.status)}</span></td>
          <td><span class="transfer-location">${escapeHtml(item.requester)}<small>${escapeHtml(item.role)}</small></span></td>
          <td><span class="transfer-location">${item.date}<small>${item.time}</small></span></td>
          <td><button class="inv-actions-btn" title="Transfer actions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
        </tr>
      `;
    }).join('');

    renderTransferPagination(totalPages, fullCatalog);
  }

  function renderTransferPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('transferPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }
    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${transferPage === 1 ? 'disabled' : ''}" data-transfer-page="${transferPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => page === 'ellipsis' ? '<button class="inv-page-btn disabled">...</button>' : `<button class="inv-page-btn ${transferPage === page ? 'active' : ''}" data-transfer-page="${page}">${page}</button>`).join('');
    html += `<button class="inv-page-btn ${transferPage === totalPages ? 'disabled' : ''}" data-transfer-page="${transferPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        transferPage = parseInt(btn.dataset.transferPage, 10);
        renderBookTransfers();
      });
    });
  }

  function wireBookTransfersEvents() {
    const updateTransfers = () => {
      transferPage = 1;
      renderBookTransfers();
    };
    document.getElementById('transferSearchInput')?.addEventListener('input', debounce(updateTransfers, 250));
    document.getElementById('transferFromSelect')?.addEventListener('change', updateTransfers);
    document.getElementById('transferToSelect')?.addEventListener('change', updateTransfers);
    document.getElementById('transferStatusSelect')?.addEventListener('change', updateTransfers);
    document.getElementById('transferTypeSelect')?.addEventListener('change', updateTransfers);
    document.getElementById('transferPerPageSelect')?.addEventListener('change', event => {
      transferPerPage = parseInt(event.target.value, 10);
      updateTransfers();
    });
    document.getElementById('transferSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.transfer-row-check').forEach(check => { check.checked = event.target.checked; });
    });
    document.querySelectorAll('[data-transfer-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-transfer-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        transferTab = tab.dataset.transferTab || '';
        updateTransfers();
      });
    });
    [
      ['transferDateRangeBtn', 'Date range picker opened'],
      ['transferMoreFiltersBtn', 'More transfer filters opened'],
      ['transferExportBtn', 'Exporting book transfers...'],
      ['transferReportsQuickBtn', 'Opening transfer reports...'],
      ['transferSettingsQuickBtn', 'Opening transfer settings...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('newTransferBtn')?.addEventListener('click', openTransferForm);
    document.getElementById('transferNewQuickBtn')?.addEventListener('click', openTransferForm);
  }

  const mockInventoryAudits = [
    { id: 'AUD-2024-0064', name: 'Main Library - May 2024', location: 'Main Library', type: 'Full Stock Audit', auditors: 'Suguna Koren\nRahul Verma', date: '10 May 2024', time: '09:30 AM', status: 'Completed', checked: 12450, discrepancies: 96, rate: '0.77%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0063', name: 'West Wing - May 2024', location: 'West Wing', type: 'Sectional Audit', auditors: 'Anita Deshmukh', date: '09 May 2024', time: '10:00 AM', status: 'Completed', checked: 3210, discrepancies: 28, rate: '0.87%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0062', name: 'Digital Library - May 2024', location: 'Digital Library', type: 'Category Audit', auditors: 'Rahul Verma', date: '08 May 2024', time: '02:00 PM', status: 'In Progress', checked: 1842, discrepancies: 14, rate: '0.76%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0061', name: 'East Wing - May 2024', location: 'East Wing', type: 'Sectional Audit', auditors: 'Vikram Singh', date: '07 May 2024', time: '09:00 AM', status: 'Completed', checked: 2985, discrepancies: 22, rate: '0.74%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0060', name: 'Rare Books - Apr 2024', location: 'Main Library', type: 'Category Audit', auditors: 'Neha Kapoor', date: '06 May 2024', time: '11:30 AM', status: 'Completed', checked: 1126, discrepancies: 8, rate: '0.71%', tab: '' },
    { id: 'AUD-2024-0059', name: 'Reference Section - Apr 2024', location: 'Main Library', type: 'Sectional Audit', auditors: 'Arun Kumar', date: '05 May 2024', time: '10:15 AM', status: 'Completed', checked: 4230, discrepancies: 34, rate: '0.80%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0058', name: 'Main Library - Apr 2024', location: 'Main Library', type: 'Full Stock Audit', auditors: 'Suguna Koren\nAnita Deshmukh', date: '04 May 2024', time: '09:20 AM', status: 'Completed', checked: 12012, discrepancies: 104, rate: '0.87%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0057', name: 'Children Section - Apr 2024', location: 'West Wing', type: 'Sectional Audit', auditors: 'Neha Kapoor', date: '03 May 2024', time: '03:00 PM', status: 'Cancelled', checked: null, discrepancies: null, rate: '', tab: '' },
    { id: 'AUD-2024-0056', name: 'Periodicals - Apr 2024', location: 'Main Library', type: 'Category Audit', auditors: 'Rahul Verma', date: '02 May 2024', time: '02:30 PM', status: 'In Progress', checked: 2410, discrepancies: 12, rate: '0.50%', tab: 'Discrepancies' },
    { id: 'AUD-2024-0055', name: 'West Wing - Apr 2024', location: 'West Wing', type: 'Sectional Audit', auditors: 'Vikram Singh', date: '01 May 2024', time: '10:00 AM', status: 'Completed', checked: 3105, discrepancies: 20, rate: '0.64%', tab: 'Discrepancies' }
  ];

  let auditMgmtPage = 1;
  let auditMgmtTab = '';
  let auditMgmtPerPage = 10;
  const auditMgmtCatalogTotal = 64;

  function getFilteredInventoryAudits() {
    const query = document.getElementById('auditMgmtSearchInput')?.value.toLowerCase().trim() || '';
    const location = document.getElementById('auditMgmtLocationSelect')?.value || '';
    const type = document.getElementById('auditMgmtTypeSelect')?.value || '';
    const status = document.getElementById('auditMgmtStatusSelect')?.value || '';
    return mockInventoryAudits.filter(item => {
      const matchesTab = !auditMgmtTab ||
        (auditMgmtTab === 'Discrepancies' ? item.discrepancies > 0 : auditMgmtTab === 'Scheduled' ? item.status === 'Scheduled' : item.status === auditMgmtTab);
      const matchesQuery = !query ||
        item.id.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.auditors.toLowerCase().includes(query);
      return matchesTab && matchesQuery && (!location || item.location === location) && (!type || item.type === type) && (!status || item.status === status);
    });
  }

  function renderInventoryAuditManagement() {
    const tableBody = document.getElementById('auditMgmtTableBody');
    if (!tableBody) return;
    const rows = getFilteredInventoryAudits();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / auditMgmtPerPage));
    if (auditMgmtPage > totalPages) auditMgmtPage = totalPages;
    const startIdx = (auditMgmtPage - 1) * auditMgmtPerPage;
    const pageRows = rows.slice(startIdx, startIdx + auditMgmtPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const info = pageRows.length ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} audits` : 'Showing 0 to 0 of 0 audits';
    const entriesInfo = document.getElementById('auditMgmtEntriesInfo');
    const footerInfo = document.getElementById('auditMgmtFooterInfo');
    if (entriesInfo) entriesInfo.textContent = info;
    if (footerInfo) footerInfo.textContent = info;
    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="11" class="ea-empty-inline">No audits found matching filters</td></tr>';
      renderAuditMgmtPagination(0, false);
      return;
    }
    tableBody.innerHTML = pageRows.map(item => {
      const statusClass = item.status.toLowerCase().replace(/\s+/g, '-');
      const checked = item.checked == null ? '--' : item.checked.toLocaleString();
      const disc = item.discrepancies == null ? '--' : `${String(item.discrepancies).padStart(2, '0')} (${item.rate})`;
      return `
        <tr>
          <td><input type="checkbox" class="audit-mgmt-row-check"></td>
          <td><strong class="audit-mgmt-id">${escapeHtml(item.id)}</strong></td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.location)}</td>
          <td>${escapeHtml(item.type)}</td>
          <td><span class="audit-mgmt-stack">${escapeHtml(item.auditors).replace(/\n/g, '<small>')}</span></td>
          <td><span class="audit-mgmt-stack">${item.date}<small>${item.time}</small></span></td>
          <td><span class="inv-badge audit-mgmt-status ${statusClass}">${escapeHtml(item.status)}</span></td>
          <td>${checked}</td>
          <td><strong class="${item.discrepancies ? 'audit-mgmt-bad-text' : 'audit-mgmt-muted-text'}">${disc}</strong></td>
          <td><button class="inv-actions-btn" title="Audit actions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
        </tr>
      `;
    }).join('');
    renderAuditMgmtPagination(totalPages, fullCatalog);
  }

  function renderAuditMgmtPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('auditMgmtPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }
    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${auditMgmtPage === 1 ? 'disabled' : ''}" data-audit-mgmt-page="${auditMgmtPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => page === 'ellipsis' ? '<button class="inv-page-btn disabled">...</button>' : `<button class="inv-page-btn ${auditMgmtPage === page ? 'active' : ''}" data-audit-mgmt-page="${page}">${page}</button>`).join('');
    html += `<button class="inv-page-btn ${auditMgmtPage === totalPages ? 'disabled' : ''}" data-audit-mgmt-page="${auditMgmtPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        auditMgmtPage = parseInt(btn.dataset.auditMgmtPage, 10);
        renderInventoryAuditManagement();
      });
    });
  }

  function wireInventoryAuditManagementEvents() {
    const updateAudits = () => {
      auditMgmtPage = 1;
      renderInventoryAuditManagement();
    };
    document.getElementById('auditMgmtSearchInput')?.addEventListener('input', debounce(updateAudits, 250));
    document.getElementById('auditMgmtLocationSelect')?.addEventListener('change', updateAudits);
    document.getElementById('auditMgmtTypeSelect')?.addEventListener('change', updateAudits);
    document.getElementById('auditMgmtStatusSelect')?.addEventListener('change', updateAudits);
    document.getElementById('auditMgmtPerPageSelect')?.addEventListener('change', event => {
      auditMgmtPerPage = parseInt(event.target.value, 10);
      updateAudits();
    });
    document.getElementById('auditMgmtSelectAll')?.addEventListener('change', event => {
      document.querySelectorAll('.audit-mgmt-row-check').forEach(check => { check.checked = event.target.checked; });
    });
    document.querySelectorAll('[data-audit-mgmt-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-audit-mgmt-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        auditMgmtTab = tab.dataset.auditMgmtTab || '';
        updateAudits();
      });
    });
    document.getElementById('auditMgmtNewBtn')?.addEventListener('click', openAuditModal);
    document.getElementById('auditMgmtScheduleQuick')?.addEventListener('click', event => {
      event.preventDefault();
      openAuditModal();
    });
    [
      ['auditMgmtDateRangeBtn', 'Date range picker opened'],
      ['auditMgmtMoreFiltersBtn', 'More audit filters opened'],
      ['auditMgmtExportBtn', 'Exporting inventory audits...'],
      ['auditMgmtDetailReport', 'Opening detailed audit report...'],
      ['auditMgmtChecklistQuick', 'Opening audit checklist...'],
      ['auditMgmtDiscrepancyQuick', 'Opening discrepancy report...'],
      ['auditMgmtSettingsQuick', 'Opening audit settings...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
  }

  const mockInventoryReports = [
    { name: 'Stock Summary Report', category: 'Stock Reports', type: 'Summary', description: 'Overview of current stock across all locations', date: '10 May 2024', time: '10:15 AM' },
    { name: 'Book Copies Report', category: 'Stock Reports', type: 'Detailed', description: 'Detailed list of all book copies', date: '10 May 2024', time: '09:45 AM' },
    { name: 'Overdue Books Report', category: 'Transaction Reports', type: 'Summary', description: 'List of all overdue books', date: '10 May 2024', time: '09:10 AM' },
    { name: 'Damaged Books Report', category: 'Loss & Damage Reports', type: 'Detailed', description: 'All damaged books with details', date: '09 May 2024', time: '05:30 PM' },
    { name: 'Lost Books Report', category: 'Loss & Damage Reports', type: 'Summary', description: 'List of lost books', date: '09 May 2024', time: '04:20 PM' },
    { name: 'Stock Verification Report', category: 'Audit & Compliance', type: 'Detailed', description: 'Stock verification and discrepancies', date: '09 May 2024', time: '03:00 PM' },
    { name: 'Book Transfers Report', category: 'Transaction Reports', type: 'Summary', description: 'Summary of book transfers', date: '09 May 2024', time: '11:45 AM' },
    { name: 'Acquisition Report', category: 'Acquisition Reports', type: 'Summary', description: 'Books acquired in selected period', date: '08 May 2024', time: '06:15 PM' },
    { name: 'Category Wise Stock Report', category: 'Stock Reports', type: 'Summary', description: 'Stock grouped by categories', date: '08 May 2024', time: '04:50 PM' },
    { name: 'Shelf Wise Stock Report', category: 'Stock Reports', type: 'Detailed', description: 'Stock distribution by shelves', date: '08 May 2024', time: '03:20 PM' }
  ];

  let reportsMgmtPage = 1;
  let reportsMgmtCategory = '';
  const reportsMgmtPerPage = 10;
  const reportsMgmtCatalogTotal = 24;

  function getFilteredInventoryReports() {
    const search = document.getElementById('reportsMgmtSearchInput')?.value.toLowerCase().trim() || '';
    const categorySelect = document.getElementById('reportsMgmtCategorySelect')?.value || '';
    const type = document.getElementById('reportsMgmtTypeSelect')?.value || '';
    return mockInventoryReports.filter(report => {
      const category = reportsMgmtCategory || categorySelect;
      const matchesSearch = !search ||
        report.name.toLowerCase().includes(search) ||
        report.category.toLowerCase().includes(search) ||
        report.description.toLowerCase().includes(search);
      return matchesSearch && (!category || report.category === category) && (!type || report.type === type);
    });
  }

  function renderInventoryReports() {
    const tableBody = document.getElementById('reportsMgmtTableBody');
    if (!tableBody) return;
    const rows = getFilteredInventoryReports();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / reportsMgmtPerPage));
    if (reportsMgmtPage > totalPages) reportsMgmtPage = totalPages;
    const startIdx = (reportsMgmtPage - 1) * reportsMgmtPerPage;
    const pageRows = rows.slice(startIdx, startIdx + reportsMgmtPerPage);
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    const footer = document.getElementById('reportsMgmtFooterInfo');
    if (footer) footer.textContent = pageRows.length ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} reports` : 'Showing 0 to 0 of 0 reports';
    if (!pageRows.length) {
      tableBody.innerHTML = '<tr><td colspan="6" class="ea-empty-inline">No reports found matching filters</td></tr>';
      renderReportsMgmtPagination(0, false);
      return;
    }
    tableBody.innerHTML = pageRows.map(report => {
      const categoryClass = report.category.toLowerCase().replace(/&/g, '').replace(/\s+/g, '-');
      return `
        <tr>
          <td><strong>${escapeHtml(report.name)}</strong></td>
          <td><span class="reports-mgmt-category ${categoryClass}">${escapeHtml(report.category)}</span></td>
          <td>${escapeHtml(report.type)}</td>
          <td>${escapeHtml(report.description)}</td>
          <td><span class="reports-mgmt-date">${report.date}<small>${report.time}</small></span></td>
          <td><div class="reports-mgmt-actions"><button title="Preview">⊙</button><button title="Download">⇩</button><button title="More">⋮</button></div></td>
        </tr>
      `;
    }).join('');
    renderReportsMgmtPagination(totalPages, fullCatalog);
  }

  function renderReportsMgmtPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('reportsMgmtPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }
    const pageButtons = fullCatalog ? [1, 2, 3] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${reportsMgmtPage === 1 ? 'disabled' : ''}" data-reports-mgmt-page="${reportsMgmtPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => `<button class="inv-page-btn ${reportsMgmtPage === page ? 'active' : ''}" data-reports-mgmt-page="${page}">${page}</button>`).join('');
    html += `<button class="inv-page-btn ${reportsMgmtPage === totalPages ? 'disabled' : ''}" data-reports-mgmt-page="${reportsMgmtPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => {
      btn.addEventListener('click', () => {
        reportsMgmtPage = parseInt(btn.dataset.reportsMgmtPage, 10);
        renderInventoryReports();
      });
    });
  }

  function wireInventoryReportsEvents() {
    const updateReports = () => {
      reportsMgmtPage = 1;
      renderInventoryReports();
    };
    document.getElementById('reportsMgmtSearchInput')?.addEventListener('input', debounce(updateReports, 250));
    document.getElementById('reportsMgmtCategorySelect')?.addEventListener('change', () => {
      reportsMgmtCategory = '';
      document.querySelectorAll('[data-reports-mgmt-category]').forEach(item => item.classList.toggle('active', item.dataset.reportsMgmtCategory === ''));
      updateReports();
    });
    document.getElementById('reportsMgmtTypeSelect')?.addEventListener('change', updateReports);
    document.getElementById('reportsMgmtLocationSelect')?.addEventListener('change', updateReports);
    document.querySelectorAll('[data-reports-mgmt-category]').forEach(button => {
      button.addEventListener('click', () => {
        document.querySelectorAll('[data-reports-mgmt-category]').forEach(item => item.classList.remove('active'));
        button.classList.add('active');
        reportsMgmtCategory = button.dataset.reportsMgmtCategory || '';
        const categorySelect = document.getElementById('reportsMgmtCategorySelect');
        if (categorySelect) categorySelect.value = reportsMgmtCategory;
        updateReports();
      });
    });
    [
      ['reportsMgmtDateRangeBtn', 'Date range picker opened'],
      ['reportsMgmtMoreFiltersBtn', 'More report filters opened'],
      ['reportsMgmtViewAllBtn', 'Showing all reports'],
      ['reportsMgmtScheduleQuick', 'Schedule New Report opened'],
      ['reportsMgmtHistoryQuick', 'Exporting report history...'],
      ['reportsMgmtTemplatesQuick', 'Opening report templates...']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('reportsMgmtGenerateBtn')?.addEventListener('click', openGenerateReportForm);
    document.getElementById('reportsMgmtCustomQuick')?.addEventListener('click', openGenerateReportForm);
  }

  const mockNotifications = [
    { title: 'Books reported as Lost', text: '3 books have been reported as lost by members', category: 'Lost Books', time: '10 min ago', unread: true, important: true, tone: 'red' },
    { title: 'Stock Verification Pending', text: 'Main Library - May 2024 verification is 80% complete', category: 'Stock Verification', time: '1 hour ago', unread: true, important: true, tone: 'orange' },
    { title: 'Book Transfer Completed', text: '24 book copies successfully transferred to West Wing', category: 'Book Transfer', time: '3 hours ago', unread: false, important: false, tone: 'green' },
    { title: 'New book copies added', text: '50 new copies of "Python Crash Course" added to inventory', category: 'Book Copies', time: '5 hours ago', unread: false, important: false, tone: 'blue' },
    { title: 'Damaged Book Reported', text: '2 books reported with water damage', category: 'Damaged Books', time: '1 day ago', unread: false, important: true, tone: 'red' },
    { title: 'Inventory Audit Scheduled', text: 'Quarterly inventory audit scheduled for next week', category: 'System', time: '1 day ago', unread: false, important: false, tone: 'purple' },
    { title: 'Low Stock Alert', text: '5 titles are running low on available copies', category: 'Stock Alert', time: '2 days ago', unread: false, important: true, tone: 'green' },
    { title: 'Overdue Books Update', text: '12 books are now overdue from last week', category: 'Overdue', time: '2 days ago', unread: false, important: true, tone: 'orange' },
    { title: 'System Maintenance', text: 'Scheduled maintenance on June 1, 2024 at 2:00 AM', category: 'System', time: '3 days ago', unread: false, important: false, tone: 'blue' }
  ];

  let notifCategory = '';
  let notifTab = '';
  let notifPage = 1;
  const notifPerPage = 10;
  const notifCatalogTotal = 128;

  function getFilteredNotifications() {
    const query = document.getElementById('notifMgmtSearchInput')?.value.toLowerCase().trim() || '';
    return mockNotifications.filter(item => {
      const matchesCategory = !notifCategory || item.category === notifCategory || (notifCategory === 'Book Transfer' && item.category === 'Book Transfer');
      const matchesTab = !notifTab || (notifTab === 'Unread' ? item.unread : notifTab === 'Important' ? item.important : false);
      const matchesQuery = !query || item.title.toLowerCase().includes(query) || item.text.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
      return matchesCategory && matchesTab && matchesQuery;
    });
  }

  function renderNotificationsManagement() {
    const list = document.getElementById('notifMgmtList');
    if (!list) return;
    const rows = getFilteredNotifications();
    const fullCatalog = false;
    const visibleTotal = rows.length;
    const totalPages = Math.max(1, Math.ceil(rows.length / notifPerPage));
    if (notifPage > totalPages) notifPage = totalPages;
    const startIdx = (notifPage - 1) * notifPerPage;
    const pageRows = rows.slice(startIdx, startIdx + notifPerPage);
    const footer = document.getElementById('notifMgmtFooterInfo');
    const endIdx = pageRows.length ? startIdx + pageRows.length : 0;
    if (footer) footer.textContent = pageRows.length ? `Showing ${startIdx + 1} to ${endIdx} of ${visibleTotal.toLocaleString()} notifications` : 'Showing 0 to 0 of 0 notifications';

    list.innerHTML = pageRows.length ? pageRows.map((item, index) => `
      <div class="notif-mgmt-item ${index === 0 && !notifCategory && !notifTab ? 'selected' : ''}">
        <input type="checkbox">
        <span class="notif-mgmt-icon ${item.tone}">${notificationIcon(item.tone)}</span>
        <div class="notif-mgmt-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.text)}</small></div>
        <span class="notif-mgmt-pill ${item.tone}">${escapeHtml(item.category)}</span>
        <time>${escapeHtml(item.time)}</time>
        ${item.unread ? '<i></i>' : ''}
      </div>
    `).join('') : '<div class="ea-empty-inline">No notifications found matching filters</div>';

    renderNotificationDetail(rows[0]);
    renderNotifPagination(totalPages, fullCatalog);
  }

  function notificationIcon(tone) {
    if (tone === 'red') return '△';
    if (tone === 'orange') return '⚠';
    if (tone === 'green') return '✓';
    if (tone === 'purple') return 'ⓘ';
    return 'i';
  }

  function renderNotificationDetail(item) {
    const detail = document.getElementById('notifMgmtDetail');
    if (!detail) return;
    if (!item) {
      detail.innerHTML = '<div class="ea-empty-inline">No notification selected</div>';
      return;
    }
    detail.innerHTML = `
      <div class="notif-mgmt-detail-head"><span class="notif-mgmt-icon ${item.tone}">${notificationIcon(item.tone)}</span><div><h2>${escapeHtml(item.title)}</h2><small>${escapeHtml(item.time)} · ${escapeHtml(item.category)}</small></div>${item.unread ? '<em>New</em>' : ''}<button id="notifDetailClose">×</button></div>
      <p>${escapeHtml(item.text || 'No additional notification details were provided by the backend.')}</p>
      <div class="notif-mgmt-lost-box"><strong>Related Inventory Data:</strong>${mockLostBooks.slice(0, 3).map(book => `<div><span class="notif-book-cover ${book.tone || 'red'}">${escapeHtml(String(book.title || 'B').slice(0, 2).toUpperCase())}</span><p><b>${escapeHtml(book.title)}</b><small>${escapeHtml(book.copy)} | ${escapeHtml(book.author)}</small></p></div>`).join('') || '<p>No related lost-book records found.</p>'}</div>
      <div class="notif-mgmt-detail-meta"><div><span>ⓘ Status</span><strong>${item.unread ? 'Unread' : 'Read'}</strong></div><div><span>⌖ Category</span><strong>${escapeHtml(item.category)}</strong></div><div><span>◷ Reported On</span><strong>${escapeHtml(item.time)}</strong></div></div>
      <div class="notif-mgmt-action-note"><strong>Action Required:</strong> Review this notification and process the related inventory records.</div>
      <div class="notif-mgmt-detail-actions"><button class="inv-btn" id="notifViewLostBtn">View Lost Books</button><button class="inv-btn secondary" id="notifMarkReadBtn">Mark as Read</button></div>
    `;
    document.getElementById('notifViewLostBtn')?.addEventListener('click', () => showSection('lost'));
    document.getElementById('notifMarkReadBtn')?.addEventListener('click', async () => {
      if (!item.id) return toast('Notification marked as read', 'ok');
      try {
        await LMS.request(`/notifications/${item.id}/read`, { method: 'PATCH', body: '{}' });
        item.unread = false;
        renderNotificationsManagement();
        toast('Notification marked as read', 'ok');
      } catch (error) {
        toast(error.message || 'Unable to mark notification as read', 'bad');
      }
    });
  }

  function renderNotifPagination(totalPages, fullCatalog) {
    const pagEl = document.getElementById('notifMgmtPagination');
    if (!pagEl) return;
    if (totalPages <= 1) {
      pagEl.innerHTML = '';
      return;
    }
    const pageButtons = fullCatalog ? [1, 2, 3, 4, 5, 'ellipsis', totalPages] : Array.from({ length: totalPages }, (_, index) => index + 1);
    let html = `<button class="inv-page-btn ${notifPage === 1 ? 'disabled' : ''}" data-notif-page="${notifPage - 1}">&lsaquo;</button>`;
    html += pageButtons.map(page => page === 'ellipsis' ? '<button class="inv-page-btn disabled">...</button>' : `<button class="inv-page-btn ${notifPage === page ? 'active' : ''}" data-notif-page="${page}">${page}</button>`).join('');
    html += `<button class="inv-page-btn ${notifPage === totalPages ? 'disabled' : ''}" data-notif-page="${notifPage + 1}">&rsaquo;</button>`;
    pagEl.innerHTML = html;
    pagEl.querySelectorAll('button:not(.disabled):not(.active)').forEach(btn => btn.addEventListener('click', () => {
      notifPage = parseInt(btn.dataset.notifPage, 10);
      renderNotificationsManagement();
    }));
  }

  function wireNotificationsManagementEvents() {
    const updateNotifications = () => {
      notifPage = 1;
      renderNotificationsManagement();
    };
    document.getElementById('notifMgmtSearchInput')?.addEventListener('input', debounce(updateNotifications, 250));
    document.querySelectorAll('[data-notif-category]').forEach(button => {
      button.addEventListener('click', () => {
        document.querySelectorAll('[data-notif-category]').forEach(item => item.classList.remove('active'));
        button.classList.add('active');
        notifCategory = button.dataset.notifCategory || '';
        updateNotifications();
      });
    });
    document.querySelectorAll('[data-notif-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-notif-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        notifTab = tab.dataset.notifTab || '';
        updateNotifications();
      });
    });
    [
      ['notifMarkAllBtn', 'All notifications marked as read'],
      ['notifSettingsBtn', 'Notification settings opened'],
      ['notifFilterBtn', 'Notification filter opened'],
      ['notifSortBtn', 'Notifications sorted latest first'],
      ['notifReportsQuick', 'Opening reports...'],
      ['notifOverdueQuick', 'Checking overdue items...'],
      ['notifStockQuick', 'Opening stock verification...'],
      ['notifCopiesQuick', 'Opening add book copies...']
    ].forEach(([id, message]) => document.getElementById(id)?.addEventListener('click', event => {
      event.preventDefault();
      toast(message, 'ok');
    }));
  }

  function renderProfileManagement(tab) {
    const card = document.getElementById('profileMgmtMainCard');
    if (!card) return;
    const tabs = {
      personal: profilePersonalTemplate,
      contact: profileContactTemplate,
      password: profilePasswordTemplate,
      preferences: profilePreferencesTemplate,
      activity: profileActivityTemplate
    };
    card.innerHTML = (tabs[tab] || profilePersonalTemplate)();
    card.querySelectorAll('[data-profile-edit]').forEach(button => {
      button.addEventListener('click', event => {
        event.preventDefault();
        openProfileEditModal(button.dataset.profileEdit || tab || 'personal');
      });
    });
  }

  function profilePersonalTemplate() {
    const user = profileUser();
    return `
      <div class="profile-mgmt-form-head profile-mgmt-card-head"><div><h2>♙ Personal Information</h2><p>View your personal information and details.</p></div><button class="inv-btn" data-profile-edit="personal">Edit Information</button></div>
      <div class="profile-mgmt-info-grid">
        <div><span>Full Name</span><strong>${escapeHtml(profileName())}</strong></div>
        <div><span>Employee ID</span><strong>${escapeHtml(user.id || user.username || '-')}</strong></div>
        <div><span>Date of Birth</span><strong>-</strong></div>
        <div><span>Role</span><strong>${escapeHtml(profileRole())}</strong></div>
        <div><span>Department</span><strong>Library Operations</strong></div>
        <div><span>Designation</span><strong>${escapeHtml(profileRole())}</strong></div>
        <div><span>Gender</span><strong>${escapeHtml(titleCase(user.gender || '-'))}</strong></div>
        <div><span>Nationality</span><strong>-</strong></div>
        <div class="profile-mgmt-info-wide"><span>Bio</span><strong>Responsible for managing library inventory, stock verification, and ensuring availability of resources across all branches.</strong></div>
      </div>
    `;
  }

  function profileContactTemplate() {
    const user = profileUser();
    return `
      <div class="profile-mgmt-form-head profile-mgmt-card-head"><div><h2>⌕ Contact Details</h2><p>View email, phone and address information.</p></div><button class="inv-btn" data-profile-edit="contact">Edit Contact</button></div>
      <div class="profile-mgmt-info-grid">
        <div><span>Email Address</span><strong>${escapeHtml(user.email || '-')}</strong></div>
        <div><span>Phone Number</span><strong>${escapeHtml(user.phone || '-')}</strong></div>
        <div><span>Alternate Phone</span><strong>-</strong></div>
        <div><span>City</span><strong>-</strong></div>
        <div><span>State</span><strong>-</strong></div>
        <div><span>Postal Code</span><strong>-</strong></div>
        <div><span>Emergency Contact</span><strong>-</strong></div>
        <div class="profile-mgmt-info-wide"><span>Address</span><strong>${escapeHtml(user.location || 'Main Library')}</strong></div>
      </div>
    `;
  }

  function profilePasswordTemplate() {
    return `
      <div class="profile-mgmt-form-head profile-mgmt-card-head"><div><h2>▣ Account Security</h2><p>Review password and account security settings.</p></div><button class="inv-btn" data-profile-edit="password">Change Password</button></div>
      <div class="profile-mgmt-info-grid">
        <div><span>Password</span><strong>Last changed 10 May 2024</strong></div>
        <div><span>Two-Factor Authentication</span><strong>Disabled</strong></div>
        <div><span>Login Alerts</span><strong>Enabled</strong></div>
        <div class="profile-mgmt-info-wide"><span>Password Requirements</span><strong>Use at least 8 characters with uppercase, lowercase, number and symbol.</strong></div>
      </div>
    `;
  }

  function profilePreferencesTemplate() {
    return `
      <div class="profile-mgmt-form-head profile-mgmt-card-head"><div><h2>☷ Preferences</h2><p>View portal behavior and notification preferences.</p></div><button class="inv-btn" data-profile-edit="preferences">Edit Preferences</button></div>
      <div class="profile-mgmt-info-grid">
        <div><span>Default Dashboard</span><strong>Inventory Overview</strong></div>
        <div><span>Language</span><strong>English</strong></div>
        <div><span>Timezone</span><strong>Asia/Kolkata</strong></div>
        <div><span>Email Notifications</span><strong>Enabled</strong></div>
        <div><span>SMS Alerts</span><strong>Critical only</strong></div>
        <div><span>Report Format</span><strong>PDF</strong></div>
        <div class="profile-mgmt-info-wide"><span>Alert Options</span><strong>Low stock alerts and lost/damaged notifications enabled. Weekly inventory digest disabled.</strong></div>
      </div>
    `;
  }

  function profileActivityTemplate() {
    return `
      <div class="profile-mgmt-form-head"><h2>◷ Activity Log</h2><p>Review recent account and inventory actions.</p></div>
      <div class="profile-mgmt-log-list">
        <div><i class="green">◷</i><span><strong>Logged in to the system</strong><small>Main Library · Chrome on Windows</small></span><time>12 May 2024, 10:45 AM</time></div>
        <div><i class="green">✓</i><span><strong>Stock verification completed</strong><small>Main Library - May 2024</small></span><time>12 May 2024, 09:30 AM</time></div>
        <div><i class="orange">▣</i><span><strong>Updated book inventory</strong><small>50 new copies added</small></span><time>11 May 2024, 04:20 PM</time></div>
        <div><i class="purple">⇩</i><span><strong>Downloaded inventory report</strong><small>Stock Summary Report</small></span><time>11 May 2024, 11:15 AM</time></div>
        <div><i class="red">△</i><span><strong>Password changed</strong><small>Account security updated</small></span><time>10 May 2024, 03:40 PM</time></div>
      </div>
    `;
  }

  function openProfileEditModal(tab) {
    const modalRoot = document.getElementById('inventoryModalRoot');
    if (!modalRoot) return;
    const user = profileUser();
    const fullName = escapeHtml(profileName());
    const email = escapeHtml(user.email || '');
    const phone = escapeHtml(user.phone || '');
    const gender = String(user.gender || '').toUpperCase();
    const pictureUrl = escapeHtml(user.profilePictureUrl || '');
    const modalContent = {
      personal: {
        title: 'Edit Personal Information',
        body: `
          <label>Full Name<input class="ea-input" name="fullName" value="${fullName}"></label>
          <label>Employee ID<input class="ea-input" value="${escapeHtml(user.id || user.username || '')}" disabled></label>
          <label>Date of Birth<input class="ea-input" value="12 / 06 / 1998"></label>
          <label>Role<input class="ea-input" value="${escapeHtml(profileRole())}" disabled></label>
          <label>Department<select class="ea-input"><option>Library Operations</option></select></label>
          <label>Designation<select class="ea-input"><option>${escapeHtml(profileRole())}</option></select></label>
          <label class="inv-span-2">Bio<textarea class="ea-input">Responsible for managing library inventory, stock verification, and ensuring availability of resources across all branches.</textarea></label>
          <label>Gender<select class="ea-input" name="gender"><option value="">Prefer not to say</option><option value="FEMALE" ${gender === 'FEMALE' ? 'selected' : ''}>Female</option><option value="MALE" ${gender === 'MALE' ? 'selected' : ''}>Male</option><option value="OTHER" ${gender === 'OTHER' ? 'selected' : ''}>Other</option></select></label>
          <label>Nationality<select class="ea-input"><option>Indian</option><option>Other</option></select></label>
        `,
        action: 'Profile changes saved'
      },
      contact: {
        title: 'Edit Contact Details',
        body: `
          <label>Email Address<input class="ea-input" name="email" value="${email}"></label>
          <label>Phone Number<input class="ea-input" name="phone" value="${phone}"></label>
          <label>Alternate Phone<input class="ea-input" value="+91 99887 66554"></label>
          <label class="inv-span-2">Address<input class="ea-input" value="Main Library, City Campus"></label>
          <label>City<input class="ea-input" value="Hyderabad"></label>
          <label>State<select class="ea-input"><option>Telangana</option></select></label>
          <label>Postal Code<input class="ea-input" value="500001"></label>
          <label>Emergency Contact<input class="ea-input" value="+91 90000 12345"></label>
        `,
        action: 'Contact details saved'
      },
      password: {
        title: 'Change Password',
        body: `
          <label>Current Password<input class="ea-input" name="oldPassword" type="password" autocomplete="current-password"></label>
          <label>New Password<input class="ea-input" name="newPassword" type="password" autocomplete="new-password"></label>
          <label>Confirm Password<input class="ea-input" name="confirmPassword" type="password" autocomplete="new-password"></label>
          <div class="profile-mgmt-security-box inv-span-2"><strong>Password Requirements</strong><p>Use at least 8 characters with uppercase, lowercase, number and symbol.</p></div>
          <label>Two-Factor Authentication<select class="ea-input"><option>Disabled</option><option>Enabled</option></select></label>
          <label>Login Alerts<select class="ea-input"><option>Enabled</option><option>Disabled</option></select></label>
        `,
        action: 'Password changed'
      },
      preferences: {
        title: 'Edit Preferences',
        body: `
          <label>Default Dashboard<select class="ea-input"><option>Inventory Overview</option><option>Stock Verification</option><option>Reports</option></select></label>
          <label>Language<select class="ea-input"><option>English</option><option>Hindi</option></select></label>
          <label>Timezone<select class="ea-input"><option>Asia/Kolkata</option></select></label>
          <label>Email Notifications<select class="ea-input"><option>Enabled</option><option>Disabled</option></select></label>
          <label>SMS Alerts<select class="ea-input"><option>Critical only</option><option>All alerts</option><option>Disabled</option></select></label>
          <label>Report Format<select class="ea-input"><option>PDF</option><option>Excel</option><option>CSV</option></select></label>
          <div class="profile-mgmt-toggle-list inv-span-2"><label><input type="checkbox" checked> Show low stock alerts</label><label><input type="checkbox" checked> Notify on lost/damaged reports</label><label><input type="checkbox"> Weekly inventory digest</label></div>
        `,
        action: 'Preferences saved'
      },
      picture: {
        title: 'Update Profile Picture',
        body: `
          <label>Upload Image<input class="ea-input" type="file" accept="image/*"></label>
          <label>Profile Picture URL<input class="ea-input" name="profilePictureUrl" value="${pictureUrl}" placeholder="https://..."></label>
          <div class="profile-mgmt-picture-preview inv-span-2"><span>${escapeHtml(profileInitials())}</span><div><strong>Profile preview</strong><p>Choose a photo URL or keep initials as your profile avatar.</p></div></div>
        `,
        action: 'Profile picture updated'
      }
    };
    const config = modalContent[tab] || modalContent.personal;
    modalRoot.innerHTML = `
      <div class="ea-modal profile-mgmt-modal">
        <div class="ea-modal-card profile-mgmt-modal-card">
          <div class="ea-modal-head"><h2>${config.title}</h2><button class="ea-icon-btn" data-close-modal>×</button></div>
          <form class="ea-form-grid profile-mgmt-modal-form" id="profileMgmtEditForm">
            ${config.body}
            <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Save Changes</button></div>
          </form>
        </div>
      </div>`;
    modalRoot.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.getElementById('profileMgmtEditForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const current = profileUser();
      const value = name => String(form.elements[name]?.value || '').trim();
      try {
        if (tab === 'password') {
          await LMS.request('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({
              oldPassword: value('oldPassword'),
              newPassword: value('newPassword'),
              confirmPassword: value('confirmPassword')
            })
          });
        } else if (tab === 'personal' || tab === 'contact' || tab === 'picture') {
          const payload = {
            fullName: value('fullName') || current.fullName || current.name || current.username,
            email: value('email') || current.email,
            phone: value('phone') || current.phone || null,
            gender: value('gender') || current.gender || null,
            profilePictureUrl: value('profilePictureUrl') || current.profilePictureUrl || null
          };
          const updated = await LMS.request('/auth/me', { method: 'PUT', body: JSON.stringify(payload) });
          realData.profile = updated || payload;
          localStorage.setItem('lms.user', JSON.stringify(realData.profile));
          hydrateProfileStaticElements();
          renderProfileManagement(tab === 'contact' ? 'contact' : 'personal');
        }
        closeModal();
        toast(config.action, 'ok');
      } catch (error) {
        toast(error.message || 'Unable to save changes', 'bad');
      }
    });
  }

  function wireProfileManagementEvents() {
    document.querySelectorAll('[data-profile-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-profile-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        renderProfileManagement(tab.dataset.profileTab || 'personal');
      });
    });
    [
      ['profileSummaryOpenBtn', 'Account summary opened'],
      ['profileViewActivityBtn', 'Showing full activity log'],
      ['profileViewSessionsBtn', 'Showing all sessions'],
      ['profileLogoutOtherBtn', 'Other devices logged out']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.getElementById('profileEditAvatarBtn')?.addEventListener('click', event => {
      event.preventDefault();
      openProfileEditModal('picture');
    });
    document.getElementById('profilePictureBtn')?.addEventListener('click', event => {
      event.preventDefault();
      openProfileEditModal('picture');
    });
  }

  function renderSettingsManagement(tab) {
    const card = document.getElementById('settingsMgmtMainCard');
    if (!card) return;
    const templates = {
      general: settingsGeneralTemplate,
      library: settingsLibraryTemplate,
      users: settingsUsersTemplate,
      email: settingsEmailTemplate,
      notifications: settingsNotificationsTemplate,
      security: settingsSecurityTemplate,
      backup: settingsBackupTemplate,
      system: settingsSystemTemplate,
      integration: settingsIntegrationTemplate,
      logs: settingsLogsTemplate
    };
    card.innerHTML = (templates[tab] || settingsGeneralTemplate)();
    card.querySelectorAll('[data-settings-action]').forEach(button => {
      button.addEventListener('click', event => {
        event.preventDefault();
        toast(button.dataset.settingsAction, 'ok');
      });
    });
  }

  function settingsSection(title, subtitle, body) {
    return `<div class="settings-mgmt-main-head"><span>⚙</span><div><h2>${title}</h2><p>${subtitle}</p></div></div>${body}`;
  }

  function settingsGeneralTemplate() {
    return settingsSection('General Settings', 'Configure general settings for the Library Management System.', `
      <div class="settings-mgmt-group"><h3>System Preferences</h3><div class="settings-mgmt-grid four"><label>System Name<input value="Library Management System"></label><label>Default Language<select><option>English</option></select></label><label>Default Timezone<select><option>(UTC+05:30) Asia/Kolkata</option></select></label><label>Date Format<select><option>DD MMM YYYY</option></select></label></div></div>
      <div class="settings-mgmt-group"><h3>Session Settings</h3><div class="settings-mgmt-grid four"><label>Session Timeout<select><option>30 Minutes</option></select></label><label>Idle Warning Time<select><option>5 Minutes</option></select></label><label>Remember Me Duration<select><option>7 Days</option></select></label><label>Concurrent Sessions<span class="settings-toggle on"></span><small>Allow multiple sessions per user</small></label></div></div>
      <div class="settings-mgmt-group"><h3>Pagination & Appearance</h3><div class="settings-mgmt-grid four"><label>Default Page Size<select><option>20</option></select></label><label>Max Page Size<select><option>100</option></select></label><label>Theme<select><option>Light</option></select></label><label>Sidebar Position<select><option>Left</option></select></label></div></div>
      <div class="settings-mgmt-group"><h3>Barcode & Scanning</h3><div class="settings-mgmt-grid three"><label>Default Barcode Type<select><option>Code 128</option></select></label><label>Auto Generate Barcode<span class="settings-toggle on"></span><small>Automatically generate barcode for new books</small></label><label>Barcode Prefix (Optional)<input value="LIB-"></label></div></div>
      <div class="settings-mgmt-group"><h3>Other Preferences</h3><div class="settings-mgmt-toggle-row"><label>Enable Dashboard Widgets<span class="settings-toggle on"></span><small>Show dashboard statistics widgets</small></label><label>Enable Data Export<span class="settings-toggle on"></span><small>Allow export of reports and data</small></label><label>Enable Print Option<span class="settings-toggle on"></span><small>Allow printing in the system</small></label><label>Enable Book Reservation<span class="settings-toggle on"></span><small>Allow members to reserve books</small></label><label>Maintenance Mode<span class="settings-toggle"></span><small>Temporarily disable public access</small></label></div></div>
    `);
  }

  function settingsLibraryTemplate() {
    return settingsSection('Library Information', 'Manage library details, branches and public contact information.', `<div class="settings-mgmt-group"><h3>Library Details</h3><div class="settings-mgmt-grid three"><label>Library Name<input value="Library MS"></label><label>Library Code<input value="LIB-HYD-001"></label><label>Primary Branch<select><option>Main Library</option></select></label><label class="span-2">Address<input value="Main Library, City Campus"></label><label>Phone<input value="+91 98765 43210"></label><label>Email<input value="support@libraryms.com"></label><label>Working Days<select><option>Monday - Saturday</option></select></label></div></div><div class="settings-mgmt-form-actions"><button class="inv-btn" data-settings-action="Library information saved">Save Library Info</button></div>`);
  }

  function settingsUsersTemplate() {
    return settingsSection('User Management', 'Configure roles, permissions and default user access.', `<div class="settings-mgmt-group"><h3>Role Defaults</h3><div class="settings-mgmt-grid three"><label>Default Staff Role<select><option>Librarian</option></select></label><label>Inventory Approval Role<select><option>Inventory Manager</option></select></label><label>Session Limit<select><option>3 Active Sessions</option></select></label></div></div><div class="settings-mgmt-group"><h3>Permissions</h3><div class="settings-mgmt-toggle-row"><label>Create Book Copies<span class="settings-toggle on"></span></label><label>Approve Transfers<span class="settings-toggle on"></span></label><label>Delete Inventory<span class="settings-toggle"></span></label><label>Export Reports<span class="settings-toggle on"></span></label></div></div>`);
  }

  function settingsEmailTemplate() {
    return settingsSection('Email Settings', 'Manage SMTP and email notification preferences.', `<div class="settings-mgmt-group"><h3>SMTP Configuration</h3><div class="settings-mgmt-grid three"><label>SMTP Host<input value="smtp.libraryms.com"></label><label>SMTP Port<input value="587"></label><label>Encryption<select><option>TLS</option></select></label><label>Sender Email<input value="noreply@libraryms.com"></label><label>Sender Name<input value="Library MS"></label><label>Test Recipient<input value="suguna.koren@libraryms.com"></label></div></div><div class="settings-mgmt-form-actions"><button class="inv-btn" data-settings-action="Test email sent">Send Test Email</button></div>`);
  }

  function settingsNotificationsTemplate() {
    return settingsSection('Notification Settings', 'Configure system notifications and alert thresholds.', `<div class="settings-mgmt-group"><h3>Alert Rules</h3><div class="settings-mgmt-grid three"><label>Low Stock Threshold<input value="5"></label><label>Overdue Reminder<select><option>Daily</option></select></label><label>Damage Report Alert<select><option>Immediate</option></select></label></div></div><div class="settings-mgmt-toggle-row"><label>Email Alerts<span class="settings-toggle on"></span></label><label>In-App Alerts<span class="settings-toggle on"></span></label><label>SMS Alerts<span class="settings-toggle"></span></label><label>Weekly Digest<span class="settings-toggle on"></span></label></div>`);
  }

  function settingsSecurityTemplate() {
    return settingsSection('Security Settings', 'Manage password policy, login protection and 2FA.', `<div class="settings-mgmt-group"><h3>Password Policy</h3><div class="settings-mgmt-grid four"><label>Minimum Length<input value="8"></label><label>Password Expiry<select><option>90 Days</option></select></label><label>Failed Login Limit<input value="5"></label><label>Lock Duration<select><option>30 Minutes</option></select></label></div></div><div class="settings-mgmt-toggle-row"><label>Require 2FA<span class="settings-toggle"></span></label><label>Login Alerts<span class="settings-toggle on"></span></label><label>IP Restriction<span class="settings-toggle"></span></label><label>Audit Security Events<span class="settings-toggle on"></span></label></div>`);
  }

  function settingsBackupTemplate() {
    return settingsSection('Backup & Restore', 'Schedule backups and manage restore points.', `<div class="settings-mgmt-group"><h3>Backup Schedule</h3><div class="settings-mgmt-grid three"><label>Backup Frequency<select><option>Daily</option></select></label><label>Backup Time<input value="02:00 AM"></label><label>Retention Period<select><option>30 Days</option></select></label></div></div><div class="settings-mgmt-form-actions"><button class="inv-btn" data-settings-action="Backup started">Run Backup Now</button><button class="inv-btn secondary" data-settings-action="Restore points opened">View Restore Points</button></div>`);
  }

  function settingsSystemTemplate() {
    return settingsSection('System Preferences', 'Configure localization, calendar and data formatting.', `<div class="settings-mgmt-group"><h3>Localization</h3><div class="settings-mgmt-grid four"><label>Locale<select><option>English (India)</option></select></label><label>Currency<select><option>INR ₹</option></select></label><label>Week Starts On<select><option>Monday</option></select></label><label>Time Format<select><option>12 Hour</option></select></label></div></div>`);
  }

  function settingsIntegrationTemplate() {
    return settingsSection('Integration Settings', 'Manage third-party integrations and API connections.', `<div class="settings-mgmt-group"><h3>Connected Services</h3><div class="settings-mgmt-toggle-row"><label>Barcode Scanner API<span class="settings-toggle on"></span></label><label>Email Gateway<span class="settings-toggle on"></span></label><label>SMS Provider<span class="settings-toggle"></span></label><label>External Catalog Sync<span class="settings-toggle"></span></label></div></div><div class="settings-mgmt-grid two"><label>API Key<input value="lib_••••••••••••"></label><label>Webhook URL<input value="https://libraryms.com/webhooks/inventory"></label></div>`);
  }

  function settingsLogsTemplate() {
    return settingsSection('Logs & Activity', 'Review system activity logs and retention rules.', `<div class="settings-mgmt-group"><h3>Log Settings</h3><div class="settings-mgmt-grid three"><label>Log Retention<select><option>180 Days</option></select></label><label>Log Level<select><option>Info</option></select></label><label>Export Format<select><option>CSV</option></select></label></div></div><div class="settings-mgmt-log-preview"><div><strong>10:45 AM</strong><span>Suguna Koren updated inventory settings</span></div><div><strong>09:30 AM</strong><span>Stock verification completed</span></div><div><strong>Yesterday</strong><span>System cache cleared</span></div></div>`);
  }

  function wireSettingsManagementEvents() {
    document.querySelectorAll('[data-settings-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-settings-tab]').forEach(item => item.classList.remove('active'));
        tab.classList.add('active');
        renderSettingsManagement(tab.dataset.settingsTab || 'general');
      });
    });
    [
      ['settingsResetBtn', 'Settings reset to defaults'],
      ['settingsSaveBtn', 'All settings saved'],
      ['settingsClearCacheBtn', 'System cache cleared'],
      ['settingsReindexBtn', 'Search reindex started'],
      ['settingsHealthBtn', 'System health check opened'],
      ['settingsLogsBtn', 'Activity logs opened'],
      ['settingsDocsBtn', 'Documentation opened']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
  }

  const mockSupportTickets = [
    { id: '#TK-2024-0512', subject: 'Barcode not scanning for new books', status: 'In Progress', priority: 'Medium', updated: '12 May 2024, 11:20 AM' },
    { id: '#TK-2024-0507', subject: 'Unable to export inventory report', status: 'Open', priority: 'High', updated: '10 May 2024, 04:15 PM' },
    { id: '#TK-2024-0491', subject: 'Member cannot renew issued book', status: 'Resolved', priority: 'Low', updated: '08 May 2024, 09:30 AM' },
    { id: '#TK-2024-0486', subject: 'Login issue from another device', status: 'Closed', priority: 'Medium', updated: '06 May 2024, 02:40 PM' },
    { id: '#TK-2024-0472', subject: 'Request for new user role', status: 'Resolved', priority: 'Low', updated: '03 May 2024, 10:05 AM' }
  ];

  const mockSupportFaqs = [
    'How do I add a new book to the inventory?',
    'How can I generate an inventory report?',
    'How to manage member accounts?',
    'What should I do if a book is lost?',
    'How do I transfer books between branches?',
    'How can I reset my password?'
  ];

  function renderSupportManagement() {
    const ticketBody = document.getElementById('supportTicketsBody');
    if (ticketBody) {
      ticketBody.innerHTML = mockSupportTickets.map(ticket => {
        const statusClass = ticket.status.toLowerCase().replace(/\s+/g, '-');
        const priorityClass = ticket.priority.toLowerCase();
        return `<tr><td><strong class="support-ticket-id">${ticket.id}</strong></td><td>${escapeHtml(ticket.subject)}</td><td><span class="support-status ${statusClass}">${ticket.status}</span></td><td><span class="support-priority ${priorityClass}"></span>${ticket.priority}</td><td>${ticket.updated}</td><td><button class="inv-actions-btn">›</button></td></tr>`;
      }).join('');
    }
    const faqList = document.getElementById('supportFaqList');
    if (faqList) {
      faqList.innerHTML = mockSupportFaqs.map(faq => `<button class="support-faq-item"><span>?</span>${escapeHtml(faq)}<strong>⌄</strong></button>`).join('');
    }
  }

  function wireSupportManagementEvents() {
    document.getElementById('supportMessageForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const selects = form.querySelectorAll('select');
      const subject = String(selects[0]?.value || '').trim();
      const priority = String(selects[1]?.value || 'Medium').trim().toUpperCase();
      const description = String(form.querySelector('textarea')?.value || '').trim();
      if (!subject || subject === 'Select a subject' || !description) {
        toast('Please fill out subject and message', 'bad');
        return;
      }
      try {
        await LMS.request('/support/tickets', {
          method: 'POST',
          body: JSON.stringify({
            category: subject,
            subject,
            description,
            priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(priority) ? priority : 'MEDIUM'
          })
        });
        form.reset();
        await loadInventoryManagerRealData();
        toast('Support ticket submitted', 'ok');
      } catch (error) {
        toast(error.message || 'Unable to submit ticket', 'bad');
      }
    });
    [
      ['supportNewTicketBtn', 'New support ticket opened'],
      ['supportBrowseArticlesBtn', 'Knowledge base opened'],
      ['supportViewFaqBtn', 'FAQs opened'],
      ['supportStartChatBtn', 'Live chat started'],
      ['supportViewAllTicketsBtn', 'Showing all tickets'],
      ['supportAllTicketsBtn', 'Showing all tickets'],
      ['supportAllFaqsBtn', 'Showing all FAQs'],
      ['supportStatusPageBtn', 'Status page opened'],
      ['supportRefreshStatusBtn', 'System status refreshed']
    ].forEach(([id, message]) => {
      document.getElementById(id)?.addEventListener('click', event => {
        event.preventDefault();
        toast(message, 'ok');
      });
    });
    document.querySelectorAll('.support-faq-item').forEach(item => {
      item.addEventListener('click', () => toast('FAQ answer expanded', 'ok'));
    });
  }
})();
