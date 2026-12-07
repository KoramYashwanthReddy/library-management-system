(function () {
  const state = { assets: [], collections: [], licenses: [], summary: null, totalAssets: 0, licensesLoaded: false, support: { tickets: [], allTickets: [], page: null } };
  let user = LMS.currentUser();
  const canManage = hasRole('DIGITAL_LIBRARIAN') || hasRole('LIBRARIAN') || hasRole('ADMIN') || hasRole('SUPER_ADMIN');

  document.addEventListener('DOMContentLoaded', () => {
    try {
      document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.fullName || user?.username || 'Digital user');
    } catch (e) { console.error(e); }
    
    try { renderProfile(); loadProfile(); } catch (e) { console.error(e); }
    try { wireLogoutButtons(); } catch (e) { console.error(e); }
    try { wireNavigation(); } catch (e) { console.error(e); }
    try { wireActions(); } catch (e) { console.error(e); }
    try { loadSummary(); } catch (e) { console.error(e); }
    try { loadAssets(); } catch (e) { console.error(e); }
  });

  function hasRole(role) {
    return LMS.roles().some(item => item === role || item === `ROLE_${role}`) || user?.role === role;
  }

  function pageSection(key) {
    const sections = Array.from(document.querySelectorAll(`[data-section="${key}"]`));
    return sections.at(-1) || null;
  }

  function wireNavigation() {
    document.getElementById('digitalMenu')?.addEventListener('click', () => document.getElementById('digitalSidebar')?.classList.toggle('is-open'));
    document.querySelectorAll('[data-section-link], [data-section-jump]').forEach(link => link.addEventListener('click', event => {
      const key = link.dataset.sectionLink || link.dataset.sectionJump;
      event.preventDefault();
      
      document.querySelectorAll('[data-section-link]').forEach(item => item.classList.toggle('active', item.dataset.sectionLink === key));
      
      const bcrumb = document.getElementById('breadcrumbSection');
      if (bcrumb) bcrumb.textContent = titleCase(key);

      const dashboardViews = document.querySelectorAll('.dashboard-view');
      const collectionsSection = pageSection('collections');
      const resourcesSection = pageSection('resources');
      const ebooksSection = pageSection('ebooks');
      const papersSection = pageSection('papers');
      const journalsSection = pageSection('journals');
      const mediaSection = pageSection('media');
      const metadataSection = pageSection('metadata');
      const licensesSection = pageSection('licenses');
      const storageSection = pageSection('storage');
      const reportsSection = pageSection('reports');
      const profileSection = pageSection('profile');
      const supportSection = pageSection('support');

      if (profileSection) profileSection.style.setProperty('display', 'none', 'important');
      if (supportSection) supportSection.style.setProperty('display', 'none', 'important');

      if (key === 'collections') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (collectionsSection) {
          collectionsSection.style.setProperty('display', 'block', 'important');
          loadCollections();
        }
      } else if (key === 'resources') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) {
          resourcesSection.style.setProperty('display', 'block', 'important');
          renderDedicatedResources();
        }
      } else if (key === 'ebooks') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) {
          ebooksSection.style.setProperty('display', 'block', 'important');
          renderEbooks();
        }
      } else if (key === 'papers') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (papersSection) {
          papersSection.style.setProperty('display', 'block', 'important');
          renderPapers();
        }
      } else if (key === 'journals') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) {
          journalsSection.style.setProperty('display', 'block', 'important');
          renderJournals();
        }
      } else if (key === 'media') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) {
          mediaSection.style.setProperty('display', 'block', 'important');
          renderMedia();
        }
      } else if (key === 'metadata') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) {
          metadataSection.style.setProperty('display', 'block', 'important');
          renderMetadata();
        }
      } else if (key === 'licenses') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) {
          licensesSection.style.setProperty('display', 'block', 'important');
          renderLicenses();
        }
      } else if (key === 'storage') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (storageSection) {
          storageSection.style.setProperty('display', 'block', 'important');
          renderStorage();
        }
      } else if (key === 'reports') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) {
          reportsSection.style.setProperty('display', 'block', 'important');
          loadReports();
        }
      } else if (key === 'profile') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
        if (profileSection) {
          profileSection.style.setProperty('display', 'block', 'important');
          loadProfile();
        }
      } else if (key === 'support') {
        dashboardViews.forEach(el => el.style.setProperty('display', 'none', 'important'));
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (profileSection) profileSection.style.setProperty('display', 'none', 'important');
        if (supportSection) {
          supportSection.style.setProperty('display', 'block', 'important');
          loadSupportData();
        }
      } else {
        dashboardViews.forEach(el => {
          if (el.classList.contains('ea-hero')) {
            el.style.setProperty('display', 'flex', 'important');
          } else if (el.classList.contains('ea-kpi-grid')) {
            el.style.setProperty('display', 'grid', 'important');
          } else {
            el.style.setProperty('display', 'grid', 'important');
          }
        });
        if (collectionsSection) collectionsSection.style.setProperty('display', 'none', 'important');
        if (resourcesSection) resourcesSection.style.setProperty('display', 'none', 'important');
        if (ebooksSection) ebooksSection.style.setProperty('display', 'none', 'important');
        if (papersSection) papersSection.style.setProperty('display', 'none', 'important');
        if (journalsSection) journalsSection.style.setProperty('display', 'none', 'important');
        if (mediaSection) mediaSection.style.setProperty('display', 'none', 'important');
        if (metadataSection) metadataSection.style.setProperty('display', 'none', 'important');
        if (licensesSection) licensesSection.style.setProperty('display', 'none', 'important');
        if (storageSection) storageSection.style.setProperty('display', 'none', 'important');
        if (reportsSection) reportsSection.style.setProperty('display', 'none', 'important');
        if (supportSection) supportSection.style.setProperty('display', 'none', 'important');
      }
    }));
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('quickSearch')?.focus();
      }
    });
  }

  function wireActions() {
    document.querySelectorAll('[data-open-create]').forEach(btn => btn.addEventListener('click', openCreateModal));
    document.getElementById('refreshAssets')?.addEventListener('click', loadAssets);
    document.getElementById('assetQuery')?.addEventListener('input', debounce(loadAssets, 350));
    document.getElementById('assetType')?.addEventListener('change', loadAssets);
    document.getElementById('quickSearch')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        const assetQuery = document.getElementById('assetQuery');
        if (assetQuery) assetQuery.value = event.currentTarget.value;
        loadAssets();
      }
    });
    document.getElementById('loadCollections')?.addEventListener('click', loadCollections);
    document.getElementById('refreshCollections')?.addEventListener('click', loadCollections);
    document.getElementById('exportDigitalCsv')?.addEventListener('click', exportCsv);
    document.getElementById('digitalNotify')?.addEventListener('click', () => toast('Digital notification endpoint not implemented', 'warn'));
    document.getElementById('readerToolForm')?.addEventListener('submit', readerAction);
    document.getElementById('refreshCollectionsBottom')?.addEventListener('click', (e) => {
      e.preventDefault();
      loadCollections();
    });
    document.getElementById('apiDocsBtn')?.addEventListener('click', () => {
      window.open('/swagger-ui/index.html', '_blank');
    });
    document.getElementById('newCollectionBtn')?.addEventListener('click', () => {
      toast('Create collections backend endpoint not implemented', 'warn');
    });
    document.getElementById('importCollectionBtn')?.addEventListener('click', () => {
      toast('Import collections backend endpoint not implemented', 'warn');
    });
    document.getElementById('newResourceBtnSec')?.addEventListener('click', openCreateModal);
    document.getElementById('quickUploadBtnSec')?.addEventListener('click', () => openCreateUploadModal());
    document.getElementById('importBtnSec')?.addEventListener('click', () => openBulkUploadModal('OTHER', 'Import Resources'));
    document.getElementById('newEbookBtn')?.addEventListener('click', () => openCreateUploadModal('EBOOK'));
    document.getElementById('bulkUploadEbookBtn')?.addEventListener('click', () => openBulkUploadModal('EBOOK', 'Bulk Upload eBooks'));
    document.getElementById('importEbooksBtn')?.addEventListener('click', () => openBulkUploadModal('EBOOK', 'Import eBooks'));
    document.getElementById('newPaperBtn')?.addEventListener('click', () => openCreateUploadModal('RESEARCH_PAPER'));
    document.getElementById('bulkUploadPaperBtn')?.addEventListener('click', () => openBulkUploadModal('RESEARCH_PAPER', 'Bulk Upload Research Papers'));
    document.getElementById('importMetaPaperBtn')?.addEventListener('click', () => openBulkUploadModal('RESEARCH_PAPER', 'Import Research Papers'));
    document.getElementById('exportPaperCsvBtn')?.addEventListener('click', () => {
      toast('Export paper CSV backend endpoint not implemented', 'warn');
    });
    document.getElementById('newJournalBtn')?.addEventListener('click', () => openCreateUploadModal('JOURNAL'));
    document.getElementById('importJournalBtnMain')?.addEventListener('click', () => openBulkUploadModal('JOURNAL', 'Import Journals'));
    document.getElementById('manageSubBtn')?.addEventListener('click', () => {
      toast('Manage subscription backend endpoint not implemented', 'warn');
    });
    document.getElementById('exportJournalCsvBtn')?.addEventListener('click', () => {
      toast('Export journal CSV backend endpoint not implemented', 'warn');
    });
    document.getElementById('newMediaBtn')?.addEventListener('click', () => openCreateUploadModal('VIDEO'));
    document.getElementById('bulkUploadMediaBtn')?.addEventListener('click', () => openBulkUploadModal('VIDEO', 'Bulk Upload Multimedia'));
    document.getElementById('createFolderMediaBtn')?.addEventListener('click', () => {
      toast('Create folder backend endpoint not implemented', 'warn');
    });
    document.getElementById('exportMediaCsvBtn')?.addEventListener('click', () => {
      toast('Export media CSV backend endpoint not implemented', 'warn');
    });
    document.getElementById('newSchemaBtn')?.addEventListener('click', openCreateModal);
    document.getElementById('importSchemaBtn')?.addEventListener('click', () => {
      toast('Import schema backend endpoint not implemented', 'warn');
    });
    document.getElementById('exportSchemaBtn')?.addEventListener('click', () => {
      toast('Export schema backend endpoint not implemented', 'warn');
    });
    document.getElementById('manageVocabBtn')?.addEventListener('click', () => {
      toast('Manage vocabularies backend endpoint not implemented', 'warn');
    });
    document.getElementById('newLicenseBtn')?.addEventListener('click', openCreateModal);
    document.getElementById('importLicenseBtnMain')?.addEventListener('click', () => {
      toast('Import licenses backend endpoint not implemented', 'warn');
    });
    document.getElementById('exportLicenseReportBtn')?.addEventListener('click', () => {
      toast('Export license report backend endpoint not implemented', 'warn');
    });
    document.getElementById('renewalCalendarBtn')?.addEventListener('click', () => {
      toast('Renewal calendar backend endpoint not implemented', 'warn');
    });
    document.getElementById('uploadFilesBtn')?.addEventListener('click', () => openBulkUploadModal('OTHER', 'Upload Digital Files'));
    document.getElementById('newFolderBtn')?.addEventListener('click', () => {
      toast('New folder backend endpoint not implemented', 'warn');
    });
    document.getElementById('configureStorageBtn')?.addEventListener('click', () => {
      toast('Configure storage backend endpoint not implemented', 'warn');
    });
    document.getElementById('exportStorageReportBtn')?.addEventListener('click', () => {
      toast('Export storage report backend endpoint not implemented', 'warn');
    });
    document.getElementById('refreshDigitalReports')?.addEventListener('click', loadReports);
    document.getElementById('exportDigitalReport')?.addEventListener('click', exportDigitalReport);
    const supportSection = pageSection('support');
    supportSection?.querySelector('[data-support-new-ticket]')?.addEventListener('click', event => {
      event.preventDefault();
      openSupportTicketModal();
    });
    supportSection?.querySelector('[data-support-documentation]')?.addEventListener('click', event => {
      event.preventDefault();
      openSupportDocumentation();
    });
    supportSection?.querySelector('[data-support-export]')?.addEventListener('click', event => {
      event.preventDefault();
      exportSupportReport();
    });
    supportSection?.querySelector('[data-support-refresh]')?.removeAttribute('onclick');
    supportSection?.querySelector('[data-support-refresh]')?.addEventListener('click', event => {
      event.preventDefault();
      toast('Refreshing support data...', 'info');
      loadSupportData();
    });
    supportSearchButton()?.addEventListener('click', event => {
      event.preventDefault();
      loadSupportTickets();
    });
    supportResetButton()?.addEventListener('click', event => {
      event.preventDefault();
      supportSearchInput() && (supportSearchInput().value = '');
      supportStatusFilter() && (supportStatusFilter().value = '');
      loadSupportTickets();
    });
    supportSearchInput()?.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        loadSupportTickets();
      }
    });
    supportStatusFilter()?.addEventListener('change', loadSupportTickets);
    supportTabButtons().forEach(btn => btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const value = btn.dataset.supportTab || '';
      supportStatusFilter() && (supportStatusFilter().value = value);
      styleSupportTabs(value);
      loadSupportTickets();
    }));
  }

  async function loadAssets() {
    const params = new URLSearchParams({ page: 0, size: 200 });
    const query = document.getElementById('assetQuery')?.value.trim();
    const type = document.getElementById('assetType')?.value;
    if (query) params.set('query', query);
    if (type) params.set('assetType', type);
    try {
      setStatus('Loading resources');
      const data = await LMS.request(`/digital-assets?${params}`);
      const assets = [...(data.content || [])];
      const totalPages = Number(data.totalPages || 1);
      for (let page = 1; page < totalPages; page += 1) {
        params.set('page', page);
        const next = await LMS.request(`/digital-assets?${params}`);
        assets.push(...(next.content || []));
      }
      state.assets = assets;
      state.totalAssets = data.totalElements ?? state.assets.length;
      renderAssets();
      renderKpis();
      renderResourceSectionStats();
      renderTypeLists();
      renderDedicatedResources();
      renderAllRealSectionStats();
      setStatus(`${state.totalAssets} resources loaded`);
    } catch (error) {
      const rows = document.getElementById('assetRows');
      if (rows) rows.innerHTML = `<tr><td colspan="6" class="ea-empty-inline">${escapeHtml(error.message)}</td></tr>`;
      toast(error.message, 'bad');
    }
  }

  async function loadSummary() {
    try {
      state.summary = await LMS.request('/digital-library/summary');
      renderKpis();
      renderResourceSectionStats();
      renderAllRealSectionStats();
    } catch (error) {
      state.summary = null;
      renderKpis();
      renderResourceSectionStats();
      renderAllRealSectionStats();
    }
  }

  async function loadLicenses() {
    try {
      state.licenses = await LMS.request('/digital-library/licenses');
      state.licensesLoaded = true;
      renderLicenses();
    } catch (error) {
      state.licensesLoaded = true;
      const tbody = document.getElementById('licenseTableRows');
      if (tbody) tbody.innerHTML = emptyRow(11, error.message);
      toast(error.message, 'bad');
    }
  }

  async function loadSupportData() {
    await Promise.allSettled([loadSupportMetrics(), loadSupportTickets(), loadSupportStatus(), loadSupportFaqs()]);
  }

  async function supportTicketPage(params) {
    const query = params.toString();
    try {
      return await LMS.request(`/support/tickets?${query}`);
    } catch (error) {
      if (!/forbidden|access|403/i.test(error.message || '')) throw error;
      return LMS.request(`/support/tickets/my?${query}`);
    }
  }

  async function loadSupportMetrics() {
    const base = new URLSearchParams({ page: 0, size: 200, sortBy: 'createdAt', direction: 'DESC' });
    const [all, open, progress, resolved] = await Promise.all([
      supportTicketPage(new URLSearchParams(base)),
      supportTicketPage(new URLSearchParams({ ...Object.fromEntries(base), status: 'OPEN' })),
      supportTicketPage(new URLSearchParams({ ...Object.fromEntries(base), status: 'IN_PROGRESS' })),
      supportTicketPage(new URLSearchParams({ ...Object.fromEntries(base), status: 'RESOLVED' }))
    ]);
    state.support.allTickets = all.content || [];
    renderSupportKpis({ all, open, progress, resolved });
  }

  async function loadSupportTickets() {
    const params = new URLSearchParams({ page: 0, size: 200, sortBy: 'createdAt', direction: 'DESC' });
    const query = supportSearchInput()?.value.trim();
    const status = supportStatusFilter()?.value;
    if (query) params.set('query', query);
    if (status) params.set('status', status);
    try {
      const page = await supportTicketPage(params);
      state.support.page = page;
      state.support.tickets = page.content || [];
      renderSupportTickets(page);
      styleSupportTabs(status || '');
      setStatus(`${page.totalElements ?? state.support.tickets.length} support tickets loaded`);
    } catch (error) {
      const tbody = supportTicketBody();
      if (tbody) tbody.innerHTML = emptyRow(9, error.message);
      toast(error.message, 'bad');
    }
  }

  async function loadSupportStatus() {
    const data = await LMS.request('/support/status');
    renderSupportStatus(data);
  }

  async function loadSupportFaqs() {
    const faqs = await LMS.request('/support/faqs');
    renderSupportFaqs(faqs || []);
  }

  function renderSupportKpis(metrics) {
    const section = pageSection('support');
    const values = section?.querySelectorAll('section:nth-of-type(2) strong') || [];
    const total = Number(metrics.all?.totalElements || 0);
    const open = Number(metrics.open?.totalElements || 0);
    const progress = Number(metrics.progress?.totalElements || 0);
    const resolved = Number(metrics.resolved?.totalElements || 0);
    const avgHours = averageResolutionHours(metrics.resolved?.content || []);
    const resolution = total ? ((resolved / total) * 100).toFixed(1) : '0.0';
    [total, open, progress, resolved, avgHours, systemStatusLabel()].forEach((value, index) => {
      if (values[index]) values[index].textContent = typeof value === 'number' ? formatNumber(value) : value;
    });
    const resolvedSub = values[3]?.parentElement?.querySelector('span:last-child');
    if (resolvedSub) resolvedSub.textContent = `${resolution}% resolution`;
  }

  function renderSupportTickets(page) {
    const rows = page.content || [];
    const tbody = supportTicketBody();
    if (!tbody) return;
    tbody.innerHTML = rows.length ? rows.map(ticket => supportTicketRow(ticket)).join('') : emptyRow(9, 'No support tickets found in the database.');
    tbody.querySelectorAll('[data-support-action]').forEach(btn => btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const ticket = state.support.tickets.find(item => item.id === btn.dataset.id) || state.support.allTickets.find(item => item.id === btn.dataset.id);
      if (!ticket) return;
      if (btn.dataset.supportAction === 'view') return openSupportTicketDetails(ticket);
      if (btn.dataset.supportAction === 'edit') return openSupportTicketEditor(ticket);
      if (btn.dataset.supportAction === 'more') return openSupportTicketMenu(ticket, btn);
    }));
    renderSupportPagination(page);
  }

  function supportTicketRow(ticket) {
    const priority = supportTone(ticket.priority, 'priority');
    const status = supportTone(ticket.status, 'status');
    const category = supportTone(ticket.category, 'category');
    return `<tr style="border-bottom:1px solid #f1f5f9; transition:background 0.15s;" onmouseenter="this.style.background='#f8fafc'" onmouseleave="this.style.background='transparent'">
      <td style="padding:12px;"><input type="checkbox"></td>
      <td style="padding:12px; font-weight:700; color:#2563eb;">${escapeHtml(ticket.ticketNumber || ticket.id || '-')}</td>
      <td style="padding:12px;"><div style="font-weight:600; color:#0f172a;">${escapeHtml(ticket.subject || '-')}</div><div style="font-size:11px; color:#94a3b8; margin-top:2px;">${escapeHtml(ticket.description || 'No description').slice(0, 84)}</div></td>
      <td style="padding:12px;"><span style="${supportPillStyle(category)}">${escapeHtml(ticket.category || '-')}</span></td>
      <td style="padding:12px;"><span style="${supportPillStyle(priority)}">${escapeHtml(displayType(ticket.priority))}</span></td>
      <td style="padding:12px;"><span style="${supportPillStyle(status)}">${escapeHtml(displayType(ticket.status))}</span></td>
      <td style="padding:12px; color:#64748b;">${escapeHtml(ticket.requesterName || ticket.requesterUsername || '-')}</td>
      <td style="padding:12px; color:#64748b; white-space:nowrap;">${escapeHtml(dateLabel(ticket.createdAt))}</td>
      <td style="padding:12px; text-align:right;"><div style="display:flex; gap:6px; justify-content:flex-end;">
        <button data-support-action="view" data-id="${escapeAttr(ticket.id)}" style="width:30px; height:30px; border-radius:50%; border:1px solid #e2e8f0; background:#ffffff; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:13px;" title="View">👁️</button>
        <button data-support-action="edit" data-id="${escapeAttr(ticket.id)}" style="width:30px; height:30px; border-radius:50%; border:1px solid #e2e8f0; background:#ffffff; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:13px;" title="Edit">✏️</button>
        <button data-support-action="more" data-id="${escapeAttr(ticket.id)}" style="width:30px; height:30px; border-radius:50%; border:1px solid #e2e8f0; background:#ffffff; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:13px;" title="More">⋮</button>
      </div></td>
    </tr>`;
  }

  function renderSupportPagination(page) {
    const section = pageSection('support');
    const showing = Array.from(section?.querySelectorAll('div[style*="border-top:1px solid #f1f5f9"] > span') || [])
      .find(node => node.textContent.trim().startsWith('Showing'));
    if (!showing) return;
    const total = Number(page.totalElements || 0);
    const visible = (page.content || []).length;
    showing.textContent = visible ? `Showing 1 to ${formatNumber(visible)} of ${formatNumber(total)} tickets` : 'Showing 0 tickets';
    renderPaginationControls(showing.parentElement, total, visible);
  }

  function renderSupportStatus(data) {
    const root = pageSection('support')?.querySelector('[data-support-status]');
    if (!root) return;
    const services = data.services || [];
    root.innerHTML = services.length ? services.map(service => {
      const ok = service.status === 'UP';
      const color = ok ? '#10b981' : '#f59e0b';
      return `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #f8fafc;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${color};"></span>
          <span style="font-size:12.5px; font-weight:600; color:#334155;">${escapeHtml(service.name)}</span>
        </div>
        <span style="font-size:11.5px; color:${color}; font-weight:700;">${escapeHtml(service.status)}</span>
      </div>`;
    }).join('') : '<div class="ea-empty-inline">No service status found.</div>';
    const uptime = pageSection('support')?.querySelector('section:nth-of-type(2) > div:nth-child(6) strong');
    if (uptime) uptime.textContent = systemStatusLabel(data);
  }

  function renderSupportFaqs(faqs) {
    const root = pageSection('support')?.querySelector('[data-support-faqs]');
    if (!root) return;
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'];
    root.innerHTML = faqs.length ? faqs.map((faq, index) => `<div style="padding:12px; background:#f8fafc; border-radius:10px; border-left:3px solid ${colors[index % colors.length]};">
      <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:4px;">${escapeHtml(faq.question)}</div>
      <div style="font-size:11.5px; color:#64748b; line-height:1.4;">${escapeHtml(faq.answer)}</div>
    </div>`).join('') : '<div class="ea-empty-inline">No FAQ entries found.</div>';
  }

  async function submitSupportTicket(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const subject = val(form, 'subject');
    const description = val(form, 'description');
    if (!subject || !description) return toast('Please fill out all ticket fields', 'bad');
    if ((val(form, 'category') || '').length > 120) return toast('Category must be 120 characters or less.', 'bad');
    if (subject.length > 180) return toast('Subject must be 180 characters or less.', 'bad');
    if (description.length > 4000) return toast('Description must be 4000 characters or less.', 'bad');
    try {
      const createdTicket = await LMS.request('/support/tickets', {
        method: 'POST',
        body: JSON.stringify({
          category: val(form, 'category') || 'General Support',
          subject,
          description,
          priority: priorityEnum(val(form, 'priority'))
        })
      });
      form.reset();
      closeModal();
      toast(`Support ticket assigned to ${createdTicket.assignedTo || 'Digital Library Support'}.`, 'ok');
      await loadSupportData();
      showSupportTicket(createdTicket);
    } catch (error) {
      toast(validationMessage(error), 'bad');
    }
  }

  function openSupportTicketModal() {
    setModal(modal('Submit New Ticket', supportTicketFormMarkup()));
    wireModalSubmit(submitSupportTicket);
    document.querySelector('#digitalModalRoot [name="subject"]')?.focus();
  }

  async function openSupportDocumentation() {
    try {
      const docs = await LMS.request('/support/documentation');
      const sections = docs.sections || [];
      const body = `
        <p style="margin:0 0 16px; color:#64748b; line-height:1.5;">${escapeHtml(docs.description || '')}</p>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${sections.length ? sections.map(section => `
            <div style="border:1px solid #e2e8f0; border-radius:10px; background:#f8fafc; padding:14px;">
              <h3 style="margin:0 0 6px; font-size:15px; font-weight:800; color:#0f172a;">${escapeHtml(section.title)}</h3>
              <p style="margin:0 0 10px; color:#64748b; line-height:1.5; font-size:13px;">${escapeHtml(section.summary)}</p>
              <ol style="margin:0; padding-left:18px; color:#334155; font-size:13px; line-height:1.6;">
                ${(section.steps || []).map(step => `<li>${escapeHtml(step)}</li>`).join('')}
              </ol>
            </div>
          `).join('') : '<div class="ea-empty-inline">No documentation entries found.</div>'}
        </div>
        <div class="ea-modal-actions" style="margin-top:18px;">
          <button class="ea-btn subtle" type="button" data-close-modal>Close</button>
          <button class="ea-btn" type="button" data-support-export-modal>Export Report</button>
        </div>`;
      setModal(modal(docs.title || 'Support Documentation', body));
      document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
      document.querySelector('[data-support-export-modal]')?.addEventListener('click', exportSupportReport);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function exportSupportReport() {
    const params = new URLSearchParams();
    const query = supportSearchInput()?.value.trim();
    const status = supportStatusFilter()?.value;
    if (query) params.set('query', query);
    if (status) params.set('status', status);
    try {
      const response = await fetch(`/api/v1/support/tickets/export${params.toString() ? `?${params}` : ''}`, { headers: authHeader() });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || body.error || 'Unable to export support report');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `support-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast('Support report exported', 'ok');
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function supportTicketFormMarkup() {
    return `<form data-support-ticket-form class="ea-form-grid">
      <label>Category
        <select class="ea-input" name="category" maxlength="120">
          <option>General Support</option>
          <option>Account Lock</option>
          <option>Inventory Discrepancy / Error</option>
          <option>Barcode Scanner Hardware</option>
          <option>Digital Access Issue</option>
          <option>Feature Request</option>
          <option>Other / System Feedback</option>
        </select>
      </label>
      <label>Priority
        <select class="ea-input" name="priority">
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Critical</option>
        </select>
      </label>
      <label class="inv-span-2">Subject
        <input class="ea-input" name="subject" placeholder="Brief summary of the issue" required maxlength="180">
      </label>
      <label class="inv-span-2">Description
        <textarea class="ea-input inv-textarea" name="description" placeholder="Provide details, IDs, barcodes, names, or error codes..." required maxlength="4000"></textarea>
      </label>
      <div class="ea-modal-actions inv-span-2">
        <button class="ea-btn subtle" type="button" data-close-modal>Cancel</button>
        <button class="ea-btn" type="submit">Submit Ticket</button>
      </div>
    </form>`;
  }

  function showSupportTicket(ticket) {
    const body = `<div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
      ${detailCell('Ticket ID', ticket.ticketNumber || ticket.id)}
      ${detailCell('Status', displayType(ticket.status))}
      ${detailCell('Priority', displayType(ticket.priority))}
      ${detailCell('Category', ticket.category)}
      ${detailCell('Submitted By', ticket.requesterName || ticket.requesterUsername)}
      ${detailCell('Created', dateLabel(ticket.createdAt))}
      ${detailCell('Assigned To', ticket.assignedTo)}
      ${detailCell('Resolved', dateLabel(ticket.resolvedAt))}
      <div class="inv-span-2" style="border:1px solid #e2e8f0; border-radius:8px; background:#f8fafc; padding:12px;">
        <strong style="display:block; color:#0f172a; margin-bottom:6px;">${escapeHtml(ticket.subject || '-')}</strong>
        <p style="margin:0; color:#64748b; line-height:1.5;">${escapeHtml(ticket.description || '-')}</p>
      </div>
      ${ticket.resolution ? `<div class="inv-span-2" style="border:1px solid #bbf7d0; border-radius:8px; background:#f0fdf4; padding:12px;"><strong style="display:block; color:#15803d; margin-bottom:6px;">Resolution</strong><p style="margin:0; color:#166534; line-height:1.5;">${escapeHtml(ticket.resolution)}</p></div>` : ''}
    </div><div class="ea-modal-actions" style="margin-top:18px;"><button class="ea-btn subtle" type="button" data-close-modal>Close</button><button class="ea-btn" type="button" data-support-edit="${escapeAttr(ticket.id)}">Edit</button></div>`;
    setModal(modal('Support Ticket', body));
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelector('[data-support-edit]')?.addEventListener('click', () => openSupportTicketEditor(ticket));
  }

  async function openSupportTicketDetails(ticket) {
    try {
      const fresh = await LMS.request(`/support/tickets/${ticket.id}`);
      const merged = { ...ticket, ...(fresh || {}) };
      state.support.tickets = state.support.tickets.map(item => item.id === merged.id ? merged : item);
      state.support.allTickets = state.support.allTickets.map(item => item.id === merged.id ? merged : item);
      showSupportTicket(merged);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openSupportTicketEditor(ticket) {
    const body = `<form class="ea-form-grid">
      <label>Status<select class="ea-input" name="status">${['OPEN','IN_PROGRESS','RESOLVED','CLOSED'].map(v => `<option value="${v}" ${ticket.status === v ? 'selected' : ''}>${displayType(v)}</option>`).join('')}</select></label>
      <label>Priority<select class="ea-input" name="priority">${['LOW','MEDIUM','HIGH','URGENT'].map(v => `<option value="${v}" ${ticket.priority === v ? 'selected' : ''}>${displayType(v)}</option>`).join('')}</select></label>
      <label class="inv-span-2">Assigned To<input class="ea-input" name="assignedTo" value="${escapeAttr(ticket.assignedTo)}"></label>
      <label class="inv-span-2">Resolution<textarea class="ea-input inv-textarea" name="resolution">${escapeHtml(ticket.resolution || '')}</textarea></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Update Ticket</button></div>
    </form>`;
    setModal(modal('Update Support Ticket', body));
    wireModalSubmit(async event => {
      event.preventDefault();
      const form = event.currentTarget;
      try {
        await LMS.request(`/support/tickets/${ticket.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: val(form, 'status'),
            priority: val(form, 'priority'),
            assignedTo: val(form, 'assignedTo'),
            resolution: val(form, 'resolution')
          })
        });
        closeModal();
        toast('Support ticket updated', 'ok');
        loadSupportData();
      } catch (error) {
        toast(error.message, 'bad');
      }
    });
  }

  function openSupportTicketMenu(ticket, trigger) {
    closeResourceActionMenu();
    const rect = trigger.getBoundingClientRect();
    const menu = document.createElement('div');
    menu.id = 'resourceActionMenu';
    menu.style.cssText = `position:fixed; top:${Math.min(rect.bottom + 8, window.innerHeight - 220)}px; left:${Math.max(12, rect.right - 220)}px; width:220px; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; box-shadow:0 18px 45px rgba(15,23,42,0.18); padding:8px; z-index:10000;`;
    menu.innerHTML = `${menuButton('view-ticket', '👁️', 'View Details')}${menuButton('edit-ticket', '✏️', 'Edit Ticket')}${menuButton('copy-ticket', '⧉', 'Copy Ticket ID')}`;
    document.body.appendChild(menu);
    menu.querySelector('[data-menu-action="view-ticket"]')?.addEventListener('click', () => { closeResourceActionMenu(); openSupportTicketDetails(ticket); });
    menu.querySelector('[data-menu-action="edit-ticket"]')?.addEventListener('click', () => { closeResourceActionMenu(); openSupportTicketEditor(ticket); });
    menu.querySelector('[data-menu-action="copy-ticket"]')?.addEventListener('click', async () => {
      closeResourceActionMenu();
      await navigator.clipboard?.writeText(ticket.ticketNumber || ticket.id).catch(() => {});
      toast('Ticket ID copied', 'ok');
    });
    setTimeout(() => document.addEventListener('click', closeResourceActionMenu, { once: true }), 0);
  }

  function supportTicketBody() {
    return pageSection('support')?.querySelector('table tbody');
  }

  function supportSearchInput() {
    return pageSection('support')?.querySelector('input[placeholder^="Search tickets"]');
  }

  function supportStatusFilter() {
    const select = pageSection('support')?.querySelectorAll('select')?.[1];
    if (select && !select.querySelector('option[value="OPEN"]')) {
      select.innerHTML = '<option value="">All Statuses</option><option value="OPEN">Open</option><option value="IN_PROGRESS">In Progress</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Closed</option>';
    }
    return select;
  }

  function supportSearchButton() {
    return Array.from(pageSection('support')?.querySelectorAll('button') || []).find(btn => btn.textContent.trim() === 'Search');
  }

  function supportResetButton() {
    return Array.from(pageSection('support')?.querySelectorAll('button') || []).find(btn => btn.textContent.includes('Reset Filters'));
  }

  function supportTabButtons() {
    const labels = { 'All Tickets': '', Open: 'OPEN', 'In Progress': 'IN_PROGRESS', Resolved: 'RESOLVED', Closed: 'CLOSED' };
    return Array.from(pageSection('support')?.querySelectorAll('button') || []).filter(btn => Object.prototype.hasOwnProperty.call(labels, btn.textContent.trim())).map(btn => {
      btn.dataset.supportTab = labels[btn.textContent.trim()];
      btn.removeAttribute('onclick');
      return btn;
    });
  }

  function styleSupportTabs(active) {
    supportTabButtons().forEach(btn => {
      const isActive = (btn.dataset.supportTab || '') === (active || '');
      btn.style.borderBottomColor = isActive ? '#2563eb' : 'transparent';
      btn.style.color = isActive ? '#2563eb' : '#64748b';
      btn.style.fontWeight = isActive ? '700' : '600';
    });
  }

  function supportTone(value, kind) {
    const text = String(value || '').toUpperCase();
    if (kind === 'priority') {
      if (text === 'URGENT') return { stroke: '#ef4444', bg: '#fef2f2' };
      if (text === 'HIGH') return { stroke: '#f97316', bg: '#fff7ed' };
      if (text === 'LOW') return { stroke: '#10b981', bg: '#ecfdf5' };
      return { stroke: '#ca8a04', bg: '#fef9c3' };
    }
    if (kind === 'status') {
      if (text === 'OPEN') return { stroke: '#f97316', bg: '#fff7ed' };
      if (text === 'IN_PROGRESS') return { stroke: '#2563eb', bg: '#eff6ff' };
      if (text === 'RESOLVED') return { stroke: '#10b981', bg: '#ecfdf5' };
      return { stroke: '#64748b', bg: '#f1f5f9' };
    }
    return resourceTone(text.includes('DIGITAL') ? 'PDF' : 'OTHER');
  }

  function supportPillStyle(toneValue) {
    return `background:${toneValue.bg}; color:${toneValue.stroke}; padding:3px 10px; border-radius:6px; font-size:11px; font-weight:700; display:inline-block;`;
  }

  function priorityEnum(value) {
    const normalized = String(value || 'MEDIUM').toUpperCase();
    return normalized === 'CRITICAL' ? 'URGENT' : normalized;
  }

  function validationMessage(error) {
    if (Array.isArray(error?.errors) && error.errors.length) {
      return error.errors.map(item => `${displayType(item.field)}: ${item.message}`).join('; ');
    }
    return error?.message || 'Request failed';
  }

  function averageResolutionHours(tickets) {
    const durations = tickets.map(ticket => {
      const start = new Date(ticket.createdAt).getTime();
      const end = new Date(ticket.resolvedAt || ticket.updatedAt).getTime();
      return Number.isFinite(start) && Number.isFinite(end) && end >= start ? (end - start) / 36e5 : null;
    }).filter(value => value != null);
    if (!durations.length) return '0h';
    const avg = durations.reduce((sum, value) => sum + value, 0) / durations.length;
    return `${avg.toFixed(avg >= 10 ? 0 : 1)}h`;
  }

  function systemStatusLabel(data) {
    if (!data?.services?.length) return '-';
    return data.services.every(service => service.status === 'UP') ? '100%' : 'Degraded';
  }

  function renderAssets() {
    const rows = state.assets || [];

    const getStatusStyle = (status) => {
      if (status === 'ACTIVE' || status === 'Published') return 'color:#15803d; background:#dcfce7;';
      if (status === 'DRAFT' || status === 'Processing') return 'color:#1d4ed8; background:#eff6ff;';
      return 'color:#64748b; background:#f1f5f9;';
    };

    const tbody = document.getElementById('assetRows');
    if (!tbody) return;
    tbody.innerHTML = rows.length ? rows.map(asset => `
      <tr style="border-bottom:1px solid #f1f5f9; hover:background:#f8fafc;">
        <td style="padding:12px; font-weight:700; color:#334155;"><strong>${escapeHtml(asset.title)}</strong></td>
        <td style="padding:12px; color:#475569;">${escapeHtml(asset.assetType)}</td>
        <td style="padding:12px; color:#475569;">${escapeHtml(asset.fileFormat)}</td>
        <td style="padding:12px; color:#475569; font-weight:600;">${escapeHtml(asset.visibility)}</td>
        <td style="padding:12px;"><span style="font-size:11px; font-weight:700; padding:3px 8px; border-radius:6px; ${getStatusStyle(asset.status)}">${escapeHtml(asset.status)}</span></td>
        <td style="padding:12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
      </tr>`).join('') : emptyRow(6, 'No digital resources found in the database.');
    wireDigitalActionButtons();
  }

  function buttons(asset) {
    return `
      <button class="ea-btn tiny" data-digital-action="preview" data-id="${asset.id}" style="background:transparent; border:none; padding:4px; cursor:pointer; font-size:14px;" title="Preview">👁️</button>
      <button class="ea-btn tiny" data-digital-action="more" data-id="${asset.id}" style="background:transparent; border:none; padding:4px; cursor:pointer; font-size:14px;" title="More actions">⋮</button>
    `;
  }

  async function runAction(action, id) {
    try {
      if (action === 'more') return openResourceActionMenu(id);
      if (action === 'view') return showAssetDetails(await LMS.request(`/digital-assets/${id}`));
      if (action === 'edit') return openEditModal(await LMS.request(`/digital-assets/${id}`));
      if (action === 'upload') return openUploadModal(id);
      if (action === 'archive') {
        await LMS.request(`/digital-assets/${id}`, { method: 'DELETE' });
        toast('Digital asset archived', 'ok');
        return loadAssets();
      }
      if (action === 'preview') return showAssetPreview(await LMS.request(`/digital-assets/${id}`));
      if (['download', 'stream'].includes(action)) return openAccessModal(action, id);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function wireDigitalActionButtons(root = document) {
    root.querySelectorAll('[data-digital-action]').forEach(btn => {
      if (btn.dataset.actionWired === 'true') return;
      btn.dataset.actionWired = 'true';
      btn.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        runAction(btn.dataset.digitalAction, btn.dataset.id);
      });
    });
  }

  function openResourceActionMenu(id) {
    closeResourceActionMenu();
    const asset = state.assets.find(item => item.id === id);
    const trigger = document.querySelector(`[data-digital-action="more"][data-id="${cssEscape(id)}"]`);
    const rect = trigger?.getBoundingClientRect();
    const top = Math.min((rect?.bottom || 120) + 8, window.innerHeight - 320);
    const left = Math.max(12, Math.min((rect?.right || window.innerWidth - 24) - 220, window.innerWidth - 236));
    const menu = document.createElement('div');
    menu.id = 'resourceActionMenu';
    menu.style.cssText = `position:fixed; top:${top}px; left:${left}px; width:220px; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; box-shadow:0 18px 45px rgba(15,23,42,0.18); padding:8px; z-index:10000;`;
    menu.innerHTML = `
      ${menuButton('preview', '👁️', 'Preview')}
      ${menuButton('view', 'ℹ️', 'View Details')}
      ${canManage ? menuButton('edit', '✏️', 'Edit Metadata') : ''}
      ${canManage ? menuButton('upload', '⬆️', 'Upload File') : ''}
      ${menuButton('download', '⬇️', 'Download Access')}
      ${menuButton('stream', '▶️', 'Stream Access')}
      ${menuButton('copy-code', '⧉', 'Copy Asset Code')}
      ${canManage ? '<div style="height:1px; background:#f1f5f9; margin:6px 4px;"></div>' + menuButton('archive', '🗄️', 'Archive Resource', true) : ''}
    `;
    document.body.appendChild(menu);
    menu.querySelectorAll('[data-menu-action]').forEach(btn => btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const action = btn.dataset.menuAction;
      closeResourceActionMenu();
      if (action === 'copy-code') return copyAssetCode(asset);
      runAction(action, id);
    }));
    setTimeout(() => document.addEventListener('click', closeResourceActionMenu, { once: true }), 0);
  }

  function closeResourceActionMenu() {
    document.getElementById('resourceActionMenu')?.remove();
  }

  function cssEscape(value) {
    if (window.CSS?.escape) return CSS.escape(String(value));
    return String(value).replace(/["\\]/g, '\\$&');
  }

  function menuButton(action, icon, label, danger = false) {
    return `<button type="button" data-menu-action="${action}" style="width:100%; border:none; background:#ffffff; color:${danger ? '#b91c1c' : '#334155'}; font-size:13px; font-weight:700; padding:10px 11px; border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:10px; text-align:left;" onmouseover="this.style.background='${danger ? '#fef2f2' : '#f8fafc'}'" onmouseout="this.style.background='#ffffff'"><span style="width:18px; text-align:center;">${icon}</span>${escapeHtml(label)}</button>`;
  }

  async function copyAssetCode(asset) {
    const code = asset?.assetCode || asset?.id;
    if (!code) return toast('No asset code found.', 'warn');
    try {
      await navigator.clipboard.writeText(code);
      toast('Asset code copied', 'ok');
    } catch (error) {
      toast(code, 'ok');
    }
  }

  function openCreateModal() {
    if (!canManage) return toast('You do not have permission to create digital resources.', 'warn');
    setModal(modal('Create Digital Resource', assetForm('create')));
    wireModalSubmit(submitCreate);
  }

  function openEditModal(asset) {
    setModal(modal('Edit Metadata', assetForm('edit', asset)));
    wireModalSubmit(event => submitEdit(event, asset.id));
  }

  function assetForm(mode, asset = {}) {
    const typeOptions = ['EBOOK','PDF','EPUB','MOBI','AUDIOBOOK','JOURNAL','MAGAZINE','RESEARCH_PAPER','VIDEO','OTHER'].map(v => `<option ${asset.assetType === v ? 'selected' : ''}>${v}</option>`).join('');
    const visibilityOptions = ['PUBLIC','MEMBERS_ONLY','STAFF_ONLY','PRIVATE'].map(v => `<option ${asset.visibility === v ? 'selected' : ''}>${v}</option>`).join('');
    const statusField = mode === 'edit' ? `<label>Status<select class="ea-input" name="status">${['DRAFT','ACTIVE','ARCHIVED','SUSPENDED'].map(v => `<option ${asset.status === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : '';
    return `<form class="ea-form-grid" id="assetForm">
      <label>Title<input class="ea-input" name="title" value="${escapeAttr(asset.title)}" required></label>
      <label>Subtitle<input class="ea-input" name="subtitle" value="${escapeAttr(asset.subtitle)}"></label>
      <label>Type<select class="ea-input" name="assetType" ${mode === 'edit' ? 'disabled' : ''}>${typeOptions}</select></label>
      <label>Format<input class="ea-input" name="fileFormat" value="${escapeAttr(asset.fileFormat || 'PDF')}" ${mode === 'edit' ? 'disabled' : ''} required></label>
      <label>ISBN<input class="ea-input" name="isbn" value="${escapeAttr(asset.isbn)}" ${mode === 'edit' ? 'disabled' : ''}></label>
      <label>Language<select class="ea-input" name="language" ${mode === 'edit' ? 'disabled' : ''}><option value="">Not set</option><option>ENGLISH</option><option>HINDI</option><option>TELUGU</option></select></label>
      <label>Pages<input class="ea-input" name="pageCount" type="number" min="0" value="${escapeAttr(asset.pageCount)}" ${mode === 'edit' ? 'disabled' : ''}></label>
      <label>Duration seconds<input class="ea-input" name="duration" type="number" min="0" value="${escapeAttr(asset.duration)}" ${mode === 'edit' ? 'disabled' : ''}></label>
      <label>Thumbnail URL<input class="ea-input" name="thumbnailUrl" value="${escapeAttr(asset.thumbnailUrl)}"></label>
      <label>Preview URL<input class="ea-input" name="previewUrl" value="${escapeAttr(asset.previewUrl)}"></label>
      <label>Visibility<select class="ea-input" name="visibility">${visibilityOptions}</select></label>${statusField}
      <label class="inv-span-2">Description<input class="ea-input" name="description" value="${escapeAttr(asset.description)}"></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">${mode === 'edit' ? 'Update' : 'Create'}</button></div>
    </form>`;
  }

  async function submitCreate(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = {
      title: val(form, 'title'), subtitle: val(form, 'subtitle'), description: val(form, 'description'),
      isbn: val(form, 'isbn'), assetType: val(form, 'assetType'), fileFormat: val(form, 'fileFormat'),
      language: val(form, 'language') || null, pageCount: optionalNumber(form, 'pageCount'), duration: optionalNumber(form, 'duration'),
      thumbnailUrl: val(form, 'thumbnailUrl'), previewUrl: val(form, 'previewUrl'), visibility: val(form, 'visibility')
    };
    try {
      await LMS.request('/digital-assets', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast('Digital asset metadata created', 'ok');
      loadAssets();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function submitEdit(event, id) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = {
      title: val(form, 'title'), subtitle: val(form, 'subtitle'), description: val(form, 'description'),
      thumbnailUrl: val(form, 'thumbnailUrl'), previewUrl: val(form, 'previewUrl'), visibility: val(form, 'visibility'), status: val(form, 'status')
    };
    try {
      await LMS.request(`/digital-assets/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      closeModal();
      toast('Digital asset updated', 'ok');
      loadAssets();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openCreateUploadModal(defaultType = '') {
    if (!canManage) return toast('You do not have permission to upload digital resources.', 'warn');
    setModal(modal('Create & Upload Resource', uploadCreateForm(defaultType)));
    wireModalSubmit(submitCreateUpload);
    const form = document.getElementById('createUploadForm');
    form?.file?.addEventListener('change', () => {
      const file = form.file.files[0];
      if (!file) return;
      if (!form.title.value.trim()) form.title.value = titleFromFileName(file.name);
      if (!form.fileFormat.value.trim()) form.fileFormat.value = inferFileFormat(file.name);
    });
  }

  function uploadCreateForm(defaultType = '') {
    const typeOptions = ['EBOOK','PDF','EPUB','MOBI','AUDIOBOOK','JOURNAL','MAGAZINE','RESEARCH_PAPER','VIDEO','OTHER']
      .map(v => `<option value="${v}" ${defaultType === v ? 'selected' : ''}>${displayType(v)}</option>`).join('');
    const visibilityOptions = ['PUBLIC','MEMBERS_ONLY','STAFF_ONLY','PRIVATE']
      .map(v => `<option value="${v}">${displayType(v)}</option>`).join('');
    return `<form class="ea-form-grid" id="createUploadForm">
      <label class="inv-span-2">File<input class="ea-input" name="file" type="file" required></label>
      <label>Title<input class="ea-input" name="title" placeholder="Resource title" required></label>
      <label>Type<select class="ea-input" name="assetType" required>${typeOptions}</select></label>
      <label>Format<input class="ea-input" name="fileFormat" placeholder="PDF, EPUB, MP4..." required></label>
      <label>Visibility<select class="ea-input" name="visibility" required>${visibilityOptions}</select></label>
      <label>ISBN / Code<input class="ea-input" name="isbn" placeholder="Optional"></label>
      <label>Language<select class="ea-input" name="language"><option value="">Not set</option><option>ENGLISH</option><option>HINDI</option><option>TELUGU</option></select></label>
      <label>Pages<input class="ea-input" name="pageCount" type="number" min="0"></label>
      <label>Duration seconds<input class="ea-input" name="duration" type="number" min="0"></label>
      <label class="inv-span-2">Subtitle<input class="ea-input" name="subtitle" placeholder="Optional"></label>
      <label class="inv-span-2">Description<input class="ea-input" name="description" placeholder="Optional"></label>
      <label class="inv-span-2">Thumbnail URL<input class="ea-input" name="thumbnailUrl" placeholder="Optional"></label>
      <label class="inv-span-2">Preview URL<input class="ea-input" name="previewUrl" placeholder="Optional"></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Create & Upload</button></div>
    </form>`;
  }

  async function submitCreateUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = form.file.files[0];
    if (!file) return toast('Choose a file to upload.', 'warn');
    const metadata = {
      title: val(form, 'title'), subtitle: val(form, 'subtitle'), description: val(form, 'description'),
      isbn: val(form, 'isbn'), assetType: val(form, 'assetType'), fileFormat: (val(form, 'fileFormat') || inferFileFormat(file.name)),
      language: val(form, 'language') || null, pageCount: optionalNumber(form, 'pageCount'), duration: optionalNumber(form, 'duration'),
      thumbnailUrl: val(form, 'thumbnailUrl'), previewUrl: val(form, 'previewUrl'), visibility: val(form, 'visibility')
    };
    const fd = new FormData();
    fd.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    fd.append('file', file);
    fd.append('changeLog', 'Initial upload');
    try {
      const data = await uploadMultipart('/api/v1/digital-assets/upload', fd);
      closeModal();
      toast(`Uploaded ${data.title || metadata.title}`, 'ok');
      await refreshDigitalLibrary();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openBulkUploadModal(defaultType = 'OTHER', title = 'Bulk Upload Resources') {
    if (!canManage) return toast('You do not have permission to upload digital resources.', 'warn');
    const typeOptions = ['EBOOK','PDF','EPUB','MOBI','AUDIOBOOK','JOURNAL','MAGAZINE','RESEARCH_PAPER','VIDEO','OTHER']
      .map(v => `<option value="${v}" ${defaultType === v ? 'selected' : ''}>${displayType(v)}</option>`).join('');
    const visibilityOptions = ['PUBLIC','MEMBERS_ONLY','STAFF_ONLY','PRIVATE']
      .map(v => `<option value="${v}">${displayType(v)}</option>`).join('');
    setModal(modal(title, `<form class="ea-form-grid" id="bulkUploadForm">
      <label class="inv-span-2">Files<input class="ea-input" name="files" type="file" multiple required></label>
      <label>Type<select class="ea-input" name="assetType" required>${typeOptions}</select></label>
      <label>Visibility<select class="ea-input" name="visibility" required>${visibilityOptions}</select></label>
      <label class="inv-span-2">Description<input class="ea-input" name="description" placeholder="Optional shared description"></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Upload Files</button></div>
    </form>`));
    wireModalSubmit(submitBulkUpload);
  }

  async function submitBulkUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = Array.from(form.elements.files.files || []);
    if (!files.length) return toast('Choose files to upload.', 'warn');
    const fd = new FormData();
    files.forEach(file => fd.append('files', file));
    const params = new URLSearchParams({
      assetType: val(form, 'assetType'),
      visibility: val(form, 'visibility')
    });
    if (val(form, 'description')) params.set('description', val(form, 'description'));
    try {
      const data = await uploadMultipart(`/api/v1/digital-assets/bulk-upload?${params}`, fd);
      closeModal();
      toast(`${Array.isArray(data) ? data.length : files.length} resources uploaded`, 'ok');
      await refreshDigitalLibrary();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function openUploadModal(id) {
    setModal(modal('Upload Resource File', `<form class="ea-form-grid" id="uploadForm">
      <label class="inv-span-2">File<input class="ea-input" name="file" type="file" required></label>
      <label class="inv-span-2">Change log<input class="ea-input" name="changeLog" placeholder="Initial upload or replacement note"></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Upload</button></div>
    </form>`));
    wireModalSubmit(event => uploadFile(event, id));
  }

  async function uploadFile(event, id) {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData();
    fd.append('file', form.file.files[0]);
    if (form.changeLog.value.trim()) fd.append('changeLog', form.changeLog.value.trim());
    try {
      const response = await fetch(`/api/v1/digital-assets/${id}/upload`, { method: 'POST', headers: authHeader(), body: fd });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || body.error || 'Upload failed');
      closeModal();
      toast('Digital asset file uploaded', 'ok');
      await refreshDigitalLibrary();
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function uploadMultipart(url, formData) {
    const response = await fetch(url, { method: 'POST', headers: authHeader(), body: formData });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || body.error || 'Upload failed');
    return body.data ?? body;
  }

  async function refreshDigitalLibrary() {
    await loadSummary();
    await loadAssets();
  }

  function openAccessModal(action, id) {
    setModal(modal(`${titleCase(action)} Resource`, `<form class="ea-form-grid" id="accessForm">
      <label>Member ID<input class="ea-input" name="memberId" required></label>
      <label>Device<input class="ea-input" name="device" placeholder="Optional"></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Continue</button></div>
    </form>`));
    wireModalSubmit(event => accessAsset(event, action, id));
  }

  async function accessAsset(event, action, id) {
    event.preventDefault();
    const form = event.currentTarget;
    const params = new URLSearchParams({ memberId: form.memberId.value.trim() });
    if (form.device.value.trim()) params.set('device', form.device.value.trim());
    try {
      const method = action === 'download' ? 'POST' : 'GET';
      const data = await LMS.request(`/digital-assets/${id}/${action}?${params}`, { method, body: method === 'POST' ? '{}' : undefined });
      showJson(`${titleCase(action)} Access`, data);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  async function loadCollections() {
    try {
      setStatus('Loading collections');
      state.collections = await LMS.request('/collections');
      renderCollections();
      setStatus(`${state.collections.length} collections loaded`);
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function renderCollections() {
    const realCollectionTbody = document.getElementById('collectionRows');
    if (realCollectionTbody) {
      const realCollectionItems = state.collections || [];
      realCollectionTbody.innerHTML = realCollectionItems.length ? realCollectionItems.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:16px 12px;"><input type="checkbox"></td>
          <td style="padding:16px 12px; font-weight:700; color:#2563eb;">${escapeHtml(item.name)}</td>
          <td style="padding:16px 12px; color:#475569; max-width:280px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.description || '')}</td>
          <td style="padding:16px 12px; font-weight:600; color:#334155;">Collection</td>
          <td style="padding:16px 12px;"><span style="font-size:11px; font-weight:700; color:${item.visibility === 'PRIVATE' ? '#b45309' : '#15803d'}; background:${item.visibility === 'PRIVATE' ? '#fef3c7' : '#dcfce7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(item.visibility))}</span></td>
          <td style="padding:16px 12px; font-weight:700; color:#334155;">0</td>
          <td style="padding:16px 12px; color:#475569;">${escapeHtml(item.owner || '-')}</td>
          <td style="padding:16px 12px; color:#475569;">${escapeHtml(dateLabel(item.createdAt))}</td>
          <td style="padding:16px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">Active</span></td>
          <td style="padding:16px 12px; text-align:right; white-space:nowrap;">-</td>
        </tr>
      `).join('') : emptyRow(10, 'No digital collections found in the database.');
      updateSectionPagination('collections', realCollectionItems.length, 'collections');
      return;
    }
    const bookSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    const fileSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
    const folderSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
    const filmSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`;

    const items = state.collections && state.collections.length ? state.collections : [
      { id: '1', name: 'Computer Science Essentials', desc: 'Fundamental books and papers on computer science topics.', type: 'Books', visibility: 'Public', resources: '1,245', user: 'speedlearn', date: 'May 20, 2025', status: 'Active', stroke: '#2563eb', color: '#eff6ff', icon: bookSvg },
      { id: '2', name: 'AI & Machine Learning', desc: 'Research papers, journals, and eBooks on AI & ML.', type: 'Mixed', visibility: 'Public', resources: '2,560', user: 'speedlearn', date: 'May 18, 2025', status: 'Active', stroke: '#10b981', color: '#ecfdf5', icon: folderSvg },
      { id: '3', name: 'Medical & Healthcare', desc: 'Resources related to medicine, healthcare, and life sciences.', type: 'eBooks', visibility: 'Private', resources: '980', user: 'speedlearn', date: 'May 15, 2025', status: 'Active', stroke: '#8b5cf6', color: '#f5f3ff', icon: fileSvg },
      { id: '4', name: 'Engineering Reference', desc: 'Reference materials for various engineering disciplines.', type: 'Books', visibility: 'Public', resources: '1,870', user: 'speedlearn', date: 'May 10, 2025', status: 'Active', stroke: '#ea580c', color: '#fff7ed', icon: bookSvg },
      { id: '5', name: 'Business & Management', desc: 'eBooks and case studies on business and management.', type: 'eBooks', visibility: 'Public', resources: '1,134', user: 'speedlearn', date: 'May 08, 2025', status: 'Active', stroke: '#0284c7', color: '#eff6ff', icon: fileSvg },
      { id: '6', name: 'Research Collection 2024', desc: 'Curated research papers from 2024 publications.', type: 'Papers', visibility: 'Private', resources: '2,342', user: 'speedlearn', date: 'May 05, 2025', status: 'Draft', stroke: '#db2777', color: '#fdf2f8', icon: fileSvg },
      { id: '7', name: 'Multimedia Learning', desc: 'Videos, audio lectures, and multimedia content.', type: 'Multimedia', visibility: 'Public', resources: '327', user: 'speedlearn', date: 'Apr 28, 2025', status: 'Active', stroke: '#ca8a04', color: '#fef9c3', icon: filmSvg },
      { id: '8', name: 'Archived Collection', desc: 'Old and archived resources for reference.', type: 'Mixed', visibility: 'Private', resources: '0', user: 'speedlearn', date: 'Apr 20, 2025', status: 'Archived', stroke: '#475569', color: '#f1f5f9', icon: folderSvg }
    ];

    const tbody = document.getElementById('collectionRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:16px 12px;"><input type="checkbox"></td>
          <td style="padding:16px 12px; font-weight:700; color:#2563eb;">
            <div style="display:flex; align-items:center; gap:10px;">
              <div style="width:28px; height:28px; border-radius:6px; background:${item.color || '#eff6ff'}; color:${item.stroke || '#2563eb'}; display:flex; align-items:center; justify-content:center;">${item.icon}</div>
              <span style="cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.name || item.collectionName)}</span>
            </div>
          </td>
          <td style="padding:16px 12px; color:#475569; max-width:280px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.desc || item.description || '')}</td>
          <td style="padding:16px 12px; font-weight:600; color:#334155;">${escapeHtml(item.type || 'Mixed')}</td>
          <td style="padding:16px 12px;"><span style="font-size:11px; font-weight:700; color:${item.visibility === 'Private' ? '#b45309' : '#15803d'}; background:${item.visibility === 'Private' ? '#fef3c7' : '#dcfce7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.visibility)}</span></td>
          <td style="padding:16px 12px; font-weight:700; color:#334155;">${escapeHtml(String(item.resources))}</td>
          <td style="padding:16px 12px; color:#475569;">${escapeHtml(item.user || 'speedlearn')}</td>
          <td style="padding:16px 12px; color:#475569;">${escapeHtml(item.date || '')}</td>
          <td style="padding:16px 12px;"><span style="font-size:11px; font-weight:700; color:${item.status === 'Active' ? '#15803d' : item.status === 'Draft' ? '#2563eb' : '#64748b'}; background:${item.status === 'Active' ? '#dcfce7' : item.status === 'Draft' ? '#eff6ff' : '#f1f5f9'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span></td>
          <td style="padding:16px 12px; text-align:right; white-space:nowrap;"><button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button> <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button></td>
        </tr>
      `).join('');
    }
  }
  function renderDedicatedResources() {
    const realResourceTbody = document.getElementById('dedicatedResourceRows');
    if (realResourceTbody) {
      realResourceTbody.innerHTML = state.assets.length ? state.assets.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="width:36px; height:46px; border-radius:6px; background:${resourceTone(asset.assetType).bg}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0; overflow:hidden;">
                ${asset.thumbnailUrl ? `<img src="${escapeAttr(asset.thumbnailUrl)}" alt="" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:12px; font-weight:850; color:${resourceTone(asset.assetType).stroke};">${escapeHtml(resourceInitials(asset))}</span>`}
              </div>
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(asset.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(asset.subtitle || asset.description || '-')}</span>
                <span style="font-size:10px; color:#94a3b8; display:block; margin-top:1px;">${escapeHtml(codeLabel(asset))}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${resourceTone(asset.assetType).stroke}; background:${resourceTone(asset.assetType).bg}; padding:4px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:5px;">
              ${resourceIcon(asset.assetType)} ${escapeHtml(displayType(asset.assetType))}
            </span>
          </td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(asset.subtitle || 'Unassigned')}</td>
          <td style="padding:14px 12px;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="color:${formatTone(asset.fileFormat).stroke}; font-weight:700; font-size:11px; background:${formatTone(asset.fileFormat).bg}; padding:2px 5px; border-radius:4px;">${escapeHtml(asset.fileFormat || '-')}</span>
              <span style="font-size:11px; color:#64748b;">${formatBytes(asset.fileSize)}</span>
            </div>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${asset.visibility === 'PRIVATE' ? '#b45309' : '#15803d'}; background:${asset.visibility === 'PRIVATE' ? '#fef3c7' : '#dcfce7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(asset.visibility))}</span>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${asset.status === 'ACTIVE' ? '#15803d' : asset.status === 'DRAFT' ? '#1d4ed8' : '#64748b'}; background:${asset.status === 'ACTIVE' ? '#dcfce7' : asset.status === 'DRAFT' ? '#eff6ff' : '#f1f5f9'}; padding:3px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span>
          </td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(dateLabel(asset.createdAt))}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">0</td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" data-digital-action="preview" data-id="${asset.id}" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;" title="Preview">👁️</button>
            <button class="ea-btn tiny" data-digital-action="more" data-id="${asset.id}" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;" title="More actions">⋮</button>
          </td>
        </tr>
      `).join('') : emptyRow(10, 'No digital resources found in the database.');
      renderResourceSectionStats();
      wireDigitalActionButtons();
      return;
    }
    const bookSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    const fileSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
    const filmSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>`;
    const audioSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    
    const items = [
      { id: '1', title: 'Deep Learning Advances', author: 'Ian Goodfellow, Yoshua Bengio', code: 'ISBN: 978-0262035613', type: 'Book', typeStroke: '#2563eb', typeBg: '#eff6ff', typeIcon: bookSvg, collection: 'Computer Science Essentials', format: 'PDF', formatSize: '15.6 MB', visibility: 'Public', status: 'Published', date: 'May 20, 2025 10:24 AM', downloads: '1,245', color: '#eff6ff', thumbEmoji: '📘' },
      { id: '2', title: 'AI in Healthcare: Current Trends', author: 'Sarah Johnson et al.', code: 'DOI: 10.1000/aihealth.2025.001', type: 'Research Paper', typeStroke: '#8b5cf6', typeBg: '#f5f3ff', typeIcon: fileSvg, collection: 'Medical & Healthcare', format: 'PDF', formatSize: '2.3 MB', visibility: 'Public', status: 'Published', date: 'May 18, 2025 09:15 AM', downloads: '980', color: '#f5f3ff', thumbEmoji: '🧬' },
      { id: '3', title: 'Clean Code Handbook', author: 'Robert C. Martin', code: 'ISBN: 978-0132350884', type: 'eBook', typeStroke: '#10b981', typeBg: '#ecfdf5', typeIcon: bookSvg, collection: 'Programming & Development', format: 'EPUB', formatSize: '5.8 MB', visibility: 'Private', status: 'Processing', date: 'May 15, 2025 02:40 PM', downloads: '560', color: '#ecfdf5', thumbEmoji: '💻' },
      { id: '4', title: 'Quantum Computing Basics', author: 'Dr. Michael Nielsen', code: 'Dr. Michael Nielsen', type: 'Video', typeStroke: '#ea580c', typeBg: '#fff7ed', typeIcon: filmSvg, collection: 'Engineering Reference', format: 'MP4', formatSize: '120.4 MB', visibility: 'Public', status: 'Published', date: 'May 10, 2025 11:30 AM', downloads: '1,890', color: '#fff7ed', thumbEmoji: '🎥' },
      { id: '5', title: 'Introduction to Data Structures', author: 'Audio Lecture Series', code: 'Duration: 02:18:45', type: 'Audio', typeStroke: '#a855f7', typeBg: '#f3e8ff', typeIcon: audioSvg, collection: 'Computer Science Essentials', format: 'MP3', formatSize: '85.2 MB', visibility: 'Public', status: 'Published', date: 'May 08, 2025 08:55 AM', downloads: '430', color: '#f3e8ff', thumbEmoji: '🎧' },
      { id: '6', title: 'Nature Journal - May 2024', author: 'Nature Publishing Group', code: 'ISSN: 0028-0836', type: 'Journal', typeStroke: '#ca8a04', typeBg: '#fef9c3', typeIcon: fileSvg, collection: 'Journals & Magazines', format: 'PDF', formatSize: '8.1 MB', visibility: 'Public', status: 'Published', date: 'May 05, 2025 04:20 PM', downloads: '1,120', color: '#fef9c3', thumbEmoji: '🌿' }
    ];

    const tbody = document.getElementById('dedicatedResourceRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="width:36px; height:46px; border-radius:6px; background:${item.color}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0;">${item.thumbEmoji}</div>
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.author)}</span>
                <span style="font-size:10px; color:#94a3b8; display:block; margin-top:1px;">${escapeHtml(item.code)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.typeStroke}; background:${item.typeBg}; padding:4px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:5px;">
              ${item.typeIcon} ${escapeHtml(item.type)}
            </span>
          </td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(item.collection)}</td>
          <td style="padding:14px 12px;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="color:#ef4444; font-weight:700; font-size:11px; background:#fef2f2; padding:2px 5px; border-radius:4px;">${escapeHtml(item.format)}</span>
              <span style="font-size:11px; color:#64748b;">${escapeHtml(item.formatSize)}</span>
            </div>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.visibility === 'Private' ? '#b45309' : '#15803d'}; background:${item.visibility === 'Private' ? '#fef3c7' : '#dcfce7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.visibility)}</span>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Published' ? '#15803d' : '#1d4ed8'}; background:${item.status === 'Published' ? '#dcfce7' : '#eff6ff'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.date)}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">${escapeHtml(item.downloads)}</td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">👁️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderEbooks() {
    const realEbookTbody = document.getElementById('ebookTableRows');
    if (realEbookTbody) {
      const realEbookItems = state.assets.filter(asset => ['EBOOK','EPUB','MOBI','PDF'].includes(asset.assetType));
      realEbookTbody.innerHTML = realEbookItems.length ? realEbookItems.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; display:block; font-size:13.5px;">${escapeHtml(asset.title)}</strong><span style="font-size:11px; color:#64748b;">${escapeHtml(codeLabel(asset))}</span><span style="font-size:10px; color:#94a3b8; display:block;">Version ${escapeHtml(asset.version)}</span></td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(asset.subtitle || '-')}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(displayType(asset.assetType))}</td>
          <td style="padding:14px 12px;"><span style="color:#ef4444; font-weight:700; font-size:11px; background:#fef2f2; padding:2px 6px; border-radius:4px;">${escapeHtml(asset.fileFormat)}</span></td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(asset.language || '-')}</td>
          <td style="padding:14px 12px; font-weight:600; color:#334155;">${escapeHtml(asset.pageCount || '-')}</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(dateLabel(asset.createdAt))}</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span></td>
          <td style="padding:14px 12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
        </tr>
      `).join('') : emptyRow(10, 'No eBook records found in the database.');
      updateSectionPagination('ebooks', realEbookItems.length, 'eBooks');
      renderEbookStats();
      wireDigitalActionButtons();
      return;
    }
    const items = [
      { id: '1', title: 'Deep Learning Advances', code: 'ISBN: 978-0262035613', edition: '2nd Edition', author: 'Ian Goodfellow, Yoshua Bengio', category: 'Computer Science & AI', format: 'PDF', language: 'English', copies: '3 / 5 Available', date: 'May 20, 2025 10:24 AM', status: 'Published', color: '#eff6ff', thumbEmoji: '📘' },
      { id: '2', title: 'Introduction to Data Science', code: 'ISBN: 978-1449361327', edition: '1st Edition', author: 'Joel Grus', category: 'Data Science', format: 'EPUB', language: 'English', copies: '4 / 4 Available', date: 'May 18, 2025 09:15 AM', status: 'Published', color: '#f5f3ff', thumbEmoji: '📊' },
      { id: '3', title: 'AI in Healthcare', code: 'ISBN: 978-0128212546', edition: '1st Edition', author: 'Adam Bohr, Kaveh Memarzadeh', category: 'Medical & Healthcare', format: 'PDF', language: 'English', copies: '2 / 3 Available', date: 'May 15, 2025 02:40 PM', status: 'Published', color: '#ecfdf5', thumbEmoji: '🧬' },
      { id: '4', title: 'Clean Code', code: 'ISBN: 978-0132350884', edition: '1st Edition', author: 'Robert C. Martin', category: 'Programming & Development', format: 'EPUB', language: 'English', copies: '5 / 5 Available', date: 'May 12, 2025 11:30 AM', status: 'Published', color: '#fff7ed', thumbEmoji: '💻' },
      { id: '5', title: 'Business Analytics', code: 'ISBN: 978-1119527395', edition: '2nd Edition', author: 'James R. Evans', category: 'Business & Management', format: 'PDF', language: 'English', copies: '1 / 2 Available', date: 'May 08, 2025 08:55 AM', status: 'Processing', color: '#f3e8ff', thumbEmoji: '📈' },
      { id: '6', title: 'Principles of Economics', code: 'ISBN: 978-0134517757', edition: '8th Edition', author: 'N. Gregory Mankiw', category: 'Economics', format: 'PDF', language: 'English', copies: '3 / 3 Available', date: 'May 05, 2025 04:20 PM', status: 'Published', color: '#fef9c3', thumbEmoji: '💰' },
      { id: '7', title: 'Design Patterns', code: 'ISBN: 978-0201633610', edition: '1st Edition', author: 'Erich Gamma, Richard Helm, Ralph Johnson', category: 'Software Engineering', format: 'PDF', language: 'English', copies: '2 / 2 Available', date: 'Apr 28, 2025 10:15 AM', status: 'Published', color: '#f1f5f9', thumbEmoji: '🧩' },
      { id: '8', title: 'Mindset: The New Psychology of Success', code: 'ISBN: 978-0345472328', edition: '1st Edition', author: 'Carol S. Dweck', category: 'Psychology & Self-Help', format: 'EPUB', language: 'English', copies: '4 / 4 Available', date: 'Apr 25, 2025 09:05 AM', status: 'Published', color: '#fdf2f8', thumbEmoji: '🧠' }
    ];

    const tbody = document.getElementById('ebookTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="width:36px; height:46px; border-radius:6px; background:${item.color}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0;">${item.thumbEmoji}</div>
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.code)}</span>
                <span style="font-size:10px; color:#94a3b8; display:block; margin-top:1px;">${escapeHtml(item.edition)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.author)}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.category)}</td>
          <td style="padding:14px 12px;">
            <span style="color:${item.format === 'PDF' ? '#ef4444' : '#10b981'}; font-weight:700; font-size:11px; background:${item.format === 'PDF' ? '#fef2f2' : '#ecfdf5'}; padding:2px 6px; border-radius:4px;">${escapeHtml(item.format)}</span>
          </td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.language)}</td>
          <td style="padding:14px 12px; font-weight:600; color:#334155;">${escapeHtml(item.copies)}</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.date)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Published' ? '#15803d' : '#1d4ed8'}; background:${item.status === 'Published' ? '#dcfce7' : '#eff6ff'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">👁️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderPapers() {
    const realPaperTbody = document.getElementById('paperTableRows');
    if (realPaperTbody) {
      const realPaperItems = state.assets.filter(asset => asset.assetType === 'RESEARCH_PAPER');
      realPaperTbody.innerHTML = realPaperItems.length ? realPaperItems.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; display:block; font-size:13.5px;">${escapeHtml(asset.title)}</strong><span style="font-size:11px; color:#64748b;">Research paper</span></td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(asset.subtitle || '-')}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(asset.description || '-')}</td>
          <td style="padding:14px 12px; font-weight:600; color:#334155;">${asset.createdAt ? new Date(asset.createdAt).getFullYear() : '-'}</td>
          <td style="padding:14px 12px; color:#64748b; font-family:monospace; font-size:11px;">${escapeHtml(asset.assetCode || asset.isbn || '-')}</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(asset.visibility))}</span></td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">0</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">-</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span></td>
          <td style="padding:14px 12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
        </tr>
      `).join('') : emptyRow(11, 'No research paper records found in the database.');
      updateSectionPagination('papers', realPaperItems.length, 'research papers');
      renderPaperStats();
      wireDigitalActionButtons();
      return;
    }
    const items = [
      { id: '1', title: 'Deep Learning Approaches for Medical Image Analysis', type: 'Journal Article', authors: 'A. Sharma, R. Verma, P. Gupta', journal: 'IEEE Transactions on Medical Imaging', year: '2024', doi: '10.1109/TMI.2024.1234567', access: 'Open Access', downloads: '1,245', citations: '98', status: 'Published', thumbEmoji: '🧬', color: '#eff6ff' },
      { id: '2', title: 'Quantum Computing: Current Trends and Future Directions', type: 'Review Paper', authors: 'M. Ahsan, K. Singh', journal: 'ACM Computing Surveys', year: '2024', doi: '10.1145/2579876', access: 'Open Access', downloads: '980', citations: '76', status: 'Published', thumbEmoji: '💻', color: '#f5f3ff' },
      { id: '3', title: 'Sustainable Smart Cities: A Systematic Review', type: 'Conference Paper', authors: 'P. Nair, L. Thomas', journal: 'Springer - SmartCity 2024', year: '2024', doi: '10.1007/978-3-031-12345-6_12', access: 'Restricted', downloads: '560', citations: '32', status: 'Published', thumbEmoji: '🏙️', color: '#fff7ed' },
      { id: '4', title: 'A Novel Framework for Natural Language Processing', type: 'Journal Article', authors: 'V. Patel, R. Mehta, S. Joshi', journal: 'Journal of Artificial Intelligence Research', year: '2023', doi: '10.1613/jair.12345', access: 'Open Access', downloads: '1,870', citations: '124', status: 'Published', thumbEmoji: '📝', color: '#ecfdf5' },
      { id: '5', title: 'Blockchain Technology and its Real-World Applications', type: 'Survey Paper', authors: 'D. K, Y. Yadav', journal: 'International Journal of Computer Applications', year: '2023', doi: '10.5120/ijca2023910456', access: 'Open Access', downloads: '1,120', citations: '41', status: 'Published', thumbEmoji: '🔗', color: '#f3e8ff' },
      { id: '6', title: 'IoT Security: Challenges and Research Opportunities', type: 'Journal Article', authors: 'S. Banerjee, A. Roy', journal: 'Future Generation Computer Systems', year: '2023', doi: '10.1016/j.future.2023.01.012', access: 'Restricted', downloads: '760', citations: '29', status: 'Published', thumbEmoji: '🔒', color: '#fdf2f8' },
      { id: '7', title: 'Edge Computing for Real-time Data Analytics', type: 'Conference Paper', authors: 'K. Reddy, T. Verma', journal: 'IEEE - ICCE 2023', year: '2023', doi: '10.1109/ICCE56215.2023.1001234', access: 'Open Access', downloads: '530', citations: '18', status: 'Draft', thumbEmoji: '🌐', color: '#fef9c3' },
      { id: '8', title: '5G and Beyond: Technologies and Future Prospects', type: 'Review Paper', authors: 'R. Mishra, P. Dubey', journal: 'IEEE Communications Surveys & Tutorials', year: '2022', doi: '10.1109/COMST.2022.1005678', access: 'Open Access', downloads: '1,456', citations: '65', status: 'Published', thumbEmoji: '📡', color: '#eff6ff' }
    ];

    const tbody = document.getElementById('paperTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex !important; flex-direction:row !important; flex-wrap:nowrap !important; gap:12px; align-items:center !important;">
              <div style="width:36px; height:46px; border-radius:6px; background:${item.color}; border:1px solid #e2e8f0; display:flex !important; align-items:center !important; justify-content:center !important; font-size:18px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0;">${item.thumbEmoji}</div>
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.type)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.authors)}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.journal)}</td>
          <td style="padding:14px 12px; font-weight:600; color:#334155;">${escapeHtml(item.year)}</td>
          <td style="padding:14px 12px; color:#64748b; font-family:monospace; font-size:11px;">${escapeHtml(item.doi)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.access === 'Open Access' ? '#15803d' : '#d97706'}; background:${item.access === 'Open Access' ? '#dcfce7' : '#fef3c7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.access)}</span>
          </td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">${escapeHtml(item.downloads)}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">${escapeHtml(item.citations)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Published' ? '#15803d' : '#1d4ed8'}; background:${item.status === 'Published' ? '#dcfce7' : '#eff6ff'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">👁️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderJournals() {
    const realJournalTbody = document.getElementById('journalTableRows');
    if (realJournalTbody) {
      const realJournalItems = state.assets.filter(asset => ['JOURNAL','MAGAZINE'].includes(asset.assetType));
      realJournalTbody.innerHTML = realJournalItems.length ? realJournalItems.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; display:block; font-size:13.5px;">${escapeHtml(asset.title)}</strong><span style="font-size:11px; color:#64748b;">${escapeHtml(asset.subtitle || displayType(asset.assetType))}</span></td>
          <td style="padding:14px 12px; color:#475569; font-size:11.5px; white-space:nowrap;">${escapeHtml(asset.isbn || asset.assetCode || '-')}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(asset.storageProvider || '-')}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(asset.description || '-')}</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#16a34a; background:#dcfce7; padding:4px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(asset.visibility))}</span></td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#16a34a; background:#dcfce7; padding:4px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span></td>
          <td style="padding:14px 12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
        </tr>
      `).join('') : emptyRow(8, 'No journal or magazine records found in the database.');
      updateSectionPagination('journals', realJournalItems.length, 'journals');
      renderJournalStats();
      wireDigitalActionButtons();
      return;
    }
    const items = [
      { id: '1', title: 'IEEE Transactions on Medical Imaging', publisher: 'IEEE', issn: '0278-0062 / 1558-254X', subject: 'Medical Imaging', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#1e40af; color:#ffffff; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; font-family:sans-serif; flex-shrink:0;">IEEE</div>` },
      { id: '2', title: 'Nature', publisher: 'Springer Nature', issn: '0028-0836 / 1476-4687', subject: 'Multidisciplinary Sciences', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#ecfdf5; color:#10b981; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid #d1fae5; flex-shrink:0;">🌿</div>` },
      { id: '3', title: 'The New England Journal of Medicine', publisher: 'NEJM Group', issn: '0028-4793 / 1533-4406', subject: 'Medicine', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#fff7ed; color:#ea580c; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid #ffedd5; flex-shrink:0;">🏥</div>` },
      { id: '4', title: 'Journal of Machine Learning Research', publisher: 'JMLR.org', issn: '1532-4435 / 1533-7928', subject: 'Computer Science, AI & ML', access: 'Restricted', status: 'Expiring Soon', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#faf5ff; border:1px solid #f3e8ff; color:#a855f7; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:800; flex-shrink:0;">JMLR</div>` },
      { id: '5', title: 'The Lancet', publisher: 'Elsevier', issn: '0140-6736 / 1474-547X', subject: 'Medicine', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#eff6ff; border:1px solid #dbeafe; color:#1e40af; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:700; font-family:'Times New Roman', serif; flex-shrink:0;">L</div>` },
      { id: '6', title: 'ACM Computing Surveys', publisher: 'ACM', issn: '0360-0300 / 1557-7341', subject: 'Computer Science', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#ecfeff; border:1px solid #cffafe; color:#0891b2; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0;">💻</div>` },
      { id: '7', title: 'Journal of Business Research', publisher: 'Elsevier', issn: '0148-2963 / 1873-7794', subject: 'Business & Management', access: 'Restricted', status: 'Expiring Soon', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#fffbeb; border:1px solid #fef3c7; color:#d97706; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0;">📈</div>` },
      { id: '8', title: 'Physical Review Letters', publisher: 'American Physical Society (APS)', issn: '0031-9007 / 1079-7114', subject: 'Physics', access: 'Open Access', status: 'Active', logoHtml: `<div style="width:36px; height:36px; border-radius:6px; background:#1e3a8a; color:#ffffff; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; font-family:sans-serif; flex-shrink:0;">APS</div>` }
    ];

    const tbody = document.getElementById('journalTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex !important; flex-direction:row !important; flex-wrap:nowrap !important; gap:12px; align-items:center !important;">
              ${item.logoHtml}
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.publisher)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px; color:#475569; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.issn)}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.publisher)}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.subject)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.access === 'Open Access' ? '#16a34a' : '#d97706'}; background:${item.access === 'Open Access' ? '#dcfce7' : '#fef3c7'}; padding:4px 8px; border-radius:6px; display:inline-block; text-align:center; min-width:80px;">${escapeHtml(item.access)}</span>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Active' ? '#16a34a' : '#d97706'}; background:${item.status === 'Active' ? '#dcfce7' : '#fef3c7'}; padding:4px 8px; border-radius:6px; display:inline-block; text-align:center; min-width:80px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">👁️</button>
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">✏️</button>
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderMedia() {
    const realMediaTbody = document.getElementById('mediaTableRows');
    if (realMediaTbody) {
      const realMediaItems = state.assets.filter(asset => ['VIDEO','AUDIOBOOK','OTHER'].includes(asset.assetType));
      realMediaTbody.innerHTML = realMediaItems.length ? realMediaItems.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; display:block; font-size:13.5px;">${escapeHtml(asset.title)}</strong><span style="font-size:11px; color:#64748b;">${escapeHtml(asset.subtitle || '-')}</span><span style="font-size:10px; color:#94a3b8; display:block;">${escapeHtml(asset.description || '')}</span></td>
          <td style="padding:14px 12px;"><span style="font-size:11.5px; font-weight:700; color:#10b981;">● ${escapeHtml(displayType(asset.assetType))}</span></td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(asset.storageProvider || '-')}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(asset.duration ? `${asset.duration}s` : formatBytes(asset.fileSize))}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(asset.fileFormat)}</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(asset.visibility))}</span></td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span></td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(dateLabel(asset.createdAt))}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">0</td>
          <td style="padding:14px 12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
        </tr>
      `).join('') : emptyRow(11, 'No media records found in the database.');
      updateSectionPagination('media', realMediaItems.length, 'media resources');
      renderMediaStats();
      wireDigitalActionButtons();
      return;
    }
    const items = [
      { id: '1', title: 'Machine Learning Fundamentals', creator: 'Dr. Andrew Ng', description: 'Introduction to ML concepts', type: 'Video', collection: 'Computer Science Essentials', durationSize: '24:15', format: 'MP4 1080p', visibility: 'Public', status: 'Active', addedOn: 'May 20, 2025 10:24 AM', downloads: '1,245', color: '#ecfdf5', thumbEmoji: '🎥' },
      { id: '2', title: 'Data Science Podcast Ep. 12', creator: 'DataTalks', description: 'Interview with industry experts', type: 'Audio', collection: 'Data Science Talks', durationSize: '45:32', format: 'MP3 320 kbps', visibility: 'Public', status: 'Active', addedOn: 'May 18, 2025 09:15 AM', downloads: '980', color: '#f5f3ff', thumbEmoji: '🎵' },
      { id: '3', title: 'Galaxy Formation and Evolution', creator: 'NASA Space Images', description: 'Hubble Space Telescope', type: 'Image', collection: 'Astronomy Images', durationSize: '3.2 MB 2048 x 1365', format: 'JPG', visibility: 'Public', status: 'Active', addedOn: 'May 15, 2025 02:40 PM', downloads: '560', color: '#fff7ed', thumbEmoji: '🖼️' },
      { id: '4', title: 'Quantum Computing Basics', creator: 'Prof. David Smith', description: 'Lecture Slides', type: 'Presentation', collection: 'Engineering Lectures', durationSize: '8.7 MB 32 slides', format: 'PPTX', visibility: 'Public', status: 'Active', addedOn: 'May 12, 2025 11:30 AM', downloads: '430', color: '#eff6ff', thumbEmoji: '📊' },
      { id: '5', title: 'Rainforest Nature Documentary', creator: 'Nature Films', description: '4K Ultra HD', type: 'Video', collection: 'Nature Documentaries', durationSize: '03:12', format: 'MP4 4K', visibility: 'Public', status: 'Active', addedOn: 'May 10, 2025 09:05 AM', downloads: '760', color: '#ecfdf5', thumbEmoji: '🎥' },
      { id: '6', title: 'Historical Speeches Collection', creator: 'World History Archive', description: 'Audio Recordings', type: 'Audio', collection: 'History Archive', durationSize: '06:45', format: 'WAV Lossless', visibility: 'Restricted', status: 'Active', addedOn: 'May 08, 2025 04:20 PM', downloads: '320', color: '#f5f3ff', thumbEmoji: '🎵' },
      { id: '7', title: 'Global Energy Consumption 2024', creator: 'IEA Report', description: 'Infographic Data', type: 'Image', collection: 'Environmental Studies', durationSize: '1.1 MB 1920 x 1080', format: 'PNG', visibility: 'Public', status: 'Active', addedOn: 'May 05, 2025 10:10 AM', downloads: '210', color: '#fff7ed', thumbEmoji: '🖼️' },
      { id: '8', title: 'Artificial Intelligence Ethics', creator: 'Stanford University', description: 'Guest Lecture', type: 'Video', collection: 'AI & Ethics Lectures', durationSize: '51:20', format: 'MP4 1080p', visibility: 'Public', status: 'Active', addedOn: 'May 03, 2025 03:50 PM', downloads: '1,020', color: '#ecfdf5', thumbEmoji: '🎥' }
    ];

    const tbody = document.getElementById('mediaTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="position:relative; width:64px; height:44px; border-radius:6px; background:${item.color}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; font-size:22px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0; overflow:hidden;">
                ${item.thumbEmoji}
              </div>
              <div>
                <strong style="color:#2563eb; display:block; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.creator)}</span>
                <span style="font-size:10px; color:#94a3b8; display:block; margin-top:1px;">${escapeHtml(item.description)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11.5px; font-weight:700; color:${item.type === 'Video' ? '#10b981' : item.type === 'Audio' ? '#8b5cf6' : item.type === 'Image' ? '#f97316' : '#2563eb'}; display:inline-flex; align-items:center; gap:5px;">
              ● ${escapeHtml(item.type)}
            </span>
          </td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(item.collection)}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.durationSize)}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.format)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.visibility === 'Restricted' ? '#b45309' : '#15803d'}; background:${item.visibility === 'Restricted' ? '#fef3c7' : '#dcfce7'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.visibility)}</span>
          </td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.addedOn)}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">${escapeHtml(item.downloads)}</td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">👁️</button>
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">✏️</button>
            <button style="width:28px; height:28px; border-radius:50%; border:1px solid #cbd5e1; background:#ffffff; color:#64748b; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:4px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderMetadata() {
    const realMetadataTbody = document.getElementById('metadataTableRows');
    if (realMetadataTbody) {
      const realMetadataItems = state.assets || [];
      realMetadataTbody.innerHTML = realMetadataItems.length ? realMetadataItems.map(asset => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; font-size:13.5px;">${escapeHtml(asset.title)}</strong><span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(asset.assetCode || '-')}</span></td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(displayType(asset.assetType))}</td>
          <td style="padding:14px 12px; color:#475569; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeAttr(asset.description || '')}">${escapeHtml(asset.description || '-')}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:700;">${[asset.assetCode, asset.title, asset.subtitle, asset.description, asset.isbn, asset.assetType, asset.fileFormat, asset.language, asset.pageCount, asset.duration, asset.visibility, asset.status].filter(Boolean).length}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:700;">1</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(dateLabel(asset.updatedAt || asset.createdAt))}</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span></td>
          <td style="padding:14px 12px; text-align:right;"><div class="ea-row-actions" style="display:flex; justify-content:flex-end; gap:6px;">${buttons(asset)}</div></td>
        </tr>
      `).join('') : emptyRow(9, 'No asset metadata found in the database.');
      updateSectionPagination('metadata', realMetadataItems.length, 'metadata records');
      renderMetadataStats();
      wireDigitalActionButtons();
      return;
    }
    const items = [
      { id: '1', title: 'Dublin Core', schema: 'dc:2023', isDefault: true, resourceType: 'All Resources', desc: 'General metadata schema for resource description.', fields: '15', records: '98,421', updated: 'May 20, 2025 10:24 AM', status: 'Active', color: '#eff6ff', emoji: '📖' },
      { id: '2', title: 'MARC 21 Bibliographic', schema: 'marc21:bib', isDefault: false, resourceType: 'Books, eBooks, Journals', desc: 'Library of Congress MARC bibliographic format.', fields: '245', records: '45,231', updated: 'May 18, 2025 09:15 AM', status: 'Active', color: '#ecfdf5', emoji: '📗' },
      { id: '3', title: 'MODS', schema: 'mods:3.8', isDefault: false, resourceType: 'eBooks, Journals, Papers', desc: 'Metadata Object Description Schema for digital resources.', fields: '68', records: '22,134', updated: 'May 15, 2025 02:40 PM', status: 'Active', color: '#f5f3ff', emoji: '📘' },
      { id: '4', title: 'IEEE LOM', schema: 'lom:1.0', isDefault: false, resourceType: 'Multimedia, Learning Objects', desc: 'IEEE Learning Object Metadata standard.', fields: '77', records: '8,921', updated: 'May 12, 2025 11:30 AM', status: 'Active', color: '#fff7ed', emoji: '🎓' },
      { id: '5', title: 'EAD (Encoded Archival Description)', schema: 'ead:2002', isDefault: false, resourceType: 'Archives, Special Collections', desc: 'Encoded Archival Description for archival materials.', fields: '92', records: '3,456', updated: 'May 08, 2025 08:55 AM', status: 'Active', color: '#ecfdf5', emoji: '🗃' },
      { id: '6', title: 'VRA Core 4.0', schema: 'vra:4.0', isDefault: false, resourceType: 'Images, Visual Materials', desc: 'Metadata standard for works of art and visual resources.', fields: '34', records: '4,215', updated: 'May 05, 2025 04:20 PM', status: 'Active', color: '#fdf2f8', emoji: '🎨' },
      { id: '7', title: 'DataCite Metadata Schema 4.4', schema: 'datacite:4.4', isDefault: false, resourceType: 'Research Papers, Datasets', desc: 'Metadata schema for research data and publications.', fields: '58', records: '6,312', updated: 'Apr 28, 2025 10:10 AM', status: 'Active', color: '#fff7ed', emoji: '💾' },
      { id: '8', title: 'Custom - Conference Proceedings', schema: 'custom:conf_v1', isDefault: false, resourceType: 'Research Papers, Proceedings', desc: 'Custom metadata for conference proceedings.', fields: '31', records: '1,999', updated: 'Apr 25, 2025 09:05 AM', status: 'Draft', color: '#f1f5f9', emoji: '⚙️' }
    ];

    const tbody = document.getElementById('metadataTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="width:36px; height:36px; border-radius:8px; background:${item.color}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0;">
                ${item.emoji}
              </div>
              <div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <strong style="color:#2563eb; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                  ${item.isDefault ? `<span style="font-size:9.5px; font-weight:700; color:#166534; background:#dcfce7; padding:1px 6px; border-radius:4px;">Default</span>` : ''}
                </div>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.schema)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.resourceType)}</td>
          <td style="padding:14px 12px; color:#475569; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.desc)}">${escapeHtml(item.desc)}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:700;">${escapeHtml(item.fields)}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:700;">${escapeHtml(item.records)}</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.updated)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Active' ? '#15803d' : '#1d4ed8'}; background:${item.status === 'Active' ? '#dcfce7' : '#eff6ff'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="mnc-action-btn-circle" title="View details" onclick="toast('Viewing details for ${escapeAttr(item.title)}', 'info')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            </button>
            <button class="mnc-action-btn-circle" title="Edit schema" onclick="toast('Edit schema is not implemented for ${escapeAttr(item.title)}', 'warn')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            </button>
            <button class="mnc-action-btn-circle" title="More options" onclick="toast('No additional options available', 'info')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
            </button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderLicenses() {
    const realLicenseTbody = document.getElementById('licenseTableRows');
    if (realLicenseTbody) {
      if (!state.licensesLoaded) {
        realLicenseTbody.innerHTML = emptyRow(11, 'Loading licenses from database...');
        loadLicenses();
        return;
      }
      const today = new Date();
      realLicenseTbody.innerHTML = state.licenses.length ? state.licenses.map(item => {
        const endDate = item.endDate ? new Date(`${item.endDate}T00:00:00`) : null;
        const days = endDate ? Math.ceil((endDate - today) / 86400000) : null;
        const status = days == null ? 'Unknown' : days < 0 ? 'Expired' : days <= 30 ? 'Expiring Soon' : 'Active';
        return `
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:14px 12px;"><input type="checkbox"></td>
            <td style="padding:14px 12px;"><strong style="color:#2563eb; font-size:13.5px;">${escapeHtml(item.assetTitle || 'Digital asset')}</strong><span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.assetCode || item.id)}</span></td>
            <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.licenseType)}</td>
            <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.provider)}</td>
            <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.assetTitle || '-')}</td>
            <td style="padding:14px 12px;"><div style="font-size:12px; color:#334155; font-weight:600; margin-bottom:4px;">${escapeHtml(item.maxConcurrentUsers)} concurrent users</div></td>
            <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.startDate || '-')} - ${escapeHtml(item.endDate || '-')}</td>
            <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:${status === 'Active' ? '#15803d' : status === 'Expiring Soon' ? '#b45309' : '#b91c1c'}; background:${status === 'Active' ? '#dcfce7' : status === 'Expiring Soon' ? '#fef3c7' : '#fee2e2'}; padding:3px 8px; border-radius:6px;">${escapeHtml(status)}</span></td>
            <td style="padding:14px 12px; font-weight:600; color:#475569;">${days == null ? '-' : days < 0 ? 'Expired' : `${days} days`}</td>
            <td style="padding:14px 12px; font-weight:700; color:#334155;">${item.renewable ? 'Renewable' : '-'}</td>
            <td style="padding:14px 12px; text-align:right; white-space:nowrap;">-</td>
          </tr>
        `;
      }).join('') : emptyRow(11, 'No digital licenses found in the database.');
      updateSectionPagination('licenses', state.licenses.length, 'licenses');
      return;
    }
    const items = [
      { id: '1', title: 'Adobe Creative Cloud All Apps', licenseCode: 'LIC-ADOBE-2025-001', type: 'Software', vendor: 'Adobe Systems Incorporated', coverage: 'Digital Library All Departments', seats: '120 / 120 (100% used)', usePercent: '100%', validity: 'Jan 01, 2025 - Dec 31, 2025', status: 'Active', renewal: 'Dec 31, 2025 (229 days)', cost: '₹ 4,20,000', color: '#fef2f2', emoji: '🟥' },
      { id: '2', title: 'Springer Nature eBooks Collection', licenseCode: 'LIC-SPRINGER-2024-078', type: 'Content', vendor: 'Springer Nature', coverage: 'eBooks, Research Papers', seats: 'Unlimited', usePercent: '0%', validity: 'Jun 15, 2024 - Jun 14, 2025', status: 'Active', renewal: 'Jun 14, 2025 (29 days)', cost: '₹ 3,60,000', color: '#eff6ff', emoji: '🔬' },
      { id: '3', title: 'IEEE Xplore Digital Library Subscription', licenseCode: 'LIC-IEEE-2024-045', type: 'Database', vendor: 'IEEE', coverage: 'Engineering, Technology', seats: 'Unlimited', usePercent: '0%', validity: 'Jan 01, 2025 - Dec 31, 2025', status: 'Active', renewal: 'Dec 31, 2025 (229 days)', cost: '₹ 2,75,000', color: '#eff6ff', emoji: '🌐' },
      { id: '4', title: 'Microsoft 365 Education A3', licenseCode: 'LIC-M365-2025-002', type: 'Software', vendor: 'Microsoft Corporation', coverage: 'All Departments', seats: '200 / 250 (80% used)', usePercent: '80%', validity: 'Feb 01, 2025 - Jan 31, 2026', status: 'Active', renewal: 'Jan 31, 2026 (260 days)', cost: '₹ 2,10,000', color: '#ecfdf5', emoji: '🟨' },
      { id: '5', title: 'ProQuest Research Library', licenseCode: 'LIC-PROQUEST-2024-033', type: 'Database', vendor: 'ProQuest LLC', coverage: 'Research & Academic', seats: 'Unlimited', usePercent: '0%', validity: 'Mar 10, 2024 - Mar 09, 2025', status: 'Expiring Soon', renewal: 'Mar 09, 2025 (2 days)', cost: '₹ 1,80,000', color: '#fef9c3', emoji: '📕' },
      { id: '6', title: 'Turnitin Feedback Studio License', licenseCode: 'LIC-TURNITIN-2024-021', type: 'Software', vendor: 'Turnitin, LLC', coverage: 'All Departments', seats: '150 / 150 (100% used)', usePercent: '100%', validity: 'Apr 01, 2024 - Mar 31, 2025', status: 'Expiring Soon', renewal: 'Mar 31, 2025 (24 days)', cost: '₹ 95,000', color: '#eff6ff', emoji: '📝' },
      { id: '7', title: 'O\'Reilly Online Learning Platform', licenseCode: 'LIC-OREILLY-2023-009', type: 'Content', vendor: 'O\'Reilly Media, Inc.', coverage: 'IT, Computer Science', seats: 'Unlimited', usePercent: '0%', validity: 'Jan 15, 2024 - Jan 14, 2025', status: 'Expired', renewal: '--', cost: '₹ 70,000', color: '#f5f3ff', emoji: '🐈' },
      { id: '8', title: 'EBSCOhost Academic Search Complete', licenseCode: 'LIC-EBSCO-2024-067', type: 'Database', vendor: 'EBSCO Industries', coverage: 'All Academic Subjects', seats: 'Unlimited', usePercent: '0%', validity: 'Jul 01, 2024 - Jun 30, 2025', status: 'Active', renewal: 'Jun 30, 2025 (45 days)', cost: '₹ 1,25,000', color: '#eff6ff', emoji: '📚' }
    ];

    const tbody = document.getElementById('licenseTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <div style="width:36px; height:36px; border-radius:8px; background:${item.color}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 1px 2px rgba(0,0,0,0.02); flex-shrink:0;">
                ${item.emoji}
              </div>
              <div>
                <strong style="color:#2563eb; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.title)}</strong>
                <span style="font-size:11px; color:#64748b; display:block; margin-top:2px;">${escapeHtml(item.licenseCode)}</span>
              </div>
            </div>
          </td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.type)}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:600;">${escapeHtml(item.vendor)}</td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.coverage)}</td>
          <td style="padding:14px 12px;">
            <div style="font-size:12px; color:#334155; font-weight:600; margin-bottom:4px;">${escapeHtml(item.seats)}</div>
            ${item.seats !== 'Unlimited' ? `
              <div style="width:80px; height:4px; background:#e2e8f0; border-radius:2px; overflow:hidden;">
                <div style="width:${item.usePercent}; height:100%; background:#10b981; border-radius:2px;"></div>
              </div>
            ` : ''}
          </td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.validity)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.status === 'Active' ? '#15803d' : item.status === 'Expiring Soon' ? '#b45309' : '#b91c1c'}; background:${item.status === 'Active' ? '#dcfce7' : item.status === 'Expiring Soon' ? '#fef3c7' : '#fee2e2'}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; font-weight:600; color:${item.status === 'Expiring Soon' ? '#ea580c' : '#475569'};">${escapeHtml(item.renewal)}</td>
          <td style="padding:14px 12px; font-weight:700; color:#334155;">${escapeHtml(item.cost)}</td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">👁️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderStorage() {
    const realStorageTbody = document.getElementById('storageTableRows');
    if (realStorageTbody) {
      const groups = ['EBOOK','PDF','EPUB','MOBI','RESEARCH_PAPER','JOURNAL','MAGAZINE','VIDEO','AUDIOBOOK','OTHER']
        .map(type => {
          const assets = state.assets.filter(asset => asset.assetType === type);
          return { type, assets, bytes: assets.reduce((sum, asset) => sum + Number(asset.fileSize || 0), 0),
            modified: assets.map(asset => asset.updatedAt || asset.createdAt).filter(Boolean).sort().at(-1) };
        })
        .filter(group => group.assets.length);
      realStorageTbody.innerHTML = groups.length ? groups.map(group => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;"><strong style="color:#2563eb; font-size:13.5px;">${escapeHtml(displayType(group.type))}</strong></td>
          <td style="padding:14px 12px; color:#475569;">Asset type</td>
          <td style="padding:14px 12px; color:#64748b; font-family:monospace;">/digital-assets/${escapeHtml(group.type.toLowerCase())}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:700;">${formatBytes(group.bytes)}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${group.assets.length}</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(dateLabel(group.modified))}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">Database</td>
          <td style="padding:14px 12px;"><span style="font-size:11px; font-weight:700; color:#15803d; background:#dcfce7; padding:3px 8px; border-radius:6px;">Active</span></td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">-</td>
        </tr>
      `).join('') : emptyRow(10, 'No stored digital files found in the database.');
      updateSectionPagination('storage', groups.length, 'folders');
      renderStorageStats();
      return;
    }
    const items = [
      { id: '1', name: 'eBooks', type: 'Folder', location: '/eBooks', size: '712.45 GB', files: '45,231', modified: 'May 20, 2025 10:24 AM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '2', name: 'Resources', type: 'Folder', location: '/Resources', size: '580.32 GB', files: '32,876', modified: 'May 19, 2025 04:15 PM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '3', name: 'Multimedia', type: 'Folder', location: '/Multimedia', size: '486.21 GB', files: '18,543', modified: 'May 18, 2025 11:32 AM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '4', name: 'Research Papers', type: 'Folder', location: '/Research Papers', size: '318.76 GB', files: '12,657', modified: 'May 17, 2025 09:08 AM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '5', name: 'Journals', type: 'Folder', location: '/Journals', size: '221.18 GB', files: '9,842', modified: 'May 16, 2025 06:45 PM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '6', name: 'Metadata Exports', type: 'Folder', location: '/Metadata Exports', size: '78.91 GB', files: '4,328', modified: 'May 15, 2025 02:30 PM', owner: 'Digital Librarian', status: 'Active', badgeColor: '#dcfce7', textColor: '#15803d' },
      { id: '7', name: 'System Archives', type: 'Folder', location: '/System Archives', size: '54.12 GB', files: '1,976', modified: 'May 14, 2025 01:12 PM', owner: 'System', status: 'Archive', badgeColor: '#f1f5f9', textColor: '#475569' },
      { id: '8', name: 'Temp Files', type: 'Folder', location: '/Temp', size: '28.65 GB', files: '1,125', modified: 'May 13, 2025 10:05 AM', owner: 'System', status: 'Temporary', badgeColor: '#eff6ff', textColor: '#1d4ed8' }
    ];

    const tbody = document.getElementById('storageTableRows');
    if (tbody) {
      tbody.innerHTML = items.map(item => `
        <tr style="border-bottom:1px solid #f1f5f9; transition: background 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='transparent'">
          <td style="padding:14px 12px;"><input type="checkbox"></td>
          <td style="padding:14px 12px;">
            <div style="display:flex; gap:12px; align-items:center;">
              <span style="font-size:18px;">📁</span>
              <strong style="color:#2563eb; font-size:13.5px; cursor:pointer;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${escapeHtml(item.name)}</strong>
            </div>
          </td>
          <td style="padding:14px 12px; color:#475569;">${escapeHtml(item.type)}</td>
          <td style="padding:14px 12px; color:#64748b; font-family:monospace;">${escapeHtml(item.location)}</td>
          <td style="padding:14px 12px; color:#334155; font-weight:700;">${escapeHtml(item.size)}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(item.files)}</td>
          <td style="padding:14px 12px; color:#64748b; font-size:11.5px; white-space:nowrap;">${escapeHtml(item.modified)}</td>
          <td style="padding:14px 12px; color:#475569; font-weight:600;">${escapeHtml(item.owner)}</td>
          <td style="padding:14px 12px;">
            <span style="font-size:11px; font-weight:700; color:${item.textColor}; background:${item.badgeColor}; padding:3px 8px; border-radius:6px;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:14px 12px; text-align:right; white-space:nowrap;">
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">👁️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">✏️</button>
            <button class="ea-btn tiny" style="background:transparent; border:none; color:#64748b; font-size:14px; cursor:pointer; padding:2px;">⋮</button>
          </td>
        </tr>
      `).join('');
    }
  }

  async function readerAction(event) {
    event.preventDefault();
    const action = event.submitter?.dataset.readerAction;
    const form = event.currentTarget;
    const memberId = val(form, 'memberId');
    const digitalAssetId = val(form, 'digitalAssetId');
    try {
      if (action === 'bookmark') await LMS.request('/bookmarks', { method: 'POST', body: JSON.stringify({ memberId, digitalAssetId, pageNumber: optionalNumber(form, 'pageNumber'), note: val(form, 'note') }) });
      if (action === 'annotation') await LMS.request('/annotations', { method: 'POST', body: JSON.stringify({ memberId, digitalAssetId, pageNumber: optionalNumber(form, 'pageNumber'), highlightText: val(form, 'note') || 'Selected text', annotation: val(form, 'note'), color: 'YELLOW' }) });
      if (action === 'progress') await LMS.request('/reading-progress', { method: 'PUT', body: JSON.stringify({ memberId, digitalAssetId, currentPage: optionalNumber(form, 'pageNumber'), percentageCompleted: optionalNumber(form, 'progressPercentage'), readingTime: 0 }) });
      toast('Reader tool saved', 'ok');
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function renderKpis() {
    const summary = state.summary;
    const count = type => Number(summary?.resourcesByType?.[type] ?? state.assets.filter(a => a.assetType === type).length);
    const bytes = Number(summary?.totalStorageBytes ?? state.assets.reduce((sum, a) => sum + Number(a.fileSize || 0), 0));
    const totalResources = Number(summary?.totalResources ?? state.totalAssets ?? state.assets.length);
    const capacityBytes = 1024 ** 4;
    const storagePercent = Math.min(100, capacityBytes ? (bytes / capacityBytes) * 100 : 0);
    
    const data = [
      { label: 'Total resources', val: formatNumber(totalResources), sub: 'All digital assets', bg: '#eff6ff', icon: '⚡' },
      { label: 'eBooks', val: formatNumber(count('EBOOK') + count('EPUB') + count('MOBI')), sub: 'Digital books', bg: '#e0e7ff', icon: '📘' },
      { label: 'PDFs', val: formatNumber(count('PDF')), sub: 'Documents', bg: '#ecfdf5', icon: '📄' },
      { label: 'Research papers', val: formatNumber(count('RESEARCH_PAPER')), sub: 'Scholarly papers', bg: '#f5f3ff', icon: '🔑' },
      { label: 'Journals', val: formatNumber(count('JOURNAL') + count('MAGAZINE')), sub: 'Journal articles', bg: '#fdf2f8', icon: '🔖' },
      { label: 'Videos', val: formatNumber(count('VIDEO')), sub: 'Video assets', bg: '#fff7ed', icon: '📹' },
      { label: 'Audio files', val: formatNumber(count('AUDIOBOOK')), sub: 'Audio assets', bg: '#fef9c3', icon: '🎧' },
      { label: 'Storage used', val: formatBytes(bytes), sub: 'of 1 TB', bg: '#f1f5f9', icon: '💾', progress: true, pct: storagePercent }
    ];

    const kpiRoot = document.getElementById('digitalKpis');
    if (!kpiRoot) return;
    kpiRoot.innerHTML = data.map(item => {
      if (item.progress) {
        return `
          <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:20px; display:flex; flex-direction:column; justify-content:space-between; height:120px; box-sizing:border-box; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:12px; font-weight:600; color:#64748b; display:block; margin-bottom:4px;">${item.label}</span>
                <strong style="font-size:22px; font-weight:850; color:#0f172a;">${item.val}</strong>
              </div>
              <div style="width:36px; height:36px; border-radius:10px; background:${item.bg}; display:flex; align-items:center; justify-content:center; font-size:18px;">${item.icon}</div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-size:11px; color:#64748b; margin-bottom:4px;">
                <span>${item.sub}</span>
                <span style="font-weight:700;">${item.pct.toFixed(1)}%</span>
              </div>
              <div style="width:100%; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;">
                <div style="width:${item.pct.toFixed(1)}%; height:100%; background:#10b981; border-radius:3px;"></div>
              </div>
            </div>
          </div>
        `;
      }
      return `
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:20px; display:flex; justify-content:space-between; align-items:center; height:120px; box-sizing:border-box; box-shadow:0 1px 3px rgba(0,0,0,0.02);">
          <div>
            <span style="font-size:12px; font-weight:600; color:#64748b; display:block; margin-bottom:4px;">${item.label}</span>
            <strong style="font-size:22px; font-weight:850; color:#0f172a; display:block; margin-bottom:2px;">${item.val}</strong>
            <span style="font-size:11.5px; color:#94a3b8; font-weight:500;">${item.sub}</span>
          </div>
          <div style="width:42px; height:42px; border-radius:12px; background:${item.bg}; display:flex; align-items:center; justify-content:center; font-size:20px;">${item.icon}</div>
        </div>
      `;
    }).join('');
  }

  function renderResourceSectionStats() {
    const section = pageSection('resources');
    if (!section) return;
    const summary = state.summary;
    const count = type => Number(summary?.resourcesByType?.[type] ?? state.assets.filter(a => a.assetType === type).length);
    const bytes = Number(summary?.totalStorageBytes ?? state.assets.reduce((sum, a) => sum + Number(a.fileSize || 0), 0));
    const totalResources = Number(summary?.totalResources ?? state.totalAssets ?? state.assets.length);
    const values = section.querySelectorAll('section:nth-of-type(2) strong');
    const metricValues = [
      formatNumber(totalResources),
      formatNumber(count('EBOOK') + count('EPUB') + count('MOBI')),
      formatNumber(count('PDF')),
      formatNumber(count('VIDEO') + count('AUDIOBOOK') + count('OTHER')),
      formatNumber(Number(summary?.totalDownloads ?? 0)),
      formatBytes(bytes)
    ];
    values.forEach((node, index) => {
      if (metricValues[index] != null) node.textContent = metricValues[index];
    });

    const capacityBytes = 1024 ** 4;
    const pct = Math.min(100, capacityBytes ? (bytes / capacityBytes) * 100 : 0);
    const storageCard = section.querySelector('section:nth-of-type(2) > div:last-child');
    const pctText = storageCard?.querySelector('div[style*="justify-content:space-between"] span:last-child');
    const pctBar = storageCard?.querySelector('div[style*="background:#10b981"]');
    if (pctText) pctText.textContent = `${pct.toFixed(1)}%`;
    if (pctBar) pctBar.style.width = `${pct.toFixed(1)}%`;

    const showing = section.querySelector('div[style*="border-top:1px solid #f1f5f9"] > span');
    if (showing) {
      const visible = state.assets.length;
      showing.textContent = visible
        ? `Showing 1 to ${formatNumber(visible)} of ${formatNumber(totalResources)} resources`
        : 'Showing 0 resources';
      renderPaginationControls(showing.parentElement, totalResources, visible);
    }
  }

  function renderAllRealSectionStats() {
    renderEbookStats();
    renderPaperStats();
    renderJournalStats();
    renderMediaStats();
    renderMetadataStats();
    renderStorageStats();
  }

  function renderEbookStats() {
    const items = ebookAssets();
    setMetricValues('ebooks', [
      formatNumber(items.length),
      formatNumber(items.filter(a => a.status === 'ACTIVE').length),
      '0',
      '0',
      '-',
      formatBytes(sumBytes(items))
    ]);
    updateStorageMiniCard('ebooks', sumBytes(items), 1024 ** 4);
  }

  function renderPaperStats() {
    const items = paperAssets();
    setMetricValues('papers', [
      formatNumber(items.length),
      formatNumber(items.filter(a => a.visibility === 'PUBLIC').length),
      '0',
      '0',
      formatNumber(new Set(items.map(a => a.subtitle).filter(Boolean)).size)
    ]);
    updateStorageBand('papers', sumBytes(items), 1024 ** 4);
  }

  function renderJournalStats() {
    const items = journalAssets();
    setMetricValues('journals', [
      formatNumber(items.length),
      formatNumber(items.filter(a => a.status === 'ACTIVE').length),
      formatNumber(items.length),
      formatNumber(items.filter(createdThisMonth).length),
      '0'
    ]);
  }

  function renderMediaStats() {
    const items = mediaAssets();
    const imageCount = items.filter(a => ['JPG','JPEG','PNG'].includes(String(a.fileFormat || '').toUpperCase())).length;
    const presentationCount = items.filter(a => ['PPT','PPTX'].includes(String(a.fileFormat || '').toUpperCase())).length;
    setMetricValues('media', [
      formatNumber(items.length),
      formatNumber(items.filter(a => a.assetType === 'VIDEO').length),
      formatNumber(items.filter(a => a.assetType === 'AUDIOBOOK').length),
      formatNumber(imageCount),
      formatNumber(presentationCount),
      formatBytes(sumBytes(items))
    ]);
    updateStorageMiniCard('media', sumBytes(items), 1024 ** 4);
  }

  function renderMetadataStats() {
    const items = state.assets || [];
    const fieldCount = items.reduce((sum, asset) => sum + [asset.assetCode, asset.title, asset.subtitle, asset.description, asset.isbn, asset.assetType, asset.fileFormat, asset.language, asset.pageCount, asset.duration, asset.visibility, asset.status].filter(Boolean).length, 0);
    setMetricValues('metadata', [
      '0',
      formatNumber(fieldCount),
      '0',
      formatNumber(items.length),
      formatNumber(items.filter(a => a.status === 'ACTIVE').length),
      formatBytes(sumBytes(items))
    ]);
    updateStorageMiniCard('metadata', sumBytes(items), 10 * 1024 ** 3);
  }

  function renderStorageStats() {
    const assets = state.assets || [];
    const bytes = sumBytes(assets);
    const groups = new Set(assets.map(a => a.assetType).filter(Boolean)).size;
    const avg = assets.length ? Math.round(bytes / assets.length) : 0;
    const capacity = 5 * 1024 ** 4;
    const growth = sumBytes(assets.filter(updatedInLastDays));
    setMetricValues('storage', [
      formatBytes(bytes),
      formatBytes(Math.max(capacity - bytes, 0)),
      formatNumber(assets.length),
      formatNumber(groups),
      formatBytes(avg),
      `+${formatBytes(growth)}`
    ]);
    updateStorageTopMetricCards(bytes, capacity, growth);
    renderStorageOverviewPanel(bytes, capacity);
    renderStorageSidePanels(bytes, capacity);
  }

  function setMetricValues(key, values) {
    const nodes = metricStrongNodes(key);
    values.forEach((value, index) => {
      if (nodes[index]) nodes[index].textContent = value;
    });
  }

  function metricStrongNodes(key) {
    const section = pageSection(key);
    const metricSection = Array.from(section?.children || []).find(node =>
      node.tagName === 'SECTION' && String(node.getAttribute('style') || '').includes('grid-template-columns:repeat'));
    return Array.from(metricSection?.querySelectorAll('strong') || []);
  }

  function ebookAssets() {
    return (state.assets || []).filter(a => ['EBOOK','EPUB','MOBI'].includes(a.assetType) || ['EPUB','MOBI'].includes(String(a.fileFormat || '').toUpperCase()));
  }

  function paperAssets() {
    return (state.assets || []).filter(a => a.assetType === 'RESEARCH_PAPER');
  }

  function journalAssets() {
    return (state.assets || []).filter(a => ['JOURNAL','MAGAZINE'].includes(a.assetType));
  }

  function mediaAssets() {
    return (state.assets || []).filter(a => ['VIDEO','AUDIOBOOK','OTHER'].includes(a.assetType) || ['MP4','WEBM','MOV','AVI','MP3','WAV','AAC','JPG','JPEG','PNG','PPT','PPTX'].includes(String(a.fileFormat || '').toUpperCase()));
  }

  function sumBytes(items) {
    return (items || []).reduce((sum, item) => sum + Number(item.fileSize || 0), 0);
  }

  function createdThisMonth(asset) {
    const date = new Date(asset.createdAt);
    const now = new Date();
    return !Number.isNaN(date.getTime()) && date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }

  function updatedInLastDays(asset, days = 30) {
    const date = new Date(asset.updatedAt || asset.createdAt);
    if (Number.isNaN(date.getTime())) return false;
    return (Date.now() - date.getTime()) <= days * 24 * 60 * 60 * 1000;
  }

  function updateStorageMiniCard(key, bytes, capacity) {
    const section = pageSection(key);
    const card = Array.from(section?.querySelectorAll('div') || []).find(node => node.textContent.includes('Storage Used') || node.textContent.includes('Metadata Storage'));
    const pct = capacity ? Math.min(100, (bytes / capacity) * 100) : 0;
    const strong = card?.querySelector('strong');
    if (strong) strong.textContent = formatBytes(bytes);
    const pctText = card?.querySelector('div[style*="justify-content:space-between"] span:last-child');
    if (pctText) pctText.textContent = `${pct.toFixed(1)}%`;
    const bar = card?.querySelector('div[style*="height:4px"], div[style*="height:6px"]')?.firstElementChild;
    if (bar) bar.style.width = `${pct.toFixed(1)}%`;
  }

  function updateStorageBand(key, bytes, capacity) {
    const section = pageSection(key);
    const pct = capacity ? Math.min(100, (bytes / capacity) * 100) : 0;
    Array.from(section?.querySelectorAll('strong') || [])
      .filter(node => node.textContent.includes('GB') || node.textContent.includes('TB') || node.textContent.includes('B /'))
      .forEach(node => { node.textContent = `${formatBytes(bytes)} / ${formatBytes(capacity)}`; });
    const bars = Array.from(section?.querySelectorAll('div[style*="background:#10b981"]') || []);
    bars.forEach(bar => {
      if (bar.parentElement?.style?.height) bar.style.width = `${pct.toFixed(1)}%`;
    });
  }

  function updateStorageOverview(bytes, capacity) {
    updateStorageTopMetricCards(bytes, capacity, sumBytes((state.assets || []).filter(updatedInLastDays)));
    renderStorageOverviewPanel(bytes, capacity);
    renderStorageSidePanels(bytes, capacity);
  }

  function updateStorageTopMetricCards(bytes, capacity, growth) {
    const section = pageSection('storage');
    if (!section) return;
    const pct = capacity ? Math.min(100, (bytes / capacity) * 100) : 0;
    const metricCards = Array.from(section.querySelectorAll('section:nth-of-type(2) > div'));
    const usedCard = metricCards.find(card => card.textContent.includes('Total Storage Used'));
    const availableCard = metricCards.find(card => card.textContent.includes('Available Storage'));
    const growthCard = metricCards.find(card => card.textContent.includes('Storage Growth'));
    const setPct = (card, text) => {
      const spans = Array.from(card?.querySelectorAll('span') || []);
      const pctSpan = spans.find(span => span.textContent.includes('%'));
      if (pctSpan) pctSpan.textContent = text;
    };
    setPct(usedCard, `${pct.toFixed(1)}%`);
    setPct(availableCard, `${(100 - pct).toFixed(1)}% of total`);
    setPct(growthCard, growth > 0 ? 'Uploaded in last 30 days' : 'No uploads in last 30 days');
    const usedBar = usedCard?.querySelector('div[style*="height:4px"] > div');
    if (usedBar) usedBar.style.width = `${pct.toFixed(1)}%`;
  }

  function renderStorageOverviewPanel(bytes, capacity) {
    const panel = sectionByHeading('storage', 'Storage Overview');
    if (!panel) return;
    const groups = storageTypeGroups();
    const usedPct = capacity ? Math.min(100, (bytes / capacity) * 100) : 0;
    const bar = Array.from(panel.querySelectorAll('div')).find(node =>
      String(node.getAttribute('style') || '').includes('height:16px') && String(node.getAttribute('style') || '').includes('display:flex'));
    if (bar) {
      bar.innerHTML = groups.length
        ? groups.map(group => `<div style="width:${group.percent.toFixed(1)}%; height:100%; background:${group.color};" title="${escapeAttr(group.label)}: ${group.percent.toFixed(1)}%"></div>`).join('')
        : '';
    }
    const legend = panel.querySelector('div[style*="flex-wrap:wrap"]');
    if (legend) {
      legend.innerHTML = groups.length
        ? groups.map(group => `<span style="display:flex; align-items:center; gap:6px;"><span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${group.color};"></span> ${escapeHtml(group.label)} <strong>${group.percent.toFixed(1)}%</strong></span>`).join('')
        : '<span style="color:#64748b;">No stored digital files found.</span>';
    }
    const totalBlock = panel.querySelector('div[style*="text-align:right"]');
    if (totalBlock) {
      totalBlock.innerHTML = `<strong style="color:#0f172a; font-size:13.5px;">${formatBytes(bytes)} <span style="font-weight:500; color:#64748b; font-size:11.5px;">/ ${formatBytes(capacity)}</span></strong>
        <span style="display:block; font-size:11px; margin-top:2px;">${usedPct.toFixed(1)}% Used</span>`;
    }
  }

  function renderStorageSidePanels(bytes, capacity) {
    renderStorageByTypePanel(bytes);
    renderTopLargeFilesPanel();
    renderStorageLocationsPanel(capacity);
    renderStorageAlertsPanel(bytes, capacity);
  }

  function renderStorageByTypePanel(bytes) {
    const panel = sectionByHeading('storage', 'Storage by Type');
    if (!panel) return;
    const groups = storageTypeGroups();
    const donut = Array.from(panel.querySelectorAll('div')).find(node =>
      String(node.getAttribute('style') || '').includes('border-radius:50%') && String(node.getAttribute('style') || '').includes('conic-gradient'));
    if (donut) donut.style.background = groups.length ? storageConicGradient(groups) : '#e2e8f0';
    const center = panel.querySelector('div[style*="width:64px"] span');
    if (center) center.innerHTML = `${formatBytes(bytes)}<br><span style="font-size:8px; color:#64748b; font-weight:600;">Total Used</span>`;
    const list = Array.from(panel.children).find(node => String(node.getAttribute('style') || '').includes('font-size:11px'));
    if (list) {
      list.innerHTML = groups.length
        ? groups.map(group => `<div style="display:flex; justify-content:space-between;"><span style="color:#64748b;">● ${escapeHtml(group.label)}</span><strong style="color:#334155;">${group.percent.toFixed(1)}%</strong></div>`).join('')
        : '<div class="ea-empty-inline">No storage type data found.</div>';
    }
  }

  function renderTopLargeFilesPanel() {
    const panel = sectionByHeading('storage', 'Top Large Files');
    if (!panel) return;
    const list = Array.from(panel.children).find(node => String(node.getAttribute('style') || '').includes('flex-direction:column') && String(node.getAttribute('style') || '').includes('font-size:12.5px'));
    const files = [...(state.assets || [])].filter(asset => Number(asset.fileSize || 0) > 0)
      .sort((a, b) => Number(b.fileSize || 0) - Number(a.fileSize || 0))
      .slice(0, 5);
    if (list) {
      list.innerHTML = files.length
        ? files.map(asset => `<div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
            <span style="font-weight:600; color:#334155; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${storageFileIcon(asset)} ${escapeHtml(asset.title || asset.assetCode || 'Untitled resource')}</span>
            <strong style="color:#475569; white-space:nowrap;">${formatBytes(Number(asset.fileSize || 0))}</strong>
          </div>`).join('')
        : '<div class="ea-empty-inline">No uploaded files found in the database.</div>';
    }
  }

  function renderStorageLocationsPanel(capacity) {
    const panel = sectionByHeading('storage', 'Storage Locations');
    if (!panel) return;
    const list = Array.from(panel.children).find(node => String(node.getAttribute('style') || '').includes('font-size:12px'));
    const providers = new Map();
    (state.assets || []).forEach(asset => {
      const key = asset.storageProvider || 'Unassigned Storage';
      providers.set(key, (providers.get(key) || 0) + Number(asset.fileSize || 0));
    });
    const rows = Array.from(providers.entries()).sort((a, b) => b[1] - a[1]);
    if (list) {
      list.innerHTML = rows.length
        ? rows.map(([name, used]) => {
            const pct = capacity ? Math.min(100, (used / capacity) * 100) : 0;
            return `<div>
              <div style="display:flex; justify-content:space-between; margin-bottom:4px; gap:12px;">
                <span style="font-weight:700; color:#475569;">${escapeHtml(displayType(name))}</span>
                <strong style="color:#334155; white-space:nowrap;">${formatBytes(used)} / ${formatBytes(capacity)} (${pct.toFixed(1)}%)</strong>
              </div>
              <div style="width:100%; height:4px; background:#e2e8f0; border-radius:2px;">
                <div style="width:${pct.toFixed(1)}%; height:100%; background:#3b82f6; border-radius:2px;"></div>
              </div>
            </div>`;
          }).join('')
        : '<div class="ea-empty-inline">No storage locations found in the database.</div>';
    }
  }

  function renderStorageAlertsPanel(bytes, capacity) {
    const panel = sectionByHeading('storage', 'Storage Alerts');
    if (!panel) return;
    const list = Array.from(panel.children).find(node => String(node.getAttribute('style') || '').includes('font-size:12px'));
    const assets = state.assets || [];
    const pct = capacity ? Math.min(100, (bytes / capacity) * 100) : 0;
    const latest = assets.map(asset => asset.updatedAt || asset.createdAt).filter(Boolean).sort().at(-1);
    const alerts = [];
    if (pct >= 80) alerts.push({ icon: '!', color: '#f59e0b', title: `Storage usage is above 80%.`, time: latest });
    if (assets.length) alerts.push({ icon: '✓', color: '#10b981', title: `${formatNumber(assets.length)} uploaded file record${assets.length === 1 ? '' : 's'} loaded from the database.`, time: latest });
    if (!assets.some(asset => Number(asset.fileSize || 0) > 0) && assets.length) alerts.push({ icon: 'i', color: '#3b82f6', title: 'Some resource records do not have file sizes yet.', time: latest });
    if (list) {
      list.innerHTML = alerts.length
        ? alerts.map(alert => `<div style="display:flex; gap:8px; align-items:flex-start;">
            <span style="color:${alert.color}; font-size:14px; font-weight:800;">${alert.icon}</span>
            <div>
              <strong style="color:#334155; display:block;">${escapeHtml(alert.title)}</strong>
              <span style="color:#64748b; font-size:10px; display:block; margin-top:2px;">${escapeHtml(dateLabel(alert.time))}</span>
            </div>
          </div>`).join('')
        : '<div class="ea-empty-inline">No storage alerts found in the database.</div>';
    }
  }

  function storageTypeGroups() {
    const buckets = [
      { key: 'ebooks', label: 'eBooks', color: '#3b82f6', items: [] },
      { key: 'resources', label: 'Resources', color: '#06b6d4', items: [] },
      { key: 'media', label: 'Multimedia', color: '#10b981', items: [] },
      { key: 'papers', label: 'Research Papers', color: '#f97316', items: [] },
      { key: 'journals', label: 'Journals', color: '#8b5cf6', items: [] },
      { key: 'others', label: 'Others', color: '#94a3b8', items: [] }
    ];
    const byKey = Object.fromEntries(buckets.map(bucket => [bucket.key, bucket]));
    (state.assets || []).forEach(asset => byKey[storageBucketKey(asset)].items.push(asset));
    const total = sumBytes(state.assets || []);
    return buckets.map(bucket => ({ ...bucket, bytes: sumBytes(bucket.items), percent: total ? (sumBytes(bucket.items) / total) * 100 : 0 }))
      .filter(bucket => bucket.items.length);
  }

  function storageBucketKey(asset) {
    if (ebookAssets().includes(asset)) return 'ebooks';
    if (paperAssets().includes(asset)) return 'papers';
    if (journalAssets().includes(asset)) return 'journals';
    if (mediaAssets().includes(asset)) return 'media';
    if (asset.assetType === 'PDF' || String(asset.fileFormat || '').toUpperCase() === 'PDF') return 'resources';
    return 'others';
  }

  function storageConicGradient(groups) {
    let cursor = 0;
    const segments = groups.map(group => {
      const start = cursor;
      cursor += group.percent;
      return `${group.color} ${start.toFixed(1)}% ${cursor.toFixed(1)}%`;
    });
    return `conic-gradient(${segments.join(', ')})`;
  }

  function storageFileIcon(asset) {
    const format = String(asset.fileFormat || '').toUpperCase();
    if (asset.assetType === 'VIDEO' || ['MP4','WEBM','MOV','AVI'].includes(format)) return '🎬';
    if (asset.assetType === 'AUDIOBOOK' || ['MP3','WAV','AAC'].includes(format)) return '🎧';
    if (['JPG','JPEG','PNG'].includes(format)) return '🖼';
    return '📄';
  }

  function sectionByHeading(key, heading) {
    const section = pageSection(key);
    const match = Array.from(section?.querySelectorAll('h1,h2,h3,h4,h5,h6') || [])
      .find(node => node.textContent.trim() === heading);
    let node = match;
    while (node && node !== section) {
      const style = String(node.getAttribute('style') || '');
      if ((node.tagName === 'SECTION' || node.tagName === 'DIV')
          && style.includes('background:#ffffff')
          && style.includes('border:1px solid #e2e8f0')) {
        return node;
      }
      node = node.parentElement;
    }
    return match?.closest('section, div');
  }

  function updateSectionPagination(key, totalRows, label) {
    const section = pageSection(key);
    if (!section) return;
    const showing = Array.from(section.querySelectorAll('div[style*="border-top:1px solid #f1f5f9"] > span'))
      .find(node => node.textContent.trim().startsWith('Showing'));
    if (!showing) return;
    const total = Number(totalRows || 0);
    showing.textContent = total
      ? `Showing 1 to ${formatNumber(total)} of ${formatNumber(total)} ${label}`
      : `Showing 0 ${label}`;
    renderPaginationControls(showing.parentElement, total, total);
  }

  function renderPaginationControls(paginationRow, totalResources, visibleResources) {
    const controls = paginationRow?.children?.[1];
    if (!controls) return;
    const pageSize = Math.max(visibleResources || totalResources || 1, 1);
    const totalPages = Math.max(1, Math.ceil((totalResources || 0) / pageSize));
    if (totalPages <= 1) {
      controls.innerHTML = pageButton('1', true);
      return;
    }
    const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => index + 1);
    controls.innerHTML = [
      pageButton('&lt;', false),
      ...pages.map(page => pageButton(String(page), page === 1)),
      totalPages > 5 ? '<span style="padding:4px; color:#94a3b8; font-size:13px;">...</span>' : '',
      totalPages > 5 ? pageButton(String(totalPages), false, 40) : '',
      pageButton('&gt;', false)
    ].join('');
  }

  function pageButton(label, active, width = 32) {
    return `<button style="width:${width}px; height:32px; border-radius:8px; border:${active ? 'none' : '1px solid #e2e8f0'}; background:${active ? '#2563eb' : '#ffffff'}; color:${active ? '#ffffff' : '#64748b'}; cursor:pointer; font-weight:700;">${label}</button>`;
  }

  function renderTypeLists() {
    renderMini('ebookList', a => ['EBOOK','EPUB','MOBI'].includes(a.assetType));
    renderMini('paperList', a => a.assetType === 'RESEARCH_PAPER');
    renderMini('journalList', a => a.assetType === 'JOURNAL' || a.assetType === 'MAGAZINE');
    renderMini('mediaList', a => a.assetType === 'VIDEO' || a.assetType === 'AUDIOBOOK' || a.assetType === 'OTHER');
  }
  function renderMini(id, predicate) {
    const root = document.getElementById(id);
    if (!root) return;
    const items = state.assets.filter(predicate).slice(0, 5);
    root.innerHTML = items.length ? items.map(a => `<div class="task"><div><strong>${escapeHtml(a.title)}</strong><p>${escapeHtml(a.fileFormat)} · ${escapeHtml(a.visibility)}</p></div><span class="ea-status ${tone(a.status)}">${escapeHtml(a.status)}</span></div>`).join('') : '<div class="ea-empty-inline">No loaded resources.</div>';
  }

  function exportCsv() {
    if (!state.assets.length) return toast('No resources to export.', 'warn');
    const rows = [['Code','Title','Type','Format','Visibility','Status'], ...state.assets.map(a => [a.assetCode, a.title, a.assetType, a.fileFormat, a.visibility, a.status])];
    const csv = rows.map(row => row.map(v => `"${String(v || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'digital-resources.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function loadReports() {
    const root = document.getElementById('digitalReportContent');
    if (!root) return;
    try {
      root.innerHTML = '<div class="ea-empty-inline">Loading report data...</div>';
      const report = await LMS.request('/digital-library/reports');
      renderReports(report);
    } catch (error) {
      root.innerHTML = `<div class="ea-empty-inline">${escapeHtml(error.message)}</div>`;
      toast(error.message, 'bad');
    }
  }

  function renderReports(report) {
    const root = document.getElementById('digitalReportContent');
    if (!root) return;
    const metrics = [
      ['Total Resources', formatNumber(report.totalResources), 'All digital assets', '📚', '#eff6ff'],
      ['Active', formatNumber(report.activeResources), 'Available resources', '✅', '#ecfdf5'],
      ['Drafts', formatNumber(report.draftResources), 'Pending publishing', '📝', '#fef9c3'],
      ['Storage Used', formatBytes(report.totalStorageBytes), 'Uploaded files', '💾', '#f5f3ff'],
      ['Downloads', formatNumber(report.totalDownloads), 'Access logs', '⬇️', '#fff7ed'],
      ['Active Licenses', `${formatNumber(report.activeLicenses)} / ${formatNumber(report.totalLicenses)}`, 'Currently valid', '🔐', '#ecfeff']
    ];
    root.innerHTML = `
      <section style="display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:14px; margin-bottom:22px;">
        ${metrics.map(([label, value, sub, icon, bg]) => `<div style="border:1px solid #e2e8f0; border-radius:14px; background:#ffffff; padding:16px; display:flex; justify-content:space-between; align-items:center; min-height:86px;">
          <div>
            <span style="display:block; font-size:11px; font-weight:800; color:#64748b; margin-bottom:4px;">${escapeHtml(label)}</span>
            <strong style="display:block; font-size:20px; font-weight:850; color:#0f172a;">${escapeHtml(value)}</strong>
            <span style="display:block; font-size:10.5px; color:#94a3b8; margin-top:4px;">${escapeHtml(sub)}</span>
          </div>
          <div style="width:34px; height:34px; border-radius:9px; background:${bg}; display:grid; place-items:center; font-size:16px;">${icon}</div>
        </div>`).join('')}
      </section>
      <section style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px; margin-bottom:22px;">
        ${reportBreakdownCard('Resources by Type', report.resourcesByType)}
        ${reportBreakdownCard('Resources by Status', report.resourcesByStatus)}
        ${reportBreakdownCard('Visibility', report.resourcesByVisibility)}
        ${reportBreakdownCard('Formats', report.resourcesByFormat)}
      </section>
      <section style="border:1px solid #e2e8f0; border-radius:14px; background:#ffffff; padding:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; font-size:16px; font-weight:800; color:#0f172a;">Recent Digital Resources</h3>
          <span style="font-size:12px; font-weight:700; color:#64748b;">Generated ${escapeHtml(dateLabel(report.generatedAt))}</span>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; text-align:left;">
            <thead><tr style="border-bottom:1px solid #e2e8f0; color:#475569; font-size:11.5px; font-weight:800; text-transform:uppercase;">
              <th style="padding:12px;">Code</th><th style="padding:12px;">Title</th><th style="padding:12px;">Type</th><th style="padding:12px;">Format</th><th style="padding:12px;">Visibility</th><th style="padding:12px;">Status</th><th style="padding:12px;">Size</th><th style="padding:12px;">Updated</th>
            </tr></thead>
            <tbody style="font-size:13px; color:#334155;">
              ${(report.recentResources || []).length ? report.recentResources.map(item => `<tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:12px; font-weight:800; color:#2563eb;">${escapeHtml(item.assetCode || '-')}</td>
                <td style="padding:12px; font-weight:700; color:#0f172a;">${escapeHtml(item.title || '-')}</td>
                <td style="padding:12px;">${escapeHtml(displayType(item.assetType))}</td>
                <td style="padding:12px;">${escapeHtml(item.fileFormat || '-')}</td>
                <td style="padding:12px;">${escapeHtml(displayType(item.visibility))}</td>
                <td style="padding:12px;"><span class="ea-status ${tone(item.status)}">${escapeHtml(displayType(item.status))}</span></td>
                <td style="padding:12px;">${escapeHtml(formatBytes(item.fileSize))}</td>
                <td style="padding:12px; white-space:nowrap;">${escapeHtml(dateLabel(item.updatedAt))}</td>
              </tr>`).join('') : emptyRow(8, 'No digital resources found in the database.')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function reportBreakdownCard(title, values) {
    const entries = Object.entries(values || {}).sort((a, b) => Number(b[1]) - Number(a[1]));
    return `<div style="border:1px solid #e2e8f0; border-radius:14px; background:#ffffff; padding:16px; min-height:190px;">
      <h3 style="margin:0 0 12px; font-size:15px; font-weight:800; color:#0f172a;">${escapeHtml(title)}</h3>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${entries.length ? entries.slice(0, 6).map(([label, value]) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding-bottom:8px; border-bottom:1px solid #f8fafc;">
          <span style="font-size:12.5px; font-weight:700; color:#475569; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(displayType(label))}</span>
          <strong style="font-size:13px; font-weight:850; color:#0f172a;">${formatNumber(value)}</strong>
        </div>`).join('') : '<div class="ea-empty-inline">No data</div>'}
      </div>
    </div>`;
  }

  async function exportDigitalReport() {
    try {
      const response = await fetch('/api/v1/digital-library/reports/export', { headers: authHeader() });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || body.error || 'Unable to export digital report');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `digital-library-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast('Digital report exported', 'ok');
    } catch (error) {
      toast(error.message, 'bad');
    }
  }

  function showJson(title, data) {
    setModal(modal(title, `<pre class="ea-hint">${escapeHtml(JSON.stringify(data, null, 2))}</pre>`));
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
  }
  function showAssetDetails(asset) {
    const tone = resourceTone(asset.assetType);
    const body = `
      <div style="display:grid; grid-template-columns:140px 1fr; gap:22px; align-items:start;">
        <div style="width:140px; height:180px; border-radius:10px; background:${tone.bg}; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
          ${asset.thumbnailUrl ? `<img src="${escapeAttr(asset.thumbnailUrl)}" alt="" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:28px; font-weight:850; color:${tone.stroke};">${escapeHtml(resourceInitials(asset))}</span>`}
        </div>
        <div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <span style="font-size:11px; font-weight:800; color:${tone.stroke}; background:${tone.bg}; padding:4px 8px; border-radius:6px;">${escapeHtml(displayType(asset.assetType))}</span>
            <span style="font-size:11px; font-weight:800; color:${asset.status === 'ACTIVE' ? '#15803d' : asset.status === 'DRAFT' ? '#1d4ed8' : '#64748b'}; background:${asset.status === 'ACTIVE' ? '#dcfce7' : asset.status === 'DRAFT' ? '#eff6ff' : '#f1f5f9'}; padding:4px 8px; border-radius:6px;">${escapeHtml(statusLabel(asset.status))}</span>
            <span style="font-size:11px; font-weight:800; color:${asset.visibility === 'PRIVATE' ? '#b45309' : '#15803d'}; background:${asset.visibility === 'PRIVATE' ? '#fef3c7' : '#dcfce7'}; padding:4px 8px; border-radius:6px;">${escapeHtml(visibilityLabel(asset.visibility))}</span>
          </div>
          <h3 style="margin:0 0 6px; font-size:20px; font-weight:800; color:#0f172a;">${escapeHtml(asset.title || 'Untitled resource')}</h3>
          <p style="margin:0 0 14px; font-size:13px; color:#64748b; line-height:1.5;">${escapeHtml(asset.description || asset.subtitle || 'No description available.')}</p>
          <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
            ${detailCell('Asset Code', asset.assetCode)}
            ${detailCell('ISBN', asset.isbn)}
            ${detailCell('Format', asset.fileFormat)}
            ${detailCell('File Size', formatBytes(asset.fileSize))}
            ${detailCell('Language', asset.language)}
            ${detailCell('Pages', asset.pageCount)}
            ${detailCell('Duration', asset.duration ? `${asset.duration}s` : '-')}
            ${detailCell('Version', asset.version)}
            ${detailCell('Storage', asset.storageProvider)}
            ${detailCell('Created', dateLabel(asset.createdAt))}
            ${detailCell('Updated', dateLabel(asset.updatedAt))}
          </div>
        </div>
      </div>
      <div class="ea-modal-actions" style="margin-top:22px;">
        <button class="ea-btn subtle" type="button" data-close-modal>Close</button>
        <button class="ea-btn" type="button" data-digital-action="preview" data-id="${escapeAttr(asset.id)}">Preview</button>
      </div>
    `;
    setModal(modal('Digital Resource', body));
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelector('#digitalModalRoot [data-digital-action="preview"]')?.addEventListener('click', () => runAction('preview', asset.id));
  }
  async function showAssetPreview(asset) {
    const tone = resourceTone(asset.assetType);
    const previewBody = await previewBodyFor(asset, tone);
    const body = `
      <div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start; margin-bottom:16px;">
        <div>
          <h3 style="margin:0 0 6px; font-size:18px; font-weight:800; color:#0f172a;">${escapeHtml(asset.title || 'Untitled resource')}</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <span style="font-size:11px; font-weight:800; color:${tone.stroke}; background:${tone.bg}; padding:4px 8px; border-radius:6px;">${escapeHtml(displayType(asset.assetType))}</span>
            <span style="font-size:11px; font-weight:800; color:${formatTone(asset.fileFormat).stroke}; background:${formatTone(asset.fileFormat).bg}; padding:4px 8px; border-radius:6px;">${escapeHtml(asset.fileFormat || '-')}</span>
            <span style="font-size:11px; font-weight:800; color:#475569; background:#f1f5f9; padding:4px 8px; border-radius:6px;">${formatBytes(asset.fileSize)}</span>
          </div>
        </div>
      </div>
      ${previewBody}
      <div class="ea-modal-actions" style="margin-top:18px;">
        <button class="ea-btn subtle" type="button" data-close-modal>Close</button>
        <button class="ea-btn" type="button" data-digital-action="view" data-id="${escapeAttr(asset.id)}">Details</button>
      </div>
    `;
    setModal(modal('Preview Resource', body));
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelector('#digitalModalRoot [data-digital-action="view"]')?.addEventListener('click', () => showAssetDetails(asset));
  }

  async function previewBodyFor(asset, tone) {
    if (asset.previewUrl) {
      return `<iframe src="${escapeAttr(asset.previewUrl)}" title="Resource preview" style="width:100%; height:420px; border:1px solid #e2e8f0; border-radius:12px; background:#ffffff;"></iframe>`;
    }
    if (!asset.storagePath) {
      return emptyPreview(asset, tone, 'No uploaded file is available for this resource.');
    }
    try {
      const response = await fetch(`/api/v1/digital-assets/${asset.id}/content`, { headers: authHeader() });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || body.error || 'Unable to load uploaded file');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      return inlinePreview(asset, blob.type, url);
    } catch (error) {
      return emptyPreview(asset, tone, error.message);
    }
  }

  function inlinePreview(asset, contentType, url) {
    const format = String(asset.fileFormat || '').toUpperCase();
    if (contentType === 'application/pdf' || format === 'PDF') {
      return `<iframe src="${url}#view=FitH&toolbar=1&navpanes=0" title="PDF preview" style="width:100%; height:calc(100vh - 300px); min-height:460px; border:1px solid #e2e8f0; border-radius:12px; background:#ffffff; display:block;"></iframe>`;
    }
    if (contentType.startsWith('image/')) {
      return `<div style="height:calc(100vh - 300px); min-height:420px; border:1px solid #e2e8f0; border-radius:12px; background:#f8fafc; display:grid; place-items:center; overflow:hidden;"><img src="${url}" alt="${escapeAttr(asset.title)}" style="max-width:100%; max-height:100%; object-fit:contain;"></div>`;
    }
    if (contentType.startsWith('video/')) {
      return `<video src="${url}" controls style="width:100%; height:calc(100vh - 300px); min-height:420px; border:1px solid #e2e8f0; border-radius:12px; background:#000000;"></video>`;
    }
    if (contentType.startsWith('audio/')) {
      return `<div style="height:220px; border:1px solid #e2e8f0; border-radius:12px; background:#f8fafc; display:flex; align-items:center; justify-content:center; padding:24px;"><audio src="${url}" controls style="width:100%;"></audio></div>`;
    }
    if (contentType.startsWith('text/') || ['CSV','XML','HTML'].includes(format)) {
      return `<iframe src="${url}" title="Text preview" style="width:100%; height:calc(100vh - 300px); min-height:420px; border:1px solid #e2e8f0; border-radius:12px; background:#ffffff;"></iframe>`;
    }
    return `<div style="height:260px; border:1px solid #e2e8f0; border-radius:12px; background:#f8fafc; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px;">
      <strong style="font-size:18px; color:#0f172a; margin-bottom:8px;">Preview is not available for ${escapeHtml(format || 'this file')} files.</strong>
      <span style="font-size:13px; color:#64748b; margin-bottom:16px;">The file is uploaded and stored. Use the button below to open or download it.</span>
      <a class="ea-btn" href="${url}" target="_blank" rel="noopener" download="${escapeAttr((asset.title || 'digital-resource') + '.' + (asset.fileFormat || 'bin').toLowerCase())}" style="text-decoration:none;">Open File</a>
    </div>`;
  }

  function emptyPreview(asset, tone, message) {
    return `<div style="height:320px; border:1px solid #e2e8f0; border-radius:12px; background:${tone.bg}; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px;">
      <div style="width:72px; height:72px; border-radius:16px; background:#ffffff; color:${tone.stroke}; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:850; margin-bottom:14px; border:1px solid #e2e8f0;">${escapeHtml(resourceInitials(asset))}</div>
      <strong style="font-size:18px; color:#0f172a; margin-bottom:6px;">${escapeHtml(asset.title || 'Untitled resource')}</strong>
      <span style="font-size:13px; color:#64748b;">${escapeHtml(message)}</span>
    </div>`;
  }
  function detailCell(label, value) {
    return `<div style="border:1px solid #e2e8f0; border-radius:8px; background:#f8fafc; padding:10px 12px; min-width:0;">
      <span style="display:block; font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:3px;">${escapeHtml(label)}</span>
      <strong style="display:block; font-size:12.5px; font-weight:700; color:#334155; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(value || '-')}</strong>
    </div>`;
  }
  function setModal(html) {
    const root = document.getElementById('digitalModalRoot');
    if (root) root.innerHTML = html;
  }
  function modal(title, body) {
    const isPreview = title === 'Preview Resource';
    const cardStyle = isPreview
      ? 'width:min(1180px, calc(100vw - 96px)); max-height:calc(100vh - 48px); overflow:auto;'
      : '';
    return `<div class="ea-modal"><div class="ea-modal-card" style="${cardStyle}"><div class="ea-modal-head"><h2>${escapeHtml(title)}</h2><button class="ea-icon-btn" data-close-modal>×</button></div>${body}</div></div>`;
  }
  function wireModalSubmit(handler) {
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    document.querySelector('#digitalModalRoot form')?.addEventListener('submit', handler);
  }
  async function loadProfile() {
    try {
      const profile = await LMS.request('/auth/me');
      user = { ...(user || {}), ...(profile || {}) };
      localStorage.setItem('lms.user', JSON.stringify(user));
      document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.fullName || user?.username || 'Digital user');
      renderProfile();
    } catch (error) {
      renderProfile();
    }
  }
  function renderProfile() {
    const profileSummary = document.getElementById('profileSummary');
    if (!profileSummary) return;
    
    const initials = (((user?.fullName || user?.username || 'U').charAt(0)).toUpperCase());
    const rolesHtml = (LMS.roles() || []).map(r => `<span class="ea-status blue" style="font-size:11px; padding:4px 8px; font-weight:600; text-transform:uppercase;">${escapeHtml(r.replace('ROLE_', ''))}</span>`).join(' ');
    const roleText = displayType(user?.role || 'DIGITAL_LIBRARIAN');
    const avatar = user?.profilePictureUrl
      ? `<img src="${escapeAttr(user.profilePictureUrl)}" alt="${escapeAttr(user.fullName || user.username || 'Profile')}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`
      : initials;
    const profileField = (label, value, span = false) => `<div style="${span ? 'grid-column:span 2;' : ''} min-width:0;">
      <span style="font-size:11px; font-weight:750; color:#94a3b8; text-transform:uppercase; display:block; margin-bottom:5px;">${escapeHtml(label)}</span>
      <strong style="display:block; color:#0f172a; font-size:14.5px; font-weight:700; line-height:1.35; overflow-wrap:anywhere;">${escapeHtml(value || '-')}</strong>
    </div>`;

    profileSummary.innerHTML = `
      <div style="display:flex; gap:40px; align-items:flex-start; margin-top:16px; flex-wrap:wrap;">
        <!-- Avatar card -->
        <div style="flex:1; min-width:280px; max-width:320px; display:flex; flex-direction:column; align-items:center; text-align:center; padding:24px; border:1px solid #e2e8f0; border-radius:16px; background:#f8fafc;">
          <div style="width:100px; height:100px; border-radius:50%; background:#eff6ff; color:#2563eb; font-size:36px; font-weight:700; display:grid; place-items:center; margin-bottom:16px; border:4px solid #dbeafe; box-shadow:0 4px 6px -1px rgba(0,0,0,0.05);">
            ${avatar}
          </div>
          <h3 style="margin:0; font-size:20px; font-weight:700; color:#0f172a;">${escapeHtml(user?.fullName || user?.username || 'Digital User')}</h3>
          <p style="margin:4px 0 16px 0; font-size:14px; color:#64748b;">${escapeHtml(user?.email || 'No email in session')}</p>
          <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
            ${rolesHtml || `<span class="ea-status blue">Digital Librarian</span>`}
          </div>
        </div>

        <!-- Account details card -->
        <div style="flex:2; min-width:320px; display:flex; flex-direction:column; gap:20px; padding:24px; border:1px solid #e2e8f0; border-radius:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; border-bottom:1px solid #e2e8f0; padding-bottom:10px;">
            <h4 style="margin:0; font-size:16px; font-weight:700; color:#0f172a;">Account Details</h4>
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:flex-end;">
              <button class="ea-btn subtle" type="button" data-edit-profile style="height:34px; padding:0 14px; border-radius:8px; display:flex; align-items:center; gap:7px; font-size:13px; font-weight:700;">
                ✏️ Edit Profile
              </button>
              <button class="ea-btn subtle" type="button" data-logout-profile style="height:34px; padding:0 14px; border-radius:8px; display:flex; align-items:center; gap:7px; font-size:13px; font-weight:700; color:#b91c1c; border-color:#fecaca; background:#fff5f5;">
                ⎋ Logout
              </button>
            </div>
          </div>
          
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            ${profileField('Full Name', user?.fullName)}
            ${profileField('Username', user?.username)}
            ${profileField('Email Address', user?.email, true)}
            ${profileField('Phone', user?.phone)}
            ${profileField('Gender', displayType(user?.gender))}
            ${profileField('Role', roleText)}
            ${profileField('Last Login', dateLabel(user?.lastLogin))}
            <div style="grid-column: span 2; margin-top:10px;">
              <h4 style="margin:0 0 10px 0; font-size:14px; font-weight:700; color:#0f172a;">Session & Security</h4>
              <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc;">
                <div>
                  <strong style="font-size:13.5px; color:#334155; display:block;">Active Session Status</strong>
                  <span style="font-size:12px; color:#64748b;">Connected securely to the digital control portal</span>
                </div>
                <span class="ea-status ok" style="font-size:12px; font-weight:600; padding:4px 10px;">Active Session</span>
              </div>
            </div>
            <div style="grid-column: span 2; margin-top:4px;">
              <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border:1px dashed #cbd5e1; border-radius:8px; background:#f8fafc;">
                <div>
                  <strong style="font-size:13.5px; color:#334155; display:block;">Security Password</strong>
                  <span style="font-size:12px; color:#64748b;">To change your password, please use the OTP reset flow on the login page</span>
                </div>
                <span class="ea-status blue" style="font-size:12px; font-weight:600; padding:4px 10px;">Managed via OTP</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    profileSummary.querySelector('[data-edit-profile]')?.addEventListener('click', openProfileEditModal);
    wireLogoutButtons(profileSummary);
  }

  function wireLogoutButtons(root = document) {
    root.querySelectorAll('[data-logout-profile]').forEach(button => {
      if (button.dataset.logoutWired) return;
      button.dataset.logoutWired = 'true';
      button.addEventListener('click', logoutProfile);
    });
  }

  function logoutProfile() {
    ['lms.accessToken', 'lms.refreshToken', 'lms.user', 'lms.roles'].forEach(key => localStorage.removeItem(key));
    window.location.replace('/login.html');
  }

  function openProfileEditModal() {
    const gender = user?.gender || '';
    setModal(modal('Edit Profile', `<form class="ea-form-grid" id="profileEditForm">
      <label>Full Name<input class="ea-input" name="fullName" value="${escapeAttr(user?.fullName || '')}" maxlength="160" required></label>
      <label>Email Address<input class="ea-input" name="email" type="email" value="${escapeAttr(user?.email || '')}" maxlength="254" required></label>
      <label>Phone<input class="ea-input" name="phone" value="${escapeAttr(user?.phone || '')}" maxlength="30"></label>
      <label>Gender<select class="ea-input" name="gender">
        <option value="">Not set</option>
        ${['MALE','FEMALE','NON_BINARY','PREFER_NOT_TO_SAY'].map(value => `<option value="${value}" ${gender === value ? 'selected' : ''}>${displayType(value)}</option>`).join('')}
      </select></label>
      <label class="inv-span-2">Profile Image URL<input class="ea-input" name="profilePictureUrl" value="${escapeAttr(user?.profilePictureUrl || '')}" maxlength="500" placeholder="https://..."></label>
      <label>Username<input class="ea-input" value="${escapeAttr(user?.username || '')}" disabled></label>
      <label>Role<input class="ea-input" value="${escapeAttr(displayType(user?.role || 'DIGITAL_LIBRARIAN'))}" disabled></label>
      <div class="ea-modal-actions inv-span-2"><button class="ea-btn subtle" type="button" data-close-modal>Cancel</button><button class="ea-btn" type="submit">Update Profile</button></div>
    </form>`));
    wireModalSubmit(submitProfileEdit);
  }
  async function submitProfileEdit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = {
      fullName: val(form, 'fullName'),
      email: val(form, 'email'),
      phone: val(form, 'phone'),
      gender: val(form, 'gender'),
      profilePictureUrl: val(form, 'profilePictureUrl')
    };
    try {
      const profile = await LMS.request('/auth/me', { method: 'PUT', body: JSON.stringify(payload) });
      user = { ...(user || {}), ...(profile || {}) };
      localStorage.setItem('lms.user', JSON.stringify(user));
      document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.fullName || user?.username || 'Digital user');
      closeModal();
      renderProfile();
      toast('Profile updated successfully', 'ok');
    } catch (error) {
      toast(validationMessage(error), 'bad');
    }
  }
  function emptyRow(colspan, message) {
    return `<tr><td colspan="${colspan}" class="ea-empty-inline" style="padding:24px; text-align:center; color:#64748b;">${escapeHtml(message)}</td></tr>`;
  }
  function displayType(value) {
    return String(value || '-').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  function visibilityLabel(value) {
    return displayType(value);
  }
  function statusLabel(value) {
    return displayType(value);
  }
  function codeLabel(asset) {
    return asset?.isbn || asset?.assetCode || asset?.id || '-';
  }
  function dateLabel(value) {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
  }
  function formatNumber(value) {
    return Number(value || 0).toLocaleString();
  }
  function inferFileFormat(fileName) {
    const name = String(fileName || '');
    return name.includes('.') ? name.substring(name.lastIndexOf('.') + 1).toUpperCase() : '';
  }
  function titleFromFileName(fileName) {
    const name = String(fileName || 'Untitled digital resource');
    const base = name.includes('.') ? name.substring(0, name.lastIndexOf('.')) : name;
    return base.replaceAll('-', ' ').replaceAll('_', ' ').trim() || 'Untitled digital resource';
  }
  function resourceInitials(asset) {
    return String(asset?.assetType || asset?.fileFormat || 'DL').replaceAll('_', ' ').split(/\s+/).map(part => part.charAt(0)).join('').slice(0, 2).toUpperCase();
  }
  function resourceTone(type) {
    if (['EBOOK','EPUB','MOBI'].includes(type)) return { stroke: '#10b981', bg: '#ecfdf5' };
    if (type === 'RESEARCH_PAPER') return { stroke: '#8b5cf6', bg: '#f5f3ff' };
    if (['JOURNAL','MAGAZINE'].includes(type)) return { stroke: '#ca8a04', bg: '#fef9c3' };
    if (type === 'VIDEO') return { stroke: '#ea580c', bg: '#fff7ed' };
    if (type === 'AUDIOBOOK') return { stroke: '#a855f7', bg: '#f3e8ff' };
    return { stroke: '#2563eb', bg: '#eff6ff' };
  }
  function formatTone(format) {
    const value = String(format || '').toUpperCase();
    if (value === 'PDF') return { stroke: '#ef4444', bg: '#fef2f2' };
    if (['EPUB','MOBI'].includes(value)) return { stroke: '#10b981', bg: '#ecfdf5' };
    if (['MP4','MOV','AVI'].includes(value)) return { stroke: '#ea580c', bg: '#fff7ed' };
    if (['MP3','WAV','AAC'].includes(value)) return { stroke: '#8b5cf6', bg: '#f5f3ff' };
    return { stroke: '#2563eb', bg: '#eff6ff' };
  }
  function resourceIcon(type) {
    if (['EBOOK','EPUB','MOBI'].includes(type)) return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
    if (['VIDEO','AUDIOBOOK'].includes(type)) return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>';
    return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';
  }
  function authHeader() {
    const token = localStorage.getItem('lms.accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  function val(form, name) { return form[name]?.value?.trim() || null; }
  function optionalNumber(form, name) { const value = form[name]?.value; return value === '' || value == null ? null : Number(value); }
  function closeModal() { const root = document.getElementById('digitalModalRoot'); if (root) root.innerHTML = ''; }
  function setStatus(message) { const root = document.getElementById('footerStatus'); if (root) root.textContent = message; }
  function tone(value) { return value === 'ACTIVE' ? 'ok' : value === 'DRAFT' ? 'blue' : 'warn'; }
  function titleCase(value) { return value.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()); }
  function formatBytes(bytes) { if (!bytes) return '0 B'; const u = ['B','KB','MB','GB','TB']; const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), u.length - 1); return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${u[i]}`; }
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])); }
  function escapeAttr(value) { return escapeHtml(value).replace(/`/g, '&#096;'); }
  function debounce(fn, wait) { let h; return () => { clearTimeout(h); h = setTimeout(fn, wait); }; }
  function toast(message, toneName = '') {
    const host = document.getElementById('digitalToasts');
    if (!host) return;
    const node = document.createElement('div');
    node.className = `ea-toast ${toneName}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }
})();
