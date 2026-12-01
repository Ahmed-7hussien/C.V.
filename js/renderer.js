/**
 * Data-driven DOM renderer for the Executive Web CV.
 */
(function (global) {
  'use strict';

  var escapeHtml = global.CVUtils.escapeHtml;

  /**
   * Format role/training entry card uniformly.
   */
  function renderCareerCard(item, options) {
    var opts = options || {};
    var activeDomain = opts.activeDomain || 'all';
    var expandedMap = opts.expandedMap || {};
    var isCompact = !!opts.isCompact;
    var showTenure = opts.showTenure !== false;

    var matchesDomain =
      activeDomain === 'all' ||
      (Array.isArray(item.domains) && item.domains.indexOf(activeDomain) !== -1);

    var tenure = global.CVUtils.calculateRoleTenure(item.startDate, item.endDate);
    var hasOverride = Object.prototype.hasOwnProperty.call(expandedMap, item.id);
    var isExpanded = hasOverride ? !!expandedMap[item.id] : !isCompact;

    var provisionalBadge = item.titleProvisional
      ? '<span class="badge-provisional" title="Department-derived title from source CV; editable in cv-data.json">Department Role</span>'
      : '';

    var deptHtml = item.department
      ? '<span class="role-dept"> &middot; ' + escapeHtml(item.department) + '</span>'
      : '';

    var orgNoteHtml = item.organizationNote
      ? '<p class="role-org-note">' + escapeHtml(item.organizationNote) + '</p>'
      : '';

    var domainTagsHtml = Array.isArray(item.domains)
      ? item.domains
          .map(function (domId) {
            var label = opts.domainLookup[domId] || domId;
            var highlighted = activeDomain === domId ? ' is-active' : '';
            return '<span class="tag-domain' + highlighted + '">' + escapeHtml(label) + '</span>';
          })
          .join('')
      : '';

    var bulletsHtml = Array.isArray(item.bullets)
      ? item.bullets
          .map(function (bullet) {
            return '<li>' + escapeHtml(bullet) + '</li>';
          })
          .join('')
      : '';

    var tenureHtml = showTenure
      ? '<span class="role-tenure">' + escapeHtml(tenure.label) + '</span>'
      : '';

    var cardClasses = [
      'timeline-card',
      matchesDomain ? 'is-match' : 'is-dimmed',
      isExpanded ? 'is-expanded' : 'is-collapsed'
    ].join(' ');

    return (
      '<article class="' + cardClasses + '" data-role-id="' + escapeHtml(item.id) + '">' +
        '<div class="timeline-marker" aria-hidden="true"></div>' +
        '<div class="timeline-card-inner">' +
          '<header class="role-header">' +
            '<div class="role-primary">' +
              '<div class="role-title-row">' +
                '<h3 class="role-title">' + escapeHtml(item.title) + '</h3>' +
                provisionalBadge +
              '</div>' +
              '<div class="role-org-row">' +
                '<span class="role-org">' + escapeHtml(item.organization) + '</span>' +
                '<span class="role-loc"> &mdash; ' + escapeHtml(item.location) + '</span>' +
                deptHtml +
              '</div>' +
            '</div>' +
            '<div class="role-meta">' +
              '<span class="role-dates">' + escapeHtml(item.dateDisplay) + '</span>' +
              tenureHtml +
            '</div>' +
          '</header>' +
          orgNoteHtml +
          '<div class="role-controls no-print">' +
            '<div class="role-tags">' + domainTagsHtml + '</div>' +
            '<button type="button" class="btn-toggle-role" data-toggle-role="' + escapeHtml(item.id) + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' +
              '<span>' + (isExpanded ? 'Hide Details' : 'Show Details (' + item.bullets.length + ')') + '</span>' +
              '<svg class="chevron-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="role-details">' +
            '<ul class="role-bullets">' + bulletsHtml + '</ul>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderHero(data, state, expStats) {
    var profile = data.profile || {};
    var photo = profile.photo || {};
    var photoVisible = !!state.showPhoto;

    var avatarInner =
      '<div class="avatar-monogram" aria-hidden="true">' + escapeHtml(profile.initials || 'AM') + '</div>';
    if (photoVisible && photo.src) {
      avatarInner =
        '<img class="avatar-img" src="' + escapeHtml(photo.src) + '" alt="' + escapeHtml(photo.alt || profile.fullName) + '" ' +
        'onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'flex\';">' +
        '<div class="avatar-monogram avatar-monogram-fallback" style="display:none;" aria-hidden="true">' +
        escapeHtml(profile.initials || 'AM') + '</div>';
    }

    var contactLinks = [
      {
        label: profile.location,
        href: null,
        copy: null,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 1114 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'
      },
      {
        label: profile.phoneDisplay || profile.phone,
        href: 'tel:' + String(profile.phone || '').replace(/\s+/g, ''),
        copy: profile.phone,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>'
      },
      {
        label: profile.email,
        href: 'mailto:' + profile.email,
        copy: profile.email,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
      },
      {
        label: profile.linkedinDisplay || profile.linkedin,
        href: profile.linkedin,
        copy: null,
        external: true,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>'
      }
    ];

    var contactsHtml = contactLinks
      .map(function (c) {
        var content = c.icon + '<span>' + escapeHtml(c.label) + '</span>';
        var itemBody = c.href
          ? '<a href="' + escapeHtml(c.href) + '"' + (c.external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + content + '</a>'
          : '<span>' + content + '</span>';
        var copyBtn = c.copy
          ? '<button type="button" class="btn-inline-copy no-print" data-copy="' + escapeHtml(c.copy) + '" title="Copy to clipboard" aria-label="Copy ' + escapeHtml(c.label) + '">Copy</button>'
          : '';
        return '<li class="contact-item">' + itemBody + copyBtn + '</li>';
      })
      .join('');

    var metrics = [
      { value: expStats.badgeText, label: 'Active Experience' },
      { value: 'Big 4 + Gov', label: 'Deloitte & GAFI' },
      { value: 'R.A.A. #27682', label: 'Registered Auditor' },
      { value: 'CMA Part 1', label: 'Passed Credential' }
    ];

    var metricsHtml = metrics
      .map(function (m) {
        return (
          '<div class="metric-pill">' +
            '<span class="metric-value">' + escapeHtml(m.value) + '</span>' +
            '<span class="metric-label">' + escapeHtml(m.label) + '</span>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="hero-top">' +
        '<div class="hero-avatar-slot ' + (photoVisible ? '' : 'is-hidden') + '" aria-hidden="' + (!photoVisible) + '">' +
          '<div class="avatar-frame">' + avatarInner + '</div>' +
        '</div>' +
        '<div class="hero-identity">' +
          '<p class="hero-kicker no-print">International Executive Curriculum Vitae</p>' +
          '<h1 class="hero-name">' + escapeHtml(profile.fullName) + '</h1>' +
          '<p class="hero-headline">' + escapeHtml(profile.headline) + '</p>' +
          '<ul class="hero-contacts">' + contactsHtml + '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="hero-metrics no-print" aria-label="Career Highlights">' + metricsHtml + '</div>'
    );
  }

  function renderSummary(data, expStats) {
    var paragraphs = (data.summary || []).map(function (p) {
      var text = String(p).replace(/\{EXP_YEARS\}/g, expStats.proseText);
      return '<p>' + escapeHtml(text) + '</p>';
    });
    return (
      '<h2 class="section-title">Executive Summary</h2>' +
      '<div class="summary-body">' + paragraphs.join('') + '</div>'
    );
  }

  function renderCompetencies(data, state) {
    var domainButtons = (data.domains || [])
      .map(function (dom) {
        var active = state.activeDomain === dom.id ? ' is-active' : '';
        return (
          '<button type="button" class="filter-pill' + active + '" data-domain="' + escapeHtml(dom.id) + '" aria-pressed="' + (state.activeDomain === dom.id ? 'true' : 'false') + '">' +
            escapeHtml(dom.label) +
          '</button>'
        );
      })
      .join('');

    var skillPills = (data.coreCompetencies || [])
      .map(function (skill) {
        var isMatch = state.activeDomain === 'all' || skill.domain === state.activeDomain;
        var cls = isMatch ? ' is-match' : ' is-dimmed';
        if (state.activeDomain !== 'all' && isMatch) cls += ' is-highlighted';
        return '<li class="competency-tag' + cls + '">' + escapeHtml(skill.name) + '</li>';
      })
      .join('');

    return (
      '<div class="section-head-row">' +
        '<h2 class="section-title">Core Competencies</h2>' +
        '<div class="domain-filter-bar no-print" role="group" aria-label="Filter experience and skills by domain">' +
          domainButtons +
        '</div>' +
      '</div>' +
      '<ul class="competency-grid">' + skillPills + '</ul>'
    );
  }

  function renderExperience(data, state, domainLookup) {
    var cards = (data.experience || []).map(function (item) {
      return renderCareerCard(item, {
        activeDomain: state.activeDomain,
        expandedMap: state.expandedMap,
        isCompact: state.isCompact,
        domainLookup: domainLookup,
        showTenure: true
      });
    });

    var visibleCount = (data.experience || []).filter(function (item) {
      return state.activeDomain === 'all' || (item.domains || []).indexOf(state.activeDomain) !== -1;
    }).length;

    var filterHint =
      state.activeDomain === 'all'
        ? ''
        : '<span class="filter-status no-print">Showing ' + visibleCount + ' of ' + data.experience.length + ' roles matching <strong>' + escapeHtml(domainLookup[state.activeDomain] || state.activeDomain) + '</strong></span>';

    return (
      '<div class="section-head-row">' +
        '<h2 class="section-title">Professional Experience</h2>' +
        filterHint +
      '</div>' +
      '<div class="timeline-list">' + cards.join('') + '</div>'
    );
  }

  function renderTraining(data, state, domainLookup) {
    if (!data.training || data.training.length === 0) return '';
    var cards = data.training.map(function (item) {
      return renderCareerCard(item, {
        activeDomain: state.activeDomain,
        expandedMap: state.expandedMap,
        isCompact: state.isCompact,
        domainLookup: domainLookup,
        showTenure: true
      });
    });

    return (
      '<h2 class="section-title">Professional Training</h2>' +
      '<div class="timeline-list timeline-list-compact">' + cards.join('') + '</div>'
    );
  }

  function renderCredentialsAndEducation(data) {
    var certsHtml = (data.certifications || [])
      .map(function (c) {
        return (
          '<li class="credential-card">' +
            '<div class="credential-main">' +
              '<h3 class="credential-name">' + escapeHtml(c.name) + '</h3>' +
              '<p class="credential-issuer">' + escapeHtml(c.issuer) + '</p>' +
            '</div>' +
            '<span class="credential-badge">' + escapeHtml(c.code || c.status) + '</span>' +
          '</li>'
        );
      })
      .join('');

    var eduHtml = (data.education || [])
      .map(function (e) {
        return (
          '<li class="credential-card">' +
            '<div class="credential-main">' +
              '<h3 class="credential-name">' + escapeHtml(e.degree) + '</h3>' +
              '<p class="credential-issuer">' + escapeHtml(e.institution) + ' &mdash; ' + escapeHtml(e.location) + '</p>' +
            '</div>' +
            '<span class="credential-badge">' + escapeHtml(e.dateDisplay) + '</span>' +
          '</li>'
        );
      })
      .join('');

    return (
      '<div class="two-col-grid">' +
        '<section class="sub-section" aria-labelledby="heading-certs">' +
          '<h2 id="heading-certs" class="section-title">Certifications &amp; Credentials</h2>' +
          '<ul class="credential-list">' + certsHtml + '</ul>' +
        '</section>' +
        '<section class="sub-section" aria-labelledby="heading-edu">' +
          '<h2 id="heading-edu" class="section-title">Education</h2>' +
          '<ul class="credential-list">' + eduHtml + '</ul>' +
        '</section>' +
      '</div>'
    );
  }

  function renderSkillsAndLanguages(data) {
    var techHtml = (data.technicalSkills || [])
      .map(function (group) {
        var tags = (group.items || [])
          .map(function (item) {
            return '<span class="skill-chip">' + escapeHtml(item) + '</span>';
          })
          .join('');
        return (
          '<div class="skill-group">' +
            '<h3 class="skill-group-title">' + escapeHtml(group.category) + '</h3>' +
            '<div class="skill-chip-list">' + tags + '</div>' +
          '</div>'
        );
      })
      .join('');

    var langHtml = (data.languages || [])
      .map(function (l) {
        return (
          '<li class="lang-row">' +
            '<span class="lang-name">' + escapeHtml(l.language) + '</span>' +
            '<span class="lang-level">' + escapeHtml(l.proficiency) + '</span>' +
          '</li>'
        );
      })
      .join('');

    return (
      '<div class="two-col-grid">' +
        '<section class="sub-section" aria-labelledby="heading-tech">' +
          '<h2 id="heading-tech" class="section-title">Technical Skills</h2>' +
          '<div class="skill-groups">' + techHtml + '</div>' +
        '</section>' +
        '<section class="sub-section" aria-labelledby="heading-lang">' +
          '<h2 id="heading-lang" class="section-title">Languages</h2>' +
          '<ul class="lang-list">' + langHtml + '</ul>' +
        '</section>' +
      '</div>'
    );
  }

  function renderAll(data, state) {
    var expStats = global.CVUtils.calculateTotalExperience(data.experience || []);
    var domainLookup = {};
    (data.domains || []).forEach(function (d) {
      domainLookup[d.id] = d.label;
    });

    var heroEl = global.document.getElementById('cv-hero');
    var summaryEl = global.document.getElementById('cv-summary');
    var compEl = global.document.getElementById('cv-competencies');
    var expEl = global.document.getElementById('cv-experience');
    var trainEl = global.document.getElementById('cv-training');
    var credEl = global.document.getElementById('cv-credentials');
    var techEl = global.document.getElementById('cv-skills');

    if (heroEl) heroEl.innerHTML = renderHero(data, state, expStats);
    if (summaryEl) summaryEl.innerHTML = renderSummary(data, expStats);
    if (compEl) compEl.innerHTML = renderCompetencies(data, state);
    if (expEl) expEl.innerHTML = renderExperience(data, state, domainLookup);
    if (trainEl) trainEl.innerHTML = renderTraining(data, state, domainLookup);
    if (credEl) credEl.innerHTML = renderCredentialsAndEducation(data);
    if (techEl) techEl.innerHTML = renderSkillsAndLanguages(data);
  }

  global.CVRenderer = {
    renderAll: renderAll
  };
})(window);
