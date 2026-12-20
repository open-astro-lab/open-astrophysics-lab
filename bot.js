(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  if (!log || !form) return;

  var history = [];

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  function setBusy(b) {
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = b;
    input.disabled = b;
  }

  function relevantNotes(query, maxChars) {
    maxChars = maxChars || 1100;
    var kb = window.COURSE_KB || [];
    var q = (query || "").toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 2; });
    var scored = kb
      .map(function (item) {
        var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
        var s = 0;
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) !== -1) s += 2;
        }
        return { item: item, s: s };
      })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 3);

    var parts = [];
    var n = 0;
    for (var j = 0; j < scored.length; j++) {
      var body = String(scored[j].item.text).replace(/\s+/g, " ").trim().slice(0, 400);
      var line = scored[j].item.course + " — " + scored[j].item.title + ": " + body;
      if (n + line.length > maxChars) break;
      parts.push(line);
      n += line.length;
    }
    return parts.join("\n");
  }

  function courseLinksBlock() {
    return (
      "Enroll free: https://tally.so/r/xX75PJ | Certificate: https://tally.so/r/PdVor1 | " +
      "AI course: https://open-astro-lab.github.io/AI-for-astronomy/ | " +
      "Spectroscopy: https://open-astro-lab.github.io/open-astrophysics-learning/"
    );
  }

  async function callProxy(query) {
    var proxy = (window.OAL_CHAT_PROXY || "").trim();
    if (!proxy) throw new Error("no-proxy");
    var res = await fetch(proxy, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: query,
        notes: relevantNotes(query, 3500) || courseLinksBlock(),
        history: history.slice(-6)
      })
    });
    var data = await res.json();
    if (!res.ok || !data.text) throw new Error("proxy-failed");
    return String(data.text).trim();
  }

  async function callPollinations(query) {
    var notes = relevantNotes(query, 650);
    var prompt =
      "You are a friendly ChatGPT-style assistant for Open Astrophysics Lab. " +
      "Visitors do not use API keys. Answer naturally in short clear paragraphs. " +
      "Handle greetings and general questions. For course topics use the notes and explain in your own words.\n" +
      (notes ? "Course notes:\n" + notes + "\n" : "") +
      "Useful links: " + courseLinksBlock() + "\n" +
      "User: " + query + "\nAssistant:";
    if (prompt.length > 1600) prompt = prompt.slice(0, 1600);

    var url = "https://text.pollinations.ai/" + encodeURIComponent(prompt);
    var res = await fetch(url);
    var text = await res.text();
    if (!res.ok) throw new Error("http " + res.status);
    if (/free limit reached/i.test(text)) throw new Error("rate");
    text = (text || "").trim();
    if (text.length < 2) throw new Error("empty");
    // strip obvious prompt echoes
    if (/^You are a friendly/i.test(text)) throw new Error("bad");
    return text;
  }

  function offlineReply(query) {
    var q = query.toLowerCase().trim();
    if (/^(hi|hello|hey|hii+|yo)\b/.test(q)) {
      return "Hi! I can chat about general topics and I’m especially useful for Open Astrophysics Lab courses (AI for Astronomy & Spectroscopy). What do you want to know?";
    }
    if (/how are you/.test(q)) return "I’m good — ready when you are. Course doubt or anything else?";
    if (/thank/.test(q)) return "You’re welcome!";
    if (/who are you|what are you/.test(q)) {
      return "I’m the free helper on the Open Astrophysics Lab site. No login needed. I answer general questions and use our course materials for lab-related ones.";
    }
    if (/enroll|sign up|register/.test(q)) {
      return "Enrollment is free for both courses: https://tally.so/r/xX75PJ — after finishing, request a certificate at https://tally.so/r/PdVor1 (emailed after review).";
    }
    if (/certificate|graduation/.test(q)) {
      return "Certificates are free. Complete the course, then submit https://tally.so/r/PdVor1. They’re sent manually by email. Contact kripitasrivat@gmail.com if needed.";
    }
    if (/what is ai|machine learning|neural/.test(q)) {
      return "In our AI for Astronomy course, AI/machine learning means learning patterns from examples so computers can help with huge astronomy datasets — galaxy images, signals, surveys — more than people can label by hand. Module 1 covers the idea; Module 3 is a hands-on classifier project.";
    }
    if (/hr diagram|hertzsprung|main sequence/.test(q)) {
      return "An H–R diagram compares stars’ temperature/color with luminosity. It’s a core tool in our spectroscopy/stellar course for understanding star types and evolution-related patterns, practiced with data and Python in the lab.";
    }
    if (/spectroscop|spectrum|spectra/.test(q)) {
      return "Spectroscopy studies light by wavelength. Our course connects spectra to composition and motion (including Doppler ideas), alongside HR-diagram thinking and a Python lab: https://open-astro-lab.github.io/open-astrophysics-learning/";
    }

    var notes = relevantNotes(query, 800);
    if (notes) {
      return (
        "From our course materials:\n\n" +
        notes +
        "\n\nAsk a follow-up if you want a simpler explanation or an example."
      );
    }
    return (
      "I can help with general questions and with our free courses (AI for Astronomy, Spectroscopy / HR diagrams). " +
      "Try asking about a topic, a module, enrollment, or certificates.\n" +
      courseLinksBlock()
    );
  }

  async function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    history.push({ role: "user", text: q });
    var thinking = addMsg("Thinking…", "bot");
    setBusy(true);

    var reply = null;
    try {
      reply = await callProxy(q);
    } catch (e0) {
      reply = null;
    }
    if (!reply) {
      try {
        reply = await callPollinations(q);
      } catch (e1) {
        reply = null;
      }
    }
    if (!reply) reply = offlineReply(q);

    thinking.textContent = reply;
    history.push({ role: "model", text: reply });
    if (history.length > 12) history = history.slice(-12);
    setBusy(false);
    log.scrollTop = log.scrollHeight;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value;
    input.value = "";
    ask(q);
  });
  if (suggestions) {
    suggestions.addEventListener("click", function (e) {
      if (e.target.classList.contains("chip")) ask(e.target.getAttribute("data-q"));
    });
  }

  addMsg(
    "Hi! No login or API key needed. Ask anything — general questions are fine, and for our courses I’ll use Open Astrophysics Lab materials.",
    "bot"
  );
})();
