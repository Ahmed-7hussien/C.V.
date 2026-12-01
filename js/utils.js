(function (global) {
  'use strict';

  var STORAGE_PREFIX = 'ahmed_webcv_v1_';

  /**
   * Escape HTML special characters before interpolating data into templates.
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Convert "YYYY-MM" or "present" into a 0-based month index (year * 12 + monthIndex).
   * @param {string} dateStr
   * @param {Date} referenceDate
   * @returns {number}
   */
  function parseMonthIndex(dateStr, referenceDate) {
    if (!dateStr || String(dateStr).toLowerCase() === 'present') {
      return referenceDate.getFullYear() * 12 + referenceDate.getMonth();
    }
    var parts = String(dateStr).split('-');
    var year = parseInt(parts[0], 10);
    var month = parts.length > 1 ? parseInt(parts[1], 10) - 1 : 0;
    return year * 12 + Math.max(0, Math.min(11, month));
  }

  /**
   * Format an inclusive month count as "X yrs Y mos".
   * @param {number} totalMonths
   * @returns {string}
   */
  function formatDuration(totalMonths) {
    var safeMonths = Math.max(1, totalMonths);
    var years = Math.floor(safeMonths / 12);
    var months = safeMonths % 12;
    var parts = [];
    if (years > 0) parts.push(years + (years === 1 ? ' yr' : ' yrs'));
    if (months > 0) parts.push(months + (months === 1 ? ' mo' : ' mos'));
    return parts.join(' ');
  }

  /**
   * Compute inclusive months for a single role.
   * @param {string} startDate
   * @param {string} endDate
   * @param {Date} [referenceDate]
   * @returns {{ months: number, label: string }}
   */
  function calculateRoleTenure(startDate, endDate, referenceDate) {
    var ref = referenceDate || new Date();
    var startIdx = parseMonthIndex(startDate, ref);
    var endIdx = parseMonthIndex(endDate, ref);
    var months = Math.max(1, endIdx - startIdx + 1);
    return {
      months: months,
      label: formatDuration(months)
    };
  }

  /**
   * Merge non-overlapping work intervals across experience entries to compute
   * accurate total active professional years and months without double counting.
   * @param {Array<Object>} experiences
   * @param {Date} [referenceDate]
   * @returns {{ totalMonths: number, years: number, months: number, badgeText: string, proseText: string }}
   */
  function calculateTotalExperience(experiences, referenceDate) {
    var ref = referenceDate || new Date();
    if (!Array.isArray(experiences) || experiences.length === 0) {
      return {
        totalMonths: 0,
        years: 0,
        months: 0,
        badgeText: '0 yrs',
        proseText: '0 years'
      };
    }

    var intervals = experiences
      .map(function (item) {
        var s = parseMonthIndex(item.startDate, ref);
        var e = parseMonthIndex(item.endDate, ref);
        return { start: Math.min(s, e), end: Math.max(s, e) };
      })
      .sort(function (a, b) {
        return a.start - b.start;
      });

    var merged = [intervals[0]];
    for (var i = 1; i < intervals.length; i++) {
      var prev = merged[merged.length - 1];
      var curr = intervals[i];
      if (curr.start <= prev.end + 1) {
        prev.end = Math.max(prev.end, curr.end);
      } else {
        merged.push(curr);
      }
    }

    var totalMonths = merged.reduce(function (sum, iv) {
      return sum + (iv.end - iv.start + 1);
    }, 0);

    var years = Math.floor(totalMonths / 12);
    var months = totalMonths % 12;

    return {
      totalMonths: totalMonths,
      years: years,
      months: months,
      badgeText: years + '+ Years',
      proseText: years + '+ years'
    };
  }

  /**
   * Safe localStorage wrapper.
   */
  function storageGet(key, fallback) {
    try {
      var val = global.localStorage.getItem(STORAGE_PREFIX + key);
      return val === null ? fallback : JSON.parse(val);
    } catch (e) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      global.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      // Ignore storage quota or private-mode restrictions
    }
  }

  /**
   * Copy text to clipboard with execCommand fallback for file:// contexts.
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  function copyText(text) {
    if (global.navigator && global.navigator.clipboard && global.isSecureContext) {
      return global.navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var textarea = global.document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      global.document.body.appendChild(textarea);
      textarea.select();
      var ok = global.document.execCommand('copy');
      global.document.body.removeChild(textarea);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  global.CVUtils = {
    escapeHtml: escapeHtml,
    formatDuration: formatDuration,
    calculateRoleTenure: calculateRoleTenure,
    calculateTotalExperience: calculateTotalExperience,
    storageGet: storageGet,
    storageSet: storageSet,
    copyText: copyText
  };
})(window);
