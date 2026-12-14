/* firebase-config.js — 讀取「你自己的」Firebase 設定
 *
 * 一般使用者：不用改這個檔案。打開網站後會自動跳到「設定精靈」(setup.html)，
 *            把 Firebase 主控台給你的 firebaseConfig 貼上就好，設定只存在你自己的裝置上。
 *
 * 進階（自己 fork 一份放到 GitHub Pages）：可以把下面的 null 換成你的 firebaseConfig 物件，
 *            這樣所有裝置打開網站就會直接用這組設定，不用每台都貼一次。例如：
 *   window.GY_FIREBASE_CONFIG = { apiKey: "...", authDomain: "xxx.firebaseapp.com", projectId: "xxx", appId: "..." };
 */
window.GY_FIREBASE_CONFIG = null;

(function () {
  var KEY = 'gy-fb-config';

  function b64urlDecode(s) {
    s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /* 把使用者從 Firebase 主控台複製來的文字（可能是整段 JS、也可能是 JSON）轉成設定物件 */
  function parseConfig(text) {
    if (!text) return null;
    if (typeof text === 'object') return valid(text) ? clean(text) : null;
    var t = String(text);
    var m = t.match(/\{[\s\S]*\}/);
    if (!m) return null;
    var body = m[0];
    var out = {};
    var re = /["']?(apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId|measurementId|databaseURL)["']?\s*:\s*["']([^"']+)["']/g, r;
    while ((r = re.exec(body))) out[r[1]] = r[2].trim();
    return valid(out) ? clean(out) : null;
  }
  function valid(o) { return !!(o && o.apiKey && o.projectId && o.appId); }
  function clean(o) {
    var keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId', 'measurementId', 'databaseURL'], c = {};
    keys.forEach(function (k) { if (o[k]) c[k] = String(o[k]); });
    if (!c.authDomain) c.authDomain = c.projectId + '.firebaseapp.com';
    return c;
  }

  function getConfig() {
    if (valid(window.GY_FIREBASE_CONFIG)) return clean(window.GY_FIREBASE_CONFIG);
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (valid(o)) return clean(o); } catch (e) {}
    return null;
  }
  function saveConfig(o) {
    o = parseConfig(o);
    if (!o) return false;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { return false; }
    return true;
  }
  function clearConfig() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function shareLink(base) {
    var c = getConfig();
    if (!c) return '';
    var u = new URL(base || 'index.html', location.href);
    u.hash = 'fbcfg=' + b64urlEncode(JSON.stringify(c));
    return u.href;
  }

  /* 從「設定連結」(#fbcfg=...) 匯入設定：另一台裝置打開連結就自動設好 */
  try {
    var h = location.hash || '';
    var mm = h.match(/fbcfg=([A-Za-z0-9_\-]+)/);
    if (mm) {
      var imported = parseConfig(JSON.parse(b64urlDecode(mm[1])));
      if (imported) {
        localStorage.setItem(KEY, JSON.stringify(imported));
        window.GY_CONFIG_IMPORTED = true;
      }
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}

  window.gyConfig = {
    get: getConfig,
    save: saveConfig,
    clear: clearConfig,
    parse: parseConfig,
    shareLink: shareLink,
    hardcoded: function () { return valid(window.GY_FIREBASE_CONFIG); }
  };
})();
