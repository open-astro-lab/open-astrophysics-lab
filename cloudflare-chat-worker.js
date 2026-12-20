/**
 * OPTIONAL upgrade — deploy once on Cloudflare Workers (free).
 * 1. Create worker, paste this file
 * 2. Settings → Variables → add secret GEMINI_API_KEY (free from https://aistudio.google.com/apikey)
 * 3. Set window.OAL_CHAT_PROXY in config.js to your worker URL
 *
 * Visitors never see or paste a key.
 */
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }
    if (request.method !== "POST") {
      return new Response("POST only", { status: 405 });
    }
    try {
      const body = await request.json();
      const message = String(body.message || "").slice(0, 2000);
      const notes = String(body.notes || "").slice(0, 4000);
      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
      const system =
        "You are a friendly ChatGPT-like assistant for Open Astrophysics Lab. " +
        "Answer general questions naturally. For course topics, use the notes and explain in your own words.\n" +
        "Notes:\n" + notes;

      const contents = history.map((h) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: String(h.text || "").slice(0, 1500) }]
      }));
      contents.push({ role: "user", parts: [{ text: system + "\n\nUser: " + message }] });

      const url =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
        encodeURIComponent(env.GEMINI_API_KEY);
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: { temperature: 0.75, maxOutputTokens: 700 }
        })
      });
      const data = await r.json();
      const text =
        data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ||
        data.error?.message ||
        "Sorry, I could not answer right now.";
      return new Response(JSON.stringify({ text }), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    } catch (e) {
      return new Response(JSON.stringify({ text: "Error: " + String(e.message || e) }), {
        status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }
  }
};
