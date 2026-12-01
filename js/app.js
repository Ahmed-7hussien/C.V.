/**
 * Application controller: loads CV data, manages theme/density/photo/filter state,
 * Smart Contact Modal (QR + vCard), and ATS/Executive print modes.
 */
(function (global) {
  'use strict';

  var utils = global.CVUtils;

  var state = {
    data: null,
    theme: utils.storageGet('theme', 'light'),
    showPhoto: utils.storageGet('showPhoto', false),
    isCompact: utils.storageGet('isCompact', false),
    activeDomain: 'all',
    expandedMap: {},
    qrMode: 'url' // 'url' | 'vcard'
  };

  function showToast(message) {
    var toast = global.document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    global.document.documentElement.setAttribute('data-theme', state.theme);
    utils.storageSet('theme', state.theme);
    var btn = global.document.getElementById('btn-theme');
    if (btn) {
      var isDark = state.theme === 'dark';
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      var label = btn.querySelector('.btn-label');
      if (label) label.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    }
  }

  function syncToolbarButtons() {
    var photoBtn = global.document.getElementById('btn-photo');
    if (photoBtn) {
      photoBtn.setAttribute('aria-pressed', state.showPhoto ? 'true' : 'false');
      var photoLabel = photoBtn.querySelector('.btn-label');
      if (photoLabel) photoLabel.textContent = state.showPhoto ? 'Hide Photo' : 'Show Photo';
    }

    var densityBtn = global.document.getElementById('btn-density');
    if (densityBtn) {
      densityBtn.setAttribute('aria-pressed', state.isCompact ? 'true' : 'false');
      var densityLabel = densityBtn.querySelector('.btn-label');
      if (densityLabel) densityLabel.textContent = state.isCompact ? 'Expand All' : 'Compact View';
    }
  }

  function render() {
    if (!state.data) return;
    global.CVRenderer.renderAll(state.data, state);
    syncToolbarButtons();
  }

  function getQrPayloadInfo() {
    var data = state.data;
    if (state.qrMode === 'vcard') {
      return {
        payload: global.CVVCard.buildVCard(data, true),
        caption: 'Scan with any smartphone camera to add Ahmed directly to Contacts.',
        targetText: 'vCard 3.0 Contact Payload'
      };
    }

    var canonical = data.meta && data.meta.canonicalUrl ? String(data.meta.canonicalUrl).trim() : '';
    if (canonical) {
      return {
        payload: canonical,
        caption: 'Scan to open the official hosted Web CV URL.',
        targetText: canonical
      };
    }

    var protocol = global.location.protocol;
    if (protocol === 'http:' || protocol === 'https:') {
      var cleanUrl = global.location.href.split('#')[0];
      return {
        payload: cleanUrl,
        caption: 'Scan to open this Web CV URL on mobile.',
        targetText: cleanUrl
      };
    }

    return {
      payload: data.profile.linkedin,
      caption: 'Running locally via file:// — QR points to LinkedIn until hosted online or canonicalUrl is set in cv-data.json.',
      targetText: data.profile.linkedin
    };
  }

  function renderContactModal() {
    if (!state.data) return;
    var profile = state.data.profile;
    var qrBox = global.document.getElementById('qr-render-target');
    var qrCaption = global.document.getElementById('qr-caption');
    var qrTarget = global.document.getElementById('qr-target-url');
    var nameEl = global.document.getElementById('modal-contact-name');
    var roleEl = global.document.getElementById('modal-contact-role');
    var phoneEl = global.document.getElementById('modal-phone-val');
    var emailEl = global.document.getElementById('modal-email-val');
    var linkedinEl = global.document.getElementById('modal-linkedin-val');

    if (nameEl) nameEl.textContent = profile.fullName;
    if (roleEl) roleEl.textContent = profile.headline;
    if (phoneEl) phoneEl.textContent = profile.phoneDisplay || profile.phone;
    if (emailEl) emailEl.textContent = profile.email;
    if (linkedinEl) {
      linkedinEl.textContent = profile.linkedinDisplay || profile.linkedin;
      linkedinEl.href = profile.linkedin;
    }

    var info = getQrPayloadInfo();
    if (qrBox) {
      try {
        qrBox.innerHTML = global.CVQrCode.renderSvg(info.payload, {
          fg: '#0F2537',
          bg: '#FFFFFF',
          quietZone: 4,
          ariaLabel: state.qrMode === 'vcard' ? 'QR Code for Contact vCard' : 'QR Code for Web CV URL'
        });
      } catch (err) {
        qrBox.innerHTML = '<p class="qr-error">Unable to render QR code: ' + utils.escapeHtml(err.message) + '</p>';
      }
    }
    if (qrCaption) qrCaption.textContent = info.caption;
    if (qrTarget) qrTarget.textContent = info.targetText;

    var tabButtons = global.document.querySelectorAll('[data-qr-tab]');
    tabButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-qr-tab') === state.qrMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function openModal(modalId) {
    var modal = global.document.getElementById(modalId);
    if (!modal) return;
    if (modalId === 'contact-modal') renderContactModal();
    modal.hidden = false;
    global.document.body.classList.add('modal-open');
    var focusTarget = modal.querySelector('button, [href]');
    if (focusTarget) focusTarget.focus();
  }

  function closeAllModals() {
    var modals = global.document.querySelectorAll('.modal-backdrop');
    modals.forEach(function (m) {
      m.hidden = true;
    });
    global.document.body.classList.remove('modal-open');
  }

  function triggerPrint(mode) {
    var body = global.document.body;
    body.classList.remove('print-ats', 'print-executive');
    body.classList.add(mode === 'executive' ? 'print-executive' : 'print-ats');
    closePrintMenu();
    setTimeout(function () {
      global.print();
    }, 60);
  }

  function togglePrintMenu(forceOpen) {
    var menu = global.document.getElementById('print-menu');
    var btn = global.document.getElementById('btn-print-menu');
    if (!menu || !btn) return;
    var nextOpen = typeof forceOpen === 'boolean' ? forceOpen : menu.hidden;
    menu.hidden = !nextOpen;
    btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  }

  function closePrintMenu() {
    togglePrintMenu(false);
  }

  function bindEvents() {
    var doc = global.document;

    doc.getElementById('btn-theme').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    doc.getElementById('btn-photo').addEventListener('click', function () {
      state.showPhoto = !state.showPhoto;
      utils.storageSet('showPhoto', state.showPhoto);
      render();
    });

    doc.getElementById('btn-density').addEventListener('click', function () {
      state.isCompact = !state.isCompact;
      state.expandedMap = {};
      utils.storageSet('isCompact', state.isCompact);
      render();
    });

    doc.getElementById('btn-contact-card').addEventListener('click', function () {
      openModal('contact-modal');
    });

    doc.getElementById('btn-print-menu').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePrintMenu();
    });

    doc.getElementById('btn-print-ats').addEventListener('click', function () {
      triggerPrint('ats');
    });

    doc.getElementById('btn-print-exec').addEventListener('click', function () {
      triggerPrint('executive');
    });

    doc.getElementById('btn-download-vcard').addEventListener('click', function () {
      if (!state.data) return;
      global.CVVCard.downloadVCard(state.data);
      showToast('Contact card (.vcf) downloaded');
    });

    doc.getElementById('btn-modal-copy-phone').addEventListener('click', function () {
      if (!state.data) return;
      utils.copyText(state.data.profile.phone).then(function () {
        showToast('Phone number copied');
      });
    });

    doc.getElementById('btn-modal-copy-email').addEventListener('click', function () {
      if (!state.data) return;
      utils.copyText(state.data.profile.email).then(function () {
        showToast('Email address copied');
      });
    });

    doc.addEventListener('click', function (e) {
      var printWrap = doc.getElementById('print-dropdown');
      if (printWrap && !printWrap.contains(e.target)) {
        closePrintMenu();
      }

      var domainBtn = e.target.closest('[data-domain]');
      if (domainBtn) {
        state.activeDomain = domainBtn.getAttribute('data-domain');
        render();
        return;
      }

      var toggleRoleBtn = e.target.closest('[data-toggle-role]');
      if (toggleRoleBtn) {
        var roleId = toggleRoleBtn.getAttribute('data-toggle-role');
        var hasOverride = Object.prototype.hasOwnProperty.call(state.expandedMap, roleId);
        var currentVal = hasOverride ? state.expandedMap[roleId] : !state.isCompact;
        state.expandedMap[roleId] = !currentVal;
        render();
        return;
      }

      var copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        var value = copyBtn.getAttribute('data-copy');
        utils.copyText(value).then(function () {
          showToast('Copied: ' + value);
        });
        return;
      }

      var qrTab = e.target.closest('[data-qr-tab]');
      if (qrTab) {
        state.qrMode = qrTab.getAttribute('data-qr-tab');
        renderContactModal();
        return;
      }

      if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-backdrop')) {
        closeAllModals();
      }
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllModals();
        closePrintMenu();
      }
    });

    global.addEventListener('afterprint', function () {
      global.document.body.classList.remove('print-ats', 'print-executive');
    });
  }

  function loadCVData() {
    if (global.location.protocol === 'http:' || global.location.protocol === 'https:') {
      return global
        .fetch('./data/cv-data.json', { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .catch(function () {
          return global.__CV_DATA__;
        });
    }
    return Promise.resolve(global.__CV_DATA__);
  }

  function init() {
    applyTheme(state.theme);
    bindEvents();

    loadCVData().then(function (data) {
      if (!data) {
        var mainEl = global.document.getElementById('cv-document');
        if (mainEl) {
          mainEl.innerHTML = '<div class="load-error">Unable to load CV data from <code>data/cv-data.json</code> or fallback data.</div>';
        }
        return;
      }

      state.data = data;
      if (utils.storageGet('showPhoto', null) === null && data.profile && data.profile.photo) {
        state.showPhoto = !!data.profile.photo.enabledByDefault;
      }

      var lastUpdatedEl = global.document.getElementById('footer-updated');
      if (lastUpdatedEl && data.meta && data.meta.lastUpdated) {
        lastUpdatedEl.textContent = 'Updated ' + data.meta.lastUpdated;
      }

      render();
    });
  }

  global.document.addEventListener('DOMContentLoaded', init);
})(window);
