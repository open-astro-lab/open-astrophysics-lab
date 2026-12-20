(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  var keyInput = document.getElementById("gemini-key");
  var saveKeyBtn = document.getElementById("save-key");
  if (!log || !form) return;

  var history = []; // {role, text}

  if (keyInput) {
    keyInput.value = localStorage.getItem("oal_gemini_key") || "";
    var row = document.querySelector(".key-row");
    if (row) row.style.display = "flex";
  }
  if (saveKeyBtn && keyInput) {
    saveKeyBtn.onclick = function () {
      var k = keyInput.value.trim();
      if (k) localStorage.setItem("oal_gemini_key", k);
      else localStorage.removeItem("oal_gemini_key");
      addMsg(k ? "Key saved in this browser. Ask me anything — replies should feel smarter now." : "Key cleared.", "bot");
    };
  }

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

  function courseDigest(maxChars) {
    maxChars = maxChars || 3500;
    var kb = window.COURSE_KB || [];
    var out = [];
    var n = 0;
    for (var i = 0; i < kb.length; i++) {
      var t = String(kb[i].text).replace(/\s+/g, " ").trim().slice(0, 420);
      var line = "• " + kb[i].course + " / " + kb[i].title + ": " + t;
      if (n + line.length > maxChars) break;
      out.push(line);
      n += line.length;
    }
    return out.join("\n");
  }

  function relevantNotes(query, maxChars) {
    maxChars = maxChars || 1200;
    var kb = window.COURSE_KB || [];
    var q = query.toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 2; });
    var scored = kb.map(function (item) {
      var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
      var s = 0;
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) !== -1) s += 2;
      return { item: item, s: s };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 3);
    var parts = [];
    var n = 0;
    for (var j = 0; j < scored.length; j++) {
      var body = String(scored[j].item.text).replace(/\s+/g, " ").trim().slice(0, 450);
      var line = scored[j].item.title + ": " + body;
      if (n + line.length > maxChars) break;
      parts.push(line);
      n += line.length;
    }
    return parts.join("\n");
  }

  function systemPrompt(query) {
    var notes = relevantNotes(query) || courseDigest(2000);
    return (
      "You are a helpful, friendly assistant for Open Astrophysics Lab — like ChatGPT, but your special knowledge is our free courses.\n" +
      "You CAN answer general questions (greetings, science curiosity, study tips, everyday chat) in a natural way.\n" +
      "When the topic is our courses, enrollment, certificates, modules, spectroscopy, HR diagrams, AI for Astronomy, Teachable Machine, labs, or Python for the course, prioritize the COURSE NOTES below and explain in your own words (do not paste raw notes).\n" +
      "If notes don't cover something course-specific, say what's missing and still help generally.\n" +
      "Keep answers clear and not too long. Links when useful: enroll https://tally.so/r/xX75PJ ; certificate https://tally.so/r/PdVor1 ; " +
      "AI course https://open-astro-lab.github.io/AI-for-astronomy/ ; spectroscopy https://open-astro-lab.github.io/open-astrophysics-learning/ ; email kripitasrivat@gmail.com\n\n" +
      "COURSE NOTES:\n" + notes
    );
  }

  async function callGemini(query) {
    var key = localStorage.getItem("oal_gemini_key");
    if (!key) throw new Error("no-key");
    var contents = [];
    // short history
    var start = Math.max(0, history.length - 6);
    for (var i = start; i < history.length; i++) {
      contents.push({
        role: history[i].role === "user" ? "user" : "model",
        parts: [{ text: history[i].text }]
      });
    }
    contents.push({ role: "user", parts: [{ text: systemPrompt(query) + "\n\nUser message: " + query }] });

    var models = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest"];
    var lastErr = null;
    for (var m = 0; m < models.length; m++) {
      try {
        var url =
          "https://generativelanguage.googleapis.com/v1beta/models/" +
          models[m] +
          ":generateContent?key=" +
          encodeURIComponent(key);
        var res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: contents,
            generationConfig: { temperature: 0.75, maxOutputTokens: 700 }
          })
        });
        var data = await res.json();
        if (!res.ok) {
          lastErr = (data.error && data.error.message) || res.status;
          continue;
        }
        var t =
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts &&
          data.candidates[0].content.parts.map(function (p) { return p.text || ""; }).join("");
        if (t && t.trim()) return t.trim();
      } catch (e) {
        lastErr = e.message || e;
      }
    }
    throw new Error(lastErr || "gemini failed");
  }

  async function callPollinations(query) {
    // Keep prompt shorter for reliability
    var notes = relevantNotes(query, 700);
    var prompt =
      "You are a friendly ChatGPT-like tutor for Open Astrophysics Lab. " +
      "Answer naturally. Use course notes when relevant; otherwise answer generally.\n" +
      (notes ? "Notes:\n" + notes + "\n" : "") +
      "User: " + query + "\nAssistant:";
    if (prompt.length > 1500) prompt = prompt.slice(0, 1500);
    var url = "https://text.pollinations.ai/" + encodeURIComponent(prompt) + "?maxTokens=500";
    var res = await fetch(url);
    var text = await res.text();
    if (!res.ok) throw new Error("pollinations " + res.status);
    if (/free limit reached/i.test(text)) throw new Error("rate-limit");
    text = text.trim();
    if (text.length < 2) throw new Error("empty");
    return text;
  }

  function offlineSmart(query) {
    var q = query.toLowerCase().trim();
    if (/^(hi|hello|hey|hii+|yo)\b/.test(q)) {
      return "Hi! I can chat about almost anything, and I’m especially good with Open Astrophysics Lab courses — AI for Astronomy and Spectroscopy / HR diagrams. What’s up?";
    }
    if (/how are you/.test(q)) return "Doing well. Ask me a course doubt or anything else you’re curious about.";
    if (/thank/.test(q)) return "Glad to help!";

    var notes = relevantNotes(query, 900);
    if (notes) {
      return (
        "Here’s the useful idea from our course materials:\n\n" +
        notes.split("\n").slice(0, 2).join("\n\n") +
        "\n\nAsk a follow-up if you want this explained more simply, or with an example."
      );
    }
    return (
      "I can discuss general topics and our lab courses. " +
      "For the smartest ChatGPT-style answers, paste a free Gemini API key in the box under the chat (from https://aistudio.google.com/apikey). " +
      "Or ask about enrollment, certificates, AI modules, spectra, or HR diagrams."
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
    // 1) Gemini if key (best ChatGPT-like quality, free tier)
    try {
      if (localStorage.getItem("oal_gemini_key")) reply = await callGemini(q);
    } catch (e1) {
      reply = null;
    }
    // 2) Free Pollinations generative
    if (!reply) {
      try {
        reply = await callPollinations(q);
      } catch (e2) {
        reply = null;
      }
    }
    // 3) Offline
    if (!reply) reply = offlineSmart(q);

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
    "Hi! I’m your Open Astrophysics Lab assistant — chat about anything, and when it’s about our courses I’ll use the real course material. For the smartest replies, add a free Gemini key below (optional).",
    "bot"
  );
})();
