/* 충청 변화지도 - 중부매일 */
(function () {
  var base = '__BASE__';
  var each = function (q, f, r) { Array.prototype.forEach.call((r || document).querySelectorAll(q), f); };
  var now = new Date(), today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  each('.cbm [data-end]', function (e) { if (e.getAttribute('data-end') < today) { e.hidden = true; e.setAttribute('data-past', '1'); } });
  each('.cbm [data-cbm-region]', function (s) { s.value = ''; s.addEventListener('change', function () { if (s.value) location.href = base + 'region.html#' + encodeURIComponent(s.value); }); });
  each('.cbm-r', function (a) {
    var box = a.closest('.cbm-home,.cbm-cat,.cbm-mb'); if (!box) return;
    var show = function () {
      var p = box.querySelector('.cbm-tip'), d = a.dataset;
      if (box._cbmHold) box._cbmHold(d);
      if (p) { p.innerHTML = '<b></b> <span></span>'; p.children[0].textContent = d.n; p.children[1].textContent = d.p + '명, 1년 ' + d.v; }
    };
    a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
  });
  each('.cbm [data-cbm-roll]', function (r) {
    var box = r.closest('.cbm'), ul = r.querySelector('ul'), items = Array.prototype.slice.call(ul.children), btn = r.querySelector('button'), at = 0, stop = false, over = false, own = null;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var lit = function (n) { each('.cbm-r,.cbm-map text', function (a) { a.classList.toggle('lit', a.dataset.n === n); }, box);
      var svg = box.querySelector('.cbm-map'), on = svg && svg.querySelector('.cbm-r.lit path'), o = svg && svg.querySelector('.cbm-lit');
      if (svg && !o) { o = document.createElementNS('http://www.w3.org/2000/svg', 'path'); o.setAttribute('class', 'cbm-lit'); svg.insertBefore(o, svg.querySelector('text')); }
      if (o) o.setAttribute('d', on ? on.getAttribute('d') : ''); };
    var go = function (i) { items.forEach(function (e, k) { e.classList.toggle('off', k === at && k !== i); e.classList.toggle('on', k === i); }); at = i; lit(items[i].dataset.n); };
    var set = function (v) { stop = v; r.classList.toggle('stop', v); btn.setAttribute('aria-label', v ? '자동 넘김 시작' : '자동 넘김 멈춤'); };
    var free = function () { if (own) { ul.removeChild(own); own = null; items[at].classList.add('on'); lit(items[at].dataset.n); } over = false; };
    box._cbmHold = function (d) {
      over = true; if (!own) { own = document.createElement('li'); own.innerHTML = '<a><small></small><b></b><em></em></a>'; ul.appendChild(own); items[at].classList.remove('on'); }
      own.className = 'on'; var c = own.firstChild.children; c[0].textContent = '1년 인구 증감률'; c[1].textContent = d.n; c[2].textContent = d.v; lit(d.n);
    };
    var map = box.querySelector('.cbm-map'); if (map) { map.addEventListener('mouseleave', free); map.addEventListener('focusout', free); }
    r.addEventListener('mouseenter', function () { over = true; }); r.addEventListener('mouseleave', function () { over = false; });
    r.addEventListener('focusin', function (e) { if (e.target !== btn) over = true; }); r.addEventListener('focusout', function () { over = false; });
    btn.addEventListener('click', function () { set(!stop); }); set(calm); lit(items[0].dataset.n);
    setInterval(function () { if (!stop && !over && !document.hidden) go((at + 1) % items.length); }, 3500);
  });
  each('.cbm [data-cbm-sort]', function (t) {
    var body = t.tBodies[0];
    each('thead button', function (b) {
      b.addEventListener('click', function () {
        var th = b.parentNode, i = th.cellIndex, dir = th.getAttribute('aria-sort') === 'descending' ? 1 : -1; if (!i && !th.hasAttribute('aria-sort')) dir = 1;
        each('thead th', function (x) { x.removeAttribute('aria-sort'); }, t); th.setAttribute('aria-sort', dir < 0 ? 'descending' : 'ascending');
        Array.prototype.slice.call(body.rows).sort(function (x, y) { var p = x.cells[i].dataset.s, q = y.cells[i].dataset.s; return dir * (i ? p - q : p.localeCompare(q, 'ko')); }).forEach(function (r) { body.appendChild(r); });
      });
    }, t);
  });
  var pick = {};
  each('.cbm [data-cbm-filter]', function (g) {
    each('button', function (b) {
      b.addEventListener('click', function () {
        each('button', function (x) { x.classList.toggle('on', x === b); }, g); pick[g.getAttribute('data-cbm-filter')] = b.getAttribute('data-v'); var n = 0;
        each('.cbm-i', function (e) { var ok = !e.hasAttribute('data-past') && (!pick.s || e.dataset.s === pick.s) && (!pick.k || e.dataset.k === pick.k); e.hidden = !ok; if (ok) n++; });
        each('.cbm-empty', function (e) { e.hidden = n > 0; });
      });
    }, g);
  });
  var regs = document.querySelectorAll('[data-cbm-reg]');
  if (regs.length) {
    document.querySelector('.cbm-page').classList.add('cbm-js');
    var go = function (e) {
      var id = decodeURIComponent(location.hash.slice(1)), hit = null;
      Array.prototype.forEach.call(regs, function (r) { var on = r.id === id; r.classList.toggle('on', on); if (on) hit = r; });
      each('.cbm-rmap', function (m) { m.hidden = !!hit; });
      each('[data-cbm-region]', function (s) { s.value = hit ? id : ''; });
      if (hit && e) window.scrollTo(0, Math.max(0, hit.getBoundingClientRect().top + window.pageYOffset - 120));
    };
    window.addEventListener('hashchange', go); go();
  }
})();
