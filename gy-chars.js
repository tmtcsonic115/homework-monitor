/* gy-chars.js — 生字的部首、筆畫、注音（內建字典 chardb.txt）與筆順資料（從 jsDelivr 即時下載）
 * 筆順：優先用教育部《國字標準字體筆順學習網》資料（taiwan-strokes 套件，CC BY-NC-ND 3.0 TW，僅供非商業使用），
 *       沒有的字才改用 hanzi-writer-data（Make Me a Hanzi）。
 * 字典：常用國字 5,400 字，部首／部首外筆畫取自 Unicode Unihan（康熙部首），注音由 pypinyin 轉換並校正部分台灣讀音。
 * 家長在「內容管理」可以逐字修改，修改後的值優先使用。
 */
(function () {
  var DB = null, dbP = null, SC = {}, SP = {};
  var STROKE_URLS = ['https://cdn.jsdelivr.net/npm/taiwan-strokes@1/data/', 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'];

  function loadDB() {
    if (DB) return Promise.resolve(DB);
    if (dbP) return dbP;
    dbP = fetch('chardb.txt').then(function (r) { return r.text(); }).then(function (t) {
      DB = {};
      t.split('\n').forEach(function (line) {
        var p = line.split('\t');
        if (p[0]) DB[p[0]] = { r: p[1], e: +p[2], n: +p[3], z: p[4] || '', w: p[5] || '' };
      });
      return DB;
    }).catch(function () { DB = {}; return DB; });
    return dbP;
  }
  function info(ch) { return (DB && DB[ch]) || null; }

  /* 把 hanzi-writer 的座標（1024 格、Y 軸朝上）換成作業監視器用的 1000 格、Y 軸朝下 */
  function cx(x) { return Math.round(x * 1000 / 1024); }
  function cy(y) { return Math.round((900 - y) * 1000 / 1024); }
  function convPath(d) {
    var toks = String(d).match(/[MLQCZ]|-?\d+(?:\.\d+)?/g) || [], out = '', buf = [];
    toks.forEach(function (t) {
      if (/[MLQCZ]/.test(t)) { out += t; return; }
      buf.push(parseFloat(t));
      if (buf.length === 2) {
        var s = cx(buf[0]) + ' ' + cy(buf[1]);
        out += /[MLQCZ]$/.test(out) ? s : ' ' + s;
        buf = [];
      }
    });
    return out;
  }
  function strokes(ch) {
    if (SC[ch]) return Promise.resolve(SC[ch]);
    if (SP[ch]) return SP[ch];
    function get(i) {
      if (i >= STROKE_URLS.length) return Promise.reject(new Error('no data'));
      return fetch(STROKE_URLS[i] + encodeURIComponent(ch) + '.json').then(function (r) {
        if (!r.ok) throw new Error('no data');
        return r.json();
      }).catch(function () { return get(i + 1); });
    }
    SP[ch] = get(0).then(function (h) {
      var s = (h.strokes || []).map(function (p, i) {
        var md = (h.medians || [])[i] || [];
        return { o: convPath(p), t: md.map(function (q) { return [cx(q[0]), cy(q[1])]; }) };
      });
      SC[ch] = s;
      return s;
    }).catch(function () { SC[ch] = []; return []; });
    return SP[ch];
  }
  /* 一次下載很多字（同時最多 8 個），progress(done,total) */
  function strokesMany(list, progress) {
    list = Array.from(new Set(list));
    var i = 0, done = 0, total = list.length;
    return new Promise(function (resolve) {
      if (!total) return resolve(SC);
      function next() {
        if (i >= total) return;
        var ch = list[i++];
        strokes(ch).then(function () {
          done++;
          try { progress && progress(done, total); } catch (e) {}
          if (done === total) resolve(SC); else next();
        });
      }
      for (var k = 0; k < Math.min(8, total); k++) next();
    });
  }
  function isHan(c) { return /[㐀-鿿豈-﫿]/.test(c); }

  window.gyChars = { loadDB: loadDB, info: info, strokes: strokes, strokesMany: strokesMany, isHan: isHan };
})();
