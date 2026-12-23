
// Google Analytics 4
(function () {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-120B2PKSDH';
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-120B2PKSDH');
})();


// Clarity
(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);
    t.async=1;
    t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "zlo6o8fm8j");


/* ===== Favicon ===== */
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = 'https://menupriceshub.in/favicon-96x96.png';
document.head.appendChild(favicon);


/* ===== China visitors: skip analytics + reCAPTCHA gate ===== */
const mphTz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
let mphSkip = /^Asia\/(Shanghai|Urumqi|Chongqing|Harbin)$/.test(mphTz)
  || (navigator.language || '').toLowerCase().startsWith('zh');

/* IP country check (catches bots that fake timezone/language) */
const mphReady = (async function () {
  try {
    var cc = sessionStorage.getItem('mph_cc');
    if (!cc) {
      var r = await fetch('https://ipapi.co/country/');
      cc = (await r.text()).trim();
      if (/^[A-Z]{2}$/.test(cc)) sessionStorage.setItem('mph_cc', cc);
    }
    if (cc === 'CN') mphSkip = true;
  } catch (e) {}
})();

mphReady.then(function () {
  if (!mphSkip || sessionStorage.getItem('mph_ok')) return;

  var o = document.createElement('div');
  o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;' +
    'display:flex;align-items:center;justify-content:center';
  o.innerHTML = '<div id="mph-rc"></div>';
  document.body.appendChild(o);

  window.mphInit = function () {
    grecaptcha.render('mph-rc', {
      sitekey: '6Le7QEEuAAAAABBkWyXzTZycBfYHk3EM2sVBFiQr',
      callback: function () {
        sessionStorage.setItem('mph_ok', '1');
        o.remove();
      }
    });
  };

  var s = document.createElement('script');
  s.src = 'https://www.recaptcha.net/recaptcha/api.js?onload=mphInit&render=explicit';
  document.head.appendChild(s);
});


