/**
 * RFC 6350 / vCard 3.0 generator & client-side .vcf downloader.
 */
(function (global) {
  'use strict';

  function sanitizeVCardValue(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  /**
   * Build a vCard 3.0 payload from the CV data schema.
   * @param {Object} data
   * @param {boolean} [compactForQr]
   * @returns {string}
   */
  function buildVCard(data, compactForQr) {
    var profile = data.profile || {};
    var currentOrg = (data.experience && data.experience[0] && data.experience[0].organization) || '';
    var currentTitle = (data.experience && data.experience[0] && data.experience[0].title) || profile.headline || '';
    var nameParts = String(profile.fullName || '').trim().split(/\s+/);
    var firstName = nameParts[0] || '';
    var lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    var middleNames = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '';

    if (compactForQr) {
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:' + sanitizeVCardValue(lastName) + ';' + sanitizeVCardValue(firstName) + ';;;',
        'FN:' + sanitizeVCardValue(profile.fullName),
        'TITLE:' + sanitizeVCardValue(currentTitle),
        'ORG:GAFI',
        'TEL;CELL:' + String(profile.phone || '').replace(/\s+/g, ''),
        'EMAIL;INTERNET:' + String(profile.email || ''),
        'ADR:;;Maadi;Cairo;;Egypt',
        'URL:' + String(profile.linkedin || ''),
        'END:VCARD'
      ].join('\r\n');
    }

    var lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:' + sanitizeVCardValue(lastName) + ';' + sanitizeVCardValue(firstName) + ';' + sanitizeVCardValue(middleNames) + ';;',
      'FN:' + sanitizeVCardValue(profile.fullName),
      'TITLE:' + sanitizeVCardValue(currentTitle),
      'ORG:' + sanitizeVCardValue(currentOrg),
      'TEL;TYPE=CELL,VOICE:' + String(profile.phone || '').replace(/\s+/g, ''),
      'EMAIL;TYPE=INTERNET,PREF:' + String(profile.email || ''),
      'ADR;TYPE=HOME:;;Maadi;Cairo;;Egypt',
      'URL:' + String(profile.linkedin || '')
    ];

    if (data.meta && data.meta.canonicalUrl) {
      lines.push('URL;TYPE=WORK:' + String(data.meta.canonicalUrl));
    }

    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  /**
   * Trigger browser download of the .vcf contact card.
   * @param {Object} data
   */
  function downloadVCard(data) {
    var content = buildVCard(data, false);
    var blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = global.document.createElement('a');
    var safeFile = String((data.profile && data.profile.fullName) || 'Contact')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    link.href = url;
    link.download = safeFile + '.vcf';
    global.document.body.appendChild(link);
    link.click();
    global.document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  global.CVVCard = {
    buildVCard: buildVCard,
    downloadVCard: downloadVCard
  };
})(window);
