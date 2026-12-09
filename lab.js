(function () {
  "use strict";
  var routes = {
    "#replay": "weight-editing/index.html",
    "#replay-panel": "weight-editing/index.html#replay-panel",
    "#evidence": "weight-editing/index.html#evidence",
    "#compression": "kr/index.html",
    "#pilot": "pilot/index.html"
  };
  var dest = routes[window.location.hash];
  if (typeof dest === "string") {
    window.location.replace(new URL(dest, window.location.href));
  }
})();
