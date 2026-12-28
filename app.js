(function () {
  'use strict';

  var charts = Array.isArray(window.CHARTS_DATA) ? window.CHARTS_DATA : [];

  var grid = document.getElementById('chartsGrid');
  var gridPager = document.getElementById('gridPager');
  var gridPrevBtn = document.getElementById('gridPrevBtn');
  var gridNextBtn = document.getElementById('gridNextBtn');
  var gridPageText = document.getElementById('gridPageText');
  var highlightSection = document.getElementById('highlight');
  var featuredGrid = document.getElementById('featuredGrid');
  var emptyState = document.getElementById('emptyState');
  var searchInput = document.getElementById('searchInput');
  var artistFilter = document.getElementById('artistFilter');
  var genreFilter = document.getElementById('genreFilter');
  var sortSelect = document.getElementById('sortSelect');
  var resultCount = document.getElementById('resultCount');
  var catalogSummary = document.getElementById('catalogSummary');
  var statCharts = document.getElementById('statCharts');
  var statArtists = document.getElementById('statArtists');
  var statSize = document.getElementById('statSize');
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var selectShownBtn = document.getElementById('selectShownBtn');
  var clearSelectionBtn = document.getElementById('clearSelectionBtn');
  var resetFiltersBtn = document.getElementById('resetFiltersBtn');
  var viewGridBtn = document.getElementById('viewGridBtn');
  var viewListBtn = document.getElementById('viewListBtn');
  var batchBar = document.getElementById('batchBar');
  var batchText = document.getElementById('batchText');
  var batchDownloadBtn = document.getElementById('batchDownloadBtn');
  var batchCancelBtn = document.getElementById('batchCancelBtn');

  var audioEl = new Audio();
  var audioBar = document.getElementById('audioBar');
  var audioCover = document.getElementById('audioCover');
  var audioTitle = document.getElementById('audioTitle');
  var audioArtist = document.getElementById('audioArtist');
  var audioLyricLine = document.getElementById('audioLyricLine');
  var audioPlayBtn = document.getElementById('audioPlayBtn');
  var audioPlayIcon = document.getElementById('audioPlayIcon');
  var audioPauseIcon = document.getElementById('audioPauseIcon');
  var audioSeek = document.getElementById('audioSeek');
  var audioTime = document.getElementById('audioTime');
  var audioLyricsBtn = document.getElementById('audioLyricsBtn');
  var audioCloseBtn = document.getElementById('audioCloseBtn');

  var lyricsPanel = document.getElementById('lyricsPanel');
  var lyricsPanelTitle = document.getElementById('lyricsPanelTitle');
  var lyricsPanelArtist = document.getElementById('lyricsPanelArtist');
  var lyricsCloseBtn = document.getElementById('lyricsCloseBtn');
  var lyricsBody = document.getElementById('lyricsBody');
  var lyricsSyncBtn = document.getElementById('lyricsSyncBtn');

  var detailModal = document.getElementById('detailModal');
  var modalCover = document.getElementById('modalCover');
  var modalTitle = document.getElementById('modalTitle');
  var modalArtist = document.getElementById('modalArtist');
  var modalMeta = document.getElementById('modalMeta');
  var modalDiffs = document.getElementById('modalDiffs');
  var modalFilesList = document.getElementById('modalFilesList');
  var modalPreviewBtn = document.getElementById('modalPreviewBtn');
  var modalDownloadBtn = document.getElementById('modalDownloadBtn');
  var modalCloseBtn = document.getElementById('modalCloseBtn');

  function getSavedView() {
    try {
      var v = localStorage.getItem('chartvault-view');
      return v === 'list' ? 'list' : 'grid';
    } catch (e) {
      return 'grid';
    }
  }

  var state = {
    query: '',
    artist: 'all',
    instrument: 'all',
    genre: 'all',
    sort: 'folder',
    viewMode: getSavedView(),
    selectedIds: new Set(),
    playingId: null,
    lyrics: [],
    lyricsCache: new Map(),
    activeLyricIdx: -1,
    lastLyricText: '',
    lyricFadeTimer: null,
    pendingSeekSec: null,
    lyricsOpen: false,
    lyricsAutoScroll: true,
    isProgrammaticScroll: false,
    modalChart: null,
    filtered: charts.slice(),
    gridPage: 0,
    mobilePageSize: 9,
    wasMobileGrid: false
  };

  function fileUrl(folder, filename) {
    return 'charts/' + encodeURIComponent(folder) + '/' + encodeURIComponent(filename);
  }

  function formatDuration(ms) {
    if (!ms || ms <= 0) return '--:--';
    var totalSec = Math.floor(ms / 1000);
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extractArtistKeys(artistStr) {
    if (!artistStr) return [];
    return artistStr
      .split('/')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function playIconSvg() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  }

  function pauseIconSvg() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  }

  function downloadIconSvg() {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  }

  function coverImgHtml(chart, extraClass, eager, sizePx) {
    var src = fileUrl(chart.folder, 'album.jpg') + '?v=2';
    var dim = sizePx || 400;
    return '<img class="cover' + (extraClass ? ' ' + extraClass : '') + '" src="' + src + '" alt="Cover ' + escapeHtml(chart.name) + ' - ' + escapeHtml(chart.artist) + '" width="' + dim + '" height="' + dim + '" ' + (eager ? 'fetchpriority="high" ' : 'loading="lazy" ') + 'decoding="async" />';
  }

  // --- Theme ---
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeLabel.textContent = theme === 'light' ? 'Gelap' : 'Terang';
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f5f3fa' : '#120f1a');
    try {
      localStorage.setItem('chartvault-theme', theme);
    } catch (e) {}
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');

  themeToggle.addEventListener('click', function () {
    var current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  // --- Pure JS ZIP Builder (STORE method 0 + UTF-8 flag + CRC32) ---
  var crcTable = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildZipBlob(entries) {
    var encoder = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    var now = new Date();
    var dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
    var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var nameBytes = encoder.encode(entry.path);
      var data = entry.data;
      var crc = crc32(data);
      var size = data.length;

      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + size;
    }

    var centralSize = 0;
    for (var j = 0; j < centralParts.length; j++) {
      centralSize += centralParts[j].length;
    }

    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [eocd]), { type: 'application/zip' });
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 4000);
  }

  async function downloadChartsAsZip(targetCharts, zipFilename, onProgress) {
    var tasks = [];
    for (var i = 0; i < targetCharts.length; i++) {
      var chart = targetCharts[i];
      for (var j = 0; j < chart.files.length; j++) {
        tasks.push({
          url: fileUrl(chart.folder, chart.files[j].name),
          zipPath: chart.folder + '/' + chart.files[j].name
        });
      }
    }

    var entries = new Array(tasks.length);
    var completed = 0;
    var nextIndex = 0;
    var concurrency = Math.min(4, tasks.length);

    async function worker() {
      while (nextIndex < tasks.length) {
        var idx = nextIndex++;
        var task = tasks[idx];
        var res = await fetch(task.url);
        if (!res.ok) {
          throw new Error('Gagal mengunduh ' + task.url + ' (' + res.status + ')');
        }
        var buf = await res.arrayBuffer();
        entries[idx] = { path: task.zipPath, data: new Uint8Array(buf) };
        completed++;
        if (onProgress) onProgress(completed, tasks.length);
      }
    }

    var workers = [];
    for (var w = 0; w < concurrency; w++) {
      workers.push(worker());
    }
    await Promise.all(workers);

    var zipBlob = buildZipBlob(entries);
    triggerBlobDownload(zipBlob, zipFilename);
  }

  // --- Metadata, Hero Stats & Mosaic ---
  (function initMetadata() {
    var totalBytes = charts.reduce(function (sum, c) { return sum + c.totalBytes; }, 0);
    var artistMap = new Map();
    charts.forEach(function (c) {
      var seenInChart = new Set();
      extractArtistKeys(c.artist).forEach(function (rawName) {
        var key = rawName.toLowerCase();
        if (seenInChart.has(key)) return;
        seenInChart.add(key);
        var entry = artistMap.get(key);
        if (!entry) {
          entry = { key: key, label: rawName, count: 0 };
          artistMap.set(key, entry);
        }
        entry.count += 1;
      });
    });

    catalogSummary.textContent = charts.length + ' chart buatan @ikifer';
    statCharts.textContent = String(charts.length);
    statArtists.textContent = String(artistMap.size);
    statSize.textContent = formatBytes(totalBytes);

    var artistsSorted = Array.from(artistMap.values()).sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label);
    });

    artistsSorted.forEach(function (a) {
      var opt = document.createElement('option');
      opt.value = a.key;
      opt.textContent = a.label + ' (' + a.count + ')';
      artistFilter.appendChild(opt);
    });

    var genreSet = new Set();
    charts.forEach(function (c) {
      if (c.genre) genreSet.add(c.genre);
    });
    Array.from(genreSet).sort().forEach(function (g) {
      var opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      genreFilter.appendChild(opt);
    });

    // Hero Coverflow
    var flow = document.getElementById('flow');
    if (flow && charts.length > 0) {
      var list = charts.slice();
      for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
      var nodes = new Map();
      var pos = 0;
      var hold = false;
      var startX = null;

      var renderFlow = function () {
        var n = list.length;
        if (!n) return;
        var r = Math.min(4, Math.floor((n - 1) / 2));
        var seen = new Set();
        for (var k = -r; k <= r; k++) {
          (function (offset) {
            var idx = (pos + offset + n) % n;
            var a = Math.abs(offset);
            var s = Math.sign(offset);
            var el = nodes.get(idx);
            if (!el) {
              el = new Image();
              el.src = fileUrl(list[idx].folder, 'album.jpg') + '?v=2';
              el.alt = list[idx].name;
              el.style.opacity = '0';
              el.style.transform = 'translateX(' + (-50 + s * 140) + '%) scale(.6)';
              el.onclick = function () {
                if (pos === idx) togglePreview(list[idx]);
                else { pos = idx; renderFlow(); }
              };
              flow.append(el);
              nodes.set(idx, el);
              void el.offsetWidth;
            }
            var x = a ? s * (70 + (a - 1) * 30) : 0;
            el.style.transform = 'translateX(' + (-50 + x) + '%) rotateY(' + (-s * 35) + 'deg) scale(' + (a ? 0.82 - a * 0.04 : 1) + ')';
            el.style.zIndex = String(10 - a);
            el.style.opacity = '1';
            el.style.filter = 'brightness(' + (1 - a * 0.18) + ')';
            seen.add(idx);
          })(k);
        }
        nodes.forEach(function (el, idx) {
          if (!seen.has(idx)) {
            el.remove();
            nodes.delete(idx);
          }
        });
        document.getElementById('fTitle').textContent = list[pos].name;
        document.getElementById('fArtist').textContent = list[pos].artist;
      };

      var moveFlow = function (d) {
        pos = (pos + d + list.length) % list.length;
        renderFlow();
      };

      flow.onkeydown = function (e) {
        if (e.key === 'ArrowLeft') moveFlow(-1);
        if (e.key === 'ArrowRight') moveFlow(1);
      };
      flow.onpointerdown = function (e) { startX = e.clientX; };
      flow.onpointerup = function (e) {
        if (startX !== null && Math.abs(e.clientX - startX) > 40) {
          moveFlow(e.clientX < startX ? 1 : -1);
        }
        startX = null;
      };
      flow.onmouseenter = function () { hold = true; };
      flow.onmouseleave = function () { hold = false; };
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setInterval(function () { if (!hold) moveFlow(1); }, 1800);
      }
      renderFlow();
    }
  })();

  function diffBadgesHtml(diffs) {
    if (!diffs) return '';
    return [['guitar', 'G', 'Guitar'], ['bass', 'B', 'Bass'], ['drums', 'D', 'Drums'], ['vocals', 'V', 'Vocals']]
      .filter(function (d) { return diffs[d[0]] >= 0; })
      .map(function (d) {
        var value = diffs[d[0]];
        var label = d[2] + ' ' + value;
        var dots = '';
        for (var i = 1; i <= 6; i++) dots += '<i' + (i <= value ? ' class="on"' : '') + '></i>';
        return '<span class="meter" role="img" aria-label="' + label + '" title="' + label + '"><b>' + d[1] + '</b>' + dots + '</span>';
      }).join('');
  }

  function igIconSvg(size) {
    var s = size || 13;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>';
  }

  function charterCreditHtml(charter, prefix) {
    var raw = (charter || '@ikifer').trim();
    var pre = prefix ? '<span class="charter-prefix">' + escapeHtml(prefix) + ' </span>' : '';
    if (raw.toLowerCase().indexOf('ikifer') !== -1) {
      return '<a class="charter-ig-link" href="https://instagram.com/ikifer" target="_blank" rel="noopener noreferrer" title="Creator &amp; Charter IG @ikifer">' +
        igIconSvg(12) + pre + '<strong>' + escapeHtml(raw) + '</strong></a>';
    }
    return '<span class="charter-text">' + pre + escapeHtml(raw) + '</span>';
  }

  // --- 2. Chart Pilihan (diatur dari admin via featured_order) ---
  function renderFeatured() {
    if (!featuredGrid || !highlightSection) return;

    var featured = charts
      .filter(function (c) { return c.featured_order; })
      .sort(function (a, b) { return a.featured_order - b.featured_order; });

    if (featured.length === 0) {
      highlightSection.classList.add('hidden');
      featuredGrid.innerHTML = '';
      return;
    }

    highlightSection.classList.remove('hidden');
    featuredGrid.classList.toggle('single', featured.length === 1);

    var lead = featured[0];
    var others = featured.slice(1, 4);
    var leadPlaying = state.playingId === lead.id && !audioEl.paused;
    var leadArtistKey = (extractArtistKeys(lead.artist)[0] || '').toLowerCase();

    var html =
      '<article class="card featured-main" data-id="' + lead.id + '">' +
        coverImgHtml(lead, '', true, 420) +
        '<div class="featured-main-body">' +
          '<div class="featured-badges-row">' +
            '<span class="featured-badge">Pilihan #' + escapeHtml(lead.featured_order) + (lead.year ? ' · ' + escapeHtml(lead.year) : '') + '</span>' +
            charterCreditHtml(lead.charter, 'Charter') +
          '</div>' +
          '<div>' +
            '<h3 class="featured-main-title"><button class="card-title-btn" type="button" title="' + escapeHtml(lead.name) + '">' + escapeHtml(lead.name) + '</button></h3>' +
            '<button class="card-artist-btn" type="button" data-artist-key="' + escapeHtml(leadArtistKey) + '">' + escapeHtml(lead.artist) + '</button>' +
          '</div>' +
          '<div class="card-tags">' +
            (lead.genre ? '<span class="tag">' + escapeHtml(lead.genre) + '</span>' : '') +
            '<span class="tag">' + formatDuration(lead.lengthMs) + '</span>' +
            '<span class="tag">' + formatBytes(lead.totalBytes) + '</span>' +
          '</div>' +
          '<div class="diff-row">' + diffBadgesHtml(lead.diffs, false) + '</div>' +
          '<div class="card-actions">' +
            '<button class="btn-download card-download-btn" type="button">Download</button>' +
            '<button class="play-btn' + (leadPlaying ? ' playing' : '') + '" type="button" aria-label="Preview audio ' + escapeHtml(lead.name) + '" title="Preview audio">' +
              (leadPlaying ? pauseIconSvg() : playIconSvg()) +
            '</button>' +
            '<button class="btn-secondary card-info-btn" type="button">Files</button>' +
          '</div>' +
        '</div>' +
      '</article>';

    if (others.length > 0) {
      html +=
        '<div class="featured-side">' +
          others.map(function (c) {
            var playing = state.playingId === c.id && !audioEl.paused;
            var aKey = (extractArtistKeys(c.artist)[0] || '').toLowerCase();
            return (
              '<article class="card featured-small" data-id="' + c.id + '">' +
                coverImgHtml(c, '', true, 120) +
                '<div class="featured-small-body">' +
                  '<div>' +
                    '<h3 class="card-title"><button class="card-title-btn" type="button" title="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + '</button></h3>' +
                    '<button class="card-artist-btn" type="button" data-artist-key="' + escapeHtml(aKey) + '">' + escapeHtml(c.artist) + '</button>' +
                  '</div>' +
                  '<div class="diff-row">' + diffBadgesHtml(c.diffs, true) + '</div>' +
                  '<div class="featured-small-actions">' +
                    '<button class="btn-download card-download-btn" type="button">Download</button>' +
                    '<button class="play-btn' + (playing ? ' playing' : '') + '" type="button" aria-label="Preview audio ' + escapeHtml(c.name) + '" title="Preview audio">' +
                      (playing ? pauseIconSvg() : playIconSvg()) +
                    '</button>' +
                    '<button class="btn-secondary card-info-btn" type="button">Files</button>' +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>';
    }

    featuredGrid.innerHTML = html;
  }

  // --- Filter & Sort ---
  function computeFiltered() {
    var q = state.query.trim().toLowerCase();
    var artistKey = state.artist;
    var inst = state.instrument;
    var genre = state.genre;

    var list = charts.filter(function (c) {
      if (artistKey !== 'all') {
        var keys = extractArtistKeys(c.artist).map(function (s) { return s.toLowerCase(); });
        if (keys.indexOf(artistKey) === -1) return false;
      }
      if (inst !== 'all' && !(c.diffs && c.diffs[inst] >= 0)) return false;
      if (genre !== 'all' && c.genre !== genre) return false;
      if (q) {
        var hay = (c.name + ' ' + c.artist + ' ' + c.album + ' ' + c.genre + ' ' + c.folder).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      if (state.sort === 'year-desc') return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
      if (state.sort === 'length-desc') return (b.lengthMs || 0) - (a.lengthMs || 0);
      if (state.sort === 'size-asc') return a.totalBytes - b.totalBytes;
      return a.folder.localeCompare(b.folder);
    });

    state.filtered = list;
  }

  function syncViewButtons() {
    var isList = state.viewMode === 'list';
    viewGridBtn.classList.toggle('active', !isList);
    viewGridBtn.setAttribute('aria-pressed', String(!isList));
    viewListBtn.classList.toggle('active', isList);
    viewListBtn.setAttribute('aria-pressed', String(isList));
    grid.classList.toggle('list-view', isList);
  }

  var mobileGridMq = window.matchMedia('(max-width: 600px)');

  function isMobileGridMode() {
    return state.viewMode === 'grid'; // sekarang berlaku juga di desktop
  }

  function getPageStride() {
    var firstPage = grid.querySelector('.page');
    if (!firstPage) return grid.clientWidth || 1;
    var gap = parseFloat(window.getComputedStyle(grid).columnGap || window.getComputedStyle(grid).gap || '0') || 0;
    return firstPage.offsetWidth + gap;
  }

  function computeMobilePageSize() {
    var cols = 3, rows = 3;
    if (!mobileGridMq.matches) {
      cols = Math.max(3, Math.floor((grid.parentElement.clientWidth - 48 + 16) / 236));
      rows = 2;
    }
    grid.style.setProperty('--cols', cols);
    return cols * rows;
  }

  function syncGridPager(totalPages) {
    if (!gridPager) return;
    if (!isMobileGridMode() || state.filtered.length === 0) {
      gridPager.classList.add('hidden');
      return;
    }
    gridPager.classList.remove('hidden');
    var page = Math.max(0, Math.min(state.gridPage, totalPages - 1));
    state.gridPage = page;
    gridPageText.textContent = (page + 1) + ' / ' + totalPages;
    gridPrevBtn.disabled = page <= 0;
    gridNextBtn.disabled = page >= totalPages - 1;
  }

  function cardHtml(c, isList) {
    var selected = state.selectedIds.has(c.id);
    var playing = state.playingId === c.id && !audioEl.paused;
    var primaryArtistKey = (extractArtistKeys(c.artist)[0] || '').toLowerCase();

    if (isList) {
      return (
        '<article class="card chart-row' + (selected ? ' selected' : '') + '" data-id="' + c.id + '">' +
          '<input class="card-select row-check" type="checkbox" aria-label="Pilih ' + escapeHtml(c.name) + '"' + (selected ? ' checked' : '') + ' />' +
          coverImgHtml(c, 'cover-list', false, 64) +
          '<button class="play-btn' + (playing ? ' playing' : '') + '" type="button" aria-label="Preview audio ' + escapeHtml(c.name) + '" title="Preview audio">' +
            (playing ? pauseIconSvg() : playIconSvg()) +
          '</button>' +
          '<div class="row-main">' +
            '<h3 class="card-title"><button class="card-title-btn" type="button" title="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + '</button></h3>' +
            '<button class="card-artist-btn" type="button" data-artist-key="' + escapeHtml(primaryArtistKey) + '" title="Filter artis ' + escapeHtml(c.artist) + '">' + escapeHtml(c.artist) + '</button>' +
          '</div>' +
          '<div class="row-meta">' + escapeHtml(c.genre || '—') + (c.year ? ' · ' + escapeHtml(c.year) : '') + ' · ' + charterCreditHtml(c.charter) + '</div>' +
          '<div class="row-diffs">' + diffBadgesHtml(c.diffs, true) + '</div>' +
          '<div class="row-num row-duration">' + formatDuration(c.lengthMs) + '</div>' +
          '<div class="row-num row-size">' + formatBytes(c.totalBytes) + '</div>' +
          '<div class="row-actions">' +
            '<button class="btn-download card-download-btn" type="button" aria-label="Download ' + escapeHtml(c.name) + '">' +
              '<span class="btn-dl-text">Download</span>' +
              '<span class="btn-dl-icon">' + downloadIconSvg() + '</span>' +
            '</button>' +
            '<button class="btn-secondary card-info-btn" type="button">Files</button>' +
          '</div>' +
        '</article>'
      );
    }

    return (
      '<article class="card chart-card' + (selected ? ' selected' : '') + '" data-id="' + c.id + '">' +
        '<div class="card-top-bar">' +
          '<label class="card-select-label">' +
            '<input class="card-select" type="checkbox" aria-label="Pilih ' + escapeHtml(c.name) + '"' + (selected ? ' checked' : '') + ' />' +
            '<span class="card-select-text">Pilih</span>' +
          '</label>' +
          '<span class="card-duration">' + formatDuration(c.lengthMs) + '</span>' +
        '</div>' +
        '<div class="card-cover-wrap">' + coverImgHtml(c, '', false, 400) + '</div>' +
        '<div class="card-body">' +
          '<div>' +
            '<h3 class="card-title"><button class="card-title-btn" type="button" title="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + '</button></h3>' +
            '<button class="card-artist-btn" type="button" data-artist-key="' + escapeHtml(primaryArtistKey) + '" title="Filter artis ' + escapeHtml(c.artist) + '">' + escapeHtml(c.artist) + '</button>' +
          '</div>' +
          '<div class="card-tags">' +
            (c.genre ? '<span class="tag">' + escapeHtml(c.genre) + '</span>' : '') +
            (c.year ? '<span class="tag">' + escapeHtml(c.year) + '</span>' : '') +
            '<span class="tag">' + formatBytes(c.totalBytes) + '</span>' +
          '</div>' +
          '<div class="diff-row">' + diffBadgesHtml(c.diffs, false) + '</div>' +
          '<div class="card-charter-row">' + charterCreditHtml(c.charter, 'Charter') + '</div>' +
          '<div class="card-actions">' +
            '<button class="btn-download card-download-btn" type="button">Download</button>' +
            '<button class="play-btn' + (playing ? ' playing' : '') + '" type="button" aria-label="Preview audio ' + escapeHtml(c.name) + '" title="Preview audio">' +
              (playing ? pauseIconSvg() : playIconSvg()) +
            '</button>' +
            '<button class="btn-secondary card-info-btn" type="button">Files</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderGrid() {
    computeFiltered();
    syncViewButtons();

    var list = state.filtered;
    resultCount.textContent = list.length + ' dari ' + charts.length + ' chart';

    if (list.length === 0) {
      grid.classList.remove('paged');
      grid.innerHTML = '';
      emptyState.classList.remove('hidden');
      if (gridPager) gridPager.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    var isList = state.viewMode === 'list';
    var mobileGrid = isMobileGridMode();
    state.wasMobileGrid = mobileGrid;

    if (mobileGrid) {
      var pageSize = computeMobilePageSize();
      state.mobilePageSize = pageSize;
      var totalPages = Math.ceil(list.length / pageSize);
      if (state.gridPage >= totalPages) state.gridPage = totalPages - 1;

      var pagesHtml = '';
      for (var p = 0; p < totalPages; p++) {
        var slice = list.slice(p * pageSize, (p + 1) * pageSize);
        pagesHtml += '<div class="page" data-page="' + p + '">';
        for (var j = 0; j < slice.length; j++) {
          pagesHtml += cardHtml(slice[j], false);
        }
        pagesHtml += '</div>';
      }
      grid.innerHTML = pagesHtml;
      if (grid.querySelector('.page')) {
        grid.classList.add('paged');
      } else {
        grid.classList.remove('paged');
      }
      syncGridPager(totalPages);
      if (grid.clientWidth > 0) {
        grid.scrollTo({ left: state.gridPage * getPageStride(), behavior: 'auto' });
      }
      return;
    }

    grid.classList.remove('paged');
    if (gridPager) gridPager.classList.add('hidden');
    var html = '';
    for (var i = 0; i < list.length; i++) {
      html += cardHtml(list[i], isList);
    }
    grid.innerHTML = html;
  }

  function updateBatchBar() {
    var count = state.selectedIds.size;
    if (count === 0) {
      batchBar.classList.add('hidden');
      clearSelectionBtn.classList.add('hidden');
      return;
    }

    var totalBytes = 0;
    charts.forEach(function (c) {
      if (state.selectedIds.has(c.id)) totalBytes += c.totalBytes;
    });

    batchText.textContent = count + ' dipilih (' + formatBytes(totalBytes) + ')';
    batchBar.classList.remove('hidden');
    clearSelectionBtn.classList.remove('hidden');
  }

  // --- Audio Preview & Synchronized Lyrics ---
  function positionLyricsPanel() {
    if (!lyricsPanel || lyricsPanel.classList.contains('hidden')) return;
    var barRect = audioBar.getBoundingClientRect();
    if (barRect.height > 0) {
      lyricsPanel.style.bottom = (barRect.height + (window.innerWidth <= 720 ? 0 : 8)) + 'px';
    }
  }

  function setLyricLineText(text) {
    if (!audioLyricLine || text === state.lastLyricText) return;
    state.lastLyricText = text;
    if (state.lyricFadeTimer) {
      clearTimeout(state.lyricFadeTimer);
      state.lyricFadeTimer = null;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      audioLyricLine.textContent = text;
      audioLyricLine.classList.remove('fading');
      return;
    }
    audioLyricLine.classList.add('fading');
    state.lyricFadeTimer = setTimeout(function () {
      audioLyricLine.textContent = state.lastLyricText;
      audioLyricLine.classList.remove('fading');
      state.lyricFadeTimer = null;
    }, 120);
  }

  function scrollToActiveLyric(force) {
    if (!lyricsBody || state.activeLyricIdx < 0) return;
    if (!force && !state.lyricsAutoScroll) return;
    var el = lyricsBody.querySelector('.lyrics-line[data-idx="' + state.activeLyricIdx + '"]');
    if (!el) return;
    var box = lyricsBody.getBoundingClientRect();
    var line = el.getBoundingClientRect();
    var top = lyricsBody.scrollTop + (line.top - box.top) - (box.height - line.height) / 2;
    lyricsBody.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function renderLyricsPanelContent() {
    if (!lyricsBody) return;
    var lines = state.lyrics;
    if (!lines || lines.length === 0) {
      lyricsBody.innerHTML = '';
      return;
    }

    // Group into paragraphs whenever gap between lines > 3 seconds
    var html = '<div class="lyrics-para">';
    for (var i = 0; i < lines.length; i++) {
      if (i > 0 && (lines[i].start - lines[i - 1].end) > 3.0) {
        html += '</div><div class="lyrics-para">';
      }
      html += '<button class="lyrics-line" type="button" data-idx="' + i + '">' + escapeHtml(lines[i].text) + '</button>';
    }
    html += '</div>';
    lyricsBody.innerHTML = html;
  }

  function updateLyricsAtTime(sec) {
    var lines = state.lyrics;
    if (!lines || lines.length === 0) return;

    var activeIdx = -1;
    for (var i = 0; i < lines.length; i++) {
      if (sec >= lines[i].start && sec <= lines[i].end) {
        activeIdx = i;
        break;
      }
    }

    // Determine single-line display text ("♪" on long instrumental gaps)
    var displayText = '♪';
    if (activeIdx !== -1) {
      displayText = lines[activeIdx].text;
    } else if (sec < lines[0].start) {
      displayText = (lines[0].start - sec) > 2.0 ? '♪' : lines[0].text;
    } else if (sec > lines[lines.length - 1].end) {
      displayText = (sec - lines[lines.length - 1].end) > 1.5 ? '♪' : lines[lines.length - 1].text;
    } else {
      for (var j = 0; j < lines.length - 1; j++) {
        if (sec > lines[j].end && sec < lines[j + 1].start) {
          var gap = lines[j + 1].start - lines[j].end;
          displayText = gap > 2.5 ? '♪' : lines[j].text;
          break;
        }
      }
    }
    setLyricLineText(displayText);

    if (activeIdx !== state.activeLyricIdx) {
      var prev = lyricsBody.querySelector('.lyrics-line.active');
      if (prev) prev.classList.remove('active');
      state.activeLyricIdx = activeIdx;
      if (activeIdx >= 0) {
        var next = lyricsBody.querySelector('.lyrics-line[data-idx="' + activeIdx + '"]');
        if (next) next.classList.add('active');
        if (state.lyricsOpen) scrollToActiveLyric(false);
      }
    }
  }

  function closeLyricsPanel() {
    state.lyricsOpen = false;
    lyricsPanel.classList.add('hidden');
    audioLyricsBtn.setAttribute('aria-expanded', 'false');
  }

  function openLyricsPanel() {
    if (!state.lyrics.length) return;
    state.lyricsOpen = true;
    state.lyricsAutoScroll = true;
    lyricsSyncBtn.classList.add('hidden');
    lyricsPanel.classList.remove('hidden');
    audioLyricsBtn.setAttribute('aria-expanded', 'true');
    positionLyricsPanel();
    scrollToActiveLyric(true);
  }

  function hideLyricsUI() {
    audioBar.classList.add('no-lyrics');
    document.body.classList.add('no-lyrics-active');
    audioLyricsBtn.classList.add('hidden');
    audioLyricLine.classList.add('hidden');
    audioLyricLine.textContent = '';
    closeLyricsPanel();
  }

  function showLyricsUI() {
    audioBar.classList.remove('no-lyrics');
    document.body.classList.remove('no-lyrics-active');
    audioLyricsBtn.classList.remove('hidden');
    audioLyricLine.classList.remove('hidden');
  }

  async function loadChartLyrics(chart) {
    state.lyrics = [];
    state.activeLyricIdx = -1;
    state.lastLyricText = '';
    state.lyricsAutoScroll = true;
    lyricsSyncBtn.classList.add('hidden');

    if (chart.hasLyrics === false) {
      hideLyricsUI();
      return;
    }

    showLyricsUI();
    audioLyricLine.textContent = '♪';

    var songId = chart.id;
    var cached = state.lyricsCache.get(chart.folder);
    var lines = cached;
    if (!lines) {
      try {
        var res = await fetch(fileUrl(chart.folder, 'lyrics.json'));
        lines = res.ok ? await res.json() : [];
        if (res.ok) state.lyricsCache.set(chart.folder, lines);
      } catch (e) {
        lines = [];
      }
    }

    if (state.playingId !== songId) return;
    if (!Array.isArray(lines) || lines.length === 0) {
      hideLyricsUI();
      return;
    }

    showLyricsUI();
    state.lyrics = lines;
    lyricsPanelTitle.textContent = chart.name;
    lyricsPanelArtist.textContent = chart.artist;
    renderLyricsPanelContent();
    updateLyricsAtTime(audioEl.currentTime || 0);
    if (state.lyricsOpen) positionLyricsPanel();
  }

  function syncPlayButtons() {
    var isPlaying = !audioEl.paused;
    audioBar.classList.toggle('playing', isPlaying);
    audioPlayIcon.classList.toggle('hidden', isPlaying);
    audioPauseIcon.classList.toggle('hidden', !isPlaying);

    var buttons = document.querySelectorAll('.play-btn');
    buttons.forEach(function (btn) {
      var card = btn.closest('[data-id]');
      if (!card) return;
      var cardId = Number(card.dataset.id);
      var active = cardId === state.playingId && isPlaying;
      btn.classList.toggle('playing', active);
      btn.innerHTML = active ? pauseIconSvg() : playIconSvg();
    });
  }

  function togglePreview(chart) {
    if (state.playingId === chart.id) {
      if (audioEl.paused) audioEl.play();
      else audioEl.pause();
      syncPlayButtons();
      return;
    }

    state.playingId = chart.id;
    state.pendingSeekSec = null;
    audioEl.src = fileUrl(chart.folder, 'song.ogg');
    audioCover.src = fileUrl(chart.folder, 'album.jpg') + '?v=2';
    audioCover.alt = 'Cover ' + chart.name;
    audioTitle.textContent = chart.name;
    audioArtist.textContent = chart.artist;
    audioSeek.value = 0;
    audioTime.textContent = '0:00';
    audioBar.classList.remove('hidden');
    document.body.classList.add('has-audio');
    loadChartLyrics(chart);
    audioEl.play().catch(function () {});
    syncPlayButtons();
  }

  audioPlayBtn.addEventListener('click', function () {
    if (!audioEl.src) return;
    if (audioEl.paused) audioEl.play();
    else audioEl.pause();
    syncPlayButtons();
  });

  function formatAudioTime(sec) {
    var totalSec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  audioEl.addEventListener('loadedmetadata', function () {
    if (state.pendingSeekSec !== null) {
      var target = state.pendingSeekSec;
      state.pendingSeekSec = null;
      audioEl.currentTime = target;
      audioTime.textContent = formatAudioTime(target);
      updateLyricsAtTime(target);
    }
  });

  audioEl.addEventListener('timeupdate', function () {
    if (state.pendingSeekSec !== null) return;
    if (audioEl.duration) {
      audioSeek.value = Math.floor((audioEl.currentTime / audioEl.duration) * 100);
    }
    audioTime.textContent = formatAudioTime(audioEl.currentTime);
    updateLyricsAtTime(audioEl.currentTime);
  });

  audioEl.addEventListener('ended', syncPlayButtons);
  audioEl.addEventListener('play', syncPlayButtons);
  audioEl.addEventListener('pause', syncPlayButtons);

  audioSeek.addEventListener('input', function () {
    if (!audioEl.duration) return;
    audioEl.currentTime = (audioSeek.value / 100) * audioEl.duration;
    updateLyricsAtTime(audioEl.currentTime);
  });

  audioLyricsBtn.addEventListener('click', function () {
    if (state.lyricsOpen) closeLyricsPanel();
    else openLyricsPanel();
  });

  lyricsCloseBtn.addEventListener('click', closeLyricsPanel);

  lyricsBody.addEventListener('click', function (e) {
    var lineBtn = e.target.closest('.lyrics-line');
    if (!lineBtn) return;
    var idx = Number(lineBtn.dataset.idx);
    var item = state.lyrics[idx];
    if (!item) return;
    if (audioEl.readyState >= 1) {
      audioEl.currentTime = item.start;
    } else {
      state.pendingSeekSec = item.start;
    }
    if (audioEl.paused) audioEl.play().catch(function () {});
    state.lyricsAutoScroll = true;
    lyricsSyncBtn.classList.add('hidden');
    audioTime.textContent = formatAudioTime(item.start);
    updateLyricsAtTime(item.start);
  });

  var resumeTimer = null;
  function resumeAutoScroll() {
    clearTimeout(resumeTimer);
    state.lyricsAutoScroll = true;
    lyricsSyncBtn.classList.add('hidden');
    scrollToActiveLyric(true);
  }
  function pauseAutoScrollOnUser() {
    if (!state.lyricsOpen) return;
    state.lyricsAutoScroll = false;
    lyricsSyncBtn.classList.remove('hidden');
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(resumeAutoScroll, 4000);
  }
  lyricsBody.addEventListener('wheel', pauseAutoScrollOnUser, { passive: true });
  lyricsBody.addEventListener('touchmove', pauseAutoScrollOnUser, { passive: true });
  lyricsBody.addEventListener('pointerdown', function (e) {
    if (e.target === lyricsBody) pauseAutoScrollOnUser(); // tarik scrollbar
  }, { passive: true });
  lyricsSyncBtn.addEventListener('click', resumeAutoScroll);

  audioCloseBtn.addEventListener('click', function () {
    audioEl.pause();
    audioEl.removeAttribute('src');
    state.playingId = null;
    state.lyrics = [];
    closeLyricsPanel();
    audioBar.classList.add('hidden');
    document.body.classList.remove('has-audio', 'no-lyrics-active');
    syncPlayButtons();
  });

  // --- Detail Modal ---
  function openModal(chart) {
    state.modalChart = chart;
    modalCover.src = fileUrl(chart.folder, 'album.jpg') + '?v=2';
    modalCover.alt = 'Cover ' + chart.name;
    modalTitle.textContent = chart.name;
    modalArtist.textContent = chart.artist;

    modalMeta.innerHTML =
      '<div><span class="modal-meta-label">Album</span>' + escapeHtml(chart.album || '—') + '</div>' +
      '<div><span class="modal-meta-label">Tahun</span>' + escapeHtml(chart.year || '—') + '</div>' +
      '<div><span class="modal-meta-label">Genre</span>' + escapeHtml(chart.genre || '—') + '</div>' +
      '<div><span class="modal-meta-label">Charter / Creator</span>' + charterCreditHtml(chart.charter) + '</div>' +
      '<div><span class="modal-meta-label">Durasi</span>' + formatDuration(chart.lengthMs) + '</div>' +
      '<div><span class="modal-meta-label">Ukuran</span>' + formatBytes(chart.totalBytes) + '</div>';

    modalDiffs.innerHTML = diffBadgesHtml(chart.diffs, false);

    modalFilesList.innerHTML = chart.files.map(function (f) {
      var href = fileUrl(chart.folder, f.name);
      return '<li class="modal-file-item">' +
        '<span><code>' + escapeHtml(f.name) + '</code> <small style="color:var(--muted)">(' + formatBytes(f.size) + ')</small></span>' +
        '<a class="modal-file-link" href="' + href + '" download="' + escapeHtml(f.name) + '">Download</a>' +
      '</li>';
    }).join('');

    detailModal.showModal();
  }

  modalCloseBtn.addEventListener('click', function () {
    detailModal.close();
  });

  detailModal.addEventListener('click', function (e) {
    if (e.target === detailModal) detailModal.close();
  });

  modalPreviewBtn.addEventListener('click', function () {
    if (state.modalChart) togglePreview(state.modalChart);
  });

  modalDownloadBtn.addEventListener('click', async function () {
    if (!state.modalChart) return;
    var btn = modalDownloadBtn;
    var orig = btn.textContent;
    btn.disabled = true;
    try {
      await downloadChartsAsZip([state.modalChart], state.modalChart.folder + '.zip', function (done, total) {
        btn.textContent = 'Mengunduh ' + done + '/' + total + '…';
      });
      btn.textContent = 'Selesai';
    } catch (err) {
      alert('Gagal mengunduh: ' + err.message);
      btn.textContent = orig;
    } finally {
      setTimeout(function () {
        btn.textContent = orig;
        btn.disabled = false;
      }, 1500);
    }
  });

  // --- Shared Card/Row Action Handler ---
  async function handleCardContainerClick(e) {
    var artistBtn = e.target.closest('.card-artist-btn');
    if (artistBtn) {
      var key = artistBtn.dataset.artistKey;
      if (key) {
        state.artist = key;
        artistFilter.value = key;
        state.gridPage = 0;
        renderGrid();
        var katalogEl = document.getElementById('katalog');
        if (katalogEl && e.target.closest('#featuredGrid')) {
          katalogEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
      return;
    }

    var card = e.target.closest('[data-id]');
    if (!card) return;
    var id = Number(card.dataset.id);
    var chart = charts.find(function (c) { return c.id === id; });
    if (!chart) return;

    if (e.target.classList.contains('card-select')) {
      if (e.target.checked) state.selectedIds.add(id);
      else state.selectedIds.delete(id);
      card.classList.toggle('selected', e.target.checked);
      updateBatchBar();
      return;
    }

    if (e.target.closest('.play-btn')) {
      togglePreview(chart);
      return;
    }

    if (e.target.closest('.card-info-btn, .card-title-btn')) {
      openModal(chart);
      return;
    }

    var dlBtn = e.target.closest('.card-download-btn');
    if (dlBtn) {
      var textSpan = dlBtn.querySelector('.btn-dl-text');
      var setLabel = function (txt) {
        if (textSpan) textSpan.textContent = txt;
        else if (!dlBtn.querySelector('.btn-dl-icon')) dlBtn.textContent = txt;
      };
      var origText = textSpan ? textSpan.textContent : dlBtn.textContent;
      dlBtn.disabled = true;
      try {
        await downloadChartsAsZip([chart], chart.folder + '.zip', function (done, total) {
          setLabel('Mengunduh ' + done + '/' + total + '…');
        });
        setLabel('Selesai');
      } catch (err) {
        alert('Gagal mengunduh: ' + err.message);
        setLabel(origText);
      } finally {
        setTimeout(function () {
          setLabel(origText);
          dlBtn.disabled = false;
        }, 1500);
      }
    }
  }

  if (gridPrevBtn && gridNextBtn) {
    var goToGridPage = function (target) {
      if (!isMobileGridMode()) return;
      var totalPages = Math.max(1, Math.ceil(state.filtered.length / state.mobilePageSize));
      var clamped = Math.max(0, Math.min(target, totalPages - 1));
      state.gridPage = clamped;
      grid.scrollTo({ left: clamped * getPageStride(), behavior: 'smooth' });
      syncGridPager(totalPages);
    };
    gridPrevBtn.addEventListener('click', function () { goToGridPage(state.gridPage - 1); });
    gridNextBtn.addEventListener('click', function () { goToGridPage(state.gridPage + 1); });

    var scrollTick = false;
    grid.addEventListener('scroll', function () {
      if (!isMobileGridMode() || scrollTick || !grid.clientWidth) return;
      scrollTick = true;
      requestAnimationFrame(function () {
        scrollTick = false;
        var stride = getPageStride();
        var page = Math.round(grid.scrollLeft / stride);
        var totalPages = Math.max(1, Math.ceil(state.filtered.length / state.mobilePageSize));
        if (page !== state.gridPage) {
          state.gridPage = Math.max(0, Math.min(page, totalPages - 1));
          syncGridPager(totalPages);
        }
      });
    }, { passive: true });
  }

  document.addEventListener('keydown', function (e) {
    if (state.viewMode !== 'grid' || detailModal.open) return;
    if (e.target.closest('input, select, .flow')) return;
    var box = grid.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    if (e.key === 'ArrowLeft') gridPrevBtn.click();
    if (e.key === 'ArrowRight') gridNextBtn.click();
  });

  var drag = null;
  var dragTimer = null;
  grid.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !grid.classList.contains('paged')) return;
    if (e.target.closest('button, input, label, a')) return;
    clearTimeout(dragTimer);
    drag = { x: e.clientX, left: grid.scrollLeft, page: state.gridPage, moved: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    drag.moved = true;
    grid.classList.add('dragging');
    grid.scrollLeft = drag.left - dx;
  });
  function endDrag(e) {
    if (!drag) return;
    if (drag.moved) {
      var dx = e.clientX - drag.x;
      if (typeof goToGridPage === 'function') {
        goToGridPage(drag.page + (Math.abs(dx) > 80 ? (dx < 0 ? 1 : -1) : 0));
      }
      clearTimeout(dragTimer);
      dragTimer = setTimeout(function () { grid.classList.remove('dragging'); }, 450);
    }
    drag = null;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  grid.addEventListener('dragstart', function (e) { e.preventDefault(); });

  var handleViewportChange = function () {
    positionLyricsPanel();
    var nowMobile = isMobileGridMode();
    if (nowMobile !== state.wasMobileGrid || (nowMobile && computeMobilePageSize() !== state.mobilePageSize)) {
      renderGrid();
    }
  };
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('orientationchange', handleViewportChange);
  if (mobileGridMq.addEventListener) {
    mobileGridMq.addEventListener('change', handleViewportChange);
  }

  grid.addEventListener('click', handleCardContainerClick);
  if (featuredGrid) featuredGrid.addEventListener('click', handleCardContainerClick);

  function setViewMode(mode) {
    if (state.viewMode === mode) return;
    state.viewMode = mode;
    try {
      localStorage.setItem('chartvault-view', mode);
    } catch (e) {}
    renderGrid();
    syncPlayButtons();
  }

  viewGridBtn.addEventListener('click', function () { setViewMode('grid'); });
  viewListBtn.addEventListener('click', function () { setViewMode('list'); });

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    state.gridPage = 0;
    renderGrid();
  });

  artistFilter.addEventListener('change', function () {
    state.artist = artistFilter.value;
    state.gridPage = 0;
    renderGrid();
  });

  genreFilter.addEventListener('change', function () {
    state.genre = genreFilter.value;
    state.gridPage = 0;
    renderGrid();
  });

  sortSelect.addEventListener('change', function () {
    state.sort = sortSelect.value;
    state.gridPage = 0;
    renderGrid();
  });

  document.querySelector('.pill-group').addEventListener('click', function (e) {
    var pill = e.target.closest('.chip');
    if (!pill) return;
    document.querySelectorAll('.chip').forEach(function (p) { p.classList.remove('active'); });
    pill.classList.add('active');
    state.instrument = pill.dataset.inst;
    state.gridPage = 0;
    renderGrid();
  });

  selectShownBtn.addEventListener('click', function () {
    state.filtered.forEach(function (c) { state.selectedIds.add(c.id); });
    renderGrid();
    updateBatchBar();
  });

  function clearSelection() {
    state.selectedIds.clear();
    renderGrid();
    updateBatchBar();
  }

  clearSelectionBtn.addEventListener('click', clearSelection);
  batchCancelBtn.addEventListener('click', clearSelection);

  batchDownloadBtn.addEventListener('click', async function () {
    var selectedCharts = charts.filter(function (c) { return state.selectedIds.has(c.id); });
    if (selectedCharts.length === 0) return;

    var orig = batchDownloadBtn.textContent;
    batchDownloadBtn.disabled = true;
    try {
      var zipName = selectedCharts.length === 1
        ? selectedCharts[0].folder + '.zip'
        : 'Notero-' + selectedCharts.length + '-Charts.zip';
      await downloadChartsAsZip(selectedCharts, zipName, function (done, total) {
        batchDownloadBtn.textContent = 'Menyiapkan ' + done + '/' + total + '…';
      });
      batchDownloadBtn.textContent = 'Selesai';
    } catch (err) {
      alert('Gagal mengunduh batch: ' + err.message);
      batchDownloadBtn.textContent = orig;
    } finally {
      setTimeout(function () {
        batchDownloadBtn.textContent = orig;
        batchDownloadBtn.disabled = false;
      }, 1500);
    }
  });

  resetFiltersBtn.addEventListener('click', function () {
    state.query = '';
    state.artist = 'all';
    state.instrument = 'all';
    state.genre = 'all';
    state.sort = 'folder';
    searchInput.value = '';
    artistFilter.value = 'all';
    genreFilter.value = 'all';
    sortSelect.value = 'folder';
    document.querySelectorAll('.chip').forEach(function (p) {
      p.classList.toggle('active', p.dataset.inst === 'all');
    });
    state.gridPage = 0;
    renderGrid();
  });

  renderFeatured();
  renderGrid();

  // Inline YouTube Tutorial Video Loader
  document.querySelectorAll('.tutorial-card').forEach(function (card) {
    var ytId = card.dataset.yt;
    if (!ytId) return;
    var media = card.querySelector('.tutorial-media');
    var watchBtn = card.querySelector('.tutorial-watch-btn');
    var loadEmbed = function () {
      if (!media || media.querySelector('iframe')) return;
      media.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0" ' +
        'title="Video Tutorial Clone Hero" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
        'allowfullscreen></iframe>';
      if (watchBtn) {
        watchBtn.textContent = 'Sedang Diputar';
        watchBtn.disabled = true;
      }
    };
    card.addEventListener('click', function (e) {
      if (e.target.closest('.tutorial-thumb-btn, .tutorial-watch-btn')) {
        loadEmbed();
      }
    });
  });

  var names = [];
  charts.forEach(function (c) {
    extractArtistKeys(c.artist).forEach(function (n) {
      if (names.indexOf(n) === -1) names.push(n);
    });
  });
  if (names.length > 0) {
    var strip = 'CHART BY IG @ikifer ★ ' + names.map(escapeHtml).join(' ★ ') + ' ★ ';
    var heroBandEl = document.querySelector('.hero-band');
    if (heroBandEl) {
      heroBandEl.insertAdjacentHTML('afterend',
        '<div class="marquee" aria-hidden="true"><div>' + strip + strip + '</div></div>');
    }
  }

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    [statCharts, statArtists].forEach(function (el) {
      if (!el) return;
      var end = Number(el.textContent), t0 = null;
      requestAnimationFrame(function step(t) {
        t0 = t0 || t;
        var p = Math.min(1, (t - t0) / 900);
        el.textContent = String(Math.round(end * p));
        if (p < 1) requestAnimationFrame(step);
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      });
      document.querySelectorAll('.section-head, .step-card').forEach(function (el) {
        el.classList.add('reveal');
        io.observe(el);
      });
    }
  }
})();

// Progressive blur-up image loader
(function () {
  function markLoaded(img) {
    if (img && img.tagName === 'IMG' && img.classList.contains('cover')) {
      img.classList.add('is-loaded');
    }
  }
  document.querySelectorAll('img.cover').forEach(function (img) {
    if (img.complete && img.naturalWidth > 0) markLoaded(img);
  });
  document.addEventListener('load', function (e) {
    markLoaded(e.target);
  }, true);
  document.addEventListener('error', function (e) {
    markLoaded(e.target);
  }, true);
})();
