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

  function expandSlang(q) {
    q = String(q || "").toLowerCase().trim().replace(/[’']/g, "'");
    q = q.replace(/\bhru\b/g, "how are you");
    q = q.replace(/\bhw\b/g, "how");
    q = q.replace(/\br\b/g, "are");
    q = q.replace(/\bu\b/g, "you");
    q = q.replace(/\bur\b/g, "your");
    q = q.replace(/\bplz\b/g, "please");
    q = q.replace(/\bthx\b/g, "thanks");
    return q.replace(/\s+/g, " ").trim();
  }

  function courseNotes(query) {
    var kb = window.COURSE_KB || [];
    var q = expandSlang(query) + " " + String(query || "").toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 1; });
    if (/\bai\b|machine learning|\bml\b/.test(q)) words.push("ai", "machine", "learning", "module");
    if (/spectro|spectrum|hr|diagram/.test(q)) words.push("spectroscopy", "spectrum", "hr", "diagram");
    var scored = kb.map(function (item) {
      var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
      var s = 0;
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) !== -1) s += 2;
      return { item: item, s: s };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 4);

    return scored.map(function (x) {
      return (
        x.item.course + " — " + x.item.title + ":\n" +
        String(x.item.text).replace(/\s+/g, " ").trim().slice(0, 700)
      );
    }).join("\n\n");
  }

  function systemText(query) {
    var notes = courseNotes(query);
    return (
      "You are the AI Help Bot for Open Astrophysics Lab — a warm, smart tutor like ChatGPT.\n" +
      "Rules:\n" +
      "1) Answer ALL messages naturally, including slang, typos (hell≈hello), jokes, and general questions.\n" +
      "2) When the topic relates to our courses, use the COURSE NOTES below as your special knowledge. Explain in your own words; never dump raw notes or markdown tables.\n" +
      "3) Our free courses: AI for Astronomy and Introduction to Spectroscopy / Open Astrophysics Learning.\n" +
      "4) Useful links when relevant: enroll https://tally.so/r/xX75PJ ; certificate https://tally.so/r/PdVor1 ; " +
      "AI course https://open-astro-lab.github.io/AI-for-astronomy/ ; " +
      "Spectroscopy https://open-astro-lab.github.io/open-astrophysics-learning/ ; email kripitasrivat@gmail.com\n" +
      "5) Keep answers clear and conversational, usually short paragraphs.\n\n" +
      (notes ? ("COURSE NOTES:\n" + notes) : "No specific note matched; still answer helpfully.")
    );
  }

  async function callGemini(query) {
    var key = window.OAL_GEMINI_KEY;
    if (!key) throw new Error("no-key");
    var model = window.OAL_GEMINI_MODEL || "gemini-2.5-flash";

    var contents = [];
    var start = Math.max(0, history.length - 8);
    for (var i = start; i < history.length; i++) {
      contents.push({
        role: history[i].role === "user" ? "user" : "model",
        parts: [{ text: history[i].text }]
      });
    }
    // Put instructions with the latest user turn for better adherence
    contents.push({
      role: "user",
      parts: [{ text: systemText(query) + "\n\nUser message: " + query }]
    });

    var url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(key);

    var res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: contents,
        generationConfig: { temperature: 0.8, maxOutputTokens: 800 }
      })
    });
    var data = await res.json();
    if (!res.ok) {
      // try fallback model name
      if (model !== "gemini-2.5-flash") throw new Error((data.error && data.error.message) || "gemini");
      url =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
        encodeURIComponent(key);
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: contents,
          generationConfig: { temperature: 0.8, maxOutputTokens: 800 }
        })
      });
      data = await res.json();
      if (!res.ok) throw new Error((data.error && data.error.message) || "gemini");
    }
    var parts = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
    if (!parts || !parts.length) throw new Error("empty");
    var text = parts.map(function (p) { return p.text || ""; }).join("").trim();
    if (!text) throw new Error("empty");
    return text;
  }

  function offlineFallback(query) {
    var q = expandSlang(query);
    if (/^(hi|hello|helo|hell|hey|yo)/.test(q)) {
      return "Hi! How can I help — course question or anything else?";
    }
    if (/how are you/.test(q)) return "I'm doing well, thanks! How are you?";
    if (/\bai\b|machine learning/.test(q)) {
      return "In our AI for Astronomy course, AI means systems that learn patterns from data. Astronomy uses it on huge image surveys. Modules cover foundations, research uses, and a Teachable Machine project. https://open-astro-lab.github.io/AI-for-astronomy/";
    }
    return "I'm having trouble reaching the AI service right now. Try again in a moment, or ask about enrollment (https://tally.so/r/xX75PJ), certificates, AI for Astronomy, or spectroscopy.";
  }

  async function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    history.push({ role: "user", text: q });

    var thinking = addMsg("Thinking…", "bot");
    setBusy(true);
    var reply;
    try {
      reply = await callGemini(q);
    } catch (e) {
      reply = offlineFallback(q);
    }
    thinking.textContent = reply;
    history.push({ role: "model", text: reply });
    if (history.length > 16) history = history.slice(-16);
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
    "Hi! Ask me anything — slang, typos, general questions, or our courses. I’ll answer naturally and use Open Astrophysics Lab materials for course topics.",
    "bot"
  );
})();
