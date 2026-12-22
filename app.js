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

    // Submit Behind the Screens stories through FormSubmit's AJAX endpoint.
    // Keep the form action/method as a non-JavaScript fallback.
    var storyForm = document.getElementById("story-form");
    var storyStatus = document.getElementById("story-form-status");
    if (storyForm) {
      storyForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (storyForm.dataset.submitting === "true") return;

        var submitButton = storyForm.querySelector('button[type="submit"]');
        var originalButtonText = submitButton ? submitButton.textContent : "Send for review";
        if (storyStatus) {
          storyStatus.hidden = false;
          storyStatus.className = "story-form-status is-pending";
          storyStatus.textContent = "Sending your story…";
        }
        storyForm.dataset.submitting = "true";
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.setAttribute("aria-busy", "true");
          submitButton.textContent = "Sending…";
        }

        try {
          var payload = {};
          new FormData(storyForm).forEach(function (value, key) {
            payload[key] = value;
          });

          var response = await fetch("https://formsubmit.co/ajax/kripitasrivat@gmail.com", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify(payload)
          });
          var result = await response.json();
          var accepted = response.ok && (result.success === true || result.success === "true");
          if (!accepted) {
            throw new Error(result.message || "The form service could not accept the submission.");
          }

          storyForm.reset();
          if (storyStatus) {
            storyStatus.className = "story-form-status is-success";
            storyStatus.textContent = "Submitted successfully! Thank you for sharing your work. We’ll review your story before anything is published and contact you if needed.";
          }
          if (submitButton) {
            submitButton.textContent = "Submitted ✓";
            submitButton.setAttribute("aria-busy", "false");
          }
          var fields = storyForm.querySelectorAll("input, textarea, select");
          for (var i = 0; i < fields.length; i++) fields[i].disabled = true;
        } catch (error) {
          if (storyStatus) {
            storyStatus.className = "story-form-status is-error";
            storyStatus.textContent = "We couldn’t confirm your submission. Your entries are still here — please try again. " + (error && error.message ? error.message : "");
          }
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.removeAttribute("aria-busy");
            submitButton.textContent = originalButtonText;
          }
        } finally {
          storyForm.dataset.submitting = "false";
        }
      });
    }
  })();
