
// Favicon
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = 'https://menupriceshub.github.io/menupriceshub-512x512.png';
document.head.appendChild(favicon);



// ===== 2. Google Analytics (gtag.js) - loads only for real visitors =====
(function () {
  if (location.hostname !== 'menupriceshub.github.io') return;
  if (navigator.webdriver) return;                             

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  var start = Date.now();
  var loaded = false;

  function loadGA() {
    if (loaded) return;
    loaded = true;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-120B2PKSDH';
    document.head.appendChild(s);

    gtag('js', new Date());
    gtag('config', 'G-120B2PKSDH');
  }

  function onAction() {
    var wait = Math.max(0, 3000 - (Date.now() - start));
    setTimeout(loadGA, wait);
  }

  ['scroll', 'click', 'touchstart', 'keydown', 'mousemove'].forEach(function (ev) {
    window.addEventListener(ev, onAction, { once: true, passive: true });
  });
})();






// ===== Google Analytics (gtag.js) =====
const gaScript = document.createElement('script');
gaScript.async = true;
gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-120B2PKSDH';
document.head.appendChild(gaScript);

const gaInlineScript = document.createElement('script');
gaInlineScript.textContent = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-120B2PKSDH');
`;
document.head.appendChild(gaInlineScript);


/* Microsoft Clarity Analytics */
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





/* MenuPricesHub Monitor */
(function () {
  const API =
    "https://menuhub-monitor.cricrock24.workers.dev";

  let activeSeconds = 0;
  let lastActive = document.visibilityState === "visible"
    ? Date.now() : null;

  let copied = false;
  let sent = false;

  function sendReport() {
    if (sent) return;
    sent = true;

    if (lastActive !== null) {
      activeSeconds += Math.round(
        (Date.now() - lastActive) / 1000
      );
      lastActive = null;
    }

    const report = {
      event: "Page visit/exit" +
        (copied ? " | Copy detected" : ""),
      page: location.href,
      referrer: document.referrer || "Direct",
      engagement: activeSeconds
    };

    navigator.sendBeacon(API, JSON.stringify(report));
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      if (lastActive === null) lastActive = Date.now();
    } else if (lastActive !== null) {
      activeSeconds += Math.round(
        (Date.now() - lastActive) / 1000
      );
      lastActive = null;
    }
  });

  document.addEventListener("copy", function () {
    copied = true;
  });

  window.addEventListener("pagehide", sendReport);

})();


