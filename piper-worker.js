import * as tts from "https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web/+esm";

let queue = Promise.resolve();

self.postMessage({ type: "ready" });

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "predict" || !data.id || !data.text || !data.voiceId) return;

  queue = queue.then(async () => {
    try {
      const audio = await tts.predict({ text: data.text, voiceId: data.voiceId });
      self.postMessage({ type: "result", id: data.id, audio });
    } catch (error) {
      self.postMessage({
        type: "error",
        id: data.id,
        message: error && error.message ? error.message : String(error)
      });
    }
  });
});
