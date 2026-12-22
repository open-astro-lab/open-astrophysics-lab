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
    q = String(q || "").toLowerCase().trim();
    q = q.replace(/[’']/g, "'");
    q = q.replace(/\bhru\b/g, "how are you");
    q = q.replace(/\bhw\b/g, "how");
    q = q.replace(/\br\b/g, "are");
    q = q.replace(/\bu\b/g, "you");
    q = q.replace(/\bur\b/g, "your");
    q = q.replace(/\bw\b/g, "what");
    q = q.replace(/\bcud\b/g, "could");
    q = q.replace(/\bwud\b/g, "would");
    q = q.replace(/\bplz\b/g, "please");
    q = q.replace(/\bthx\b/g, "thanks");
    q = q.replace(/\btho\b/g, "though");
    q = q.replace(/\bn\b/g, "and");
    q = q.replace(/\s+/g, " ").trim();
    return q;
  }

  function isSmallTalk(raw) {
    var q = expandSlang(raw);
    if (/^(hi|hii+|hello|helo|hell+o*|hell|hey|yo|sup|hola)(\s|$|!|\.)/.test(q)) return "greet";
    if (/how are you|how's it going|whats up|what's up|how do you do/.test(q)) return "howareyou";
    if (/^(thanks|thank you|ty)(\s|$|!|\.)/.test(q)) return "thanks";
    if (/who are you|what are you|your name/.test(q)) return "who";
    if (/^(ok|okay|cool|nice|great|lol|haha|yes|yeah|yep|no|nope)(\s|$|!|\.)/.test(q)) return "ack";
    return null;
  }

  function smallTalkReply(kind) {
    if (kind === "greet") {
      return "Hi! Ask me anything — slang is fine. I can chat generally or help with Open Astrophysics Lab courses (AI for Astronomy, Spectroscopy / HR diagrams).";
    }
    if (kind === "howareyou") {
      return "I'm doing well, thanks! How about you? I can help with course doubts or random questions too.";
    }
    if (kind === "thanks") return "You're welcome!";
    if (kind === "who") {
      return "I'm the free assistant on the Open Astrophysics Lab site. No login. I answer everyday questions and course questions from our materials.";
    }
    return "Got it. What do you want to know next?";
  }

  function bestCourseBits(query) {
    var kb = window.COURSE_KB || [];
    var q = expandSlang(query);
    // boost single-topic aliases
    var aliases = {
      ai: "what is ai machine learning",
      ml: "machine learning",
      "artificial intelligence": "what is ai",
      spectrum: "spectroscopy spectrum",
      spectra: "spectroscopy",
      spectroscopy: "spectroscopy spectrum",
      hr: "hr diagram",
      "hr diagram": "hr diagram luminosity temperature",
      enroll: "enroll certificate",
      certificate: "certificate graduation"
    };
    var search = q;
    Object.keys(aliases).forEach(function (k) {
      if (q === k || q.indexOf(k) !== -1) search += " " + aliases[k];
    });
    var words = search.split(/[^a-z0-9+]+/).filter(function (w) { return w.length > 1; });
    var scored = kb
      .map(function (item) {
        var hay = (item.title + " " + (item.keywords || []).join(" ") + " " + item.text).toLowerCase();
        var s = 0;
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) !== -1) s += words[i].length > 3 ? 3 : 1;
        }
        return { item: item, s: s };
      })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 2).map(function (x) {
      return {
        title: x.item.title,
        course: x.item.course,
        text: String(x.item.text).replace(/\s+/g, " ").trim()
      };
    });
  }

  function naturalFromCourse(query) {
    var bits = bestCourseBits(query);
    var q = expandSlang(query);

    // High-signal short answers for common course topics
    if (/^(ai|ml|artificial intelligence|what is ai|whats ai|what's ai)\b/.test(q) || q === "ai") {
      return (
        "AI (artificial intelligence), in our AI for Astronomy course, means computer systems that learn patterns from data instead of following only fixed rules. " +
        "Machine learning is the usual method: train on many examples, then make predictions on new data. " +
        "Astronomy uses this because surveys produce more images and signals than people can label by hand — galaxies, transients, exoplanet clues, and more. " +
        "In the course: Module 1 builds the idea, Module 2 shows research uses, Module 3 is a hands-on image classifier with Teachable Machine.\n" +
        "Course: https://open-astro-lab.github.io/AI-for-astronomy/"
      );
    }
    if (/enroll|sign up|register/.test(q)) {
      return "You can enroll free here (same form for both courses): https://tally.so/r/xX75PJ\nAfter you finish, certificate form: https://tally.so/r/PdVor1";
    }
    if (/certificate|graduation/.test(q)) {
      return "Certificates are free. Finish the modules/project, submit https://tally.so/r/PdVor1, and we email the certificate after review (not automatic).";
    }
    if (/hr diagram|hertzsprung|main sequence/.test(q)) {
      return (
        "An H–R diagram plots stars by temperature/color against luminosity. " +
        "It helps classify stars (for example the main sequence) and is a core idea in our spectroscopy / stellar course, practiced with data and Python in the lab.\n" +
        "https://open-astro-lab.github.io/open-astrophysics-learning/"
      );
    }
    if (/spectroscop|spectrum|spectra/.test(q)) {
      return (
        "Spectroscopy studies light sorted by wavelength. Features in a spectrum can reveal composition and motion (Doppler shifts). " +
        "Our free course ties this to stellar ideas and an HR-diagram / Python lab.\n" +
        "https://open-astro-lab.github.io/open-astrophysics-learning/"
      );
    }

    if (!bits.length) return null;
    var t = bits[0].text;
    // pick 2 readable sentences
    var sentences = t.split(/(?<=\.)\s+/).filter(function (s) {
      return s.length > 40 && !/^\|/.test(s) && !/^---/.test(s) && s.indexOf("Start Module") === -1;
    }).slice(0, 2);
    if (!sentences.length) {
      sentences = [t.slice(0, 320)];
    }
    return (
      sentences.join(" ") +
      "\n\n(From " + bits[0].course + " — " + bits[0].title + ".) Ask if you want a simpler version or the next module."
    );
  }

  async function callPollinations(query) {
    var q = expandSlang(query);
    var bits = bestCourseBits(query);
    var hint = "";
    if (bits.length) {
      hint = bits[0].text.replace(/\s+/g, " ").slice(0, 180);
    }
    // VERY short prompt — long prompts fail on free tier
    var prompt =
      "Friendly tutor for Open Astrophysics Lab. Answer in 2-4 natural sentences. Slang is ok.\n" +
      (hint ? "Hint from course: " + hint + "\n" : "") +
      "Student: " + q + "\nTutor:";
    if (prompt.length > 500) prompt = prompt.slice(0, 500);

    var url = "https://text.pollinations.ai/" + encodeURIComponent(prompt);
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 12000);
    try {
      var res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      var text = await res.text();
      if (!res.ok) throw new Error(String(res.status));
      if (/free limit reached|payment required|402/i.test(text)) throw new Error("limit");
      text = (text || "").trim();
      if (text.length < 3) throw new Error("empty");
      if (/^Friendly tutor|^Student:|^Tutor:/i.test(text)) throw new Error("echo");
      return text;
    } catch (e) {
      clearTimeout(timer);
      throw e;
    }
  }

  async function callProxy(query) {
    var proxy = (window.OAL_CHAT_PROXY || "").trim();
    if (!proxy) throw new Error("no-proxy");
    var bits = bestCourseBits(query);
    var notes = bits
      .map(function (b) { return b.course + " / " + b.title + ": " + b.text.slice(0, 500); })
      .join("\n");
    var res = await fetch(proxy, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: query, notes: notes, history: history.slice(-6) })
    });
    var data = await res.json();
    if (!data.text) throw new Error("proxy");
    return String(data.text).trim();
  }

  function offlineReply(query) {
    var kind = isSmallTalk(query);
    if (kind) return smallTalkReply(kind);
    var course = naturalFromCourse(query);
    if (course) return course;
    return (
      "I can chat about general topics and our free courses. Try: what is AI, HR diagram, spectroscopy, how to enroll, or a module question.\n" +
      "Enroll: https://tally.so/r/xX75PJ"
    );
  }

  async function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    addMsg(q, "user");
    history.push({ role: "user", text: q });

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
    // Prefer owner proxy if configured
    try { reply = await callProxy(q); } catch (e0) { reply = null; }
    // Free generative short-prompt API
    if (!reply) {
      try { reply = await callPollinations(q); } catch (e1) { reply = null; }
    }
    // Course-grounded natural offline (not a raw dump)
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
    "Hi! Slang is fine (like \"how r u\"). Ask general questions or course topics — AI, spectra, HR diagrams, enrollment, modules.",
    "bot"
  );
})();
