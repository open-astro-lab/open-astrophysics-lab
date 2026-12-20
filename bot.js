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


  function isSmallTalk(query) {
    var q = query.toLowerCase().trim();
    q = q.replace(/[’']/g, "'");
    // expand common chat slang
    q = q.replace(/\br\b/g, "are").replace(/\bu\b/g, "you").replace(/\bur\b/g, "your");
    q = q.replace(/\bhru\b/g, "how are you").replace(/\bhw r u\b/g, "how are you");
    if (/^(hi|hello|hey|hii+|yo|sup|hola)\b/.test(q)) return "greet";
    if (/how are you|how're you|how r you|how's it going|whats up|what's up|how do you do/.test(q)) return "howareyou";
    if (/^(thanks|thank you|thx|ty)\b/.test(q)) return "thanks";
    if (/who are you|what are you|your name/.test(q)) return "who";
    if (/^ok\b|^okay\b|^cool\b|^nice\b|^great\b|^lol\b|^haha\b/.test(q)) return "ack";
    return null;
  }

  function smallTalkReply(kind) {
    if (kind === "greet") {
      return "Hi! I can chat normally, and I can also help with Open Astrophysics Lab courses (AI for Astronomy and Spectroscopy / HR diagrams). What would you like to talk about?";
    }
    if (kind === "howareyou") {
      return "I'm doing well, thanks for asking! How are you? If you have a course doubt or any other question, I'm here.";
    }
    if (kind === "thanks") return "You're welcome! Ask anytime.";
    if (kind === "who") {
      return "I'm the free helper on the Open Astrophysics Lab website. No login needed. I answer general questions and use our course materials when you ask about what we teach.";
    }
    if (kind === "ack") return "Sounds good. What do you want to explore next?";
    return "Hi! How can I help?";
  }

  function offlineReply(query) {
    var kind = isSmallTalk(query);
    if (kind) return smallTalkReply(kind);

    var q = query.toLowerCase().trim();
    if (/enroll|sign up|register/.test(q)) {
      return "Enrollment is free for both courses: https://tally.so/r/xX75PJ — after finishing, request a certificate at https://tally.so/r/PdVor1 (emailed after review).";
    }
    if (/certificate|graduation/.test(q)) {
      return "Certificates are free. Complete the course, then submit https://tally.so/r/PdVor1. They're sent manually by email. Contact kripitasrivat@gmail.com if needed.";
    }
    if (/what is ai|machine learning|neural/.test(q)) {
      return "In our AI for Astronomy course, AI/machine learning means learning patterns from examples so computers can help with huge astronomy datasets — galaxy images, signals, surveys — more than people can label by hand. Module 1 covers the idea; Module 3 is a hands-on classifier project.";
    }
    if (/hr diagram|hertzsprung|main sequence/.test(q)) {
      return "An H–R diagram compares stars' temperature/color with luminosity. It's a core tool in our spectroscopy/stellar course for understanding star types and evolution-related patterns, practiced with data and Python in the lab.";
    }
    if (/spectroscop|spectrum|spectra/.test(q)) {
      return "Spectroscopy studies light by wavelength. Our course connects spectra to composition and motion (including Doppler ideas), alongside HR-diagram thinking and a Python lab: https://open-astro-lab.github.io/open-astrophysics-learning/";
    }
    if (/ai for astronomy|courses|spectroscopy course/.test(q)) {
      return "We offer two free courses:\n1) AI for Astronomy — https://open-astro-lab.github.io/AI-for-astronomy/\n2) Introduction to Spectroscopy / Open Astrophysics Learning — https://open-astro-lab.github.io/open-astrophysics-learning/\nEnroll: https://tally.so/r/xX75PJ";
    }

    var notes = relevantNotes(query, 700);
    if (notes) {
      // Natural short rewrite style, not a raw dump header
      var first = notes.split("\n")[0] || notes;
      // strip course prefix noise
      first = first.replace(/^[^:]+:\s*/, "");
      var sentences = first.split(/(?<=\.)\s+/).filter(function (s) { return s.length > 30; }).slice(0, 2);
      if (sentences.length) {
        return sentences.join(" ") + "\n\nWant a simpler explanation or details from a specific module?";
      }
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

    // Casual chat: answer instantly, never dump course text
    var kind = isSmallTalk(q);
    if (kind) {
      var quick = smallTalkReply(kind);
      addMsg(quick, "bot");
      history.push({ role: "model", text: quick });
      return;
    }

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
