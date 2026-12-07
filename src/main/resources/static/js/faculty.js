(function () {
  const state = { books: [], loans: [], reservations: [], digital: [], fines: [], notifications: [] };
  const user = LMS.currentUser();

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.fullName || user?.username || 'Faculty');
    document.getElementById('memberIdInput').value = localStorage.getItem('lms.facultyMemberId') || user?.memberId || user?.id || '';
    renderProfile();
    wireNavigation();
    wireActions();
    renderKpis();
  });

  function wireNavigation() {
    document.getElementById('facultyMenu')?.addEventListener('click', () => document.getElementById('facultySidebar')?.classList.toggle('is-open'));
    document.querySelectorAll('[data-section-link], [data-section-jump]').forEach(link => link.addEventListener('click', event => {
      const key = link.dataset.sectionLink || link.dataset.sectionJump;
      const target = key === 'dashboard' ? document.querySelector('.ea-hero') : document.querySelector(`[data-section="${key}"]`);
      if (!target) return;
      event.preventDefault();
      document.querySelectorAll('[data-section-link]').forEach(item => item.classList.toggle('active', item.dataset.sectionLink === key));
      document.getElementById('breadcrumbSection').textContent = titleCase(key);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('quickSearch')?.focus();
      }
    });
  }

  function wireActions() {
    document.getElementById('saveMemberId')?.addEventListener('click', () => {
      localStorage.setItem('lms.facultyMemberId', memberId());
      toast('Member ID saved', 'ok');
      loadPersonal();
    });
    document.getElementById('refreshFaculty')?.addEventListener('click', loadPersonal);
    document.getElementById('searchBooks')?.addEventListener('click', loadBooks);
    document.getElementById('bookQuery')?.addEventListener('keydown', e => { if (e.key === 'Enter') loadBooks(); });
    document.getElementById('quickSearch')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        document.getElementById('bookQuery').value = e.currentTarget.value;
        document.getElementById('digitalQuery').value = e.currentTarget.value;
        loadBooks();
        loadDigital();
      }
    });
    document.getElementById('loadLoans')?.addEventListener('click', loadLoans);
    document.getElementById('loadReservations')?.addEventListener('click', loadReservations);
    document.getElementById('reservationForm')?.addEventListener('submit', createReservation);
    document.getElementById('searchDigital')?.addEventListener('click', loadDigital);
    document.getElementById('loadFines')?.addEventListener('click', loadFines);
    document.getElementById('loadNotifications')?.addEventListener('click', loadNotifications);
    document.getElementById('facultyNotify')?.addEventListener('click', () => document.querySelector('[data-section="notifications"]')?.scrollIntoView({ behavior: 'smooth' }));
  }

  function memberId() {
    return document.getElementById('memberIdInput').value.trim();
  }

  async function loadPersonal() {
    if (!memberId()) return toast('Enter the member ID linked to this faculty account.', 'warn');
    await Promise.allSettled([loadLoans(), loadReservations(), loadFines(), loadNotifications()]);
    renderKpis();
  }

  async function loadBooks() {
    const params = new URLSearchParams({ page: 0, size: 20, sortBy: 'title', direction: 'ASC' });
    const query = document.getElementById('bookQuery').value.trim();
    const format = document.getElementById('bookFormat').value;
    if (query) params.set('query', query);
    if (format) params.set('bookFormat', format);
    try {
      setStatus('Loading catalog');
      const data = await LMS.request(`/books?${params}`);
      state.books = data.content || [];
      renderBooks();
      renderKpis();
      setStatus(`${data.totalElements ?? state.books.length} books loaded`);
    } catch (error) {
      document.getElementById('bookRows').innerHTML = `<tr><td colspan="5" class="ea-empty-inline">${escapeHtml(error.message)}</td></tr>`;
      toast(error.message, 'bad');
    }
  }

  function renderBooks() {
    document.getElementById('bookRows').innerHTML = state.books.length ? state.books.map(book => `<tr><td><strong>${escapeHtml(book.title)}</strong><p>${escapeHtml(book.isbn13 || book.isbn10 || book.code || '')}</p></td><td>${escapeHtml(book.bookFormat)}</td><td><span class="ea-status ${book.availabilityStatus === 'AVAILABLE' ? 'ok' : 'warn'}">${escapeHtml(book.availabilityStatus || book.status)}</span></td><td>${escapeHtml(book.shelfLocation || '')}</td><td><div class="ea-row-actions"><button class="ea-btn tiny" data-book-view="${book.id}">Details</button><button class="ea-btn tiny" data-book-reserve="${book.id}">Reserve</button></div></td></tr>`).join('') : '<tr><td colspan="5" class="ea-empty-inline">No catalog records found.</td></tr>';
    document.querySelectorAll('[data-book-view]').forEach(btn => btn.addEventListener('click', () => viewBook(btn.dataset.bookView)));
    document.querySelectorAll('[data-book-reserve]').forEach(btn => btn.addEventListener('click', () => reserveBook(btn.dataset.bookReserve)));
  }

  async function viewBook(id) {
    try { showJson('Book Details', await LMS.request(`/books/${id}`)); } catch (error) { toast(error.message, 'bad'); }
  }

  async function reserveBook(bookId) {
    if (!memberId()) return toast('Enter member ID before reserving.', 'warn');
    try {
      await LMS.request('/reservations', { method: 'POST', body: JSON.stringify({ memberId: memberId(), bookId, priority: 'NORMAL', remarks: 'Faculty portal reservation' }) });
      toast('Reservation created', 'ok');
      loadReservations();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function createReservation(event) {
    event.preventDefault();
    if (!memberId()) return toast('Enter member ID before reserving.', 'warn');
    const form = event.currentTarget;
    try {
      await LMS.request('/reservations', { method: 'POST', body: JSON.stringify({ memberId: memberId(), bookId: form.bookId.value.trim(), priority: form.priority.value, remarks: form.remarks.value.trim() || null }) });
      form.reset();
      toast('Reservation created', 'ok');
      loadReservations();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function loadLoans() {
    if (!memberId()) return;
    try {
      state.loans = await LMS.request(`/circulation/member/${memberId()}`);
      renderLoans();
      renderKpis();
    } catch (error) { toast(error.message, 'bad'); }
  }

  function renderLoans() {
    document.getElementById('loanList').innerHTML = state.loans.length ? state.loans.map(loan => `<div class="task"><div><strong>${escapeHtml(loan.book?.title || loan.transactionNumber)}</strong><p>Due ${escapeHtml(loan.dueDate || '')} · Renewals ${loan.renewCount}/${loan.maximumRenewLimit}</p></div><span class="ea-status ${loan.transactionStatus === 'ISSUED' ? 'blue' : 'ok'}">${escapeHtml(loan.transactionStatus)}</span></div>`).join('') : '<div class="ea-empty-inline">No borrowed books found.</div>';
  }

  async function loadReservations() {
    if (!memberId()) return;
    try {
      state.reservations = await LMS.request(`/reservations/member/${memberId()}`);
      renderReservations();
      renderKpis();
    } catch (error) { toast(error.message, 'bad'); }
  }

  function renderReservations() {
    document.getElementById('reservationList').innerHTML = state.reservations.length ? state.reservations.map(r => `<div class="task"><div><strong>${escapeHtml(r.book?.title || r.reservationNumber)}</strong><p>Queue ${r.queuePosition} · expires ${escapeHtml(r.reservationExpiryDate || '')}</p></div><span class="ea-status ${r.status === 'ACTIVE' || r.status === 'ALLOCATED' ? 'blue' : 'ok'}">${escapeHtml(r.status)}</span><button class="ea-btn tiny" data-cancel-reservation="${r.id}">Cancel</button></div>`).join('') : '<div class="ea-empty-inline">No reservations found.</div>';
    document.querySelectorAll('[data-cancel-reservation]').forEach(btn => btn.addEventListener('click', () => cancelReservation(btn.dataset.cancelReservation)));
  }

  async function cancelReservation(id) {
    try {
      await LMS.request(`/reservations/${id}/cancel`, { method: 'PATCH', body: '{}' });
      toast('Reservation cancelled', 'ok');
      loadReservations();
    } catch (error) { toast(error.message, 'bad'); }
  }

  async function loadDigital() {
    const params = new URLSearchParams({ page: 0, size: 20 });
    const query = document.getElementById('digitalQuery').value.trim();
    const type = document.getElementById('digitalType').value;
    if (query) params.set('query', query);
    if (type) params.set('assetType', type);
    try {
      const data = await LMS.request(`/digital-assets?${params}`);
      state.digital = data.content || [];
      renderDigital();
      renderDigitalSlices();
      renderKpis();
    } catch (error) {
      document.getElementById('digitalRows').innerHTML = `<tr><td colspan="5" class="ea-empty-inline">${escapeHtml(error.message)}</td></tr>`;
      toast(error.message, 'bad');
    }
  }

  function renderDigital() {
    document.getElementById('digitalRows').innerHTML = state.digital.length ? state.digital.map(asset => `<tr><td><strong>${escapeHtml(asset.title)}</strong><p>${escapeHtml(asset.assetCode || asset.isbn || asset.id)}</p></td><td>${escapeHtml(asset.assetType)}</td><td>${escapeHtml(asset.fileFormat)}</td><td>${escapeHtml(asset.visibility)}</td><td><div class="ea-row-actions"><button class="ea-btn tiny" data-digital-action="preview" data-id="${asset.id}">Preview</button><button class="ea-btn tiny" data-digital-action="download" data-id="${asset.id}">Download</button><button class="ea-btn tiny" data-digital-action="borrow" data-id="${asset.id}">Borrow</button></div></td></tr>`).join('') : '<tr><td colspan="5" class="ea-empty-inline">No digital resources found.</td></tr>';
    document.querySelectorAll('[data-digital-action]').forEach(btn => btn.addEventListener('click', () => digitalAction(btn.dataset.digitalAction, btn.dataset.id)));
  }

  async function digitalAction(action, id) {
    if (!memberId()) return toast('Enter member ID before using digital access.', 'warn');
    try {
      const params = new URLSearchParams({ memberId: memberId(), device: 'Faculty Portal' });
      const method = action === 'preview' ? 'GET' : 'POST';
      const data = await LMS.request(`/digital-assets/${id}/${action}?${params}`, { method, body: method === 'POST' ? '{}' : undefined });
      showJson(`${titleCase(action)} Access`, data);
    } catch (error) { toast(error.message, 'bad'); }
  }

  function renderDigitalSlices() {
    renderMini('paperList', state.digital.filter(a => a.assetType === 'RESEARCH_PAPER'));
    renderMini('journalList', state.digital.filter(a => a.assetType === 'JOURNAL' || a.assetType === 'MAGAZINE'));
  }

  async function loadFines() {
    if (!memberId()) return;
    try {
      state.fines = await LMS.request(`/fines/member/${memberId()}`);
      document.getElementById('fineList').innerHTML = state.fines.length ? state.fines.map(f => `<div class="task"><div><strong>${escapeHtml(f.fineNumber)}</strong><p>${escapeHtml(f.reason)} · outstanding ${money(f.outstandingAmount)}</p></div><span class="ea-status ${Number(f.outstandingAmount || 0) > 0 ? 'warn' : 'ok'}">${escapeHtml(f.paymentStatus)}</span></div>`).join('') : '<div class="ea-empty-inline">No fines found.</div>';
      renderKpis();
    } catch (error) { toast(error.message, 'bad'); }
  }

  async function loadNotifications() {
    if (!memberId()) return;
    try {
      state.notifications = await LMS.request(`/notifications/member/${memberId()}`);
      document.getElementById('notificationList').innerHTML = state.notifications.length ? state.notifications.map(n => `<div class="task"><div><strong>${escapeHtml(n.subject)}</strong><p>${escapeHtml(n.message || n.notificationType)}</p></div><span class="ea-status ${n.status === 'READ' ? 'ok' : 'blue'}">${escapeHtml(n.status)}</span><button class="ea-btn tiny" data-read-note="${n.id}">Read</button></div>`).join('') : '<div class="ea-empty-inline">No notifications found.</div>';
      document.querySelectorAll('[data-read-note]').forEach(btn => btn.addEventListener('click', () => markRead(btn.dataset.readNote)));
      renderKpis();
    } catch (error) { toast(error.message, 'bad'); }
  }

  async function markRead(id) {
    try {
      await LMS.request(`/notifications/${id}/read`, { method: 'PATCH', body: '{}' });
      loadNotifications();
    } catch (error) { toast(error.message, 'bad'); }
  }

  function renderKpis() {
    const activeLoans = state.loans.filter(l => l.transactionStatus === 'ISSUED' || l.transactionStatus === 'RENEWED').length;
    const overdue = state.loans.filter(l => l.dueDate && new Date(l.dueDate) < new Date() && !l.returnDate).length;
    const outstanding = state.fines.reduce((sum, f) => sum + Number(f.outstandingAmount || 0), 0);
    const kpis = [['Borrowed books', activeLoans], ['Due soon', state.loans.filter(l => daysUntil(l.dueDate) <= 7 && daysUntil(l.dueDate) >= 0).length], ['Reservations', state.reservations.length], ['Overdue books', overdue], ['Digital resources', state.digital.length], ['Research papers', state.digital.filter(a => a.assetType === 'RESEARCH_PAPER').length], ['Unread notices', state.notifications.filter(n => n.status !== 'READ').length], ['Fine summary', money(outstanding)]];
    document.getElementById('facultyKpis').innerHTML = kpis.map(([label, value]) => `<article class="ea-kpi"><span>${label}</span><strong>${escapeHtml(value)}</strong></article>`).join('');
  }

  function renderMini(id, items) {
    document.getElementById(id).innerHTML = items.length ? items.slice(0, 5).map(a => `<div class="task"><div><strong>${escapeHtml(a.title)}</strong><p>${escapeHtml(a.fileFormat)} · ${escapeHtml(a.visibility)}</p></div><span class="ea-status blue">${escapeHtml(a.assetType)}</span></div>`).join('') : '<div class="ea-empty-inline">No loaded resources.</div>';
  }

  function renderProfile() {
    document.getElementById('profileSummary').innerHTML = `<div class="task"><div><strong>${escapeHtml(user?.fullName || user?.username || 'Faculty')}</strong><p>${escapeHtml(user?.email || 'No email in session')}</p></div><span class="ea-status blue">Faculty session</span></div><div class="task"><div><strong>Password</strong><p>Use OTP reset from login.</p></div><span class="ea-status ok">Available</span></div>`;
  }

  function showJson(title, data) {
    document.getElementById('facultyModalRoot').innerHTML = `<div class="ea-modal"><div class="ea-modal-card"><div class="ea-modal-head"><h2>${escapeHtml(title)}</h2><button class="ea-icon-btn" data-close-modal>×</button></div><pre class="ea-hint">${escapeHtml(JSON.stringify(data, null, 2))}</pre></div></div>`;
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => document.getElementById('facultyModalRoot').innerHTML = ''));
  }

  function daysUntil(date) { return date ? Math.ceil((new Date(date) - new Date()) / 86400000) : 999; }
  function setStatus(message) { document.getElementById('footerStatus').textContent = message; }
  function money(value) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value || 0)); }
  function titleCase(value) { return value.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()); }
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])); }
  function debounce(fn, wait) { let h; return () => { clearTimeout(h); h = setTimeout(fn, wait); }; }
  function toast(message, toneName = '') { const node = document.createElement('div'); node.className = `ea-toast ${toneName}`; node.textContent = message; document.getElementById('facultyToasts').appendChild(node); setTimeout(() => node.remove(), 4200); }
})();
