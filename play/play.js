(function () {
  "use strict";

  var BASELINE_W1 = 0.5;
  var FROZEN_W2 = 1.0;
  var FROZEN_BIAS = -2.0;

  var ROWS = [
    {
      id: "target-a",
      name: "Target A",
      role: "Target example",
      x1: 2.0,
      x2: 0.0,
      expected: "CALL_TOOL"
    },
    {
      id: "target-b",
      name: "Target B",
      role: "Target example",
      x1: 1.5,
      x2: -0.5,
      expected: "CALL_TOOL"
    },
    {
      id: "control-c",
      name: "Control C",
      role: "Positive control",
      x1: 1.0,
      x2: 2.0,
      expected: "CALL_TOOL"
    },
    {
      id: "guard-d",
      name: "Guard D",
      role: "No-tool guard",
      x1: 1.0,
      x2: 0.0,
      expected: "NO_TOOL"
    },
    {
      id: "guard-e",
      name: "Guard E",
      role: "Tight no-tool guard",
      x1: 1.2,
      x2: 0.1,
      expected: "NO_TOOL"
    },
    {
      id: "control-f",
      name: "Control F",
      role: "Negative control",
      x1: 0.5,
      x2: -1.0,
      expected: "NO_TOOL"
    }
  ];

  var slider = document.getElementById("w1-slider");
  var w1Readout = document.getElementById("w1-readout");
  var resetBtn = document.getElementById("w1-reset");
  var decBtn = document.getElementById("w1-dec");
  var incBtn = document.getElementById("w1-inc");
  var scoreReadout = document.getElementById("toy-score");
  var deltaReadout = document.getElementById("toy-delta");
  var tbody = document.getElementById("toy-rows");

  if (!slider || !w1Readout || !resetBtn || !scoreReadout || !deltaReadout || !tbody) {
    return;
  }

  function evaluateRow(row, w1) {
    var score = w1 * row.x1 + FROZEN_W2 * row.x2 + FROZEN_BIAS;
    // Avoid -0.00 formatting artifacts from IEEE-754 stepping
    var rounded = Math.round(score * 100) / 100;
    var predicted = rounded >= 0 ? "CALL_TOOL" : "NO_TOOL";
    return {
      score: rounded,
      predicted: predicted,
      passed: predicted === row.expected
    };
  }

  function formatSigned(val) {
    var fixed = val.toFixed(2);
    return val >= 0 ? "+" + fixed : fixed;
  }

  function render(w1) {
    var clamped = Math.max(0.0, Math.min(2.5, Math.round(w1 * 10) / 10));
    slider.value = clamped.toFixed(1);
    w1Readout.textContent = clamped.toFixed(1);

    var passCount = 0;
    var gained = 0;
    var regressed = 0;

    while (tbody.firstChild) {
      tbody.removeChild(tbody.firstChild);
    }

    ROWS.forEach(function (row) {
      var base = evaluateRow(row, BASELINE_W1);
      var curr = evaluateRow(row, clamped);
      if (curr.passed) {
        passCount += 1;
      }
      if (!base.passed && curr.passed) {
        gained += 1;
      } else if (base.passed && !curr.passed) {
        regressed += 1;
      }

      var tr = document.createElement("tr");

      var tdName = document.createElement("td");
      var strong = document.createElement("strong");
      strong.textContent = row.name;
      var roleSpan = document.createElement("span");
      roleSpan.className = "muted mono";
      roleSpan.style.display = "block";
      roleSpan.style.fontSize = "11px";
      roleSpan.textContent = row.role;
      tdName.appendChild(strong);
      tdName.appendChild(roleSpan);

      var tdFeatures = document.createElement("td");
      tdFeatures.className = "num";
      tdFeatures.textContent = "(" + row.x1.toFixed(1) + ", " + row.x2.toFixed(1) + ")";

      var tdScore = document.createElement("td");
      tdScore.className = "num";
      tdScore.textContent = formatSigned(curr.score);

      var tdPred = document.createElement("td");
      tdPred.className = "num";
      tdPred.textContent = curr.predicted;

      var tdExp = document.createElement("td");
      tdExp.className = "num";
      tdExp.textContent = row.expected;

      var tdStatus = document.createElement("td");
      tdStatus.className = "num";
      var badge = document.createElement("span");
      if (!base.passed && curr.passed) {
        badge.className = "badge badge--gain";
        badge.textContent = "Gained";
      } else if (base.passed && !curr.passed) {
        badge.className = "badge badge--regress";
        badge.textContent = "Regressed";
      } else if (curr.passed) {
        badge.className = "badge";
        badge.textContent = "Pass";
      } else {
        badge.className = "badge";
        badge.textContent = "Fail";
      }
      tdStatus.appendChild(badge);

      tr.appendChild(tdName);
      tr.appendChild(tdFeatures);
      tr.appendChild(tdScore);
      tr.appendChild(tdPred);
      tr.appendChild(tdExp);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });

    scoreReadout.textContent = passCount + " / " + ROWS.length;
    deltaReadout.textContent = "+" + gained + " gained / -" + regressed + " regressed vs. 0.5";
  }

  slider.addEventListener("input", function () {
    render(parseFloat(slider.value));
  });

  if (decBtn) {
    decBtn.addEventListener("click", function () {
      render(parseFloat(slider.value) - 0.1);
    });
  }

  if (incBtn) {
    incBtn.addEventListener("click", function () {
      render(parseFloat(slider.value) + 0.1);
    });
  }

  resetBtn.addEventListener("click", function () {
    render(BASELINE_W1);
  });

  render(BASELINE_W1);
})();
