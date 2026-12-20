(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  var keyInput = document.getElementById("gemini-key");
  var saveKeyBtn = document.getElementById("save-key");
  if (!log || !form) return;

  if (keyInput) {
    keyInput.value = localStorage.getItem("oal_gemini_key") || "";
  }
  if (saveKeyBtn && keyInput) {
    saveKeyBtn.addEventListener("click", function () {
      var k = keyInput.value.trim();
      if (k) localStorage.setItem("oal_gemini_key", k);
      else localStorage.removeItem("oal_gemini_key");
      addMsg(k ? "Gemini key saved in this browser only. Try asking again." : "Gemini key cleared.", "bot");
    });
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
    var btn = form.querySelector("button[type=submit]");
    if (btn) btn.disabled = b;
    input.disabled = b;
  }

  function topSnippets(query, n) {
    n = n || 2;
    var kb = window.COURSE_KB || [];
    var q = query.toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 2; });
    var scored = kb.map(function (item) {
      var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
      var s = 0;
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) !== -1) s += 2;
        if ((item.keywords || []).join(" ").toLowerCase().indexOf(words[i]) !== -1) s += 3;
      }
      if (/enroll|certificate|graduat/.test(q) && /enroll|certificate/i.test(item.title + item.text)) s += 10;
      if (/hr|diagram|spectroscop|spectrum/.test(q) && /spectroscopy|hr|spectrum/i.test(item.course + item.title)) s += 8;
      if (/teachable|module 3|project/.test(q) && /module 3|teachable|project/i.test(item.title)) s += 8;
      if (/what is ai|machine learning/.test(q) && /what is ai|module 1/i.test(item.title)) s += 8;
      return { item: item, s: s };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, n);

    return scored.map(function (x) {
      return x.item.title + ": " + String(x.item.text).replace(/\s+/g, " ").trim().slice(0, 500);
    });
  }

  function buildPrompt(userText) {
    var snips = topSnippets(userText, 2);
    var courseBlock = snips.length
      ? "Course notes (use these for lab/course questions; explain in your own words, do not dump raw text):\n- " + snips.join("\n- ")
      : "No specific course snippet matched; answer helpfully. If they ask about Open Astrophysics Lab, mention free courses AI for Astronomy and Spectroscopy, enroll https://tally.so/r/xX75PJ";
    return (
      "You are a friendly AI tutor for Open Astrophysics Lab. " +
      "Reply in natural short paragraphs. Greetings and small talk are fine. " +
      "For course questions, teach from the notes below in plain language.\n" +
      courseBlock + "\n" +
      "Student: " + userText + "\nTutor:"
    );
  }

  function localReply(userText) {
    var t = userText.toLowerCase().trim();
    if (/^(hi|hello|hey|hii+|yo)\b/.test(t)) {
      return "Hi! I can chat normally, and I also know Open Astrophysics Lab’s free courses — AI for Astronomy and Introduction to Spectroscopy. What would you like to talk about?";
    }
    if (/how are you|how's it going/.test(t)) {
      return "I’m good — ready to help with astronomy, AI, or our courses. What are you working on?";
    }
    if (/thank|thanks/.test(t)) return "You’re welcome! Ask anytime.";
    if (/who are you/.test(t)) {
      return "I’m the Open Astrophysics Lab help bot. I answer general questions and use our real course material when you ask about what we teach.";
    }
    if (/enroll|sign up|register|join/.test(t)) {
      return "You can enroll free here: https://tally.so/r/xX75PJ — same form for both courses. After you finish, request a certificate at https://tally.so/r/PdVor1 (sent by email after review).";
    }
    if (/certificate|graduation/.test(t)) {
      return "Certificates are free. Complete the course work, then submit https://tally.so/r/PdVor1. They’re reviewed and emailed manually — not automatic. Questions: kripitasrivat@gmail.com";
    }

    var snips = topSnippets(userText, 1);
    if (snips.length) {
      var raw = snips[0];
      // take first 2 sentences worth of content after the title
      var body = raw.replace(/^[^:]+:\s*/, "");
      var cut = body.split(/(?<=\.)\s+/).slice(0, 3).join(" ");
      return cut + "\n\nWant more detail on a specific module, or help with enrollment?";
    }
    return "Ask me anything — general questions are fine. For our courses, try topics like what AI is, AI in astronomy, HR diagrams, spectra, or how to enroll.";
  }

  async function callPollinations(userText) {
    var prompt = buildPrompt(userText);
    // keep URL reasonable length
    if (prompt.length > 1400) prompt = prompt.slice(0, 1400);
    var url = "https://text.pollinations.ai/" + encodeURIComponent(prompt);
    var res = await fetch(url, { method: "GET" });
    var text = await res.text();
    if (!res.ok) throw new Error(text.slice(0, 120) || "pollinations error");
    if (/free limit reached/i.test(text)) throw new Error("rate");
    text = text.trim();
    if (!text || text.length < 2) throw new Error("empty");
    return text;
  }

  async function callGemini(userText) {
    var key = localStorage.getItem("oal_gemini_key");
    if (!key) throw new Error("no key");
    var prompt = buildPrompt(userText);
    var url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
      encodeURIComponent(key);
    var res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 512 }
      })
    });
    var data = await res.json();
    if (!res.ok) throw new Error((data.error && data.error.message) || "gemini error");
    var t =
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;
    if (!t) throw new Error("empty gemini");
    return t.trim();
  }

  async function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    var thinking = addMsg("Thinking…", "bot");
    setBusy(true);
    var reply = null;
    // Prefer Gemini if key present, else free Pollinations, else local
    try {
      if (localStorage.getItem("oal_gemini_key")) {
        reply = await callGemini(q);
      }
    } catch (e) {
      reply = null;
    }
    if (!reply) {
      try {
        reply = await callPollinations(q);
      } catch (e2) {
        reply = null;
      }
    }
    if (!reply) reply = localReply(q);
    thinking.textContent = reply;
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
    "Hi! Ask me anything — including hi, general science, or our free courses (AI for Astronomy & Spectroscopy). Course answers use our real GitHub materials.",
    "bot"
  );
})();
