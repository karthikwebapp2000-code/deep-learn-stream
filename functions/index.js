const functions = require("firebase-functions");

exports.api = functions.https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "content-type");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const path = (req.path || "/").replace(/\/$/, "");
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "LOVABLE_API_KEY is not configured." });

    if (path === "/ai-chat") {
      const { messages, model = "google/gemini-2.5-flash" } = req.body || {};
      if (!Array.isArray(messages)) return res.status(400).json({ error: "Messages are required." });
      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, messages: [{ role: "system", content: "You are a helpful AI assistant. Provide clear, accurate, and helpful responses." }, ...messages], stream: true }) });
      if (!upstream.ok) return res.status(upstream.status === 429 ? 429 : upstream.status === 402 ? 402 : 500).json({ error: "AI service error" });
      res.status(200).set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
      if (!upstream.body) return res.end();
      for await (const chunk of upstream.body) res.write(chunk);
      return res.end();
    }

    if (path === "/generate-image") {
      const { prompt } = req.body || {};
      if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "Prompt is required." });
      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: "google/gemini-2.5-flash-image", messages: [{ role: "user", content: prompt.trim() }], modalities: ["image", "text"] }) });
      if (!upstream.ok) return res.status(500).json({ error: "AI service error" });
      const data = await upstream.json();
      const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!imageUrl) return res.status(500).json({ error: "No image generated" });
      return res.json({ imageUrl });
    }

    if (path === "/edit-image") {
      const { prompt, imageUrl } = req.body || {};
      if (!prompt || !imageUrl) return res.status(400).json({ error: "Prompt and image URL are required." });
      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: "google/gemini-2.5-flash-image", messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: imageUrl } }] }], modalities: ["image", "text"] }) });
      if (!upstream.ok) return res.status(500).json({ error: "AI service error" });
      const data = await upstream.json();
      const editedImageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (!editedImageUrl) return res.status(500).json({ error: "No edited image generated" });
      return res.json({ imageUrl: editedImageUrl });
    }

    return res.status(404).json({ error: "Unknown API route" });
  } catch (error) {
    console.error("Firebase API error:", error);
    return res.status(500).json({ error: "The request could not be completed" });
  }
});
