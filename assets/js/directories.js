(function (global) {
  'use strict';

  function parseCSV(text) {
    var rows = [], row = [], field = '', inQuotes = false, i, c;
    text = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (inQuotes) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i++; } else { inQuotes = false; }
        } else { field += c; }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field); field = '';
      } else if (c === '\n') {
        row.push(field); rows.push(row); row = []; field = '';
      } else if (c !== '\r') {
        field += c;
      }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function dataRows(text) {
    return parseCSV(text).slice(1).filter(function (r) {
      return r.join('').trim() !== '';
    });
  }

  function absUrl(url) {
    url = String(url == null ? '' : url).trim();
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    return url;
  }

  function host(url) {
    return String(url == null ? '' : url)
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .replace(/[/?#].*$/, '')
      .replace(/\/+$/, '');
  }

  function uniqBy(list, keyFn) {
    var seen = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var key = keyFn(list[i]);
      if (!key || seen[key]) continue;
      seen[key] = true;
      out.push(list[i]);
    }
    return out;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function debounce(fn, wait) {
    var timeout;
    return function () {
      var context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        fn.apply(context, args);
      }, wait || 120);
    };
  }

  function scrollToTarget(target, offset) {
    if (typeof window === 'undefined') return;
    offset = typeof offset === 'number' ? offset : 100;
    var el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - offset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: 'smooth'
    });
  }

  function pager(containerId, page, totalPages, onChange, scrollTargetId) {
    if (typeof document === 'undefined') return;
    var container = document.getElementById(containerId);
    if (!container) return;
    if (!totalPages || totalPages <= 1) { container.innerHTML = ''; return; }
    var btn = 'px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer select-none ';
    var idle = 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white';
    var active = 'bg-accent-blue border-accent-blue text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]';
    var html = '<button type="button" data-page="' + (page - 1) + '" ' + (page === 1 ? 'disabled' : '') + ' aria-label="Previous page" class="' + btn + idle + ' disabled:opacity-30 disabled:cursor-not-allowed"><i class="fa-solid fa-chevron-left"></i></button>';
    var start = Math.max(1, page - 2);
    var end = Math.min(totalPages, page + 2);
    if (start > 1) {
      html += '<button type="button" data-page="1" class="' + btn + idle + '">1</button>';
      if (start > 2) html += '<span class="text-white/30 text-xs px-1 select-none">...</span>';
    }
    for (var i = start; i <= end; i++) {
      html += '<button type="button" data-page="' + i + '" ' + (i === page ? 'aria-current="page"' : '') + ' class="' + btn + (i === page ? active : idle) + '">' + i + '</button>';
    }
    if (end < totalPages) {
      if (end < totalPages - 1) html += '<span class="text-white/30 text-xs px-1 select-none">...</span>';
      html += '<button type="button" data-page="' + totalPages + '" class="' + btn + idle + '">' + totalPages + '</button>';
    }
    html += '<button type="button" data-page="' + (page + 1) + '" ' + (page === totalPages ? 'disabled' : '') + ' aria-label="Next page" class="' + btn + idle + ' disabled:opacity-30 disabled:cursor-not-allowed"><i class="fa-solid fa-chevron-right"></i></button>';
    container.innerHTML = html;
    container.onclick = function (event) {
      var target = event.target && event.target.closest ? event.target.closest('[data-page]') : null;
      if (!target || target.disabled) return;
      var next = parseInt(target.getAttribute('data-page'), 10);
      if (!isNaN(next) && next >= 1 && next <= totalPages) {
        onChange(next);
        if (scrollTargetId) {
          scrollToTarget(scrollTargetId);
        }
      }
    };
  }

  function slice(data, page, perPage) {
    var start = (page - 1) * perPage;
    return data.slice(start, start + perPage);
  }

  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  function initClickSpark() {
    if (typeof window === 'undefined' || typeof customElements === 'undefined') return;
    if (customElements.get('click-spark')) return;

    class ClickSpark extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.animating = false;
        this.sparks = [];
      }
      connectedCallback() {
        this.shadowRoot.innerHTML = '<style>:host{pointer-events:none;position:fixed;top:0;left:0;width:100%;height:100%;z-index:9999}</style><canvas id="sparkCanvas"></canvas>';
        this.canvas = this.shadowRoot.getElementById('sparkCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        var resizeTimeout;
        window.addEventListener('resize', () => {
          clearTimeout(resizeTimeout);
          resizeTimeout = setTimeout(() => this.resize(), 100);
        }, { passive: true });
        document.addEventListener('click', (e) => this.addSparks(e), { passive: true });
      }
      resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      }
      addSparks(e) {
        if (!e || typeof e.clientX !== 'number') return;
        for (let i = 0; i < 8; i++) {
          this.sparks.push({
            x: e.clientX,
            y: e.clientY,
            angle: Math.random() * Math.PI * 2,
            velocity: 2 + Math.random() * 2,
            life: 1,
            color: '#ffffff'
          });
        }
        if (!this.animating) {
          this.animating = true;
          requestAnimationFrame(() => this.animate());
        }
      }
      animate() {
        if (!this.ctx || !this.canvas) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let index = this.sparks.length - 1; index >= 0; index--) {
          const spark = this.sparks[index];
          spark.x += Math.cos(spark.angle) * spark.velocity;
          spark.y += Math.sin(spark.angle) * spark.velocity;
          spark.life -= 0.025;
          spark.velocity *= 0.95;
          if (spark.life <= 0) {
            this.sparks.splice(index, 1);
          } else {
            this.ctx.globalAlpha = Math.max(0, spark.life);
            this.ctx.fillStyle = spark.color;
            this.ctx.beginPath();
            this.ctx.arc(spark.x, spark.y, 2, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
        if (this.sparks.length > 0) {
          requestAnimationFrame(() => this.animate());
        } else {
          this.animating = false;
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
      }
    }
    customElements.define('click-spark', ClickSpark);
    if (!document.querySelector('click-spark') && document.body) {
      document.body.appendChild(document.createElement('click-spark'));
    }
  }

  // Auto-init ClickSpark if in browser DOM
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initClickSpark);
    } else {
      initClickSpark();
    }
  }

  var exportsObj = {
    parseCSV: parseCSV,
    dataRows: dataRows,
    absUrl: absUrl,
    host: host,
    uniqBy: uniqBy,
    esc: esc,
    pager: pager,
    slice: slice,
    pageCount: pageCount,
    debounce: debounce,
    scrollToTarget: scrollToTarget,
    initClickSpark: initClickSpark
  };

  if (typeof window !== 'undefined') {
    window.F9XRDirs = exportsObj;
  }
  if (typeof global !== 'undefined') {
    if (global.window) global.window.F9XRDirs = exportsObj;
    global.F9XRDirs = exportsObj;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof window !== 'undefined' ? window : this);
