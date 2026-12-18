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
