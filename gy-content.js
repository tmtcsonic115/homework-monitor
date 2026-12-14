/* gy-content.js — 家長手動輸入的學習內容（每個家庭自己的資料）
 * 存在這台裝置的 localStorage「gyc.content」，登入後會同步到自己的 Firebase（family/main/meta/content）。
 *
 * 格式：
 * {
 *   v: 1, upd: 時間戳,
 *   review: { title: '國語生字', lessons: [ { id, label: '第一課', title, chars: '年溪望', words: {年:'年級|新年'}, zy: {年:'ㄋㄧㄢˊ'}, r: {年:'干'}, e: {年:3}, mean: {年:'…'}, hint: {年:'…'} } ] },
 *   hw:   [ { id, n: 課號, title, chr: [ {h, cards:[{head, starts:[], ends:[], sents:[]}]} ], pat: [ {h, ex, how, items:[{fr, ans:[[..]]}]} ] } ],
 *   math: [ { q, a, u } ],
 *   eng:  [ [英文, 圖示, 中文, 主題] ]
 * }
 */
(function () {
  var KEY = 'gyc.content';
  function blank() { return { v: 1, upd: 0, review: { title: '國語生字', lessons: [] }, hw: [], math: [], eng: [] }; }
  function norm(o) {
    var b = blank();
    if (!o || typeof o !== 'object') return b;
    b.upd = +o.upd || 0;
    if (o.review && typeof o.review === 'object') {
      b.review.title = o.review.title || b.review.title;
      b.review.lessons = Array.isArray(o.review.lessons) ? o.review.lessons.filter(function (l) { return l && l.chars; }) : [];
    }
    b.hw = Array.isArray(o.hw) ? o.hw.filter(function (d) { return d && +d.n > 0; }) : [];
    b.math = Array.isArray(o.math) ? o.math : [];
    b.eng = Array.isArray(o.eng) ? o.eng : [];
    return b;
  }
  function get() {
    try { return norm(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return blank(); }
  }
  /* 寫到本機，並同步給舊的數學 / 英語頁面讀取的位置 */
  function setLocal(o, opts) {
    o = norm(o);
    if (!(opts && opts.keepUpd)) o.upd = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
      localStorage.setItem('math.remote', JSON.stringify(o.math || []));
      localStorage.setItem('eng.remote', JSON.stringify(o.eng || []));
    } catch (e) { return null; }
    try { window.dispatchEvent(new CustomEvent('gyc-change', { detail: o })); } catch (e) {}
    return o;
  }
  function isEmpty(o) {
    o = o || get();
    return !o.review.lessons.length && !o.hw.length && !o.math.length && !o.eng.length;
  }
  window.gyContent = { KEY: KEY, get: get, setLocal: setLocal, blank: blank, norm: norm, isEmpty: isEmpty };
})();
