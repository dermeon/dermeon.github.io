(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Menu on phones and tablets */
  var tog = $(".menu"), nav = $("nav.main");
  if (tog && nav) {
    var setMenu = function (open) { nav.classList.toggle("open", open); tog.setAttribute("aria-expanded", open ? "true" : "false"); tog.textContent = open ? "Close" : "Menu"; };
    tog.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); tog.focus(); } });
  }
  $$(".sub-t").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentNode, open = !li.classList.contains("open");
      $$(".has.open").forEach(function (x) { x.classList.remove("open"); $(".sub-t", x).setAttribute("aria-expanded", "false"); });
      li.classList.toggle("open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".has")) $$(".has.open").forEach(function (x) { x.classList.remove("open"); $(".sub-t", x).setAttribute("aria-expanded", "false"); }); });

  /* Clinic tour buttons */
  $$("[data-tour]").forEach(function (b) { b.addEventListener("click", function () { var t = $(".tour"); t.scrollBy({ left: +b.getAttribute("data-tour") * t.clientWidth * .7, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }); });

  $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

})();
