// Small demo of Mirozo's Diligence rules, rewritten for this page.
(function () {
  var types = [
    { min: 70, name: "Intensive", text: "Daily workload × 1.15, breaks of at least 10 minutes, missed work placed within 1 day." },
    { min: 40, name: "Balanced", text: "Normal daily workload, breaks of at least 15 minutes, missed work spread over 2 days." },
    { min: 0, name: "Relaxed", text: "Daily workload × 0.75, breaks of at least 20 minutes, missed work spread over 4 days." }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var scores, wins, losses;

  function change(reason, imp, dif) {
    if (reason === "DONE") {
      return Math.min(8, 1 + imp + dif) + Math.min(3, Math.floor((wins + 1) / 3));
    }
    var base = {
      PUT_OFF: -Math.min(9, 2 + imp + dif),
      NO_TIME: -Math.min(3, imp),
      EVENT: -1,
      HARD: dif >= 3 ? -1 : 0,
      HEALTH: 0
    }[reason];
    return base - Math.min(3, Math.floor((losses + 1) / 3));
  }

  function draw() {
    var shown = scores.slice(-16);
    var y = function (v) { return 10 + (100 - v) * 1.5; };
    var x = function (i) { return 72 + i * (276 / 15); };
    var svg = "";
    [[70, "Intensive", 85], [40, "Balanced", 55], [null, "Relaxed", 20]].forEach(function (b) {
      if (b[0] !== null) {
        svg += '<line x1="72" x2="352" y1="' + y(b[0]) + '" y2="' + y(b[0]) + '" stroke="var(--soft)" stroke-opacity=".5" stroke-dasharray="3 4"/>';
      }
      svg += '<text x="0" y="' + (y(b[2]) + 4) + '">' + b[1] + "</text>";
    });
    svg += '<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" points="' +
      shown.map(function (v, i) { return x(i) + "," + y(v); }).join(" ") + '"/>';
    svg += '<circle cx="' + x(shown.length - 1) + '" cy="' + y(shown[shown.length - 1]) + '" r="5" fill="var(--accent)"/>';
    $("chart").innerHTML = svg;
  }

  function show(diff) {
    var score = scores[scores.length - 1];
    var type = types.find(function (t) { return score >= t.min; });
    $("type").textContent = type.name;
    $("score").textContent = score;
    $("effect").textContent = type.text;
    $("delta").textContent = diff === null ? "" : diff > 0 ? "+" + diff : diff < 0 ? "−" + -diff : "no change";
    $("delta").className = diff < 0 ? "down" : "";
    draw();
  }

  function reset() { scores = [50]; wins = 0; losses = 0; show(null); }

  document.querySelectorAll("[data-r]").forEach(function (button) {
    button.addEventListener("click", function () {
      var reason = button.dataset.r;
      var before = scores[scores.length - 1];
      var after = Math.max(0, Math.min(100, before + change(reason, +$("imp").value, +$("dif").value)));
      if (reason === "DONE") { wins++; losses = 0; } else { losses++; wins = 0; }
      scores.push(after);
      show(after - before);
    });
  });
  $("reset").addEventListener("click", reset);
  reset();
})();
