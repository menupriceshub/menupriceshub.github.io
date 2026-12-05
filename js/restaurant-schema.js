document.addEventListener("DOMContentLoaded", function () {

  const wrapper = document.getElementById("page-wrapper");
  if (!wrapper) return;

  const restaurantId = wrapper.dataset.restaurantId;

  // ---------- helpers ----------

  function to24(h, m, ap) {
    let hh = parseInt(h, 10) % 12;
    if (/pm/i.test(ap)) hh += 12;
    return String(hh).padStart(2, "0") + ":" + (m || "00");
  }

  // "8:00 am-11:00 pm", "11:30 am-2:00 pm; 6:00 pm-9:30 pm", "Open 24 hours", "Closed"
  function parseHours(list) {
    const specs = [];
    const re = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)/gi;
    (list || []).forEach(function (item) {
      const text = String(item.time || "");
      if (/closed/i.test(text)) return;
      if (/24\s*hours/i.test(text)) {
        specs.push({
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": item.day,
          "opens": "00:00",
          "closes": "23:59"
        });
        return;
      }
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(text)) !== null) {
        specs.push({
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": item.day,
          "opens": to24(m[1], m[2], m[3]),
          "closes": to24(m[4], m[5], m[6])
        });
      }
    });
    return specs;
  }

  // "205 E Houston St, New York, NY 10002, United States"
  function parseAddress(loc, fallbackCity) {
    const parts = String(loc || "").split(",").map(function (p) { return p.trim(); });
    const address = { "@type": "PostalAddress", "addressCountry": "US" };
    if (parts.length >= 4) {
      const sz = parts[parts.length - 2].match(/^([A-Za-z]{2})\s+(\d{5})/);
      address.streetAddress = parts.slice(0, parts.length - 3).join(", ");
      address.addressLocality = parts[parts.length - 3];
      if (sz) {
        address.addressRegion = sz[1].toUpperCase();
        address.postalCode = sz[2];
      }
    } else {
      address.streetAddress = loc;
      address.addressLocality = fallbackCity;
    }
    return address;
  }

  // first dollar amount in strings like "$22.95", "From $4.25", "$27 / $28 / $29"
  function parsePrice(p) {
    if (p === null || p === undefined) return null;
    const s = String(p);
    if (/off|extra|^\s*\+/i.test(s)) return null;
    const m = s.match(/\$\s*(\d+(?:\.\d+)?)/);
    if (!m) return null;
    const v = parseFloat(m[1]);
    return v >= 1 ? v : null;
  }

  // same logic as the price range shown on the page (js/restaurant-table.js):
  // first number in each price; ignore the cheapest 10% and the dearest 10%
  function pageNum(p) {
    const m = String(p === null || p === undefined ? "" : p).match(/\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  }

  function priceRangeFromItems(list) {
    const nums = list
      .filter(function (it) { return String(it.name || "").trim() !== "" && pageNum(it.price) > 0; })
      .map(function (it) { return pageNum(it.price); })
      .sort(function (a, b) { return a - b; });
    if (!nums.length) return null;
    const lo = nums[Math.floor((nums.length - 1) * 0.1)];
    const hi = nums[Math.floor((nums.length - 1) * 0.9)];
    return "$" + Math.round(lo) + "-$" + Math.round(hi);
  }

  function withHttps(u) {
    if (!u) return null;
    return /^https?:\/\//i.test(u) ? u : "https://" + u;
  }

  // ---------- load data ----------

  Promise.all([
    fetch("/data/restaurants.json").then(function (r) { return r.json(); }),
    fetch("/data/restaurant-table/" + restaurantId + ".json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
  ])
    .then(function (res) {
      const restaurant = res[0].find(function (item) { return item.id === restaurantId; });
      const table = res[1];

      if (!restaurant) {
        console.log("Restaurant not found");
        return;
      }

      const schema = {
        "@context": "https://schema.org",
        "@type": "Restaurant",
        "name": restaurant.name,
        "image": restaurant.thumbnail,
        "url": window.location.href,
        "address": parseAddress(restaurant.location, restaurant.city)
      };

      if (restaurant.description && restaurant.description.trim() !== "-") {
        schema.description = restaurant.description;
      }
      if (restaurant.phone) schema.telephone = restaurant.phone;
      if (restaurant.category) schema.servesCuisine = restaurant.category;
      if (restaurant.mapurl) schema.hasMap = restaurant.mapurl;

      if (restaurant.lat && restaurant.lng) {
        schema.geo = {
          "@type": "GeoCoordinates",
          "latitude": restaurant.lat,
          "longitude": restaurant.lng
        };
      }

      const site = withHttps(restaurant.website);
      if (site) schema.sameAs = [site];

      const hours = parseHours(restaurant.hours);
      if (hours.length) schema.openingHoursSpecification = hours;

      // menu + price range from the price table (USD)
      const items = table && Array.isArray(table.items) ? table.items : [];
      const priced = [];
      items.forEach(function (it) {
        const v = parsePrice(it.price);
        if (v !== null) priced.push({ name: it.name, category: it.category, price: v });
      });

      const pr = priceRangeFromItems(items);
      if (pr) schema.priceRange = pr;

      if (priced.length) {
        const sections = {};
        const order = [];
        priced.slice(0, 80).forEach(function (x) {
          const c = x.category || "Menu";
          if (!sections[c]) { sections[c] = []; order.push(c); }
          sections[c].push({
            "@type": "MenuItem",
            "name": x.name,
            "offers": {
              "@type": "Offer",
              "price": x.price.toFixed(2),
              "priceCurrency": "USD"
            }
          });
        });
        schema.hasMenu = {
          "@type": "Menu",
          "hasMenuSection": order.map(function (c) {
            return { "@type": "MenuSection", "name": c, "hasMenuItem": sections[c] };
          })
        };
      }

      // NOTE: aggregateRating intentionally not included (add only when
      // you have your own first-party reviews).

      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema, null, 2);
      document.head.appendChild(script);
    })
    .catch(function (error) {
      console.error("Schema Error:", error);
    });

});
