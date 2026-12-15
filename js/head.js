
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
favicon.href = 'https://menupriceshub.in/menupriceshub-512x512.png';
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
