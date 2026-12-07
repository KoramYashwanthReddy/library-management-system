(function () {
  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.rolePage === 'SUPER_ADMIN' || document.body.classList.contains('sa-body')) return;
    wireEaShellSupport();
    wireSystemAdminSupport();
    wireMemberSupport();
    wirePortalShellSupport();
  });

  function wireEaShellSupport() {
    const nav = document.querySelector('.ea-sidebar .ea-nav');
    const workspace = document.querySelector('.ea-workspace');
    if (!nav || !workspace) return;
    // If the page already has inline support section and nav item (e.g. digital-librarian.html), skip injection
    const existingSection = workspace.querySelector('[data-section="support"]');
    const existingNavItem = nav.querySelector('[data-section-link="support"]');
    if (existingSection && existingNavItem) {
      if (document.body.hasAttribute('data-digital-librarian')) return;
      // Just wire the form and refresh widgets for the existing inline section
      wireForm(workspace.querySelector('[data-support-ticket-form]'), toast);
      const refreshBtn = workspace.querySelector('[data-support-refresh]');
      if (refreshBtn) refreshBtn.addEventListener('click', refreshSupportWidgets);
      return;
    }
    if (existingNavItem) return;
    nav.insertAdjacentHTML('beforeend', '<a class="ea-nav-item" href="#support" data-section-link="support"><span>SP</span><strong>Support</strong></a>');
    workspace.insertAdjacentHTML('beforeend', supportSection('ea-card', 'ea-form-grid', 'ea-input', 'ea-btn', 'ea-stack'));
    wireNav('support', '[data-section="support"]');
    wireForm(workspace.querySelector('[data-support-ticket-form]'), toast);
  }

  function wireMemberSupport() {
    const nav = document.getElementById('memberNav');
    const content = document.querySelector('.mem-content');
    if (!nav || !content || nav.querySelector('[data-section-link="support"]')) return;
    nav.insertAdjacentHTML('beforeend', '<button class="mem-nav-item" data-section-link="support"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span>Support</span></button>');
    content.insertAdjacentHTML('beforeend', '<div data-mem-section="support" class="hidden">' + memberSupportMarkup() + '</div>');
    nav.querySelector('[data-section-link="support"]').addEventListener('click', () => showMemberSection('support'));
    wireForm(content.querySelector('[data-support-ticket-form]'), memberToast);
  }

  function wirePortalShellSupport() {
    const modules = document.getElementById('portalModules');
    if (!modules || document.getElementById('portalSupportCard')) return;
    modules.insertAdjacentHTML('beforeend', '<article class="card" id="portalSupportCard"><h3>Support</h3><p>Submit operational issues to administrators.</p><form data-support-ticket-form><label>Category<input name="category" value="General Support"></label><label>Subject<input name="subject" required></label><label>Description<textarea name="description" required></textarea></label><button class="btn" type="submit">Submit Ticket</button></form></article>');
    wireForm(document.querySelector('[data-support-ticket-form]'), message => alert(message));
  }

  function wireSystemAdminSupport() {
    const sidebar = document.querySelector('#systemAdminApp .sa-sidebar > div[style*="overflow-y:auto"]');
    const workspace = document.querySelector('#systemAdminApp #eaWorkspace');
    if (!sidebar || !workspace || sidebar.querySelector('[data-page="support"]')) return;
    sidebar.insertAdjacentHTML('beforeend', '<button class="sa-nav-item" data-page="support" style="display:flex; align-items:center; gap:12px; padding:10px 14px; margin:2px 12px; border-radius:8px; color:#94a3b8; font-weight:500; text-decoration:none; cursor:pointer; border:none; text-align:left; width:calc(100% - 24px); background:transparent;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span>Support</span></button>');
    sidebar.querySelector('[data-page="support"]').addEventListener('click', () => {
      document.querySelectorAll('#systemAdminApp .sa-nav-item').forEach(item => item.style.background = item.dataset.page === 'support' ? '#2563eb' : 'transparent');
      document.getElementById('pageTitle') && (document.getElementById('pageTitle').textContent = 'Support');
      document.getElementById('breadcrumb') && (document.getElementById('breadcrumb').textContent = 'Support Center');
      workspace.innerHTML = supportSection('ea-card', 'ea-form-grid', 'ea-input', 'ea-btn', 'ea-stack');
      wireForm(workspace.querySelector('[data-support-ticket-form]'), toast);
      document.querySelector('[data-support-refresh]')?.addEventListener('click', refreshSupportWidgets);
      refreshSupportWidgets();
    });
  }

  function supportSection(cardClass, formClass, inputClass, btnClass, stackClass) {
    return `<section class="${cardClass}" data-section="support">
      <div class="ea-section-head"><div><h2>Support Center</h2><p>View service status and submit support tickets to administrators.</p></div><button class="${btnClass} subtle" data-support-refresh>Status</button></div>
      <div class="ea-grid-2">
        <article class="${cardClass}"><h2>Knowledge Base FAQ</h2><div class="${stackClass}" data-support-faqs><div class="ea-empty-inline">Loading FAQs...</div></div></article>
        <article class="${cardClass}"><h2>System Monitor & Services Status</h2><div class="${stackClass}" data-support-status><div class="ea-empty-inline">Loading service status...</div></div></article>
      </div>
      <form class="${formClass}" data-support-ticket-form style="margin-top:16px;">
        <label>Issue Category<select class="${inputClass}" name="category"><option>General Support</option><option>Inventory Discrepancy / Error</option><option>Account Lock</option><option>Barcode Scanner Hardware</option><option>Other / System Feedback</option></select></label>
        <label>Subject<input class="${inputClass}" name="subject" placeholder="Brief summary of the issue" required></label>
        <label class="inv-span-2">Issue Description<textarea class="${inputClass} inv-textarea" name="description" placeholder="Provide details, IDs, barcodes, names, or error codes..." required></textarea></label>
        <div class="ea-modal-actions inv-span-2"><button class="${btnClass}" type="submit">Submit Ticket</button></div>
      </form>
    </section>`;
  }

  function memberSupportMarkup() {
    return `<div class="sa-breadcrumbs" style="margin-bottom:6px;">Home &nbsp;&gt;&nbsp; <span style="font-weight:600; color:#0f172a;">Support</span></div>
      <div class="mem-hero-row"><div><h1>Support Center</h1><p>Submit library account, circulation, digital access, and system issues.</p></div></div>
      <div class="cat-table-card" style="padding:24px 32px;">
        <div class="sa-card-head" style="margin-bottom:16px;"><h3>Submit Support Ticket</h3></div>
        <form data-support-ticket-form class="ea-form-grid">
          <label>Issue Category<select class="ea-input" name="category"><option>General Support</option><option>Account Lock</option><option>Reservation Issue</option><option>Digital Access Issue</option><option>Other / System Feedback</option></select></label>
          <label>Subject<input class="ea-input" name="subject" placeholder="Brief summary of the issue" required></label>
          <label class="inv-span-2">Issue Description<textarea class="ea-input inv-textarea" name="description" placeholder="Provide details, book titles, reservation IDs, or error messages..." required></textarea></label>
          <div class="ea-modal-actions inv-span-2"><button class="btn btn-primary" type="submit">Submit Ticket</button></div>
        </form>
      </div>`;
  }

  function wireNav(key, selector) {
    const link = document.querySelector(`[data-section-link="${key}"]`);
    link?.addEventListener('click', event => {
      event.preventDefault();
      document.querySelectorAll('[data-section-link]').forEach(item => item.classList.toggle('active', item.dataset.sectionLink === key));
      document.getElementById('breadcrumbSection') && (document.getElementById('breadcrumbSection').textContent = 'Support');
      let target = document.querySelector(selector);
      if (!target) {
        const workspace = document.querySelector('.ea-workspace');
        if (workspace) {
          workspace.innerHTML = supportSection('ea-card', 'ea-form-grid', 'ea-input', 'ea-btn', 'ea-stack');
          target = workspace.querySelector(selector);
          wireForm(workspace.querySelector('[data-support-ticket-form]'), toast);
          document.querySelector('[data-support-refresh]')?.addEventListener('click', refreshSupportWidgets);
        }
      }
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      refreshSupportWidgets();
    });
    document.querySelector('[data-support-refresh]')?.addEventListener('click', refreshSupportWidgets);
    refreshSupportWidgets();
  }

  async function refreshSupportWidgets() {
    const faqNode = document.querySelector('[data-support-faqs]');
    const statusNode = document.querySelector('[data-support-status]');
    try {
      if (faqNode) {
        const faqs = await LMS.request('/support/faqs');
        faqNode.innerHTML = (faqs || []).map(f => `<div class="task"><div><strong>${escapeHtml(f.question)}</strong><p>${escapeHtml(f.answer)}</p></div><span class="ea-status blue">${escapeHtml(f.category)}</span></div>`).join('');
      }
      if (statusNode) {
        const status = await LMS.request('/support/status');
        statusNode.innerHTML = (status.services || []).map(s => `<div class="task"><div><strong>${escapeHtml(s.name)}</strong><p>${escapeHtml(s.detail)}</p></div><span class="ea-status ${s.status === 'UP' ? 'ok' : 'warn'}">${escapeHtml(s.status)}</span></div>`).join('');
      }
    } catch (error) {
      if (statusNode) statusNode.innerHTML = `<div class="ea-empty-inline">${escapeHtml(error.message)}</div>`;
    }
  }

  function wireForm(form, notify) {
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      const data = new FormData(form);
      const subject = String(data.get('subject') || '').trim();
      const description = String(data.get('description') || '').trim();
      if (!subject || !description) return notify('Please fill out all ticket fields', 'bad');
      try {
        await LMS.request('/support/tickets', {
          method: 'POST',
          body: JSON.stringify({ category: data.get('category'), subject, description, priority: 'MEDIUM' })
        });
        form.reset();
        notify('Support ticket submitted successfully.', 'ok');
      } catch (error) {
        notify(error.message, 'bad');
      }
    });
  }

  function showMemberSection(name) {
    document.querySelectorAll('[data-mem-section]').forEach(el => el.classList.toggle('hidden', el.dataset.memSection !== name));
    document.querySelectorAll('[data-section-link]').forEach(btn => btn.classList.toggle('active', btn.dataset.sectionLink === name));
  }

  function toast(message, toneName = '') {
    const host = document.querySelector('.ea-toast-host');
    if (!host) return;
    const node = document.createElement('div');
    node.className = `ea-toast ${toneName}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function memberToast(message, toneName = '') {
    const host = document.getElementById('memberToasts');
    if (!host) return toast(message, toneName);
    const node = document.createElement('div');
    node.className = `ea-toast ${toneName}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  }
})();
