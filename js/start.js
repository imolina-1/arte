/* Fondo fijo mientras hay un modal abierto (evita que la página se mueva por debajo en móvil) */
(function () {
  var y = 0, on = false, B = document.body;
  function sync() {
    var any = !!document.querySelector("dialog[open]");
    if (any && !on) { on = true; y = window.scrollY; B.style.setProperty("--dly", -y + "px"); B.classList.add("dlock"); }
    else if (!any && on) {
      on = false; B.classList.remove("dlock"); B.style.removeProperty("--dly");
      var H = document.documentElement.style; H.scrollBehavior = "auto"; window.scrollTo(0, y); H.scrollBehavior = "";
    }
  }
  if (window.MutationObserver) new MutationObserver(sync).observe(B, { subtree: true, attributes: true, attributeFilter: ["open"] });
})();
ARTE.start();
