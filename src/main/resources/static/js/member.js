(function () {
  const state = {
    profile: null,
    books: [],
    digital: [],
    loans: [],
    reservations: [],
    fines: [],
    notifications: [],
    downloads: readLocal('lms.memberDownloads'),
    wishlist: readLocal('lms.memberWishlist'),
    supportTickets: readLocal('lms.memberSupportTickets')
  };

  const user = LMS.currentUser();

  document.addEventListener('DOMContentLoaded', () => {
    try {
      setUserName(user?.fullName || user?.username || user?.email || 'Member');
      clearSampleData();
      showHydratedMemberUi();
      wireActions();
      renderSupportTickets();
      loadEverything();
    } catch (error) {
      showHydratedMemberUi();
      toast(error.message || 'Member portal failed to initialize.', 'bad');
    }
  });

  function wireActions() {
    document.getElementById('memberMenu')?.addEventListener('click', () => {
      document.getElementById('memberSidebar')?.classList.toggle('is-open');
    });
    document.getElementById('saveMemberId')?.addEventListener('click', async () => {
      const id = memberId();
      if (!id) return toast('Member ID is not loaded yet.', 'warn');
      await navigator.clipboard?.writeText(id).catch(() => {});
      toast('Member ID copied', 'ok');
    });
    document.getElementById('searchBooks')?.addEventListener('click', () => {
      const card = document.getElementById('catalogFilterCard');
      if (card) card.style.display = 'none';
      loadBooks();
    });
    document.getElementById('bookQuery')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const card = document.getElementById('catalogFilterCard');
        if (card) card.style.display = 'none';
        loadBooks();
      }
    });
    document.getElementById('quickSearch')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const value = e.currentTarget.value.trim();
        const bookQuery = document.getElementById('bookQuery');
        const digitalQuery = document.getElementById('digitalQuery');
        if (bookQuery) bookQuery.value = value;
        if (digitalQuery) digitalQuery.value = value;
        loadBooks();
        loadDigital();
      }
    });
    document.getElementById('loadLoans')?.addEventListener('click', loadLoans);
    document.getElementById('loadReservations')?.addEventListener('click', loadReservations);
    document.getElementById('loadFines')?.addEventListener('click', loadFines);
    document.getElementById('loadNotifications')?.addEventListener('click', markAllRead);
    document.getElementById('loadProfile')?.addEventListener('click', loadProfile);
    document.getElementById('openEditProfileBtn')?.addEventListener('click', openEditProfileModal);
    document.getElementById('openSupportTicketBtn')?.addEventListener('click', openSupportTicketModal);
    document.getElementById('openAdvancedSearchBtn')?.addEventListener('click', openAdvancedSearchModal);
    document.getElementById('settingsTheme')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('lms.theme', next);
    });
    // Open catalog filter slide-out drawer
    document.getElementById('toggleFiltersBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const backdrop = document.getElementById('catalogFiltersBackdrop');
      const card = document.getElementById('catalogFilterCard');
      if (backdrop && card) {
        backdrop.style.display = 'block';
        setTimeout(() => {
          card.style.right = '0';
        }, 10);
      }
    });

    const closeDrawer = () => {
      const backdrop = document.getElementById('catalogFiltersBackdrop');
      const card = document.getElementById('catalogFilterCard');
      if (backdrop && card) {
        card.style.right = '-380px';
        setTimeout(() => {
          backdrop.style.display = 'none';
        }, 250);
      }
    };

    // Close on Close button or Backdrop click
    document.getElementById('closeFiltersBtn')?.addEventListener('click', closeDrawer);
    document.getElementById('catalogFiltersBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'catalogFiltersBackdrop') closeDrawer();
    });

    // Close drawer when applying filters
    document.getElementById('searchBooks')?.addEventListener('click', closeDrawer);

    // Collapsible accordion catalog filters
    document.querySelectorAll('.cat-filter-head').forEach(head => {
      head.addEventListener('click', () => {
        const content = head.nextElementSibling;
        const arrow = head.querySelector('.cat-filter-arrow');
        if (content) {
          const isCollapsed = content.style.display === 'none';
          content.style.display = isCollapsed ? 'flex' : 'none';
          if (arrow) {
            arrow.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)';
          }
        }
      });
    });

    // Wire digital library category tab click events
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('.dig-tab-btn');
      if (tab && tab.hasAttribute('data-asset-type')) {
        e.preventDefault();
        tab.parentElement.querySelectorAll('.dig-tab-btn').forEach(btn => btn.classList.remove('active'));
        tab.classList.add('active');
        const hiddenInput = document.getElementById('digitalType');
        if (hiddenInput) {
          hiddenInput.value = tab.getAttribute('data-asset-type');
        }
        loadDigital();
      }
    });

    // Wire digital library filter button to open advanced search with DIGITAL prefilled
    document.getElementById('openDigitalFiltersBtn')?.addEventListener('click', () => {
      openAdvancedSearchModal('DIGITAL');
    });

    // Wire borrowed books category tab click events
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-loan-filter]');
      if (tab) {
        e.preventDefault();
        tab.parentElement.querySelectorAll('[data-loan-filter]').forEach(btn => {
          btn.classList.remove('active');
          btn.style.color = '';
          btn.style.fontWeight = '';
          btn.style.borderBottomColor = 'transparent';
        });
        tab.classList.add('active');
        tab.style.color = '#2563eb';
        tab.style.fontWeight = '700';
        tab.style.borderBottomColor = '#2563eb';
        
        const hiddenInput = document.getElementById('loanTabFilter');
        if (hiddenInput) {
          hiddenInput.value = tab.getAttribute('data-loan-filter');
        }
        renderLoans();
      }
    });

    // Toggle borrowed filters popover card
    document.getElementById('toggleBorrowedFiltersBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = document.getElementById('borrowedFilterCard');
      if (card) {
        card.style.display = card.style.display === 'block' ? 'none' : 'block';
      }
    });

    // Handle outside clicks to close borrowed filter card
    document.addEventListener('click', (e) => {
      const card = document.getElementById('borrowedFilterCard');
      const btn = document.getElementById('toggleBorrowedFiltersBtn');
      if (card && card.style.display === 'block') {
        if (!card.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
          card.style.display = 'none';
        }
      }
    });

    // Apply borrowed books filters
    document.getElementById('applyLoanFiltersBtn')?.addEventListener('click', () => {
      const q = document.getElementById('loanSearchInput')?.value?.trim() || '';
      const s = document.getElementById('loanStatusSelect')?.value || 'ALL';
      
      const qInput = document.getElementById('loanSearchQuery');
      const sInput = document.getElementById('loanStatusFilter');
      if (qInput) qInput.value = q;
      if (sInput) sInput.value = s;
      
      const card = document.getElementById('borrowedFilterCard');
      if (card) card.style.display = 'none';
      
      renderLoans();
    });

    // Reset borrowed books filters
    document.getElementById('clearLoanFiltersBtn')?.addEventListener('click', () => {
      const sInput = document.getElementById('loanStatusSelect');
      const qInput = document.getElementById('loanSearchInput');
      if (sInput) sInput.value = 'ALL';
      if (qInput) qInput.value = '';
      
      const qState = document.getElementById('loanSearchQuery');
      const sState = document.getElementById('loanStatusFilter');
      if (qState) qState.value = '';
      if (sState) sState.value = 'ALL';
      
      const card = document.getElementById('borrowedFilterCard');
      if (card) card.style.display = 'none';
      
      renderLoans();
    });
  }

  async function loadEverything() {
    setStatus('Loading member data from database...');
    await loadProfile();
    await Promise.allSettled([loadBooks(), loadDigital(), loadLoans(), loadReservations(), loadFines(), loadNotifications(), loadSupportTickets()]);
    renderAll();
    setStatus('Live member data loaded');
  }

  async function loadProfile() {
    try {
      state.profile = await LMS.request('/members/me');
      if (state.profile?.id) {
        document.getElementById('memberIdInput').value = state.profile.id;
        localStorage.setItem('lms.memberId', state.profile.id);
      }
      setUserName(state.profile?.fullName || state.profile?.email || user?.email || 'Member');
      fillProfileForm();
      renderProfile();
    } catch (error) {
      toast(`Profile not loaded: ${error.message}`, 'bad');
    }
  }

  async function loadBooks() {
    const params = new URLSearchParams({ page: 0, size: 20, sortBy: 'title', direction: 'ASC' });
    const query = document.getElementById('bookQuery')?.value?.trim();
    if (query) params.set('query', query);
    try {
      const data = await LMS.request(`/books?${params}`);
      state.books = pageContent(data);
      renderBooks();
      renderCatalogStats(data);
      renderFeaturedCollections();
    } catch (error) {
      renderTableEmpty('bookRows', 6, error.message);
      toast(`Books not loaded: ${error.message}`, 'bad');
    }
  }

  async function loadDigital() {
    const params = new URLSearchParams({ page: 0, size: 20 });
    const query = document.getElementById('digitalQuery')?.value?.trim() || document.getElementById('quickSearch')?.value?.trim();
    const type = document.getElementById('digitalType')?.value;
    if (query) params.set('query', query);
    if (type) params.set('assetType', type);
    try {
      const data = await LMS.request(`/digital-assets?${params}`);
      state.digital = pageContent(data);
      renderDigital();
      renderDigitalStats();
      renderFeaturedCollections();
    } catch (error) {
      renderTableEmpty('digitalRows', 5, error.message);
    }
  }

  async function loadLoans() {
    if (!memberId()) return;
    try {
      state.loans = await LMS.request(`/circulation/member/${memberId()}`);
      renderLoans();
      renderHistory();
      renderDueSoon();
      renderRecentActivity();
      renderBorrowedStats();
      renderDashboardStats();
    } catch (error) {
      renderTableEmpty('loanList', 7, error.message);
      toast(`Loans not loaded: ${error.message}`, 'bad');
    }
  }

  async function loadReservations() {
    if (!memberId()) return;
    try {
      state.reservations = await LMS.request(`/reservations/member/${memberId()}`);
      renderReservations();
      renderRecentActivity();
      renderReservationStats();
      renderDashboardStats();
    } catch (error) {
      renderTableEmpty('reservationList', 5, error.message);
      toast(`Reservations not loaded: ${error.message}`, 'bad');
    }
  }

  async function loadFines() {
    if (!memberId()) return;
    try {
      state.fines = await LMS.request(`/fines/member/${memberId()}`);
      renderFines();
      renderFineStats();
      renderDashboardStats();
    } catch (error) {
      renderTableEmpty('fineList', 4, error.message);
      toast(`Fines not loaded: ${error.message}`, 'bad');
    }
  }

  async function loadNotifications() {
    if (!memberId()) return;
    try {
      state.notifications = await LMS.request(`/notifications/member/${memberId()}`);
      renderNotifications();
      renderDashboardNotes();
      renderNotificationBadge();
    } catch (error) {
      byId('notificationList', emptyBlock(error.message));
    }
  }

  async function loadSupportTickets() {
    try {
      const data = await LMS.request('/support/tickets/my?page=0&size=20');
      state.supportTickets = pageContent(data);
      writeLocal('lms.memberSupportTickets', state.supportTickets);
      renderSupportTickets();
    } catch (error) {
      state.supportTickets = readLocal('lms.memberSupportTickets');
      renderSupportTickets();
      toast(`Support tickets not loaded: ${error.message}`, 'bad');
    }
  }

  function renderAll() {
    renderDashboardStats();
    renderCatalogStats({ totalElements: state.books.length });
    renderDigitalStats();
    renderBooks();
    renderDigital();
    renderLoans();
    renderReservations();
    renderWishlist();
    renderHistory();
    renderDownloads();
    renderFines();
    renderNotifications();
    renderDashboardNotes();
    renderRecentActivity();
    renderBorrowedStats();
    renderReservationStats();
    renderFineStats();
    renderFeaturedCollections();
    renderProfile();
    renderSupportTickets();
  }

  function renderDashboardStats() {
    const activeLoans = state.loans.filter(isActiveLoan);
    const dueSoonCount = activeLoans.filter(l => daysUntil(l.dueDate) >= 0 && daysUntil(l.dueDate) <= 7).length;
    const activeReservations = state.reservations.filter(r => ['ACTIVE', 'ALLOCATED', 'WAITING'].includes(String(r.status)));
    const outstanding = state.fines.reduce((sum, fine) => sum + Number(fine.outstandingAmount || 0), 0);
    setStat('Borrowed Books', activeLoans.length);
    setStat('Due Soon', dueSoonCount);
    setStat('Reservations', activeReservations.length);
    setStat('Digital Downloads', state.downloads.filter(inCurrentMonth).length);
    setStat('Outstanding Fines', money(outstanding));
    setStat('Wishlist Items', state.wishlist.length);
    setReadingProgress(activeLoans.length);
  }

  function renderCatalogStats(page) {
    const total = page?.totalElements ?? state.books.length;
    setSectionStat('catalog', 'Total Books', total);
    setSectionStat('catalog', 'eBooks', state.books.filter(book => String(book.bookFormat).includes('DIGITAL')).length);
    setSectionStat('catalog', 'Journals', state.digital.filter(asset => String(asset.assetType) === 'JOURNAL').length);
    setSectionStat('catalog', 'Research Papers', state.digital.filter(asset => String(asset.assetType) === 'RESEARCH_PAPER').length);
    setSectionStat('catalog', 'Categories', new Set(state.books.map(book => book.category?.name).filter(Boolean)).size);
    setSectionStat('catalog', 'Authors', new Set(state.books.flatMap(book => (book.authors || []).map(author => author.fullName || author.name)).filter(Boolean)).size);
    const resultLabel = section('catalog')?.querySelector('.cat-table-card > div:first-child > div:first-child');
    if (resultLabel) resultLabel.textContent = `Showing ${state.books.length ? 1 : 0} - ${state.books.length} of ${total} results`;
    updateCatalogFilterCounts();
  }

  function renderDigitalStats() {
    const counts = countBy(state.digital, item => item.assetType || 'OTHER');
    setSectionStat('digital', 'eBooks', counts.EBOOK || 0);
    setSectionStat('digital', 'Journals', counts.JOURNAL || 0);
    setSectionStat('digital', 'Research Papers', counts.RESEARCH_PAPER || 0);
    setSectionStat('digital', 'Multimedia', counts.MULTIMEDIA || counts.VIDEO || counts.AUDIOBOOK || 0);
    setSectionStat('digital', 'My Downloads', state.downloads.length);
    setSectionStat('digital', 'Saved Items', state.wishlist.length);
  }

  function renderBorrowedStats() {
    const active = state.loans.filter(isActiveLoan);
    const dueSoon = active.filter(loan => daysUntil(loan.dueDate) >= 0 && daysUntil(loan.dueDate) <= 7).length;
    const overdue = active.filter(loan => daysUntil(loan.dueDate) < 0 || String(loan.transactionStatus) === 'OVERDUE').length;
    const eligible = active.filter(loan => Number(loan.renewCount || 0) < Number(loan.maximumRenewLimit || 0)).length;
    const returned = state.loans.filter(loan => loan.returnDate || String(loan.transactionStatus) === 'RETURNED').length;
    setSectionStat('borrowed', 'Currently Borrowed', active.length);
    setSectionStat('borrowed', 'Due Soon', dueSoon);
    setSectionStat('borrowed', 'Overdue', overdue);
    setSectionStat('borrowed', 'Eligible for Renewal', eligible);
    setSectionStat('borrowed', 'Total Fines', money(state.fines.reduce((sum, fine) => sum + Number(fine.outstandingAmount || 0), 0)));
    const labels = [`All Books (${state.loans.length})`, `Due Soon (${dueSoon})`, `Eligible for Renewal (${eligible})`, `Returned (${returned})`, `Overdue (${overdue})`];
    section('borrowed')?.querySelectorAll('.dig-filter-tabs .dig-tab-btn').forEach((btn, index) => {
      if (labels[index]) btn.textContent = labels[index];
    });
    const resultLabel = section('borrowed')?.querySelector('.cat-pagination > div:first-child');
    if (resultLabel) resultLabel.textContent = `Showing ${state.loans.length ? 1 : 0} to ${state.loans.length} of ${state.loans.length} results`;
  }

  function renderReservationStats() {
    setSectionStat('reservations', 'Active Reservations', state.reservations.filter(r => ['ACTIVE', 'ALLOCATED', 'WAITING'].includes(String(r.status))).length);
    setSectionStat('reservations', 'Fulfilled', state.reservations.filter(r => ['FULFILLED', 'COLLECTED'].includes(String(r.status))).length);
    setSectionStat('reservations', 'Cancelled', state.reservations.filter(r => String(r.status) === 'CANCELLED').length);
  }

  function renderFineStats() {
    const outstanding = state.fines.reduce((sum, fine) => sum + Number(fine.outstandingAmount || 0), 0);
    const paid = state.fines.reduce((sum, fine) => sum + Number(fine.paidAmount || 0), 0);
    setSectionStat('fines', 'Outstanding Balance', money(outstanding));
    setSectionStat('fines', 'Total Paid', money(paid));
    setSectionStat('fines', 'Transactions', state.fines.length);
  }

  function renderFeaturedCollections() {
    const grid = document.querySelector('.dig-collections-grid');
    if (!grid) return;
    const groups = [
      ['eBooks', state.digital.filter(item => String(item.assetType) === 'EBOOK').length, 'Digital books from the live library database'],
      ['Journals', state.digital.filter(item => String(item.assetType) === 'JOURNAL').length, 'Journal records available through the digital library'],
      ['Research Papers', state.digital.filter(item => String(item.assetType) === 'RESEARCH_PAPER').length, 'Research paper records available to members'],
      ['Catalog Books', state.books.length, 'Book records returned by the live catalog API']
    ];
    grid.innerHTML = groups.map(([title, count, desc], index) => `<div class="dig-collection-card">
      <div class="dig-collection-icon" style="background:${['#f3e8ff', '#f0fdf4', '#fff7ed', '#eff6ff'][index]}; color:${['#9333ea', '#16a34a', '#ea580c', '#2563eb'][index]};">${count}</div>
      <div class="dig-collection-title">${escapeHtml(title)}</div>
      <div class="dig-collection-desc">${escapeHtml(desc)}</div>
      <div class="dig-collection-count">${count} Items</div>
    </div>`).join('');
  }

  function renderBooks() {
    const rows = state.books.map(book => {
      const authors = (book.authors || []).map(a => a.fullName || a.name).filter(Boolean).join(', ') || 'Unknown author';
      const available = String(book.availabilityStatus || '').includes('AVAILABLE');
      const formatClass = String(book.bookFormat || '').includes('DIGITAL') ? 'ebook' : 'book';
      return `<tr>
        <td><div style="display:flex; gap:12px; align-items:center;"><div class="mem-book-thumb" style="width:40px; height:54px; font-size:8px;">${escapeHtml(shortTitle(book.title))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(book.title)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(authors)}</div><div style="font-size:11px; color:#94a3b8; margin-top:2px;">ISBN: ${escapeHtml(book.isbn13 || book.isbn10 || book.code || '-')}</div></div></div></td>
        <td><span class="cat-format-badge ${formatClass}">${escapeHtml(book.bookFormat || 'Book')}</span></td>
        <td style="font-size:13px; color:#475569;">${escapeHtml(book.category?.name || '-')}</td>
        <td><div style="font-size:13px; font-weight:700; color:${available ? '#16a34a' : '#dc2626'}; display:flex; align-items:center; gap:6px;">${available ? 'Available' : escapeHtml(book.availabilityStatus || 'Unavailable')}</div><div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${escapeHtml(book.shelfLocation || book.code || '')}</div></td>
        <td><button class="btn btn-outline" data-book-view="${book.id}" style="padding:6px 14px; font-size:12.5px; font-weight:600;">View Details</button></td>
        <td style="color:#94a3b8; cursor:pointer;" data-book-wish="${book.id}">+</td>
      </tr>`;
    }).join('');
    byId('bookRows', rows || tableEmpty(6, 'No books found in the database for this search.'));
    document.querySelectorAll('[data-book-view]').forEach(btn => btn.addEventListener('click', () => showBook(btn.dataset.bookView)));
    document.querySelectorAll('[data-book-wish]').forEach(btn => btn.addEventListener('click', () => addWishlist(btn.dataset.bookWish)));
  }

  function renderDigital() {
    const target = document.getElementById('digitalRows');
    if (!target) return;
    target.innerHTML = state.digital.map(asset => `<tr>
      <td><div style="display:flex; gap:12px; align-items:center;"><div class="mem-book-thumb" style="width:40px; height:54px; font-size:8px; background:#1e1b4b;">${escapeHtml(shortTitle(asset.title))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(asset.title)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(asset.assetCode || asset.isbn || '')}</div></div></div></td>
      <td><span class="cat-format-badge ebook">${escapeHtml(asset.assetType || 'Digital')}</span></td>
      <td style="font-size:13px; color:#475569;">${escapeHtml(asset.fileFormat || '-')}</td>
      <td style="font-size:13px; color:#475569;">${escapeHtml(asset.visibility || asset.status || '-')}</td>
      <td><button class="btn btn-outline" data-digital-action="preview" data-id="${asset.id}" style="padding:6px 14px; font-size:12.5px; font-weight:600;">Read</button> <button class="btn btn-outline" data-digital-action="download" data-id="${asset.id}" style="padding:6px 14px; font-size:12.5px; font-weight:600;">Download</button></td>
    </tr>`).join('') || tableEmpty(5, 'No digital resources found in the database.');
    document.querySelectorAll('[data-digital-action]').forEach(btn => btn.addEventListener('click', () => digitalAction(btn.dataset.digitalAction, btn.dataset.id)));
  }

  function renderLoans() {
    const tabFilter = document.getElementById('loanTabFilter')?.value || 'ALL';
    const query = document.getElementById('loanSearchQuery')?.value || '';
    const statusFilter = document.getElementById('loanStatusFilter')?.value || 'ALL';
    
    let filtered = state.loans || [];
    
    // 1. Filter by Tab
    if (tabFilter !== 'ALL') {
      filtered = filtered.filter(loan => {
        const status = loanStatus(loan);
        if (tabFilter === 'DUE_SOON') return status.label === 'Due Soon';
        if (tabFilter === 'RENEWABLE') return (loan.renewCount ?? 0) < (loan.maximumRenewLimit ?? 0) && String(loan.transactionStatus) !== 'RETURNED';
        if (tabFilter === 'RETURNED') return status.label === 'Returned';
        if (tabFilter === 'OVERDUE') return status.label === 'Overdue';
        return true;
      });
    }
    
    // 2. Filter by search query
    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(loan => {
        const title = (loan.book?.title || '').toLowerCase();
        const isbn = (loan.book?.isbn13 || loan.book?.code || '').toLowerCase();
        const tx = (loan.transactionNumber || '').toLowerCase();
        return title.includes(q) || isbn.includes(q) || tx.includes(q);
      });
    }
    
    // 3. Filter by dropdown status select
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(loan => {
        const status = loanStatus(loan);
        if (statusFilter === 'ISSUED') return ['Issued', 'Renewed', 'Due Soon'].includes(status.label);
        if (statusFilter === 'RETURNED') return status.label === 'Returned';
        if (statusFilter === 'OVERDUE') return status.label === 'Overdue';
        return true;
      });
    }

    byId('loanList', filtered.map(loan => {
      const status = loanStatus(loan);
      const title = loan.book?.title || loan.transactionNumber || 'Borrowed book';
      return `<tr>
        <td><div style="display:flex; gap:14px; align-items:center;"><div class="mem-book-thumb" style="width:48px; height:64px; font-size:7px; border-radius:6px;">${escapeHtml(shortTitle(title))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(title)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(loan.book?.isbn13 || loan.book?.code || '')}</div><div style="font-size:11px; color:#94a3b8; margin-top:3px;">${escapeHtml(loan.transactionNumber || '')}</div></div></div></td>
        <td><div style="font-size:13px; color:#0f172a; font-weight:600;">${formatDate(loan.issueDate)}</div></td>
        <td><div style="font-size:13px; color:${status.color}; font-weight:700;">${formatDate(loan.dueDate)}</div><div style="font-size:11.5px; color:${status.color};">${escapeHtml(status.detail)}</div></td>
        <td><span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; background:${status.bg}; color:${status.color}; padding:4px 10px; border-radius:4px;">${escapeHtml(status.label)}</span></td>
        <td><span style="font-size:12.5px; color:#475569;">${loan.renewCount ?? 0}/${loan.maximumRenewLimit ?? 0}</span></td>
        <td><button class="btn btn-outline" data-staff-only style="padding:6px 14px; font-size:12px; font-weight:600;">Renew</button></td>
        <td style="color:#94a3b8; cursor:pointer; font-size:16px;">...</td>
      </tr>`;
    }).join('') || tableEmpty(7, 'No matching borrowed books found.'));
    document.querySelectorAll('[data-staff-only]').forEach(btn => btn.addEventListener('click', () => toast('Renew is staff-only in the backend.', 'warn')));
    
    updateLoanTabCounts();
  }

  function updateLoanTabCounts() {
    if (!state.loans) return;
    const total = state.loans.length;
    const dueSoon = state.loans.filter(loan => loanStatus(loan).label === 'Due Soon').length;
    const renewable = state.loans.filter(loan => (loan.renewCount ?? 0) < (loan.maximumRenewLimit ?? 0) && String(loan.transactionStatus) !== 'RETURNED').length;
    const returned = state.loans.filter(loan => loanStatus(loan).label === 'Returned').length;
    const overdue = state.loans.filter(loan => loanStatus(loan).label === 'Overdue').length;
    
    document.querySelectorAll('[data-loan-filter]').forEach(tab => {
      const filter = tab.getAttribute('data-loan-filter');
      if (filter === 'ALL') tab.textContent = `All Books (${total})`;
      if (filter === 'DUE_SOON') tab.textContent = `Due Soon (${dueSoon})`;
      if (filter === 'RENEWABLE') tab.textContent = `Eligible for Renewal (${renewable})`;
      if (filter === 'RETURNED') tab.textContent = `Returned (${returned})`;
      if (filter === 'OVERDUE') tab.textContent = `Overdue (${overdue})`;
    });
  }

  function renderReservations() {
    byId('reservationList', state.reservations.map(r => `<tr>
      <td><div style="display:flex; gap:12px; align-items:center;"><div class="mem-book-thumb" style="width:40px; height:54px; font-size:8px; background:#4c1d95;">${escapeHtml(shortTitle(r.book?.title || r.reservationNumber))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(r.book?.title || r.reservationNumber)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(r.reservationNumber || '')}</div></div></div></td>
      <td style="font-size:13px; color:#475569;">${formatDate(r.reservationDate || r.createdAt)}</td>
      <td style="font-size:13px; font-weight:700; color:#0f172a;">#${r.queuePosition || '-'}</td>
      <td><span style="font-size:12px; font-weight:700; background:#eff6ff; color:#2563eb; padding:4px 10px; border-radius:99px;">${escapeHtml(r.status || '-')}</span></td>
      <td><button class="btn btn-outline" data-cancel-reservation="${r.id}" style="padding:6px 14px; font-size:12.5px; font-weight:600; color:#dc2626; border-color:#fecaca;">Cancel</button></td>
    </tr>`).join('') || tableEmpty(5, 'No reservations found in the database.'));
    document.querySelectorAll('[data-cancel-reservation]').forEach(btn => btn.addEventListener('click', () => cancelReservation(btn.dataset.cancelReservation)));
    renderReservationStats();
  }

  function renderWishlist() {
    const html = state.wishlist.length ? state.wishlist.map(item => `<div style="display:flex; justify-content:space-between; align-items:center; padding:14px 0; border-bottom:1px solid #f1f5f9;"><div><div style="font-size:13.5px; font-weight:700; color:#0f172a;">${escapeHtml(item.title)}</div><div style="font-size:12.5px; color:#64748b;">Saved ${formatDate(item.savedAt)}</div></div><span style="font-size:12px; font-weight:700; background:#eff6ff; color:#2563eb; padding:4px 10px; border-radius:99px;">Saved</span></div>`).join('') : emptyBlock('No wishlist records in the backend. Locally saved items will appear here.');
    byId('wishlistList', html);
    setHeaderCount('wishlist', `${state.wishlist.length} items`);
  }

  function renderHistory() {
    const returned = state.loans.filter(loan => loan.returnDate || String(loan.transactionStatus) === 'RETURNED');
    byId('historyList', returned.map(loan => `<tr>
      <td><div style="display:flex; gap:12px; align-items:center;"><div class="mem-book-thumb" style="width:40px; height:54px; font-size:8px;">${escapeHtml(shortTitle(loan.book?.title || loan.transactionNumber))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(loan.book?.title || loan.transactionNumber)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(loan.book?.code || '')}</div></div></div></td>
      <td style="font-size:13px; color:#475569;">${formatDate(loan.issueDate)}</td>
      <td style="font-size:13px; color:#475569;">${formatDate(loan.returnDate)}</td>
      <td style="font-size:13px; color:#475569;">${durationDays(loan.issueDate, loan.returnDate)} days</td>
      <td style="font-size:14px;">-</td>
    </tr>`).join('') || tableEmpty(5, 'No returned borrowing history found in the database.'));
    setSectionStat('history', 'Total Books Read', returned.length);
    setSectionStat('history', 'This Month', returned.filter(inCurrentMonthByReturn).length);
    const monthSub = [...document.querySelectorAll('[data-mem-section="history"] .mem-stat-card')].find(el => el.textContent.includes('This Month'))?.querySelector('.mem-stat-sub');
    if (monthSub) monthSub.textContent = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date());
    const durations = returned.map(loan => durationDays(loan.issueDate, loan.returnDate)).filter(Boolean);
    setSectionStat('history', 'Avg. Reading Time', durations.length ? `${Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)} days` : '0 days');
  }

  function renderDownloads() {
    byId('downloadList', state.downloads.map(item => `<tr>
      <td><div style="display:flex; gap:12px; align-items:center;"><div class="mem-book-thumb" style="width:40px; height:54px; font-size:8px; background:#1e1b4b;">${escapeHtml(shortTitle(item.title || item.id))}</div><div><div style="font-weight:700; color:#0f172a; font-size:14px;">${escapeHtml(item.title || item.id)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(item.action || 'download')}</div></div></div></td>
      <td><span class="cat-format-badge ebook">Digital</span></td>
      <td style="font-size:13px; color:#475569;">-</td>
      <td style="font-size:12.5px; color:#64748b;">${formatDate(item.at)}</td>
      <td><button class="btn btn-outline" data-digital-action="download" data-id="${item.id}" style="padding:6px 14px; font-size:12.5px; font-weight:600;">Re-download</button></td>
    </tr>`).join('') || tableEmpty(5, 'No download records found for this browser session.'));
    setHeaderCount('downloads', `${state.downloads.length} downloads`);
  }

  function renderFines() {
    byId('fineList', state.fines.map(f => `<tr>
      <td style="font-size:13px; color:#0f172a; font-weight:600;">${escapeHtml(f.reason || f.fineNumber)}</td>
      <td style="font-size:13px; color:#475569;">${money(f.amount || f.outstandingAmount)}</td>
      <td style="font-size:12.5px; color:#64748b;">${formatDate(f.dueDate || f.createdAt)}</td>
      <td><span style="font-size:12px; font-weight:700; background:${Number(f.outstandingAmount || 0) > 0 ? '#fff7ed' : '#f0fdf4'}; color:${Number(f.outstandingAmount || 0) > 0 ? '#c2410c' : '#16a34a'}; padding:4px 10px; border-radius:99px;">${escapeHtml(f.paymentStatus || f.fineStatus || '-')}</span></td>
    </tr>`).join('') || tableEmpty(4, 'No fine records found in the database.'));
    renderFineStats();
  }

  function renderNotifications() {
    const html = state.notifications.map(n => `<div style="display:flex; gap:14px; align-items:flex-start; padding:14px 0; border-bottom:1px solid #f1f5f9;">
      <div style="width:36px; height:36px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0;">!</div>
      <div style="flex:1;"><div style="font-size:13.5px; font-weight:700; color:#0f172a;">${escapeHtml(n.subject || n.notificationType)}</div><div style="font-size:12.5px; color:#64748b; margin-top:2px;">${escapeHtml(n.message || '')}</div></div>
      <div style="font-size:11.5px; color:#94a3b8; white-space:nowrap;">${formatDate(n.createdAt || n.sentTime)}</div>
    </div>`).join('');
    byId('notificationList', html || emptyBlock('No notifications found in the database.'));
  }

  function renderDashboardNotes() {
    const unread = state.notifications.filter(n => String(n.status) !== 'READ').slice(0, 3);
    byId('dashboardNotes', unread.map(n => `<div style="display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid #f1f5f9;"><div><div style="font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(n.subject || n.notificationType)}</div><div style="font-size:12px; color:#64748b;">${escapeHtml(n.message || '')}</div></div><span style="font-size:11.5px; color:#94a3b8;">${formatDate(n.createdAt)}</span></div>`).join('') || emptyBlock('No unread announcements.'));
  }

  function renderDueSoon() {
    const due = state.loans.filter(loan => isActiveLoan(loan) && daysUntil(loan.dueDate) >= 0 && daysUntil(loan.dueDate) <= 7);
    byId('dueSoonList', due.map(loan => `<div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #f1f5f9;"><div><div style="font-size:13.5px; font-weight:700; color:#0f172a;">${escapeHtml(loan.book?.title || loan.transactionNumber)}</div><div style="font-size:12.5px; color:#64748b;">Due ${formatDate(loan.dueDate)}</div></div><span style="font-size:12px; font-weight:700; background:#fff7ed; color:#c2410c; padding:4px 10px; border-radius:99px;">${daysUntil(loan.dueDate)} days</span></div>`).join('') || emptyBlock('No books due in the next seven days.'));
  }

  function renderRecentActivity() {
    const recent = [
      ...state.loans.map(loan => ({ type: 'Borrowed', title: loan.book?.title || loan.transactionNumber, at: loan.createdAt || loan.issueDate })),
      ...state.reservations.map(r => ({ type: 'Reserved', title: r.book?.title || r.reservationNumber, at: r.createdAt || r.reservationDate })),
      ...state.downloads.map(d => ({ type: 'Downloaded', title: d.title || d.id, at: d.at }))
    ].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0)).slice(0, 3);
    const card = [...document.querySelectorAll('.mem-card')].find(el => el.textContent.includes('Recent Activity'));
    const container = card?.querySelector('.mem-card-head + div');
    if (!container) return;
    container.innerHTML = recent.map(item => `<div class="mem-act-item"><div style="display:flex; align-items:center; gap:12px;"><div class="mem-act-icon" style="background:#eff6ff; color:#2563eb;">*</div><div style="font-size:13px; font-weight:600; color:#0f172a;">${escapeHtml(item.type)} "${item.title}"</div></div><div style="font-size:12px; color:#64748b;">${formatDate(item.at)}</div></div>`).join('') || emptyBlock('No recent database activity found.');
  }

  function renderProfile() {
    const profile = state.profile;
    if (!profile) {
      byId('profileSummary', emptyBlock('Profile not loaded from database.'));
      return;
    }
    
    const initials = (((profile.firstName || '').charAt(0) + (profile.lastName || '').charAt(0)).toUpperCase() || 'M');
    
    const html = `
      <div style="display: flex; gap: 40px; align-items: flex-start; margin-top: 16px;">
        <!-- Left Side: Profile Sidebar (Avatar & Main Info) -->
        <div style="width: 260px; display: flex; flex-direction: column; align-items: center; text-align: center; border-right: 1px solid #f1f5f9; padding-right: 40px; flex-shrink: 0;">
          <!-- Large Avatar -->
          <div style="width: 90px; height: 90px; border-radius: 50%; background: #eff6ff; color: #2563eb; font-size: 32px; font-weight: 700; display: grid; place-items: center; margin-bottom: 16px; border: 4px solid #dbeafe; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03);">
            ${initials}
          </div>
          
          <!-- User Name -->
          <h3 style="margin: 0; font-size: 18px; font-weight: 750; color: #0f172a; line-height: 1.3;">${escapeHtml(profile.fullName || (profile.firstName + ' ' + (profile.lastName || '')))}</h3>
          <span style="font-size: 13px; color: #64748b; margin-top: 4px; display: block;">Library Member</span>
          
          <!-- Status Pill -->
          <div style="margin-top: 12px;">
            <span class="ea-pill ${String(profile.status || '').toUpperCase() === 'ACTIVE' ? 'ok' : 'warn'}" style="font-weight: 700; text-transform: uppercase; font-size: 11px; padding: 4px 10px; border-radius: 999px;">
              ${escapeHtml(profile.status || '-')}
            </span>
          </div>
          
          <!-- Quick details divider -->
          <div style="width: 100%; border-top: 1px solid #f1f5f9; margin: 24px 0 0; padding-top: 24px; display: flex; flex-direction: column; gap: 16px; text-align: left;">
            <div>
              <span style="font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; display: block;">Membership No</span>
              <p style="margin: 4px 0 0; font-size: 13.5px; font-weight: 600; color: #334155; font-family: monospace; letter-spacing: -0.01em;">${escapeHtml(profile.membershipNumber || profile.memberCode || '-')}</p>
            </div>
            <div>
              <span style="font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; display: block;">Expiry Date</span>
              <p style="margin: 4px 0 0; font-size: 13.5px; font-weight: 600; color: #334155;">${formatDate(profile.membershipExpiryDate)}</p>
            </div>
          </div>
        </div>

        <!-- Right Side: Full Profile Details -->
        <div style="flex: 1; display: flex; flex-direction: column; gap: 24px;">
          <!-- Account Details -->
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; background: #ffffff;">
            <h4 style="margin: 0 0 16px; font-size: 13.5px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">Account Details</h4>
            <dl class="ea-info" style="gap: 0;">
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">First Name</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a;">${escapeHtml(profile.firstName || '-')}</dd>
              </div>
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">Last Name</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a;">${escapeHtml(profile.lastName || '-')}</dd>
              </div>
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">Department</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a;">${escapeHtml(profile.department || '-')}</dd>
              </div>
            </dl>
          </div>

          <!-- Contact Information -->
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; background: #ffffff;">
            <h4 style="margin: 0 0 16px; font-size: 13.5px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">Contact Information</h4>
            <dl class="ea-info" style="gap: 0;">
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">Email Address</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a; font-family: monospace;">${escapeHtml(profile.email || '-')}</dd>
              </div>
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">Phone Number</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a;">${escapeHtml(profile.phoneNumber || '-')}</dd>
              </div>
              <div style="display: grid; grid-template-columns: 150px 1fr; padding: 12px 0;">
                <dt style="font-size: 13px; font-weight: 600; color: #64748b; margin: 0;">Residential Address</dt>
                <dd style="margin: 0; font-size: 13.5px; font-weight: 600; color: #0f172a; line-height: 1.4;">${escapeHtml(profile.address || '-')}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    `;
    byId('profileSummary', html);
  }

  function renderSupportTickets() {
    const tickets = [...state.supportTickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const countLabel = tickets.length === 1 ? '1 ticket' : `${tickets.length} tickets`;
    byId('supportTicketCount', countLabel);
    byId('supportTicketList', tickets.map(ticket => {
      const ticketNumber = ticket.ticketNumber || ticket.ticketNo || ticket.id || 'Support ticket';
      const status = String(ticket.status || 'OPEN').replaceAll('_', ' ');
      const raisedBy = ticket.requesterName || ticket.raisedBy || ticket.requesterUsername || 'Member';
      const priority = ticket.priority ? ` · ${String(ticket.priority).toLowerCase()} priority` : '';
      const canEdit = String(ticket.status || 'OPEN') === 'OPEN' && ticket.id;
      return `
        <div style="border:1px solid #e2e8f0; border-radius:12px; padding:14px 16px; background:#ffffff; display:grid; gap:10px;">
          <div style="display:flex; justify-content:space-between; gap:12px; align-items:flex-start;">
            <div style="min-width:0;">
              <div style="font-size:11px; font-weight:800; color:#2563eb; text-transform:uppercase; letter-spacing:0.04em;">${escapeHtml(ticketNumber)}</div>
              <div style="font-size:14px; font-weight:750; color:#0f172a; margin-top:3px; overflow-wrap:anywhere;">${escapeHtml(ticket.subject)}</div>
              <div style="font-size:12px; color:#64748b; margin-top:3px;">${escapeHtml((ticket.category || 'General Library Inquiry') + priority)}</div>
            </div>
            <span style="background:#eff6ff; color:#1d4ed8; font-size:11px; font-weight:800; padding:4px 8px; border-radius:999px; white-space:nowrap; text-transform:capitalize;">${escapeHtml(status.toLowerCase())}</span>
          </div>
          <p style="margin:0; color:#475569; font-size:12.5px; line-height:1.45; overflow-wrap:anywhere;">${escapeHtml(ticket.description)}</p>
          <div style="display:flex; justify-content:space-between; gap:12px; color:#94a3b8; font-size:11.5px; border-top:1px solid #f1f5f9; padding-top:10px;">
            <span>Raised by ${escapeHtml(raisedBy)}</span>
            <span>${formatDate(ticket.createdAt)}</span>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:8px; border-top:1px solid #f8fafc; padding-top:10px;">
            <button type="button" data-support-ticket-view="${escapeAttr(ticket.id)}" style="height:32px; padding:0 12px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155; font-size:12px; font-weight:700; cursor:pointer;">View</button>
            <button type="button" data-support-ticket-edit="${escapeAttr(ticket.id)}" ${canEdit ? '' : 'disabled'} style="height:32px; padding:0 12px; border-radius:8px; border:1px solid ${canEdit ? '#bfdbfe' : '#e2e8f0'}; background:${canEdit ? '#eff6ff' : '#f8fafc'}; color:${canEdit ? '#2563eb' : '#94a3b8'}; font-size:12px; font-weight:700; cursor:${canEdit ? 'pointer' : 'not-allowed'};">Edit</button>
          </div>
        </div>
      `;
    }).join('') || `<div style="padding: 18px; border: 1px dashed #cbd5e1; border-radius: 12px; background: #f8fafc; color: #64748b; font-size: 13px; text-align:center;">No support tickets submitted yet.</div>`);
    document.querySelectorAll('[data-support-ticket-view]').forEach(btn => {
      btn.addEventListener('click', () => openSupportTicketDetails(btn.dataset.supportTicketView));
    });
    document.querySelectorAll('[data-support-ticket-edit]').forEach(btn => {
      btn.addEventListener('click', () => openEditSupportTicketModal(btn.dataset.supportTicketEdit));
    });
  }

  async function openSupportTicketDetails(id) {
    if (!id) return toast('Ticket ID is missing.', 'bad');
    try {
      const ticket = await LMS.request(`/support/tickets/${id}`);
      const ticketNumber = ticket.ticketNumber || ticket.id;
      byId('memberModalRoot', `
        <div class="ea-modal" style="display:flex; align-items:center; justify-content:center; position:fixed; inset:0; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); z-index:1000; padding:16px;">
          <div class="ea-modal-card" style="width:620px; max-width:100%; border-radius:18px; background:#ffffff; padding:28px; border:1px solid #e2e8f0; box-shadow:0 25px 50px -12px rgba(15,23,42,0.25);">
            <div class="ea-modal-head" style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:20px; border-bottom:1px solid #f1f5f9; padding-bottom:16px;">
              <div>
                <div style="font-size:11px; font-weight:800; color:#2563eb; text-transform:uppercase; letter-spacing:0.04em;">${escapeHtml(ticketNumber)}</div>
                <h2 style="font-size:19px; font-weight:750; color:#0f172a; margin:4px 0 0;">${escapeHtml(ticket.subject)}</h2>
              </div>
              <button class="ea-icon-btn" type="button" data-close-modal style="background:transparent; border:none; font-size:24px; color:#64748b; cursor:pointer; padding:4px; line-height:1;">&times;</button>
            </div>
            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:14px; margin-bottom:18px;">
              ${supportDetailItem('Category', ticket.category)}
              ${supportDetailItem('Status', String(ticket.status || '').replaceAll('_', ' '))}
              ${supportDetailItem('Priority', ticket.priority)}
              ${supportDetailItem('Assigned To', ticket.assignedTo || 'Digital Library Support')}
              ${supportDetailItem('Raised By', ticket.requesterName || ticket.requesterUsername || 'Member')}
              ${supportDetailItem('Created', formatDate(ticket.createdAt))}
            </div>
            <div style="border:1px solid #e2e8f0; border-radius:12px; padding:14px; background:#f8fafc;">
              <div style="font-size:12px; font-weight:800; color:#475569; margin-bottom:6px;">Description</div>
              <p style="margin:0; color:#334155; font-size:13.5px; line-height:1.55; overflow-wrap:anywhere;">${escapeHtml(ticket.description)}</p>
            </div>
            ${ticket.resolution ? `<div style="border:1px solid #bbf7d0; border-radius:12px; padding:14px; background:#f0fdf4; margin-top:14px;"><div style="font-size:12px; font-weight:800; color:#166534; margin-bottom:6px;">Resolution</div><p style="margin:0; color:#166534; font-size:13.5px; line-height:1.55;">${escapeHtml(ticket.resolution)}</p></div>` : ''}
          </div>
        </div>
      `);
      document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
    } catch (error) {
      toast(`Ticket not loaded: ${error.message}`, 'bad');
    }
  }

  function supportDetailItem(label, value) {
    return `<div style="border:1px solid #f1f5f9; border-radius:10px; padding:10px 12px;"><div style="font-size:11px; color:#64748b; font-weight:700; margin-bottom:3px;">${escapeHtml(label)}</div><div style="font-size:13px; color:#0f172a; font-weight:650; overflow-wrap:anywhere;">${escapeHtml(value || '-')}</div></div>`;
  }

  function openEditSupportTicketModal(id) {
    const ticket = state.supportTickets.find(item => String(item.id) === String(id));
    if (!ticket) return toast('Ticket not found in the current list.', 'bad');
    if (String(ticket.status || 'OPEN') !== 'OPEN') return toast('Only open tickets can be edited.', 'warn');
    const options = ['Circulation Issue / Book Renewal Error', 'Account Fine Discrepancy', 'Digital Assets / PDF Loading Error', 'Catalog Reservation Hold issue', 'General Library Inquiry'];
    byId('memberModalRoot', `
      <div class="ea-modal" style="display:flex; align-items:center; justify-content:center; position:fixed; inset:0; background:rgba(15,23,42,0.6); backdrop-filter:blur(4px); z-index:1000; padding:16px;">
        <form class="ea-modal-card" id="editSupportTicketForm" style="width:550px; max-width:100%; border-radius:20px; background:#ffffff; padding:32px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.15); border:1px solid #e2e8f0; display:flex; flex-direction:column;">
          <div class="ea-modal-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; border-bottom:1px solid #f1f5f9; padding-bottom:16px;">
            <h2 style="font-size:19px; font-weight:750; color:#0f172a; margin:0;">Edit Support Ticket</h2>
            <button class="ea-icon-btn" type="button" data-close-modal style="background:transparent; border:none; font-size:24px; color:#64748b; cursor:pointer; padding:4px; line-height:1;">&times;</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:20px; margin-bottom:28px;">
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Issue Category</label>
              <select name="category" style="width:100%; height:42px; border-radius:10px; border:1px solid #e2e8f0; padding:0 14px; font-size:13.5px; outline:none; background:#f8fafc; color:#0f172a; font-family:inherit;">
                ${options.map(option => `<option ${option === ticket.category ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Subject</label>
              <input name="subject" required value="${escapeAttr(ticket.subject || '')}" style="width:100%; height:42px; border-radius:10px; border:1px solid #e2e8f0; padding:0 14px; font-size:13.5px; outline:none; background:#f8fafc; color:#0f172a; font-family:inherit;">
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Issue Description</label>
              <textarea name="description" required style="width:100%; height:140px; border-radius:10px; border:1px solid #e2e8f0; padding:14px; font-size:13.5px; outline:none; resize:none; background:#f8fafc; color:#0f172a; font-family:inherit; line-height:1.5;">${escapeHtml(ticket.description || '')}</textarea>
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:12px; border-top:1px solid #f1f5f9; padding-top:24px;">
            <button class="btn btn-outline" type="button" data-close-modal style="padding:10px 20px; border-radius:10px; border:1px solid #e2e8f0; background:#ffffff; color:#475569; font-size:13.5px; font-weight:600; cursor:pointer; font-family:inherit;">Cancel</button>
            <button class="btn btn-primary" type="submit" style="padding:10px 22px; border-radius:10px; background:#2563eb; color:#ffffff; font-size:13.5px; font-weight:600; border:none; cursor:pointer; font-family:inherit; box-shadow:0 4px 12px rgba(37,99,235,0.15);">Save Changes</button>
          </div>
        </form>
      </div>
    `);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
    document.getElementById('editSupportTicketForm').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const submitButton = form.querySelector('[type="submit"]');
      const payload = {
        category: form.category.value.trim(),
        subject: form.subject.value.trim(),
        description: form.description.value.trim()
      };
      try {
        LMS.setBusy(submitButton, true, 'Saving...');
        const updated = await LMS.request(`/support/tickets/${id}/my`, { method: 'PATCH', body: JSON.stringify(payload) });
        state.supportTickets = state.supportTickets.map(item => String(item.id) === String(id) ? updated : item);
        writeLocal('lms.memberSupportTickets', state.supportTickets);
        renderSupportTickets();
        byId('memberModalRoot', '');
        toast(`Support ticket ${updated.ticketNumber || ''} updated.`, 'ok');
      } catch (error) {
        toast(`Ticket not updated: ${error.message}`, 'bad');
      } finally {
        LMS.setBusy(submitButton, false);
      }
    });
  }

  function openEditProfileModal() {
    const profile = state.profile;
    if (!profile) return toast('Profile not loaded from database.', 'warn');
    
    const modalHtml = `
      <div class="ea-modal" style="display: flex; align-items: center; justify-content: center; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 1000; padding: 16px;">
        <form class="ea-modal-card" id="modalProfileForm" style="width: 500px; max-width: 100%; border-radius: 16px; background: #ffffff; padding: 28px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); border: 1px solid #e2e8f0; display: flex; flex-direction: column;">
          <div class="ea-modal-head" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px;">
            <h2 style="font-size: 18px; font-weight: 750; color: #0f172a; margin: 0;">Edit Personal Profile</h2>
            <button class="ea-icon-btn" type="button" data-close-modal style="background: transparent; border: none; font-size: 24px; color: #64748b; cursor: pointer; padding: 4px; line-height: 1;">&times;</button>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
            <div>
              <label style="font-size:12.5px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">First Name</label>
              <input class="input" name="firstName" required value="${escapeHtml(profile.firstName || '')}" style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; outline: none; background: #ffffff;">
            </div>
            <div>
              <label style="font-size:12.5px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">Last Name</label>
              <input class="input" name="lastName" required value="${escapeHtml(profile.lastName || '')}" style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; outline: none; background: #ffffff;">
            </div>
            <div style="grid-column: span 2;">
              <label style="font-size:12.5px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">Email Address</label>
              <input class="input" name="email" type="email" required value="${escapeHtml(profile.email || '')}" style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; outline: none; background: #ffffff;">
            </div>
            <div style="grid-column: span 2;">
              <label style="font-size:12.5px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">Phone Number</label>
              <input class="input" name="phoneNumber" value="${escapeHtml(profile.phoneNumber || '')}" style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; outline: none; background: #ffffff;">
            </div>
            <div style="grid-column: span 2;">
              <label style="font-size:12.5px; font-weight:700; color:#334155; display:block; margin-bottom:6px;">Residential Address</label>
              <input class="input" name="address" value="${escapeHtml(profile.address || '')}" style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid #cbd5e1; padding: 0 12px; font-size: 13px; outline: none; background: #ffffff;">
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 12px; border-top: 1px solid #f1f5f9; padding-top: 20px;">
            <button class="btn btn-outline" type="button" data-close-modal style="padding: 8px 16px; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Cancel</button>
            <button class="btn btn-primary" type="submit" style="padding: 8px 18px; border-radius: 8px; background: #2563eb; color: #ffffff; font-size: 13px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);">Save Changes</button>
          </div>
        </form>
      </div>
    `;
    
    byId('memberModalRoot', modalHtml);
    
    // Wire modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
    
    // Wire submit handler
    document.getElementById('modalProfileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const payload = {
        ...state.profile,
        firstName: form.firstName.value.trim(),
        lastName: form.lastName.value.trim(),
        email: form.email.value.trim(),
        phoneNumber: form.phoneNumber.value.trim() || null,
        address: form.address.value.trim() || null
      };
      try {
        state.profile = await LMS.request('/members/me', { method: 'PUT', body: JSON.stringify(payload) });
        renderProfile();
        byId('memberModalRoot', ''); // Close modal
        toast('Profile updated successfully', 'ok');
      } catch (error) {
        toast(error.message, 'bad');
      }
    });
  }

  function openSupportTicketModal() {
    const modalHtml = `
      <div class="ea-modal" style="display: flex; align-items: center; justify-content: center; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 1000; padding: 16px;">
        <form class="ea-modal-card" id="supportTicketForm" style="width: 550px; max-width: 100%; border-radius: 20px; background: #ffffff; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 10px 20px -10px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0; display: flex; flex-direction: column;">
          <div class="ea-modal-head" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px;">
            <h2 style="font-size: 19px; font-weight: 750; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 10px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Submit Support Ticket
            </h2>
            <button class="ea-icon-btn" type="button" data-close-modal style="background: transparent; border: none; font-size: 24px; color: #64748b; cursor: pointer; padding: 4px; line-height: 1; transition: color 0.15s;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">&times;</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 20px; margin-bottom: 28px;">
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Issue Category</label>
              <select class="select" id="supportCategory" style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; cursor: pointer; transition: all 0.2s; font-family: inherit;"
                      onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                      onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
                <option>Circulation Issue / Book Renewal Error</option>
                <option>Account Fine Discrepancy</option>
                <option>Digital Assets / PDF Loading Error</option>
                <option>Catalog Reservation Hold issue</option>
                <option>General Library Inquiry</option>
              </select>
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Subject</label>
              <input class="input" id="supportSubject" required placeholder="Brief summary of the issue" style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; transition: all 0.2s; font-family: inherit;"
                     onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                     onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Issue Description</label>
              <textarea class="input" id="supportDescription" required placeholder="Provide details, error codes, book titles, or copy barcodes..." style="width: 100%; height: 140px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 14px; font-size: 13.5px; outline: none; resize: none; background: #f8fafc; color: #0f172a; transition: all 0.2s; font-family: inherit; line-height: 1.5;"
                        onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                        onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';"></textarea>
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 12px; border-top: 1px solid #f1f5f9; padding-top: 24px;">
            <button class="btn btn-outline" type="button" data-close-modal style="padding: 10px 20px; border-radius: 10px; border: 1px solid #e2e8f0; background: #ffffff; color: #475569; font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: inherit;"
                    onmouseover="this.style.backgroundColor='#f8fafc'; this.style.borderColor='#cbd5e1';"
                    onmouseout="this.style.backgroundColor='#ffffff'; this.style.borderColor='#e2e8f0';">Cancel</button>
            <button class="btn btn-primary" type="submit" style="padding: 10px 22px; border-radius: 10px; background: #2563eb; color: #ffffff; font-size: 13.5px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; font-family: inherit; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);"
                    onmouseover="this.style.backgroundColor='#1d4ed8'; this.style.boxShadow='0 4px 14px rgba(37, 99, 235, 0.3)';"
                    onmouseout="this.style.backgroundColor='#2563eb'; this.style.boxShadow='0 4px 12px rgba(37, 99, 235, 0.15)';">Submit Ticket</button>
          </div>
        </form>
      </div>
    `;
    
    byId('memberModalRoot', modalHtml);
    
    // Wire modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
    
    // Wire submit handler
    document.getElementById('supportTicketForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const submitButton = form.querySelector('[type="submit"]');
      const payload = {
        category: document.getElementById('supportCategory')?.value || 'General Library Inquiry',
        subject: document.getElementById('supportSubject')?.value.trim() || 'Support request',
        description: document.getElementById('supportDescription')?.value.trim() || '',
        priority: 'MEDIUM'
      };
      try {
        LMS.setBusy(submitButton, true, 'Submitting...');
        const ticket = await LMS.request('/support/tickets', { method: 'POST', body: JSON.stringify(payload) });
        state.supportTickets.unshift(ticket);
        writeLocal('lms.memberSupportTickets', state.supportTickets);
        renderSupportTickets();
        byId('memberModalRoot', '');
        toast(`Support ticket ${ticket.ticketNumber || 'submitted'} successfully.`, 'ok');
        loadSupportTickets();
      } catch (error) {
        toast(`Support ticket not submitted: ${error.message}`, 'bad');
      } finally {
        LMS.setBusy(submitButton, false);
      }
    });
  }

  function openAdvancedSearchModal(defaultFormat = '') {
    const modalHtml = `
      <div class="ea-modal" style="display: flex; align-items: center; justify-content: center; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 1000; padding: 16px;">
        <form class="ea-modal-card" id="advSearchForm" style="width: 520px; max-width: 100%; border-radius: 20px; background: #ffffff; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 10px 20px -10px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0; display: flex; flex-direction: column;">
          <div class="ea-modal-head" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px;">
            <h2 style="font-size: 19px; font-weight: 750; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 10px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Advanced Search
            </h2>
            <button class="ea-icon-btn" type="button" data-close-modal style="background: transparent; border: none; font-size: 24px; color: #64748b; cursor: pointer; padding: 4px; line-height: 1; transition: color 0.15s;" onmouseover="this.style.color='#0f172a'" onmouseout="this.style.color='#64748b'">&times;</button>
          </div>
          <div style="display: flex; flex-direction: column; gap: 20px; margin-bottom: 28px;">
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Keywords / Query</label>
              <input class="input" name="query" placeholder="Search by title, author, description..." style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; transition: all 0.2s; font-family: inherit;"
                     onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                     onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div>
                <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Format</label>
                <select class="select" name="bookFormat" style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; cursor: pointer; font-family: inherit;"
                        onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                        onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
                  <option value="" ${defaultFormat === '' ? 'selected' : ''}>Any Format</option>
                  <option value="BOOK" ${defaultFormat === 'BOOK' ? 'selected' : ''}>Physical Book</option>
                  <option value="DIGITAL" ${defaultFormat === 'DIGITAL' ? 'selected' : ''}>Digital Asset</option>
                </select>
              </div>
              <div>
                <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Language</label>
                <select class="select" name="language" style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; cursor: pointer; font-family: inherit;"
                        onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                        onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
                  <option value="">Any Language</option>
                  <option value="ENGLISH">English</option>
                  <option value="HINDI">Hindi</option>
                  <option value="TELUGU">Telugu</option>
                </select>
              </div>
            </div>
            <div>
              <label style="font-size:13px; font-weight:600; color:#475569; display:block; margin-bottom:6px;">Publication Year</label>
              <input class="input" type="number" name="publicationYear" placeholder="e.g. 2024" style="width: 100%; height: 42px; border-radius: 10px; border: 1px solid #e2e8f0; padding: 0 14px; font-size: 13.5px; outline: none; background: #f8fafc; color: #0f172a; transition: all 0.2s; font-family: inherit;"
                     onfocus="this.style.borderColor='#3b82f6'; this.style.backgroundColor='#ffffff'; this.style.boxShadow='0 0 0 4px rgba(59, 130, 246, 0.1)';"
                     onblur="this.style.borderColor='#e2e8f0'; this.style.backgroundColor='#f8fafc'; this.style.boxShadow='none';">
            </div>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 12px; border-top: 1px solid #f1f5f9; padding-top: 24px;">
            <button class="btn btn-outline" type="button" data-close-modal style="padding: 10px 20px; border-radius: 10px; border: 1px solid #e2e8f0; background: #ffffff; color: #475569; font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: inherit;"
                    onmouseover="this.style.backgroundColor='#f8fafc'; this.style.borderColor='#cbd5e1';"
                    onmouseout="this.style.backgroundColor='#ffffff'; this.style.borderColor='#e2e8f0';">Cancel</button>
            <button class="btn btn-primary" type="submit" style="padding: 10px 22px; border-radius: 10px; background: #2563eb; color: #ffffff; font-size: 13.5px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; font-family: inherit; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);"
                    onmouseover="this.style.backgroundColor='#1d4ed8'; this.style.boxShadow='0 4px 14px rgba(37, 99, 235, 0.3)';"
                    onmouseout="this.style.backgroundColor='#2563eb'; this.style.boxShadow='0 4px 12px rgba(37, 99, 235, 0.15)';">Search</button>
          </div>
        </form>
      </div>
    `;
    
    byId('memberModalRoot', modalHtml);
    
    // Wire close buttons
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
    
    // Wire submit handler
    document.getElementById('advSearchForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const params = new URLSearchParams();
      
      const query = form.query.value.trim();
      const bookFormat = form.bookFormat.value;
      const language = form.language.value;
      const pubYear = form.publicationYear.value.trim();
      
      if (query) params.append('query', query);
      if (bookFormat) params.append('bookFormat', bookFormat);
      if (language) params.append('language', language);
      if (pubYear) params.append('publicationYear', pubYear);
      
      try {
        setStatus('Searching catalog books with advanced parameters...');
        const res = await LMS.request(`/books?${params.toString()}`);
        state.books = pageContent(res);
        renderBooks();
        updateCatalogFilterCounts();
        byId('memberModalRoot', ''); // Close modal
        toast('Advanced search complete', 'ok');
      } catch (error) {
        toast(error.message, 'bad');
      } finally {
        setStatus('Ready');
      }
    });
  }

  async function showBook(id) {
    try {
      const book = await LMS.request(`/books/${id}`);
      showJson('Book Details', book);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function addWishlist(id) {
    const book = state.books.find(item => item.id === id);
    if (!book) return;
    if (!state.wishlist.some(item => item.id === id)) {
      state.wishlist.unshift({ id, title: book.title, savedAt: new Date().toISOString() });
      writeLocal('lms.memberWishlist', state.wishlist);
    }
    renderWishlist();
    renderDashboardStats();
    toast('Saved locally. Backend wishlist endpoint is not implemented.', 'warn');
  }

  async function cancelReservation(id) {
    try {
      await LMS.request(`/reservations/${id}/cancel`, { method: 'PATCH', body: '{}' });
      toast('Reservation cancelled', 'ok');
      loadReservations();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function digitalAction(action, id) {
    if (!memberId()) return toast('Member profile is not loaded.', 'warn');
    try {
      const asset = state.digital.find(item => item.id === id);
      const params = new URLSearchParams({ memberId: memberId(), device: 'Member Portal' });
      const data = await LMS.request(`/digital-assets/${id}/${action}?${params}`, { method: action === 'preview' ? 'GET' : 'POST', body: action === 'preview' ? undefined : '{}' });
      if (action === 'download') {
        state.downloads.unshift({ id, title: asset?.title || id, action, at: new Date().toISOString() });
        state.downloads = state.downloads.slice(0, 50);
        writeLocal('lms.memberDownloads', state.downloads);
        renderDownloads();
        renderDashboardStats();
      }
      showJson(`${titleCase(action)} Access`, data);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function markAllRead() {
    const unread = state.notifications.filter(n => String(n.status) !== 'READ');
    await Promise.allSettled(unread.map(n => LMS.request(`/notifications/${n.id}/read`, { method: 'PATCH', body: '{}' })));
    await loadNotifications();
  }

  function clearSampleData() {
    ['bookRows', 'digitalRows', 'loanList', 'reservationList', 'historyList', 'downloadList', 'fineList'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = tableEmpty(el.closest('table')?.querySelectorAll('th').length || 1, 'Loading live database records...');
    });
    byId('wishlistList', emptyBlock('Loading live database records...'));
    byId('profileSummary', emptyBlock('Loading live database profile...'));
    byId('notificationList', emptyBlock('Loading live database records...'));
    byId('dashboardNotes', emptyBlock('Loading live database records...'));
    byId('dueSoonList', emptyBlock('Loading live database records...'));
    clearRecentActivity();
    const collections = document.querySelector('.dig-collections-grid');
    if (collections) collections.innerHTML = emptyBlock('Loading live database collections...');
  }

  function clearRecentActivity() {
    const card = [...document.querySelectorAll('.mem-card')].find(el => el.textContent.includes('Recent Activity'));
    const container = card?.querySelector('.mem-card-head + div');
    if (container) container.innerHTML = emptyBlock('Loading live database activity...');
  }

  function showHydratedMemberUi() {
    document.documentElement.classList.remove('member-hydrating');
  }

  function setUserName(name) {
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = name);
    const initials = name.split(/[ @.]+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'M';
    const avatar = [...document.querySelectorAll('div')].find(el => el.textContent.trim() === 'KY');
    if (avatar) avatar.textContent = initials;
  }

  function setStat(label, value) {
    const card = [...document.querySelectorAll('[data-mem-section="dashboard"] .mem-stat-card')].find(el => el.textContent.includes(label));
    const val = card?.querySelector('.mem-stat-val');
    if (val) val.textContent = value;
  }

  function setSectionStat(section, label, value) {
    const card = [...document.querySelectorAll(`[data-mem-section="${section}"] .mem-stat-card`)].find(el => el.textContent.includes(label));
    const val = card?.querySelector('.mem-stat-val');
    if (val) val.textContent = value;
  }

  function section(name) {
    return document.querySelector(`[data-mem-section="${name}"]`);
  }

  function setHeaderCount(sectionName, value) {
    const span = section(sectionName)?.querySelector('.sa-card-head span');
    if (span) span.textContent = value;
  }

  function updateCatalogFilterCounts() {
    const root = section('catalog');
    if (!root) return;
    const available = state.books.filter(book => String(book.availabilityStatus).includes('AVAILABLE')).length;
    const checkedOut = Math.max(0, state.books.length - available);
    const formatCounts = countBy(state.books, book => String(book.bookFormat || 'Books'));
    const replacements = new Map([
      ['Books', state.books.length],
      ['eBooks', formatCounts.DIGITAL || state.digital.filter(asset => String(asset.assetType) === 'EBOOK').length],
      ['Journals', state.digital.filter(asset => String(asset.assetType) === 'JOURNAL').length],
      ['Research Papers', state.digital.filter(asset => String(asset.assetType) === 'RESEARCH_PAPER').length],
      ['Available', available],
      ['Checked Out', checkedOut]
    ]);
    root.querySelectorAll('.cat-checkbox-item span').forEach(span => {
      const base = span.textContent.replace(/\s*\([^)]*\)/, '').trim();
      if (replacements.has(base)) span.textContent = `${base} (${replacements.get(base)})`;
    });
  }

  function setReadingProgress(readCount) {
    const progress = [...document.querySelectorAll('.mem-card')].find(el => el.textContent.includes('Reading Progress'));
    const goal = progress?.querySelector('.mem-progress-left span[style*="font-weight:700"]');
    const fill = progress?.querySelector('.mem-bar-fill');
    if (goal) goal.textContent = `${readCount} / 10 books`;
    if (fill) fill.style.width = `${Math.min(100, readCount * 10)}%`;
  }

  function renderNotificationBadge() {
    const unread = state.notifications.filter(n => String(n.status) !== 'READ').length;
    const badge = document.querySelector('#memberNotify span');
    if (badge) badge.textContent = unread;
  }

  function fillProfileForm() {
    const profile = state.profile;
    if (!profile) return;
    const values = {
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      email: profile.email || '',
      phoneNumber: profile.phoneNumber || '',
      address: profile.address || ''
    };
    Object.entries(values).forEach(([name, value]) => {
      document.querySelectorAll(`[name="${name}"], #${name}`).forEach(input => {
        if ('value' in input) input.value = value;
      });
    });
  }

  function memberId() {
    return document.getElementById('memberIdInput')?.value?.trim();
  }

  function byId(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function renderTableEmpty(id, cols, message) {
    byId(id, tableEmpty(cols, message));
  }

  function tableEmpty(cols, message) {
    return `<tr><td colspan="${cols}" style="text-align:center; padding:34px 12px; color:#64748b; font-size:13px;">${escapeHtml(message)}</td></tr>`;
  }

  function emptyBlock(message) {
    return `<div style="text-align:center; padding:34px 12px; color:#64748b; font-size:13px;">${escapeHtml(message)}</div>`;
  }

  function pageContent(data) {
    return data?.content || data?.items || (Array.isArray(data) ? data : []);
  }

  function isActiveLoan(loan) {
    return ['ISSUED', 'RENEWED', 'OVERDUE'].includes(String(loan.transactionStatus));
  }

  function loanStatus(loan) {
    if (String(loan.transactionStatus) === 'RETURNED' || loan.returnDate) return { label: 'Returned', detail: 'Returned', color: '#64748b', bg: '#f1f5f9' };
    const days = daysUntil(loan.dueDate);
    if (days < 0 || String(loan.transactionStatus) === 'OVERDUE') return { label: 'Overdue', detail: `${Math.abs(days)} days overdue`, color: '#dc2626', bg: '#fef2f2' };
    if (days <= 7) return { label: 'Due Soon', detail: `${days} days left`, color: '#c2410c', bg: '#fff7ed' };
    return { label: loan.transactionStatus || 'Issued', detail: `${days} days left`, color: '#16a34a', bg: '#f0fdf4' };
  }

  function countBy(items, fn) {
    return items.reduce((acc, item) => {
      const key = fn(item);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }

  function inCurrentMonth(item) {
    const date = new Date(item.at || item.createdAt || 0);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }

  function inCurrentMonthByReturn(loan) {
    return inCurrentMonth({ at: loan.returnDate });
  }

  function durationDays(from, to) {
    if (!from || !to) return 0;
    return Math.max(0, Math.ceil((new Date(to) - new Date(from)) / 86400000));
  }

  function daysUntil(date) {
    return date ? Math.ceil((new Date(date) - new Date()) / 86400000) : 999;
  }

  function formatDate(date) {
    if (!date) return '-';
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date));
  }

  function money(value) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value || 0));
  }

  function shortTitle(value) {
    return String(value || '').split(/\s+/).slice(0, 2).join(' ') || 'Item';
  }

  function titleCase(value) {
    return String(value || '').replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function showJson(title, data) {
    byId('memberModalRoot', `<div class="ea-modal"><div class="ea-modal-card"><div class="ea-modal-head"><h2>${escapeHtml(title)}</h2><button class="ea-icon-btn" data-close-modal>x</button></div><pre class="ea-hint">${escapeHtml(JSON.stringify(data, null, 2))}</pre></div></div>`);
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => byId('memberModalRoot', '')));
  }

  function setStatus(message) {
    const el = document.getElementById('footerStatus');
    if (el) el.textContent = message;
  }

  function toast(message, toneName = '') {
    const host = document.getElementById('memberToasts');
    if (!host) return;
    const node = document.createElement('div');
    node.className = `ea-toast ${toneName}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function readLocal(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) { return []; }
  }

  function writeLocal(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, '&#096;');
  }
})();
