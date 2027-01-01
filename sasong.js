// Season for the company pages, from the visitor's date. Colours and pictures: foretag.css and street() in foretag.py.
// See another season with ?sasong=jul, vinter, var, sommar or host.
(function () {
  var d = new Date(), day = (d.getMonth() + 1) * 100 + d.getDate(), root = document.documentElement;
  var s = day >= 1201 || day <= 113 ? "jul" : day < 301 ? "vinter" : day < 601 ? "var" : day < 901 ? "sommar" : "host"; // jul until tjugondag Knut
  var q = (/[?&]sasong=(jul|vinter|var|sommar|host)(&|$)/.exec(location.search) || [])[1];
  root.setAttribute("data-season", q || s);
  var bar = { var: "#1d5660", sommar: "#0f5688", host: "#4a2f45" }[q || s], m = document.querySelector("meta[name=theme-color]");
  if (bar && m) m.content = bar;
})();
