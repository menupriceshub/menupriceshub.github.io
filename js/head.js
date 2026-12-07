
/* ===== Favicon ===== */
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = 'https://menupriceshub.github.io/menupriceshub-512x512.png';
document.head.appendChild(favicon);


/* ===== Google Analytics - Delayed Loading ===== */
(function () {
  if (location.hostname !== 'menupriceshub.github.io') return;
  if (navigator.webdriver) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  var start = Date.now();
  var loaded = false;

  function loadGA() {
    if (loaded) return;
    loaded = true;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-120B2PKSDH';
    document.head.appendChild(s);

    window.gtag('js', new Date());
    window.gtag('config', 'G-120B2PKSDH');
  }

  function onAction() {
    var wait = Math.max(0, 3000 - (Date.now() - start));
    setTimeout(loadGA, wait);
  }

  ['scroll', 'click', 'touchstart', 'keydown', 'mousemove']
    .forEach(function (ev) {
      window.addEventListener(ev, onAction, {
        once: true,
        passive: true
      });
    });
})();


/* ===== Microsoft Clarity ===== */
(function (c, l, a, r, i, t, y) {
  c[a] = c[a] || function () {
    (c[a].q = c[a].q || []).push(arguments);
  };

  t = l.createElement(r);
  t.async = true;
  t.src = "https://www.clarity.ms/tag/" + i;

  y = l.getElementsByTagName(r)[0];
  y.parentNode.insertBefore(t, y);

})(window, document, "clarity", "script", "zlo6o8fm8j");


/* ===== MenuPricesHub Monitor ===== */
(function () {
  if (location.hostname !== 'menupriceshub.github.io') return;

  const API = 'https://menuhub-monitor.cricrock24.workers.dev';

  let activeSeconds = 0;
  let lastActive = document.visibilityState === 'visible'
    ? Date.now() : null;

  let copied = false;
  let started = false;

  function sendReport(event) {
    if (lastActive !== null) {
      activeSeconds += Math.round(
        (Date.now() - lastActive) / 1000
      );
      lastActive = null;
    }

    const report = {
      event: event + (copied ? ' | Copy detected' : ''),
      page: location.href,
      referrer: document.referrer || 'Direct',
      engagement: activeSeconds
    };

    try {
      navigator.sendBeacon(API, JSON.stringify(report));
    } catch (e) {}
  }

  // Immediate visitor notification
  if (!started) {
    started = true;

    const report = {
      event: 'New page visit - duration ongoing',
      page: location.href,
      referrer: document.referrer || 'Direct',
      engagement: 0
    };

    navigator.sendBeacon(API, JSON.stringify(report));
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      if (lastActive === null) lastActive = Date.now();
    } else if (lastActive !== null) {
      activeSeconds += Math.round(
        (Date.now() - lastActive) / 1000
      );
      lastActive = null;
    }
  });

  document.addEventListener('copy', function () {
    copied = true;
  });

  // Final duration notification
  window.addEventListener('pagehide', function () {
    sendReport('Page exit - final duration');
  });

})();

/* ===== China visitors: skip analytics + reCAPTCHA gate ===== */
const mphTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const mphSkip = /^Asia\/(Shanghai|Urumqi|Chongqing|Harbin)$/.test(mphTz)
  || (navigator.language || '').toLowerCase().startsWith('zh');

(function () {
  if (!mphSkip || sessionStorage.getItem('mph_ok')) return;

  var o = document.createElement('div');
  o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;' +
    'display:flex;align-items:center;justify-content:center';
  o.innerHTML = '<div id="mph-rc"></div>';
  document.body.appendChild(o);

  window.mphInit = function () {
    grecaptcha.render('mph-rc', {
      sitekey: '6Ld0O0EuAAAAAGtsSdDjAK1F8Q8GglWSehDHOS6n',
      callback: function () {
        sessionStorage.setItem('mph_ok', '1');
        o.remove();
      }
    });
  };

  var s = document.createElement('script');
  s.src = 'https://www.recaptcha.net/recaptcha/api.js?onload=mphInit&render=explicit';
  document.head.appendChild(s);
})();


