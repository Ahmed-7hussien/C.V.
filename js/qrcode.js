/**
 * Zero-dependency ISO/IEC 18004 QR Code SVG Generator
 * Supports Byte mode (UTF-8), Error Correction Level M, Versions 1..12.
 */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D
  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function initGalois() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) {
      GF_EXP[j] = GF_EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var res = new Array(data.length + ecCount).fill(0);
    for (var i = 0; i < data.length; i++) res[i] = data[i];
    for (var k = 0; k < data.length; k++) {
      var coef = res[k];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[k + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for Error Correction Level M (00), Versions 1..12
  // [version, totalDataBytes, ecBytesPerBlock, group1Blocks, group1Data, group2Blocks, group2Data, remainderBits, alignmentCoords]
  var SPECS_M = [
    null,
    [1, 16, 10, 1, 16, 0, 0, 0, []],
    [2, 28, 16, 1, 28, 0, 0, 7, [6, 18]],
    [3, 44, 26, 1, 44, 0, 0, 7, [6, 22]],
    [4, 64, 18, 2, 32, 0, 0, 7, [6, 26]],
    [5, 86, 24, 2, 43, 0, 0, 7, [6, 30]],
    [6, 108, 16, 4, 27, 0, 0, 7, [6, 34]],
    [7, 124, 18, 4, 31, 0, 0, 0, [6, 22, 38]],
    [8, 154, 22, 2, 38, 2, 39, 0, [6, 24, 42]],
    [9, 182, 22, 3, 36, 2, 37, 0, [6, 26, 46]],
    [10, 216, 26, 4, 43, 1, 44, 0, [6, 28, 50]],
    [11, 254, 30, 1, 50, 4, 51, 0, [6, 30, 54]],
    [12, 290, 22, 6, 36, 2, 37, 0, [6, 32, 58]],
    [13, 334, 22, 8, 37, 1, 38, 0, [6, 34, 62]],
    [14, 365, 24, 4, 40, 5, 41, 3, [6, 26, 46, 66]]
  ];

  function encodeUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return bytes;
  }

  function selectVersion(byteLen) {
    for (var v = 1; v < SPECS_M.length; v++) {
      var countBits = v <= 9 ? 8 : 16;
      var headerBits = 4 + countBits;
      var maxBytes = Math.floor((SPECS_M[v][1] * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return SPECS_M[v];
    }
    return null;
  }

  function buildCodewords(bytes, spec) {
    var version = spec[0];
    var totalDataBytes = spec[1];
    var ecPerBlock = spec[2];
    var g1Blocks = spec[3];
    var g1Data = spec[4];
    var g2Blocks = spec[5];
    var g2Data = spec[6];

    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    }

    // Mode 0100 (Byte)
    pushBits(4, 4);
    // Character count indicator
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    // Payload bytes
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var capacityBits = totalDataBytes * 8;
    var terminatorLen = Math.min(4, capacityBits - bits.length);
    for (var t = 0; t < terminatorLen; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var padBytes = [0xec, 0x11];
    var padIdx = 0;
    while (bits.length < capacityBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    var dataBytes = [];
    for (var b = 0; b < bits.length; b += 8) {
      var val = 0;
      for (var k = 0; k < 8; k++) val = (val << 1) | bits[b + k];
      dataBytes.push(val);
    }

    // Split into blocks & compute Reed-Solomon EC
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var i1 = 0; i1 < g1Blocks; i1++) {
      var blk1 = dataBytes.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(blk1);
      ecBlocks.push(rsComputeEC(blk1, ecPerBlock));
    }
    for (var i2 = 0; i2 < g2Blocks; i2++) {
      var blk2 = dataBytes.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(blk2);
      ecBlocks.push(rsComputeEC(blk2, ecPerBlock));
    }

    // Interleave data codewords, then EC codewords
    var finalCodewords = [];
    var maxDataLen = Math.max(g1Data, g2Data);
    for (var d = 0; d < maxDataLen; d++) {
      for (var blkIdx = 0; blkIdx < dataBlocks.length; blkIdx++) {
        if (d < dataBlocks[blkIdx].length) {
          finalCodewords.push(dataBlocks[blkIdx][d]);
        }
      }
    }
    for (var e = 0; e < ecPerBlock; e++) {
      for (var ebIdx = 0; ebIdx < ecBlocks.length; ebIdx++) {
        finalCodewords.push(ecBlocks[ebIdx][e]);
      }
    }

    return finalCodewords;
  }

  function computeFormatBits(maskIdx) {
    // Error correction level M = 00
    var data = (0 << 3) | maskIdx;
    var rem = data << 10;
    var gen = 0x537;
    for (var bit = 14; bit >= 10; bit--) {
      if ((rem >> bit) & 1) rem ^= gen << (bit - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function computeVersionBits(version) {
    var rem = version << 12;
    var gen = 0x1f25;
    for (var bit = 17; bit >= 12; bit--) {
      if ((rem >> bit) & 1) rem ^= gen << (bit - 12);
    }
    return (version << 12) | rem;
  }

  function createMatrix(size) {
    var modules = new Array(size);
    var isFunction = new Array(size);
    for (var r = 0; r < size; r++) {
      modules[r] = new Array(size).fill(0);
      isFunction[r] = new Array(size).fill(false);
    }
    return { size: size, modules: modules, isFunction: isFunction };
  }

  function setFn(mat, r, c, val) {
    if (r >= 0 && r < mat.size && c >= 0 && c < mat.size) {
      mat.modules[r][c] = val ? 1 : 0;
      mat.isFunction[r][c] = true;
    }
  }

  function placeFinder(mat, top, left) {
    for (var dr = -1; dr <= 7; dr++) {
      for (var dc = -1; dc <= 7; dc++) {
        var r = top + dr;
        var c = left + dc;
        if (r < 0 || r >= mat.size || c < 0 || c >= mat.size) continue;
        var inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        var onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        var inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFn(mat, r, c, inOuter && (onBorder || inCore));
      }
    }
  }

  function placeAlignment(mat, centerR, centerC) {
    for (var dr = -2; dr <= 2; dr++) {
      for (var dc = -2; dc <= 2; dc++) {
        var onEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
        var isCenter = dr === 0 && dc === 0;
        setFn(mat, centerR + dr, centerC + dc, onEdge || isCenter);
      }
    }
  }

  function placeFunctionPatterns(mat, spec) {
    var size = mat.size;
    var version = spec[0];
    var align = spec[8];

    placeFinder(mat, 0, 0);
    placeFinder(mat, 0, size - 7);
    placeFinder(mat, size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      setFn(mat, 6, i, i % 2 === 0);
      setFn(mat, i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (var a = 0; a < align.length; a++) {
      for (var b = 0; b < align.length; b++) {
        var r = align[a];
        var c = align[b];
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) {
          continue;
        }
        placeAlignment(mat, r, c);
      }
    }

    // Reserve format info + dark module
    for (var f = 0; f <= 8; f++) {
      if (f !== 6) {
        setFn(mat, 8, f, 0);
        setFn(mat, f, 8, 0);
      }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      setFn(mat, 8, size - 1 - f2, 0);
      if (f2 < 7) setFn(mat, size - 1 - f2, 8, 0);
    }
    setFn(mat, size - 8, 8, 1);

    // Version info (>= 7)
    if (version >= 7) {
      var vBits = computeVersionBits(version);
      for (var vi = 0; vi < 18; vi++) {
        var bit = (vBits >> vi) & 1;
        var row = Math.floor(vi / 3);
        var col = size - 11 + (vi % 3);
        setFn(mat, row, col, bit);
        setFn(mat, col, row, bit);
      }
    }
  }

  function placeDataBits(mat, codewords, remainderBits) {
    var size = mat.size;
    var bits = [];
    for (var i = 0; i < codewords.length; i++) {
      for (var b = 7; b >= 0; b--) bits.push((codewords[i] >> b) & 1);
    }
    for (var r = 0; r < remainderBits; r++) bits.push(0);

    var bitIdx = 0;
    var upward = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < size; step++) {
        var row = upward ? size - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (!mat.isFunction[row][c]) {
            mat.modules[row][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }
  }

  function maskFn(maskIdx, r, c) {
    switch (maskIdx) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyFormatInfo(mat, maskIdx) {
    var size = mat.size;
    var fBits = computeFormatBits(maskIdx);
    for (var i = 0; i < 15; i++) {
      var bit = (fBits >> i) & 1;
      if (i < 6) mat.modules[8][i] = bit;
      else if (i < 8) mat.modules[8][i + 1] = bit;
      else mat.modules[8][size - 15 + i] = bit;

      if (i < 8) mat.modules[size - 1 - i][8] = bit;
      else if (i < 9) mat.modules[7][8] = bit;
      else mat.modules[14 - i][8] = bit;
    }
  }

  function cloneAndMask(baseMat, maskIdx) {
    var size = baseMat.size;
    var mat = createMatrix(size);
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        mat.isFunction[r][c] = baseMat.isFunction[r][c];
        var val = baseMat.modules[r][c];
        if (!mat.isFunction[r][c] && maskFn(maskIdx, r, c)) {
          val ^= 1;
        }
        mat.modules[r][c] = val;
      }
    }
    applyFormatInfo(mat, maskIdx);
    return mat;
  }

  function evaluatePenalty(mat) {
    var size = mat.size;
    var m = mat.modules;
    var penalty = 0;

    // Rule 1: adjacent runs >= 5
    for (var r = 0; r < size; r++) {
      var runColor = m[r][0];
      var runLen = 1;
      for (var c = 1; c < size; c++) {
        if (m[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = m[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (var c2 = 0; c2 < size; c2++) {
      var runColor2 = m[0][c2];
      var runLen2 = 1;
      for (var r2 = 1; r2 < size; r2++) {
        if (m[r2][c2] === runColor2) {
          runLen2++;
        } else {
          if (runLen2 >= 5) penalty += 3 + (runLen2 - 5);
          runColor2 = m[r2][c2];
          runLen2 = 1;
        }
      }
      if (runLen2 >= 5) penalty += 3 + (runLen2 - 5);
    }

    // Rule 2: 2x2 blocks
    for (var br = 0; br < size - 1; br++) {
      for (var bc = 0; bc < size - 1; bc++) {
        var v = m[br][bc];
        if (m[br][bc + 1] === v && m[br + 1][bc] === v && m[br + 1][bc + 1] === v) {
          penalty += 3;
        }
      }
    }

    // Rule 4: dark ratio balance
    var darkCount = 0;
    for (var dr = 0; dr < size; dr++) {
      for (var dc = 0; dc < size; dc++) darkCount += m[dr][dc];
    }
    var ratio = (darkCount * 100) / (size * size);
    var prev5 = Math.abs(Math.floor(ratio / 5) * 5 - 50) / 5;
    var next5 = Math.abs(Math.ceil(ratio / 5) * 5 - 50) / 5;
    penalty += Math.min(prev5, next5) * 10;

    return penalty;
  }

  /**
   * Generate a QR code matrix for a string payload.
   * @param {string} text
   * @returns {{ size: number, modules: number[][], version: number }}
   */
  function generateMatrix(text) {
    var bytes = encodeUtf8Bytes(text || '');
    var spec = selectVersion(bytes.length);
    if (!spec) {
      throw new Error('QR payload exceeds supported Version 14-M capacity (' + bytes.length + ' bytes).');
    }
    var size = spec[0] * 4 + 17;
    var base = createMatrix(size);
    placeFunctionPatterns(base, spec);
    var codewords = buildCodewords(bytes, spec);
    placeDataBits(base, codewords, spec[7]);

    var bestMat = null;
    var bestPenalty = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var candidate = cloneAndMask(base, mask);
      var pen = evaluatePenalty(candidate);
      if (pen < bestPenalty) {
        bestPenalty = pen;
        bestMat = candidate;
      }
    }

    return {
      version: spec[0],
      size: size,
      modules: bestMat.modules
    };
  }

  /**
   * Render a crisp QR Code SVG string using single combined path geometry.
   * @param {string} text
   * @param {Object} [options]
   * @returns {string}
   */
  function renderSvg(text, options) {
    var opts = options || {};
    var quiet = typeof opts.quietZone === 'number' ? opts.quietZone : 4;
    var fg = opts.fg || '#0F2537';
    var bg = opts.bg || '#FFFFFF';
    var ariaLabel = opts.ariaLabel || 'QR Code';

    var qr = generateMatrix(text);
    var total = qr.size + quiet * 2;
    var paths = [];

    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          paths.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" ' +
      'role="img" aria-label="' + ariaLabel.replace(/"/g, '&quot;') + '" shape-rendering="crispEdges">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + bg + '"/>' +
      '<path d="' + paths.join('') + '" fill="' + fg + '"/>' +
      '</svg>'
    );
  }

  global.CVQrCode = {
    generateMatrix: generateMatrix,
    renderSvg: renderSvg
  };
})(window);
