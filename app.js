import { Conversation } from "./scenario.js";
import { lines } from "./lines.js";
import { say, quiet, warmup, cancelMic, finishMic, listen } from "./speech.js";
import { icon } from "./icons.js";

const $ = (id) => document.getElementById(id),
  all = (q) => document.querySelectorAll(q);
const input = document.querySelector("input"),
  form = document.querySelector("form");
const opening = { id: 0, text: lines[0] };
let session = new Conversation(),
  enabled = true,
  speaking = false,
  recording = false,
  view = "now";
const latest = () => session.turns.at(-1)?.reply || opening;
const stopMessage = { id: 37, text: lines[37] };
for (const node of all("[data-icon]")) node.innerHTML = icon(node.dataset.icon);
for (const wave of all(".wave")) {
  const values = [
    3, 5, 8, 5, 10, 7, 14, 10, 6, 14, 22, 12, 17, 26, 14, 8, 21, 34, 22, 15, 24,
    39, 29, 14, 22, 12, 7,
  ];
  values.forEach((h, i) => {
    const bar = document.createElement("em");
    bar.style.cssText =
      "--h:" +
      h +
      "px;--a:" +
      (0.27 + i * 0.027) +
      ";--d:-" +
      ((i * 3.717) % 1).toFixed(2) +
      "s";
    wave.append(bar);
  });
}
function voice(enabledNow) {
  enabled = enabledNow;
  $("voice").setAttribute("aria-pressed", enabled);
  $("voice").innerHTML =
    "<i>" +
    icon(enabled ? "sound" : "mute") +
    "</i><span>Voice " +
    (enabled ? "on" : "off") +
    "</span>";
  if (!enabled) stopVoice();
}
function speakingUI(flag) {
  speaking = flag;
  $("now").classList.toggle("speaking", flag);
  $("play").innerHTML =
    "<i>" +
    icon(flag ? "stop" : "play") +
    "</i>" +
    (flag ? "Stop voice" : "Play voice");
}
function stopVoice() {
  quiet();
  speakingUI(false);
}
function play(reply) {
  if (!enabled) voice(true);
  stopVoice();
  speakingUI(true);
  say(reply, (err) => {
    speakingUI(false);
    if (err) $("notice").textContent = err;
  });
}
function recordingUI(flag) {
  recording = flag;
  $("now").classList.toggle("listening", flag);
  $("mic").classList.toggle("record", flag);
  $("mic").innerHTML = icon(flag ? "stop" : "mic");
  $("mic").setAttribute(
    "aria-label",
    flag ? "Finish speaking" : "Tap to speak",
  );
  $("caption").textContent = "Tap to speak";
  $("cancel").hidden = !flag;
  form.hidden = flag;
  $("play").disabled = flag;
  $("edit").disabled = flag;
  $("notice").textContent = "";
}
function stop() {
  cancelMic();
  stopVoice();
  recordingUI(false);
}
function screen(id) {
  stop();
  for (const area of all("main > *")) area.hidden = area.id !== id;
  $("end").hidden = id !== "practice";
  $("support").hidden = ["safety", "closed"].includes(id) || session.stopped;
  $("voice").hidden = id === "closed";
  if (id !== "practice")
    $(id).querySelector("h2").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function render() {
  const last = session.turns.at(-1);
  $("quote").textContent = latest().text;
  $("previous").hidden = !last;
  $("previous").querySelector("span").textContent = last?.input || "";
  $("previous").title = last?.input || "";
}
function transcript() {
  const box = $("log").querySelector(".scroll");
  box.replaceChildren();
  function entry(reply, index) {
    const student = typeof reply === "string";
    const item = document.createElement("div");
    item.className = student ? "entry student" : "entry";
    item.innerHTML =
      "<div><small>" +
      (student ? "You" : "Margaret") +
      '</small><button title="' +
      (student ? "Retry from here" : "Play reply") +
      '">' +
      icon(student ? "undo" : "play") +
      "</button></div><p></p>";
    item.querySelector("p").textContent = student ? reply : reply.text;
    item.querySelector("button").onclick = () =>
      student ? retry(index, true) : play(reply);
    box.append(item);
  }
  entry(opening);
  session.turns.forEach((t, i) => {
    entry(t.input, i);
    entry(t.reply);
  });
  box.scrollTop = box.scrollHeight;
}
function tab(id) {
  stop();
  view = id;
  for (const button of all("nav button")) {
    const active = button.dataset.view === id;
    button.setAttribute("aria-pressed", active);
    $(button.dataset.view).hidden = !active;
  }
  if (id === "log") transcript();
  if (id === "now") render();
}
function retry(i, edit = false) {
  if (session.stopped) return;
  const raw = session.turns[i]?.input;
  if (!raw) return;
  if (
    edit &&
    i < session.turns.length - 1 &&
    !confirm(
      "Retry this turn? This will discard the responses that followed it.",
    )
  )
    return;
  session.rewind(i);
  screen("practice");
  tab("now");
  input.value = edit ? raw : "";
  if (edit) {
    input.focus();
    input.select();
  } else $("notice").textContent = "Rewound. Try a different response.";
}
function support() {
  session.stopped = true;
  input.value = "";
  screen("safety");
  if (enabled) play(stopMessage);
}
function submit(raw) {
  if (!raw.trim() || session.stopped) return;
  stop();
  input.value = "";
  const reply = session.send(raw);
  if (session.stopped) return support();
  render();
  if (reply && enabled) play(reply);
}
function review() {
  screen("review");
  const a = session.turns,
    m = session.memory;
  $("outcome").textContent = !a.length
    ? "No practice turns yet. These prompts can help you get started."
    : m.boundary
      ? "Margaret asked for space. Give her time before trying again."
      : m.wash
        ? "Margaret chose a washcloth and wants to use it herself."
        : m.plan
          ? "Margaret agreed to another conversation " + m.plan + "."
          : "Margaret declined the shower. Respecting that decision is part of good care.";
  $("cards").replaceChildren();
  const feedback = session.review();
  feedback.forEach(({ topic, body, turn }, i) => {
    const card = document.createElement("section");
    card.innerHTML =
      '<div class="medal">' +
      icon(["bubble", "shield", "heart"][i]) +
      "</div><h3>" +
      topic +
      "</h3><p></p>";
    card.querySelector("p").textContent = body;
    if (turn >= 0) {
      const q = document.createElement("q"),
        text = a[turn].input;
      q.textContent = text.length > 100 ? text.slice(0, 97) + "…" : text;
      card.append(q);
    }
    $("cards").append(card);
  });
  const mistake = a.findIndex((t) => t.flags.pressure || t.flags.repeated);
  const index = mistake >= 0 ? mistake : a.length - 1;
  $("redo").hidden = session.stopped || !a.length;
  $("redo").querySelector("p").textContent =
    mistake >= 0
      ? "Turn " + (index + 1) + " · “What would feel comfortable for you?”"
      : "Try the last turn again with a different choice.";
  $("rewind").onclick = () => retry(index);
}
function reset() {
  stop();
  session = new Conversation();
  input.value = "";
  render();
  $("log").querySelector(".scroll").replaceChildren();
  $("cards").replaceChildren();
  $("outcome").textContent = "";
  $("rewind").onclick = null;
}
$("voice").onclick = () => voice(!enabled);
$("play").onclick = () => (speaking ? stopVoice() : play(latest()));
$("support").onclick = support;
$("edit").onclick = () => retry(session.turns.length - 1, true);
$("end").onclick = review;
$("later").onclick = review;
$("clear").onclick = () => {
  reset();
  screen("closed");
};
for (const button of all(".reset"))
  button.onclick = () => {
    reset();
    screen("practice");
    tab("now");
    $("play").focus();
  };
for (const button of all("nav button"))
  button.onclick = () => tab(button.dataset.view);
for (const button of all(".back")) button.onclick = () => tab("now");
form.onsubmit = (e) => {
  e.preventDefault();
  submit(input.value);
};
$("cancel").onclick = stop;
$("mic").onclick = () => {
  if (recording) return finishMic();
  if (
    input.value.trim() &&
    !confirm("Replace your typed draft with a spoken response?")
  )
    return;
  stopVoice();
  recordingUI(true);
  listen(
    (label, words) => {
      $("caption").textContent = label;
      $("notice").textContent = words;
    },
    (text, err) => {
      recordingUI(false);
      if (err) {
        $("notice").textContent = err;
        return;
      }
      submit(
        text[0].toUpperCase() +
          text
            .slice(1)
            .replace(/\bi\b/g, "I")
            .replace(/\bmargaret\b/g, "Margaret")
            .replace(
              /(I'm |my name is |I am )([a-z]+)(?= (?:may|can|could|your|from|and|would|the|a)\b|$)/g,
              (_, prefix, n) => prefix + n[0].toUpperCase() + n.slice(1),
            ),
      );
    },
  );
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") stop();
});
window.addEventListener("pagehide", stop);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
render();
warmup().then((ok) => {
  if (!ok)
    $("notice").textContent =
      "Voice input is unavailable. Type a reply to continue.";
});
