/* Shared frame of the RoadLab maps. Load after leaflet.js, before the map's own script.
   The page holds <main class="stage"><div id="map"></div><div id="controls">…</div></main>;
   everything around it is made here, so a menu change is made once for every map. */
(function () {
  "use strict";

  var LINKS = [["/istrazivaci/", "Istraživači"], ["/gcm/", "GCM"]];
  var TOOLS = [["/marwis/", "Vodeni film"], ["/crash-map/", "Mapa nezgoda"], ["/izohrone/", "Izohrone"]];

  var OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  function streets(cls) {
    return L.tileLayer(ESRI + "World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, className: cls, attribution: "Tiles &copy; Esri, HERE, Garmin, USGS, METI, " + OSM });
  }
  function backgrounds() {
    return {
      "Light grey": streets("grey"),
      "Color": streets(""),
      "Relief": L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        { maxZoom: 19, maxNativeZoom: 17, attribution: OSM + ", SRTM, &copy; OpenTopoMap (CC-BY-SA)" })
    };
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function topBar(name) {
    function a(l) {
      return '<a href="' + l[0] + '"' + (location.pathname.indexOf(l[0]) === 0 ? ' aria-current="page"' : "") + ">" + l[1] + "</a>";
    }
    var links = LINKS.map(a).join(""), tools = TOOLS.map(a).join("");
    var bar = el("header", "bar",
      '<a class="brand" href="/"><img src="/grb.png" alt=""><span>RoadLab</span></a><h1>' + name + "</h1>" +
      '<nav class="wide" lang="sr-Latn" aria-label="RoadLab">' + links +
        '<details><summary>Alati</summary><div class="drop">' + tools + "</div></details></nav>" +
      '<nav class="phone" lang="sr-Latn" aria-label="RoadLab"><details><summary>Meni</summary><div class="drop">' + links +
        "<p>Alati</p>" + tools + "</div></details></nav>");
    bar.querySelectorAll("details").forEach(function (menu) {
      /* capture: Leaflet stops clicks on its controls from bubbling */
      document.addEventListener("pointerdown", function (e) { if (!menu.contains(e.target)) menu.open = false; }, true);
      menu.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && menu.open) { menu.open = false; menu.firstChild.focus(); }
      });
      menu.addEventListener("focusout", function (e) {
        if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
      });
    });
    return bar;
  }

  /* The bar is made at once, before the map's data arrives; the name is the page title without " — RoadLab". */
  document.body.insertBefore(topBar(document.title.split(" — ")[0]), document.querySelector(".stage"));

  /* The page's <div class="loading"> spins until the first frame.summary(). */
  function loaded() { var l = document.querySelector(".loading"); if (l) l.remove(); }

  /* o: { panel: "Filters" | "Settings", credit, map: Leaflet options } */
  window.RoadLabMap = function (o) {
    var phone = matchMedia("(max-width: 700px)");
    var stage = document.querySelector(".stage");

    var body = document.getElementById("controls");
    body.className = "panel-body";
    var panel = el("section", "panel"), top = el("div", "panel-top"),
        btn = el("button", "panel-btn", o.panel), summary = el("div", "summary", "Loading…");
    btn.type = "button";
    btn.setAttribute("aria-controls", "controls");
    summary.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-label", o.panel);
    top.append(btn, summary);
    panel.append(top, body);
    var legend = el("aside", "legend");
    legend.setAttribute("aria-label", "Legend");
    stage.append(panel, legend);

    function open(yes) { body.hidden = !yes; btn.setAttribute("aria-expanded", yes); }
    var shift = 0;
    /* on a phone the open panel covers the bottom of the map, so the map moves up by half of that */
    function toggle(yes) {
      open(yes);
      if (!phone.matches) return;
      var y = yes ? Math.round(body.offsetHeight / 2) : -shift;
      shift = yes ? y : 0;
      map.panBy([0, y], { animate: false });
    }
    btn.addEventListener("click", function () { toggle(body.hidden); });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && phone.matches && !body.hidden) { toggle(false); btn.focus(); }
    });
    phone.addEventListener("change", function () {
      open(false); shift = 0;
      scale.setPosition(phone.matches ? "bottomright" : "bottomleft");
    });
    open(false);

    var opts = { zoomControl: false, maxZoom: 19 };
    for (var k in o.map || {}) opts[k] = o.map[k];
    var map = L.map("map", opts), bg = backgrounds();
    bg["Light grey"].addTo(map);
    L.control.zoom({ position: "topright" }).addTo(map);
    L.control.layers(bg, null, { position: "topright" }).addTo(map);
    var pick = document.querySelector(".leaflet-control-layers-toggle");
    pick.title = "Background map"; pick.setAttribute("aria-label", "Background map");
    var scale = L.control.scale({ imperial: false, position: phone.matches ? "bottomright" : "bottomleft" }).addTo(map);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    if (o.credit) map.attributionControl.addAttribution(o.credit);
    new ResizeObserver(function () { map.invalidateSize({ pan: false }); }).observe(document.getElementById("map"));

    return {
      map: map,
      summary: function (html) { loaded(); if (summary.innerHTML !== html) summary.innerHTML = html; },
      legend: function (html) { legend.innerHTML = html; }
    };
  };
})();
