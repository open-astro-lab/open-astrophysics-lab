(function () {
  var panels = document.querySelectorAll(".panel");
  var links = document.querySelectorAll("[data-tab]");
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("nav-toggle");
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  function showTab(id) {
    for (var i = 0; i < panels.length; i++) {
      panels[i].classList.toggle("active", panels[i].id === "panel-" + id);
    }
    var navLinks = document.querySelectorAll(".nav-link");
    for (var j = 0; j < navLinks.length; j++) {
      navLinks[j].classList.toggle("active", navLinks[j].getAttribute("data-tab") === id);
    }
    if (nav) nav.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  for (var k = 0; k < links.length; k++) {
    links[k].addEventListener("click", function (e) {
      var id = e.currentTarget.getAttribute("data-tab");
      if (!id) return;
      if (e.currentTarget.tagName === "A" && e.currentTarget.getAttribute("href") === "#home") {
        e.preventDefault();
      }
      showTab(id);
      try {
        history.replaceState(null, "", "#" + id);
      } catch (err) {}
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
    });
  }

  var hash = (location.hash || "#home").replace("#", "");
  if (document.getElementById("panel-" + hash)) showTab(hash);
  else showTab("home");
})();

  // Tools & Games filters (topic + type)
  (function () {
    var bar = document.getElementById("tools-filters");
    var grid = document.getElementById("tool-grid");
    var empty = document.getElementById("filter-empty");
    if (!bar || !grid) return;

    var topic = "all";
    var type = "all";

    function apply() {
      var cards = grid.querySelectorAll(".tool-card");
      var visible = 0;
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var tTopic = c.getAttribute("data-topic");
        var tType = c.getAttribute("data-type");
        var okTopic = topic === "all" || tTopic === topic;
        var okType = type === "all" || tType === type;
        var show = okTopic && okType;
        if (show) {
          c.removeAttribute("hidden");
          visible++;
        } else {
          c.setAttribute("hidden", "");
        }
      }
      if (empty) empty.hidden = visible > 0;
    }

    bar.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;
      if (btn.hasAttribute("data-filter-topic")) {
        topic = btn.getAttribute("data-filter-topic");
        var topicBtns = bar.querySelectorAll("[data-filter-topic]");
        for (var i = 0; i < topicBtns.length; i++) topicBtns[i].classList.remove("active");
        btn.classList.add("active");
      }
      if (btn.hasAttribute("data-filter-type")) {
        type = btn.getAttribute("data-filter-type");
        var typeBtns = bar.querySelectorAll("[data-filter-type]");
        for (var j = 0; j < typeBtns.length; j++) typeBtns[j].classList.remove("active");
        btn.classList.add("active");
      }
      apply();
    });
  })();

  // Behind the Screens sub-navigation + story form
  (function () {
    var sub = document.getElementById("bts-subnav");
    var views = document.querySelectorAll(".bts-view");
    function showBts(id) {
      for (var i = 0; i < views.length; i++) {
        views[i].classList.toggle("active", views[i].id === "bts-" + id);
      }
      if (sub) {
        var links = sub.querySelectorAll(".bts-link");
        for (var j = 0; j < links.length; j++) {
          links[j].classList.toggle("active", links[j].getAttribute("data-bts") === id);
        }
      }
      var panel = document.getElementById("panel-bts");
      if (panel && panel.classList.contains("active")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-bts]");
      if (!t) return;
      var id = t.getAttribute("data-bts");
      if (!id) return;
      // ensure main BTS tab visible when coming from within
      var btsBtn = document.querySelector('.nav-link[data-tab="bts"]');
      if (btsBtn && typeof showTab === "function") {
        // showTab may be scoped — click nav instead
      }
      var panel = document.getElementById("panel-bts");
      var panels = document.querySelectorAll(".panel");
      if (panel) {
        for (var i = 0; i < panels.length; i++) panels[i].classList.remove("active");
        panel.classList.add("active");
        var navLinks = document.querySelectorAll(".nav-link");
        for (var n = 0; n < navLinks.length; n++) {
          navLinks[n].classList.toggle("active", navLinks[n].getAttribute("data-tab") === "bts");
        }
      }
      showBts(id);
    });

    var form = document.getElementById("story-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        if (!fd.get("consent")) {
          alert("Please confirm permission / consent before sending.");
          return;
        }
        var body =
          "Behind the Screens — story submission (for review, not auto-published)\n\n" +
          "Name: " + fd.get("name") + "\n" +
          "Display name: " + fd.get("display") + "\n" +
          "Intro: " + fd.get("intro") + "\n" +
          "Title: " + fd.get("title") + "\n" +
          "Discipline: " + fd.get("discipline") + "\n" +
          "Objective: " + fd.get("objective") + "\n" +
          "Method: " + fd.get("method") + "\n" +
          "Progress: " + fd.get("progress") + "\n" +
          "Skills: " + fd.get("skills") + "\n" +
          "Achievements: " + fd.get("achievements") + "\n" +
          "Links: " + fd.get("links") + "\n" +
          "Consent: yes\n";
        var mailto =
          "mailto:kripitasrivat@gmail.com?subject=" +
          encodeURIComponent("Behind the Screens story: " + (fd.get("title") || "Submission")) +
          "&body=" + encodeURIComponent(body);
        window.location.href = mailto;
      });
    }
  })();
