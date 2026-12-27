// All inference runs inside the local Vosk worker. No remote speech API.
let model,
  loader,
  recording,
  audio,
  playToken = 0;
const errorMessage =
  "Couldn’t load speech recognition. Reload on localhost or type below.";
export function warmup() {
  if (!loader)
    loader = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "asr/vosk.js";
      script.onerror = () => resolve(false);
      script.onload = async () => {
        try {
          model = await window.Vosk.createModel("asr/small.tar.gz", -1);
          resolve(true);
        } catch {
          resolve(false);
        }
      };
      document.head.appendChild(script);
    });
  return loader;
}
export function quiet() {
  playToken++;
  audio?.pause();
  window.speechSynthesis?.cancel();
}
export async function say(reply, done) {
  quiet();
  const ticket = playToken;
  const finish = (err = "") => {
    if (ticket === playToken) done(err);
  };
  const fallback = () => {
    if (ticket !== playToken) return;
    const fail = () => finish("Voice unavailable. The reply is shown above.");
    const backup = () => {
      if (ticket !== playToken) return;
      if (reply.backup === undefined) return fail();
      say({ id: reply.backup, text: reply.text }, done);
    };
    if (!window.speechSynthesis) return backup();
    const line = new SpeechSynthesisUtterance(reply.text);
    const voice = speechSynthesis
      .getVoices()
      .filter((v) => v.localService && /^en/i.test(v.lang))
      .sort(
        (a, b) =>
          Number(/female|zira|samantha|serena|karen/i.test(b.name)) -
          Number(/female|zira|samantha|serena|karen/i.test(a.name)),
      )[0];
    if (!voice) return backup();
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = 0.94;
    line.onend = () => finish();
    line.onerror = backup;
    speechSynthesis.speak(line);
  };
  if (reply.id === null) return fallback();
  if (!audio) audio = new Audio();
  audio.onended = () => finish();
  audio.src = "voice/" + reply.id + ".mp3";
  try {
    await audio.play();
  } catch {
    fallback();
  }
}

function closeMic(r) {
  clearTimeout(r.limit);
  clearTimeout(r.pause);
  r.mic?.getTracks().forEach((track) => track.stop());
  r.source?.disconnect();
  r.node?.disconnect();
  if (r.ctx && r.ctx.state !== "closed") r.ctx.close().catch(() => {});
}
export function cancelMic() {
  const r = recording;
  if (!r) return;
  recording = null;
  clearTimeout(r.fail);
  closeMic(r);
  r.decoder?.remove();
}
export function finishMic() {
  const r = recording;
  if (!r?.decoder || r.finishing) return;
  r.finishing = true;
  closeMic(r);
  r.progress("Processing…", r.full);
  // Pad the short tail still held by the audio worklet on manual stop.
  r.decoder.acceptWaveformFloat(new Float32Array(2400), 16000);
  r.decoder.retrieveFinalResult();
  r.fail = setTimeout(r.complete, 2400);
}
export async function listen(progress, done) {
  cancelMic();
  const r = (recording = { progress, full: "", lastLoud: 0 });
  const error = (msg) => {
    if (r === recording) {
      cancelMic();
      done("", msg);
    }
  };
  const complete = (r.complete = () => {
    if (r !== recording) return;
    cancelMic();
    done(r.full, r.full ? "" : "I didn’t catch that. Try again or type below.");
  });
  try {
    if (!navigator.mediaDevices?.getUserMedia)
      return error("Open on localhost or HTTPS to enable the microphone.");
    progress("Opening microphone…", "");
    r.ctx = new AudioContext({ sampleRate: 16000 });
    await r.ctx.resume();
    if (recording !== r) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
      video: false,
    });
    if (recording !== r) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    r.mic = stream;
    if (!model) progress("Loading local speech model…", "");
    r.fail = setTimeout(() => error(errorMessage), 30000);
    if (!(await warmup())) return error(errorMessage);
    if (recording !== r) return;
    await r.ctx.audioWorklet.addModule("capture.js");
    if (recording !== r) return;
    clearTimeout(r.fail);
    r.decoder = new model.KaldiRecognizer(16000);
    r.decoder.on("partialresult", (e) => {
      if (recording === r && !r.finishing)
        progress(
          "Listening… Tap to finish",
          [r.full, e.result.partial].filter(Boolean).join(" "),
        );
    });
    r.decoder.on("result", (e) => {
      if (recording !== r) return;
      r.full = [r.full, e.result.text].filter(Boolean).join(" ").trim();
      if (r.finishing) {
        clearTimeout(r.fail);
        r.fail = setTimeout(complete, 130);
        return;
      }
      if (!r.full) return;
      progress("Listening… Tap to finish", r.full);
      // A short pause within a sentence is not necessarily the end of the turn.
      clearTimeout(r.pause);
      r.pause = setTimeout(() => {
        if (recording === r && performance.now() - r.lastLoud > 730)
          finishMic();
      }, 620);
    });
    r.decoder.on("error", () =>
      error("Speech recognition stopped. Please try again."),
    );
    r.source = r.ctx.createMediaStreamSource(r.mic);
    r.node = new AudioWorkletNode(r.ctx, "capture");
    r.node.port.onmessage = ({ data }) => {
      if (recording !== r || r.finishing) return;
      let power = 0;
      for (const value of data) power += value * value;
      if (power / data.length > 0.00014) r.lastLoud = performance.now();
      r.decoder.acceptWaveformFloat(data, 16000);
    };
    r.source.connect(r.node).connect(r.ctx.destination);
    progress("Listening… Tap to finish", "");
    r.limit = setTimeout(() => {
      if (recording === r) finishMic();
    }, 22000);
  } catch (e) {
    error(
      e.name === "NotAllowedError"
        ? "Microphone blocked. Allow access or type below."
        : "Couldn’t open the microphone. Check your device or type below.",
    );
  }
}
// Read-only status used by the optional browser smoke test.
export function playbackActive() {
  return Boolean(
    audio && !audio.paused && audio.currentTime > 0 && !audio.error,
  );
}
