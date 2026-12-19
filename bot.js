(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  if (!log || !form || !window.COURSE_KB) return;

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function score(query, item) {
    var q = query.toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 2; });
    var hay = (item.title + " " + item.keywords.join(" ") + " " + item.text).toLowerCase();
    var s = 0;
    for (var i = 0; i < words.length; i++) {
      if (hay.indexOf(words[i]) !== -1) s += 2;
      if (item.keywords.join(" ").toLowerCase().indexOf(words[i]) !== -1) s += 3;
      if (item.title.toLowerCase().indexOf(words[i]) !== -1) s += 4;
    }
    // phrase boosts
    if (/enroll|certificate|graduat|form|tally/.test(q) && /enroll|certificate/i.test(item.title + item.text)) s += 8;
    if (/spectroscop|spectrum|spectra|hr diagram|h-r|h–r/.test(q) && /spectroscopy|hr|spectrum/i.test(item.course + item.title + item.text)) s += 6;
    if (/teachable|module 3|project|classifier/.test(q) && /module 3|teachable|project/i.test(item.title + item.text)) s += 6;
    if (/ai for astronomy|machine learning|what is ai/.test(q) && /AI for Astronomy/i.test(item.course)) s += 4;
    return s;
  }

  function answer(query) {
    var ranked = window.COURSE_KB
      .map(function (item) { return { item: item, s: score(query, item) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });

    if (!ranked.length) {
      return (
        "I could not find that in our course materials. Try asking about:\n" +
        "• Enrolling or certificates\n" +
        "• AI for Astronomy (modules 1–3, Teachable Machine project)\n" +
        "• Spectroscopy / HR diagrams / stellar spectra\n" +
        "• Lab work and Python plots\n\n" +
        "Course sites:\n" +
        "https://open-astro-lab.github.io/AI-for-astronomy/\n" +
        "https://open-astro-lab.github.io/open-astrophysics-learning/\n" +
        "Enroll: https://tally.so/r/xX75PJ"
      );
    }

    var top = ranked.slice(0, 2);
    var parts = [];
    for (var i = 0; i < top.length; i++) {
      var it = top[i].item;
      var body = it.text.replace(/\s+/g, " ").trim();
      if (body.length > 900) body = body.slice(0, 900) + "…";
      parts.push("【" + it.course + " — " + it.title + "】\n" + body);
    }
    var footer =
      "\n\n—\nSources: Open Astrophysics Lab course pages on GitHub. " +
      "Enroll free: https://tally.so/r/xX75PJ · Certificate form: https://tally.so/r/PdVor1";
    return parts.join("\n\n") + footer;
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    addMsg(answer(q), "bot");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value;
    input.value = "";
    ask(q);
  });

  if (suggestions) {
    suggestions.addEventListener("click", function (e) {
      var t = e.target;
      if (t.classList.contains("chip")) ask(t.getAttribute("data-q"));
    });
  }

  addMsg(
    "Hi! I’m the Open Astrophysics Lab course helper. Ask me about AI for Astronomy, Introduction to Spectroscopy (HR diagrams, spectra), enrollment, or certificates.",
    "bot"
  );
})();
