import { get, put } from "@vercel/blob";

const STATE_PATH = "jarvis-rebirth-map/state.json";
const MAX_BYTES = 120_000;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Vary", "Cookie");

  try {
    if (req.method === "GET") {
      const blob = await get(STATE_PATH, { access: "private" });
      if (!blob) return res.status(200).json({ state: null });
      const raw = await new Response(blob.stream).text();
      return res.status(200).json({ state: JSON.parse(raw) });
    }

    if (req.method === "POST") {
      const state = req.body;
      if (!state || typeof state !== "object" || Array.isArray(state)) {
        return res.status(400).json({ error: "Ungültiger Projektstand." });
      }
      const raw = JSON.stringify(state);
      if (Buffer.byteLength(raw, "utf8") > MAX_BYTES) {
        return res.status(413).json({ error: "Der Projektstand ist zu gross." });
      }
      if (!state.checked || typeof state.checked !== "object" ||
          !state.notes || typeof state.notes !== "object" ||
          typeof state.updatedAt !== "number") {
        return res.status(400).json({ error: "Der Projektstand hat ein ungültiges Format." });
      }
      await put(STATE_PATH, raw, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json; charset=utf-8"
      });
      return res.status(200).json({ ok: true, updatedAt: state.updatedAt });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Methode nicht erlaubt." });
  } catch (error) {
    console.error("Roadmap state error:", error?.message || "unknown");
    return res.status(500).json({ error: "Speicher momentan nicht erreichbar." });
  }
}