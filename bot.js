(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  if (!log || !form) return;

  var history = [];

  function courseContext() {
    var kb = window.COURSE_KB || [];
    var parts = [];
    for (var i = 0; i < kb.length; i++) {
      var it = kb[i];
      parts.push(
        "### " + it.course + " — " + it.title + "\n" +
        String(it.text).replace(/\s+/g, " ").trim().slice(0, 1200)
      );
    }
    return parts.join("\n\n");
  }

  var SYSTEM =
    "You are the friendly AI Help Bot for Open Astrophysics Lab (free online astronomy courses).\n" +
    "Personality: warm, clear, concise, helpful. You ARE allowed to answer normal chat " +
    "(hi, how are you, thanks, jokes, general science curiosity).\n" +
    "When the user asks about Open Astrophysics Lab courses, enrollment, certificates, modules, " +
    "spectroscopy, HR diagrams, AI for Astronomy, Teachable Machine project, labs, or similar, " +
    "base your answer on the COURSE MATERIALS below. Explain in your own words — do NOT paste raw " +
    "module dumps or markdown tables. Pull out the useful idea and teach it simply.\n" +
    "If something is not in the materials, say so briefly and still help with general knowledge.\n" +
    "Key links when relevant: enroll https://tally.so/r/xX75PJ ; certificate https://tally.so/r/PdVor1 ; " +
    "AI course https://open-astro-lab.github.io/AI-for-astronomy/ ; " +
    "Spectroscopy/HR course https://open-astro-lab.github.io/open-astrophysics-learning/ ; " +
    "email kripitasrivat@gmail.com\n\n" +
    "COURSE MATERIALS:\n" + courseContext();

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  function setBusy(busy) {
    form.querySelector("button").disabled = busy;
    input.disabled = busy;
  }

  function retrieveSnippets(query) {
    var kb = window.COURSE_KB || [];
    var q = query.toLowerCase();
    var words = q.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 2; });
    var scored = kb.map(function (item) {
      var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
      var s = 0;
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) !== -1) s += 2;
      }
      return { item: item, s: s };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 3);
    return scored.map(function (x) {
      return x.item.course + " / " + x.item.title + ": " +
        String(x.item.text).replace(/\s+/g, " ").trim().slice(0, 600);
    }).join("\n");
  }

  async function callPuter(userText) {
    if (typeof puter === "undefined" || !puter.ai || !puter.ai.chat) {
      throw new Error("Puter unavailable");
    }
    var extra = retrieveSnippets(userText);
    var prompt =
      SYSTEM +
      (extra ? "\n\nMost relevant snippets for this question:\n" + extra : "") +
      "\n\nUser: " + userText +
      "\nAssistant:";
    var res = await puter.ai.chat(prompt, { model: "gpt-4o-mini" });
    if (typeof res === "string") return res;
    if (res && res.message && res.message.content) return res.message.content;
    if (res && res.text) return res.text;
    return String(res);
  }

  // Lightweight natural fallback if network AI fails (still not a rigid keyword dump)
  function localReply(userText) {
    var t = userText.toLowerCase().trim();
    if (/^(hi|hello|hey|hii+|yo|good (morning|evening|afternoon))\b/.test(t)) {
      return "Hi! I’m the Open Astrophysics Lab helper. You can chat about anything, and if you ask about our free courses (AI for Astronomy or Spectroscopy / HR diagrams), I’ll answer from what we actually teach. What would you like to know?";
    }
    if (/how are you|how's it going|whats up|what’s up/.test(t)) {
      return "Doing well — ready to help with astronomy, AI, or our courses. What’s on your mind?";
    }
    if (/thank|thanks|thx/.test(t)) {
      return "You’re welcome! Come back anytime if another question comes up.";
    }
    if (/who are you|what are you|your name/.test(t)) {
      return "I’m the AI Help Bot for Open Astrophysics Lab. I can chat generally and also explain things using our course material on AI for Astronomy and Introduction to Spectroscopy.";
    }

    var snips = retrieveSnippets(userText);
    if (snips) {
      // short natural summary style instead of dumping modules
      return (
        "Here’s the idea based on our Open Astrophysics Lab courses:\n\n" +
        snips.split("\n").slice(0, 4).join(" ") +
        "\n\nIf you want, ask a more specific follow-up (for example a module name, HR diagrams, or how to enroll). " +
        "Enroll free: https://tally.so/r/xX75PJ"
      );
    }
    return (
      "I can help with general questions and with our lab courses. " +
      "Try asking about AI for Astronomy, spectroscopy, HR diagrams, enrollment, or certificates — " +
      "or just tell me what you’re stuck on."
    );
  }

  async function ask(q) {
    q = (q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    history.push({ role: "user", content: q });
    var thinking = addMsg("Thinking…", "bot");
    setBusy(true);
    try {
      var reply;
      try {
        reply = await callPuter(q);
      } catch (e1) {
        // second try without specifying model
        try {
          if (typeof puter !== "undefined" && puter.ai && puter.ai.chat) {
            var extra = retrieveSnippets(q);
            var prompt2 = SYSTEM + (extra ? "\n\nRelevant course notes:\n" + extra : "") + "\n\nUser: " + q;
            var res2 = await puter.ai.chat(prompt2);
            reply = typeof res2 === "string" ? res2 : (res2 && res2.message && res2.message.content) || String(res2);
          } else {
            throw e1;
          }
        } catch (e2) {
          reply = localReply(q);
        }
      }
      reply = String(reply || "").trim() || localReply(q);
      thinking.textContent = reply;
      history.push({ role: "assistant", content: reply });
    } catch (err) {
      thinking.textContent = localReply(q);
    }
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
    "Hi! I’m your Open Astrophysics Lab helper. Say hello, ask a general science question, or ask about our courses — I’ll use the real course material when the topic is about what we teach.",
    "bot"
  );
})();