/* ===== Google Analytics - Delayed Loading ===== */
(function () {
  if (!['menupriceshub.in','www.menupriceshub.in'].includes(location.hostname)) return;
  if (navigator.webdriver) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  var start = Date.now();
  var loaded = false;

  function loadGA() {
    if (loaded || mphSkip) return;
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
mphReady.then(function () { if (mphSkip) return;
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
});





/* ===== MenuPricesHub Monitor ===== */
(function () {
  if (!['menupriceshub.in','www.menupriceshub.in'].includes(location.hostname)) return;

  const API = 'https://menuhub-monitor.cricrock24.workers.dev';

  let activeSeconds = 0;
  let lastActive = document.visibilityState === 'visible'
    ? Date.now() : null;

  let copied = false;
  let started = false;

  // Referrer name + full URL
  function getReferrerInfo() {
    const url = document.referrer || '';

    if (!url) {
      return {
        name: 'Direct',
        url: 'Direct'
      };
    }

    try {
      const hostname = new URL(url).hostname
        .toLowerCase()
        .replace(/^www\./, '');

      let name = hostname;

      if (hostname === 'google.com' || hostname.endsWith('.google.com')) {
        name = 'Google';
      } else if (hostname === 'bing.com' || hostname.endsWith('.bing.com')) {
        name = 'Bing';
      } else if (hostname === 'yahoo.com' || hostname.endsWith('.yahoo.com')) {
        name = 'Yahoo';
      } else if (hostname === 'facebook.com' || hostname.endsWith('.facebook.com')) {
        name = 'Facebook';
      } else if (hostname === 'instagram.com' || hostname.endsWith('.instagram.com')) {
        name = 'Instagram';
      } else if (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) {
        name = 'YouTube';
      } else if (hostname === 't.co') {
        name = 'X (Twitter)';
      } else if (hostname === 'twitter.com' || hostname.endsWith('.twitter.com')) {
        name = 'X (Twitter)';
      }

      return {
        name: name,
        url: url
      };

    } catch (e) {
      return {
        name: 'Unknown',
        url: url
      };
    }
  }

  const referrerInfo = getReferrerInfo();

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
      referrer: referrerInfo.url,
      referrerName: referrerInfo.name,
      referrerUrl: referrerInfo.url,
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
      referrer: referrerInfo.url,
      referrerName: referrerInfo.name,
      referrerUrl: referrerInfo.url,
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



/* ===== Like button -> ntfy notification (via menuhub-likes Worker) ===== */
(function () {
  if (!['menupriceshub.in','www.menupriceshub.in'].includes(location.hostname)) return;

  const API = 'https://menuhub-likes-worker.cricrock24.workers.dev';

  document.addEventListener('click', function (e) {
    const btn = e.target.closest && e.target.closest('#mphLike');
    if (!btn) return;

    setTimeout(function () {
      let liked = false;
      try {
        liked = localStorage.getItem('mph_like_' + location.pathname) === '1';
      } catch (err) {}
      if (!liked) return; // sirf Like par, Unlike par nahi

      let refName = 'Direct';
      try {
        if (document.referrer) refName = new URL(document.referrer).hostname.replace(/^www\./, '');
      } catch (err) {}

      const report = {
        event: 'restaurant_like',
        page: location.href,
        referrer: document.referrer || 'Direct',
        referrerName: refName,
        referrerUrl: document.referrer || 'Direct',
        engagement: 0
      };

      try { navigator.sendBeacon(API, JSON.stringify(report)); } catch (err) {}
    }, 0);
  });
})();





/* MenuPricesHub - Christmas Logo Effect
   Santa Hat + Snow Dots + ❄️ Snowflakes
   Active: 10 December to 3 January
   Testing: ?xmas=1 (ON), ?xmas=0 (OFF)
*/

(function () {
  "use strict";

  var q = location.search;
  var now = new Date();
  var m = now.getMonth() + 1;
  var d = now.getDate();

  var inSeason = (m === 12 && d >= 10) || (m === 1 && d <= 3);

  if (/[?&]xmas=0/.test(q)) return;
  if (!inSeason && !/[?&]xmas=1/.test(q)) return;

  var reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = "\
  .logo{position:relative;display:inline-block}\
  .mph-hat{position:absolute;left:-9px;top:-13px;width:26px;height:22px;\
    pointer-events:none;transform-origin:70% 100%;transform:rotate(-14deg);\
    overflow:visible;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}\
  .mph-hat.swing{animation:mphSwing 3s ease-in-out infinite}\
  @keyframes mphSwing{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(-6deg)}}\
  .mph-flakes{position:absolute;left:0;right:0;top:-6px;height:34px;\
    overflow:hidden;pointer-events:none}\
  .mph-f{position:absolute;top:-6px;width:4px;height:4px;\
    border-radius:50%;background:#9ec5ff;box-shadow:0 0 3px #bcd8ff;\
    opacity:0;animation:mphFall 3.2s linear infinite}\
  @keyframes mphFall{0%{transform:translate(0,0);opacity:0}\
    15%{opacity:.95}100%{transform:translate(var(--x),38px);opacity:0}}\
  .mph-snowflake{position:absolute;top:-12px;font-size:10px;\
    opacity:0;pointer-events:none;animation:mphSnowFall 4s linear infinite}\
  @keyframes mphSnowFall{0%{transform:translateY(0) rotate(0deg);opacity:0}\
    15%{opacity:.8}100%{transform:translateY(40px) rotate(100deg);opacity:0}}";

  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function build() {
    var logo = document.querySelector(".logo");
    if (!logo) return false;

    if (logo.querySelector(".mph-hat")) return true;

    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");

    s.setAttribute("viewBox", "0 0 52 44");
    s.setAttribute("class", "mph-hat" + (reduce ? "" : " swing"));
    s.setAttribute("aria-hidden", "true");

    s.innerHTML =
      '<path d="M6 36 C8 14 24 4 40 8 C34 14 36 26 46 36 Z" fill="#d32f2f"/>' +
      '<path d="M6 36 C8 14 24 4 40 8 C30 16 24 26 22 36 Z" fill="#b71c1c" opacity=".35"/>' +
      '<rect x="3" y="33" width="46" height="9" rx="4.5" fill="#fff" stroke="#b0bec5" stroke-width="1.6"/>' +
      '<circle cx="42" cy="9" r="5.5" fill="#fff" stroke="#b0bec5" stroke-width="1.6"/>';

    logo.appendChild(s);

    if (!reduce) {
      var w = document.createElement("span");
      w.className = "mph-flakes";
      w.setAttribute("aria-hidden", "true");

      // 9 small falling snow dots
      for (var i = 0; i < 9; i++) {
        var f = document.createElement("i");
        f.className = "mph-f";
        f.style.left = (4 + i * 11) + "%";
        f.style.animationDelay = (i * 0.37) + "s";
        f.style.animationDuration = (2.6 + (i % 3) * 0.7) + "s";
        f.style.setProperty("--x", (i % 2 ? 7 : -7) + "px");
        w.appendChild(f);
      }

      // 2 animated ❄️ snowflakes
      [25, 75].forEach(function (pos, i) {
        var snow = document.createElement("span");
        snow.className = "mph-snowflake";
        snow.textContent = "❄️";
        snow.style.left = pos + "%";
        snow.style.animationDelay = (i * 2) + "s";
        w.appendChild(snow);
      });

      logo.appendChild(w);
    }

    return true;
  }

  var tries = 0;

  (function wait() {
    if (!build() && tries++ < 40) {
      setTimeout(wait, 150);
    }
  })();

})();








