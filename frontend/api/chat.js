/**
 * Vercel serverless function: POST /api/chat
 * Uses Google Gemini (free tier). Set GEMINI_API_KEY in Vercel Environment Variables.
 */
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "Server misconfiguration: GEMINI_API_KEY not set. Add it in Vercel → Project → Settings → Environment Variables.",
    });
  }

  try {
    const { message, history = [], systemPrompt } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Body must include a string 'message'." });
    }

    const contents = [];
    for (const h of history) {
      const role = h.role === "assistant" ? "model" : "user";
      contents.push({ role, parts: [{ text: h.content || h.text || "" }] });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const payload = {
      contents,
      systemInstruction: systemPrompt
        ? { parts: [{ text: systemPrompt }] }
        : undefined,
      generationConfig: {
        maxOutputTokens: 512,
        temperature: 0.7,
      },
    };

    const geminiRes = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error:", geminiRes.status, errText);
      return res.status(502).json({
        error: "AI service error. Check GEMINI_API_KEY and quota.",
      });
    }

    const data = await geminiRes.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "";

    return res.status(200).json({ reply: text, text });
  } catch (err) {
    console.error("Chat API error:", err);
    return res.status(500).json({
      error: err.message || "Internal server error",
    });
  }
}
