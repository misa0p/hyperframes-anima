/* Shared orthographic globe for every scene.
 * HFGlobe(svg) fills an <svg> with ocean, land, the Sahara and the new Sahara sea,
 * and render(state) redraws it for one camera state. Pure function of the state:
 * scenes drive the state from their timeline, so every frame is reproducible. */
(function () {
  "use strict";
  var land = topojson.feature(window.HF_LAND, window.HF_LAND.objects.land);
  var graticule = d3.geoGraticule10();

  // Rough outline of the Sahara (lon, lat); the land mask trims it to the coast.
  var SAHARA = {
    type: "Polygon",
    coordinates: [
      [
        [-19, 16],
        [-17, 16],
        [-13, 17.2],
        [-8, 16.4],
        [-4, 15.3],
        [0, 16.2],
        [4, 15.4],
        [8, 16.8],
        [12, 15.6],
        [16, 16.6],
        [20, 15.2],
        [24, 16.4],
        [28, 15.6],
        [32, 17],
        [36, 17.5],
        [37.5, 18.5],
        [37.5, 22],
        [35.5, 26],
        [33.8, 28.5],
        [32.6, 30],
        [32.3, 31.6],
        [30, 33],
        [25, 33.5],
        [20, 33],
        [15, 33],
        [11, 32],
        [9, 32.2],
        [5, 32.8],
        [1, 33.2],
        [-2, 32.5],
        [-5, 31.2],
        [-8, 30.2],
        [-10, 29.6],
        [-12, 28.6],
        [-14, 28.2],
        [-19, 27],
        [-19, 16],
      ],
    ],
  };
  // d3 wants the smaller ring clockwise; flip it if it came out as "everything else".
  if (d3.geoArea(SAHARA) > 2 * Math.PI) SAHARA.coordinates[0].reverse();
  var NS = "http://www.w3.org/2000/svg";

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  window.HFGlobe = function (svg) {
    var id = svg.id || "globe";
    var projection = d3.geoOrthographic().clipAngle(90).precision(0.4);
    var path = d3.geoPath(projection);

    var defs = el("defs", {}, svg);
    var oceanGrad = el(
      "radialGradient",
      { id: id + "-ocean", cx: "38%", cy: "32%", r: "75%" },
      defs,
    );
    el("stop", { offset: "0%", "stop-color": "#13456b" }, oceanGrad);
    el("stop", { offset: "70%", "stop-color": "#082236" }, oceanGrad);
    el("stop", { offset: "100%", "stop-color": "#041422" }, oceanGrad);
    var shadeGrad = el(
      "radialGradient",
      { id: id + "-shade", cx: "36%", cy: "30%", r: "80%" },
      defs,
    );
    el("stop", { offset: "55%", "stop-color": "#000", "stop-opacity": "0" }, shadeGrad);
    el("stop", { offset: "100%", "stop-color": "#000", "stop-opacity": "0.55" }, shadeGrad);
    var landClip = el("clipPath", { id: id + "-landclip" }, defs);
    var landClipPath = el("path", {}, landClip);
    var floodClip = el("clipPath", { id: id + "-floodclip" }, defs);
    var FLOOD_SEEDS = [
      [8, 24],
      [22, 25],
      [-8, 21],
      [30, 21],
      [-14, 24],
    ];
    var floodCircles = FLOOD_SEEDS.map(function () {
      return el("circle", { r: 0 }, floodClip);
    });

    var halo = el("circle", { fill: "none", stroke: "#5fd4ff", "stroke-opacity": "0.25" }, svg);
    var sphere = el("path", { fill: "url(#" + id + "-ocean)" }, svg);
    var grat = el(
      "path",
      { fill: "none", stroke: "#7fc8ff", "stroke-opacity": "0.08", "stroke-width": 1 },
      svg,
    );
    var landPath = el(
      "path",
      { fill: "#7d6e4f", stroke: "#b9a47a", "stroke-width": 1, "stroke-opacity": 0.5 },
      svg,
    );
    var half = el("path", { fill: "#ff4d2e", "fill-opacity": 0 }, svg);
    var desert = el("path", { fill: "#e6ad5c", "clip-path": "url(#" + id + "-landclip)" }, svg);
    var seaGroup = el("g", { "clip-path": "url(#" + id + "-landclip)" }, svg);
    var seaInner = el("g", { "clip-path": "url(#" + id + "-floodclip)" }, seaGroup);
    var sea = el("path", { fill: "#16b9d4", stroke: "#9ff3ff", "stroke-width": 3 }, seaInner);
    var shade = el("path", { fill: "url(#" + id + "-shade)", "pointer-events": "none" }, svg);
    var overlay = el("g", {}, svg); // scene-specific geo lines go here

    var current = null;
    var api = {
      overlay: overlay,
      render: function (s) {
        current = s;
        projection.rotate([-s.lon, -s.lat, 0]).scale(s.r).translate([s.cx, s.cy]);
        var sphereD = path({ type: "Sphere" });
        sphere.setAttribute("d", sphereD);
        shade.setAttribute("d", sphereD);
        halo.setAttribute("cx", s.cx);
        halo.setAttribute("cy", s.cy);
        halo.setAttribute("r", s.r + 6);
        halo.setAttribute("stroke-width", Math.max(6, s.r * 0.03));
        grat.setAttribute("d", path(graticule) || "");
        var landD = path(land) || "";
        landPath.setAttribute("d", landD);
        landClipPath.setAttribute("d", landD);
        var saharaD = path(SAHARA) || "";
        desert.setAttribute("d", saharaD);
        desert.setAttribute("fill-opacity", s.desert == null ? 1 : s.desert);
        sea.setAttribute("d", saharaD);
        // the water spreads from several basins at once and joins up
        var f = s.flood || 0;
        FLOOD_SEEDS.forEach(function (seed, i) {
          var c = projection(seed) || [s.cx, s.cy];
          var k = Math.min(1, Math.max(0, (f - i * 0.08) / (1 - i * 0.08)));
          floodCircles[i].setAttribute("cx", c[0]);
          floodCircles[i].setAttribute("cy", c[1]);
          floodCircles[i].setAttribute("r", k * k * s.r * 0.62);
        });
        if (s.half) {
          half.setAttribute(
            "d",
            path(
              d3
                .geoCircle()
                .center([s.halfLon || 0, s.halfLat || 0])
                .radius(90)(),
            ) || "",
          );
          half.setAttribute("fill-opacity", s.half * 0.42);
        } else {
          half.setAttribute("fill-opacity", 0);
        }
      },
      // Screen position of a lon/lat point and whether it faces the camera.
      project: function (lonlat) {
        var p = projection(lonlat);
        var visible = current
          ? d3.geoDistance(lonlat, [current.lon, current.lat]) < Math.PI / 2 - 0.05
          : true;
        return { x: p ? p[0] : 0, y: p ? p[1] : 0, visible: visible };
      },
      pathOf: function (geo) {
        return path(geo) || "";
      },
    };
    return api;
  };
})();
