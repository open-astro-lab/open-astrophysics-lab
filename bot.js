(function () {
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var suggestions = document.getElementById("chat-suggestions");
  if (!log || !form) return;

  // Hide optional key row if present — not required anymore
  var keyRow = document.querySelector(".key-row");
  if (keyRow) keyRow.style.display = "none";
  var disc = document.querySelector(".chat-disclaimer");
  if (disc) {
    disc.innerHTML =
      "Works in your browser using Open Astrophysics Lab course materials on GitHub. " +
      "For enrollment help: <a href=\"mailto:kripitasrivat@gmail.com\">kripitasrivat@gmail.com</a>.";
  }

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9+\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Curated natural answers from course knowledge (always works offline)
  var FAQS = [
    {
      keys: ["hi", "hello", "hey", "hii", "yo", "good morning", "good evening", "good afternoon"],
      exact: true,
      a: "Hi! I'm the Open Astrophysics Lab helper. You can say hello, ask general science questions, or ask about our free courses — AI for Astronomy and Introduction to Spectroscopy. What would you like to know?"
    },
    {
      keys: ["how are you", "how r you", "how's it going", "whats up", "what is up"],
      a: "I'm doing well and ready to help. Ask me about our courses, certificates, HR diagrams, spectra, or AI in astronomy — or anything else on your mind."
    },
    {
      keys: ["thank", "thanks", "thx", "thank you"],
      a: "You're welcome! Come back anytime if another question comes up."
    },
    {
      keys: ["who are you", "what are you", "your name"],
      a: "I'm the AI Help Bot for Open Astrophysics Lab. I answer normal chat and questions about our free courses using the real material we teach on GitHub."
    },
    {
      keys: ["enroll", "enrol", "sign up", "register", "join course", "how to join"],
      a: "Enrollment is free. Use this form for both courses: https://tally.so/r/xX75PJ\n\nAfter you enroll, check your inbox for syllabus and materials. Study at your own pace on the course websites."
    },
    {
      keys: ["certificate", "graduation", "diploma", "completion"],
      a: "Both courses offer a free certificate of completion.\n\n1) Finish the modules and project/lab work\n2) Submit the graduation form: https://tally.so/r/PdVor1\n3) Certificates are reviewed and sent by email (not automatic)\n\nQuestions: kripitasrivat@gmail.com"
    },
    {
      keys: ["what courses", "which courses", "list courses", "your courses", "free courses"],
      a: "We currently offer two free courses:\n\n1) AI for Astronomy — what AI/ML is, how it's used in astronomy, and a hands-on image classifier project (Teachable Machine)\n   Site: https://open-astro-lab.github.io/AI-for-astronomy/\n\n2) Introduction to Spectroscopy / Open Astrophysics Learning — stars, HR diagrams, spectra, and a Python lab\n   Site: https://open-astro-lab.github.io/open-astrophysics-learning/\n\nEnroll: https://tally.so/r/xX75PJ"
    },
    {
      keys: ["ai for astronomy", "ai course", "astronomy ai course"],
      a: "AI for Astronomy is a free beginner course from Open Astrophysics Lab.\n\nPath:\n• Module 1 — What is AI? (ML ideas in plain language)\n• Module 2 — AI in astronomy (galaxies, exoplanets, transients, surveys)\n• Module 3 — Build a simple astronomy image classifier with Teachable Machine\n\nNo advanced math required. Enroll: https://tally.so/r/xX75PJ\nCourse site: https://open-astro-lab.github.io/AI-for-astronomy/"
    },
    {
      keys: ["what is ai", "whats ai", "machine learning", "what is ml", "neural network", "deep learning"],
      a: "In our AI for Astronomy Module 1, AI means systems that find patterns in data and improve with examples — not magic.\n\nMachine learning is the common approach: you show many examples (training data), the model learns patterns, then you test it on new data.\n\nAstronomy needs this because modern surveys produce far more images and signals than humans can label by hand. Module 1 explains the ideas first; later modules connect them to real sky data and a hands-on project."
    },
    {
      keys: ["module 1"],
      a: "Module 1 depends on the course:\n\n• AI for Astronomy Module 1 — foundations of AI/ML in plain language (why astronomy needs automated pattern recognition).\n• Spectroscopy course Module 1 — foundations & data: stars, properties, and thinking with data / HR context.\n\nTell me which course you mean if you want a deeper walkthrough."
    },
    {
      keys: ["module 2", "ai in astronomy", "where is ai used"],
      a: "In AI for Astronomy Module 2 we look at real research-style uses of AI: classifying galaxies, finding exoplanet signals, spotting transients, and handling huge survey datasets.\n\nThe idea is the same workflow: collect data → organize examples → train → test → improve. Module 3 then lets you try a small version of that workflow yourself."
    },
    {
      keys: ["module 3", "teachable machine", "image classifier", "project"],
      a: "AI for Astronomy Module 3 is the hands-on project: you train a simple astronomy image classifier with Teachable Machine (collect images, label categories, train, test, improve).\n\nThat mirrors how many real systems are built. When you finish, request your certificate: https://tally.so/r/PdVor1"
    },
    {
      keys: ["spectroscopy", "spectrum", "spectra", "absorption", "emission"],
      a: "Spectroscopy studies light spread by wavelength. In our Open Astrophysics Learning course, Module 3 focuses on spectra: absorption and emission features, composition clues, and Doppler shifts.\n\nTogether with HR diagram ideas (Modules 1–2) and the Python lab, you learn how astronomers connect observations to physical properties of stars.\n\nCourse: https://open-astro-lab.github.io/open-astrophysics-learning/"
    },
    {
      keys: ["hr diagram", "h r diagram", "hertzsprung", "russell", "main sequence"],
      a: "An H–R (Hertzsprung–Russell) diagram plots stars by temperature/color versus luminosity/brightness.\n\nIn our spectroscopy / stellar course, you learn why that diagram is central: stars fall into regions (like the main sequence), which helps classification and physical understanding. The lab uses Python and real-style data to practice these ideas.\n\nCourse site: https://open-astro-lab.github.io/open-astrophysics-learning/"
    },
    {
      keys: ["lab", "colab", "notebook", "python", "dataset"],
      a: "The spectroscopy course has lab materials: a Google Colab notebook, a dataset, and a walkthrough video. Open the lab page on the course site, save your own Colab copy, then work through the notebook with the dataset.\n\nLab section: https://open-astro-lab.github.io/open-astrophysics-learning/\nWhen finished, graduation form: https://tally.so/r/PdVor1"
    },
    {
      keys: ["cost", "price", "fee", "paid", "money"],
      a: "All Open Astrophysics Lab courses here are free — enrollment, learning, and the completion certificate process. Enroll: https://tally.so/r/xX75PJ"
    },
    {
      keys: ["contact", "email", "instagram"],
      a: "Email: kripitasrivat@gmail.com\nInstagram: https://www.instagram.com/kripitatheastronomer\nEnroll form: https://tally.so/r/xX75PJ"
    }
  ];

  function retrieve(query) {
    var kb = window.COURSE_KB || [];
    var q = norm(query);
    var words = q.split(" ").filter(function (w) { return w.length > 2; });
    var best = null;
    var bestScore = 0;
    for (var i = 0; i < kb.length; i++) {
      var item = kb[i];
      var hay = norm(item.title + " " + (item.keywords || []).join(" ") + " " + item.text);
      var s = 0;
      for (var j = 0; j < words.length; j++) {
        if (hay.indexOf(words[j]) !== -1) s += 1;
      }
      if (s > bestScore) {
        bestScore = s;
        best = item;
      }
    }
    if (!best || bestScore < 2) return null;
    var body = String(best.text).replace(/\s+/g, " ").trim();
    // Natural short answer from chunk
    var sentences = body.split(/(?<=\.)\s+/).filter(function (x) { return x.length > 40; }).slice(0, 3);
    if (!sentences.length) sentences = [body.slice(0, 400)];
    return (
      "From our " + best.course + " materials (" + best.title + "):\n\n" +
      sentences.join(" ") +
      "\n\nIf you want, ask a follow-up about a specific module, the project, or enrollment."
    );
  }

  function answer(query) {
    var q = norm(query);
    if (!q) return "Type a question and I’ll help.";

    // exact short greetings
    for (var i = 0; i < FAQS.length; i++) {
      var f = FAQS[i];
      if (f.exact) {
        for (var k = 0; k < f.keys.length; k++) {
          if (q === f.keys[k] || q.indexOf(f.keys[k]) === 0 && q.length < f.keys[k].length + 8) {
            return f.a;
          }
        }
      }
    }
    // keyword faqs
    for (var i2 = 0; i2 < FAQS.length; i2++) {
      var f2 = FAQS[i2];
      if (f2.exact) continue;
      for (var k2 = 0; k2 < f2.keys.length; k2++) {
        if (q.indexOf(f2.keys[k2]) !== -1) return f2.a;
      }
    }

    var fromCourse = retrieve(query);
    if (fromCourse) return fromCourse;

    return (
      "I’m not sure I caught that. You can ask about:\n" +
      "• Saying hi / general help\n" +
      "• Enrolling or certificates\n" +
      "• AI for Astronomy (modules & project)\n" +
      "• Spectroscopy, HR diagrams, lab/Python\n\n" +
      "Or open the courses:\n" +
      "https://open-astro-lab.github.io/AI-for-astronomy/\n" +
      "https://open-astro-lab.github.io/open-astrophysics-learning/"
    );
  }

  function ask(q) {
    q = String(q || "").trim();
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
      if (e.target.classList.contains("chip")) ask(e.target.getAttribute("data-q"));
    });
  }

  addMsg(
    "Hi! Ask me anything — hi, enrollment, certificates, AI for Astronomy, spectroscopy, HR diagrams, or the hands-on projects. I answer using Open Astrophysics Lab course info.",
    "bot"
  );
})();
