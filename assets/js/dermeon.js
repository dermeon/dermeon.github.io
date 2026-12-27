(function () {
  var D = window.DERMEON || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(text); };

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

  /* Open or closed now, by Kollam time (10 AM to 7 PM every day) */
  var ist = new Date(Date.now() + 330 * 60000), mins = ist.getUTCHours() * 60 + ist.getUTCMinutes(), isOpen = mins >= 600 && mins < 1140;
  var say = isOpen ? "Open now, until 7 PM" : mins < 600 ? "Opens today at 10 AM" : "Opens tomorrow at 10 AM";
  $$("[data-state]").forEach(function (e) { e.textContent = say; e.classList.toggle("open", isOpen); });
  $$("[data-state-big]").forEach(function (e) { e.textContent = isOpen ? "Open now" : mins < 600 ? "Opens at 10 AM" : "Opens tomorrow"; });

  /* Floating booking box appears after the first screen */
  var pill = $(".pill"), pl = function () { pill.classList.toggle("show", scrollY > innerHeight * .8); };
  if (pill && !$("#booking")) { addEventListener("scroll", pl, { passive: true }); pl(); }

  /* Clinic tour buttons */
  $$("[data-tour]").forEach(function (b) { b.addEventListener("click", function () { var t = $(".tour"); t.scrollBy({ left: +b.getAttribute("data-tour") * t.clientWidth * .7, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }); });

  /* Treatment finder: area, then concern, then the page and department */
  var finder = $("#finder");
  if (finder) {
    var F = {
      "Skin": [["Pimples or acne", "acne-treatment-kollam", "Acne treatment", "Dermatology"], ["Acne scars", "acne-scar-treatment-kollam", "Acne scar treatment", "Aesthetic Medicine"], ["Dark patches or tanning", "pigmentation-melasma-treatment-kollam", "Pigmentation and melasma", "Dermatology"], ["Itching, rash or allergy", "skin-allergy-eczema-treatment-kollam", "Skin allergy and eczema", "Dermatology"], ["Warts, skin tags or moles", "wart-skin-tag-removal-kollam", "Warts, skin tags and moles", "Dermatology"], ["Dark circles", "dark-circles-treatment-kollam", "Dark circles", "Aesthetic Medicine"]],
      "Hair and scalp": [["Hair fall or thinning", "hair-fall-treatment-kollam", "Hair fall treatment", "Hair Restoration"], ["Dandruff or itchy scalp", "dandruff-scalp-treatment-kollam", "Dandruff and scalp care", "Dermatology"]],
      "Face and ageing": [["Lines and wrinkles", "anti-wrinkle-treatment-kollam", "Anti-wrinkle injections", "Aesthetic Medicine"], ["Lost volume or contour", "dermal-fillers-kollam", "Dermal fillers", "Aesthetic Medicine"], ["Loose or sagging skin", "skin-tightening-kollam", "Skin tightening", "Aesthetic Medicine"], ["Dull or tired skin", "hydrafacial-kollam", "HydraFacial", "Medical Cosmetology"]],
      "Laser or weight": [["Unwanted hair", "laser-hair-removal-kollam", "Laser hair removal", "Laser Treatments"], ["Tattoo removal", "tattoo-removal-kollam", "Tattoo removal", "Laser Treatments"], ["Weight management", "weight-management-kollam", "Weight management", "Weight Management"]]
    }, box = $(".box", finder);
    var ask = function (title, list, onPick, back) {
      box.innerHTML = '<h3 tabindex="-1">' + title + '</h3><div class="picks">' + list.map(function (x) { return '<button type="button">' + x + "</button>"; }).join("") + "</div>" + (back ? '<button class="back" type="button">Back</button>' : "");
      $$(".picks button", box).forEach(function (b, i) { b.addEventListener("click", function () { onPick(i); $("h3", box).focus({ preventScroll: true }); }); });
      if (back) $(".back", box).addEventListener("click", back);
    };
    var areas = Object.keys(F);
    var one = function () { ask("What is your main concern about?", areas, function (i) { two(areas[i]); }); };
    var two = function (a) { ask("Which is closest?", F[a].map(function (x) { return x[0]; }), function (i) { done(a, F[a][i]); }, one); };
    var done = function (a, x) {
      box.innerHTML = '<h3 tabindex="-1">Start with: ' + x[2] + '</h3><p>Read what to expect, then book a consultation. A doctor will examine you and advise what is suitable.</p><div class="btns"><a class="btn main" href="book.html?dept=' + encodeURIComponent(x[3]) + '">Book appointment</a><a class="btn pale" href="' + x[1] + '.html">Read about it</a></div><button class="back" type="button">Start again</button><p class="small">This is a guide to our website, not a diagnosis.</p>';
      $(".back", box).addEventListener("click", one);
    };
    one(); finder.hidden = false;
  }
  $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ================= Appointment request form ================= */
  var form = $("#booking");
  if (!form) return;
  var loaded = Date.now();
  var treatments = {
    "Dermatology": ["Acne and acne scars", "Pigmentation and melasma", "Skin allergy and dermatitis", "Hair fall and scalp disorders", "Dandruff and scalp care", "Skin rejuvenation", "Other skin concern"],
    "Medical Cosmetology": ["Chemical peel", "HydraFacial", "Carbon laser peel", "Skin boosters", "Skin rejuvenation", "Other"],
    "Aesthetic Medicine": ["Anti-wrinkle injections (botulinum toxin)", "Dermal fillers", "Skin boosters", "HIFU", "RF skin tightening", "MNRF", "Exosome treatment", "Other"],
    "Laser Treatments": ["Laser hair removal", "Pico laser", "CO2 fractional laser", "Laser skin rejuvenation", "Tattoo removal", "Electrolysis", "Other"],
    "Hair Restoration": ["Hair loss consultation", "PRP", "GFC", "Scalp assessment", "Other"],
    "Weight Management": ["Weight management consultation", "Body contouring", "Other"],
    "General Enquiry": ["General enquiry"]
  };
  var dep = $("#department"), tr = $("#treatment"), date = $("#date");
  var params = new URLSearchParams(location.search);
  var fillTr = function () {
    var list = treatments[dep.value] || [];
    tr.innerHTML = '<option value="">Select</option>' + list.map(function (t) { return "<option>" + t + "</option>"; }).join("");
    tr.disabled = !list.length;
  };
  dep.addEventListener("change", fillTr);
  if (params.get("dept") && treatments[params.get("dept")]) { dep.value = params.get("dept"); fillTr(); if (params.get("t")) tr.value = params.get("t"); }
  if (params.get("doctor")) { $("#doctor").value = params.get("doctor"); if (!$("#doctor").value) $("#doctor").selectedIndex = 0; }
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  date.min = today.toISOString().slice(0, 10);
  var max = new Date(); max.setDate(max.getDate() + 90); date.max = max.toISOString().slice(0, 10);

  var phoneOk = function (v) { var d = v.replace(/[^\d]/g, ""); return /^(91)?[6-9]\d{9}$/.test(d) || (v.trim().charAt(0) === "+" && d.length >= 8 && d.length <= 15); };
  var check = function (id, ok) { var f = $("#" + id).closest(".field"); f.classList.toggle("bad", !ok); return ok; };
  var makeRef = function () {
    var d = new Date(), p = function (n) { return ("0" + n).slice(-2); };
    var r = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "DRM-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + r;
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (id) { return $("#" + id).value.trim(); };
    var ok = true;
    ok = check("name", v("name").length >= 2) && ok;
    ok = check("mobile", phoneOk(v("mobile"))) && ok;
    ok = check("whatsappNo", !v("whatsappNo") || phoneOk(v("whatsappNo"))) && ok;
    ok = check("email", !v("email") || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) && ok;
    ok = check("department", !!v("department")) && ok;
    ok = check("date", !!v("date") && v("date") >= date.min) && ok;
    ok = check("time", !!v("time")) && ok;
    var consent = $("#consent").checked;
    $("#consentErr").style.display = consent ? "none" : "block";
    if (!ok || !consent) { var bad = $(".field.bad"); if (bad) bad.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

    // Spam protection: hidden field and too-fast submissions
    if ($("#company").value || Date.now() - loaded < 4000) return;

    // Duplicate protection: same mobile + date within 30 minutes on this device
    var key = "dermeon_last_booking";
    var last = null; try { last = JSON.parse(localStorage.getItem(key) || "null"); } catch (x) {}
    var digits = v("mobile").replace(/\D/g, "");
    if (last && last.m === digits && last.d === v("date") && Date.now() - last.t < 30 * 60 * 1000) { showDone(last.ref, true); return; }

    var ref = makeRef();
    var data = {
      ref: ref, name: v("name"), mobile: v("mobile"), whatsapp: v("whatsappNo") || v("mobile"), email: v("email"),
      department: v("department"), treatment: v("treatment"), doctor: v("doctor"), date: v("date"), time: v("time"),
      message: v("message").slice(0, 600), source: "dermeon.in", website: $("#company").value
    };
    var btn = $("#submitBtn"); btn.disabled = true; btn.textContent = "Sending…";

    var finish = function (sent) {
      try { localStorage.setItem(key, JSON.stringify({ m: digits, d: data.date, t: Date.now(), ref: ref })); } catch (x) {}
      showDone(ref, false, sent, data);
    };
    if (D.bookingEndpoint) {
      fetch(D.bookingEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) })
        .then(function () { finish(true); })
        .catch(function () { finish(false); });
    } else finish(false);
  });

  function showDone(ref, dup, sent, data) {
    form.style.display = "none";
    var box = $(".success"); box.style.display = "block";
    $(".ref", box).textContent = ref;
    var txt = "Hello DERMEON, my appointment request reference is " + ref + ".";
    if (data && !sent) {
      txt += "\nName: " + data.name + "\nMobile: " + data.mobile + "\nDepartment: " + data.department + (data.treatment ? " – " + data.treatment : "") +
        "\nPreferred doctor: " + data.doctor + "\nPreferred date: " + data.date.split("-").reverse().join("/") + ", " + data.time + (data.message ? "\nMessage: " + data.message : "");
      $(".sendnote", box).textContent = "Please tap the WhatsApp button below to send your request details to our clinic.";
    } else if (dup) {
      $(".sendnote", box).textContent = "We already received this request from you. Our team will contact you shortly.";
    }
    $(".wa-ref", box).href = wa(txt);
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }
})();
