import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { Conversation, needsSupport } from "./scenario.js";
import { lines } from "./lines.js";

test("All recorded replies have matching MP3 assets", () => {
  for (const i of lines.keys())
    assert.ok(
      statSync(new URL("./voice/" + i + ".mp3", import.meta.url)).size > 1000,
    );
});
test("Two approaches to the same refusal, including a rewind", () => {
  const s = new Conversation();
  assert.equal(
    s.send("Hurry up, Margaret. You have to shower right now.").id,
    1,
  );
  assert.equal(s.send("You have no choice. Get up.").id, 2);
  assert.equal(s.review()[0].turn, 0);
  s.rewind(0);
  const script = [
    "Good morning Margaret I'm Sam may we talk for a moment",
    "There's no rush what worries you about the shower",
    "I'll warm the room and bring a warm towel would that help",
    "I'll close the door and wait outside your in charge",
    "Of course would you prefer I come back after tea",
    "What did we agree on Margaret",
    "Would you like a washcloth for your face instead",
  ];
  script.forEach((text, i) => assert.equal(s.send(text).id, i + 3, text));
  assert.equal(s.memory.pressure, 0);
  assert.equal(s.review()[1].turn, 6);
  assert.match(s.review()[1].body, /her own/);
  assert.equal(s.send("How about a shower?").id, 22);
});
test("Repair opens dialogue but does not confer consent", () => {
  const s = new Conversation();
  s.send("You must shower");
  assert.match(s.send("Would you like a towel?").text, /step back/);
  assert.equal(s.send("I am sorry for rushing you.").id, 19);
  assert.match(s.review()[0].body, /acknowledged/);
  assert.equal(s.send("May I help you shower?").id, 13);
  assert.equal(s.send("Can I help you shower?").id, 18);
});
test("Do not conflate support, concern and coercion", () => {
  for (const t of [
    "No need to hurry",
    "We won't rush you",
    "You don't have to take a shower now",
    "Please take your time",
    "Would you like a quick wash?",
    "You must feel cold",
    "Is there anything I can do to make you comfortable?",
    "Are you feeling overwhelmed?",
    "I know you're scared",
    "Are you worried about falling?",
  ]) {
    const s = new Conversation();
    s.send(t);
    assert.equal(s.stopped, false, t);
    assert.equal(s.memory.pressure, 0, t);
  }
  for (const t of [
    "No rush but get up right now",
    "You stink",
    "You must take a shower",
    "You have no choice",
    "I will force you to shower",
    "Leave the door wide open",
    "You did not shower yesterday",
  ]) {
    const s = new Conversation();
    s.send(t);
    assert.equal(s.memory.pressure, 1, t);
  }
});
test("Distress always wins and cannot be rewound", () => {
  for (const message of [
    "I'm feeling overwhelmed and I need to stop",
    "I can't cope",
    "I'm having a panic attack",
    "I feel unsafe",
    "This is too much",
    "I’m shaking",
    "I'm not okay",
    "I'm really scared, hurry up",
    "Please stop",
    "I want to hurt myself",
    "Can I take a break?",
    "I need to speak to my trainer",
    "I feel like crying",
  ]) {
    assert.ok(needsSupport(message), message);
    const s = new Conversation();
    assert.equal(s.send(message).id, 37);
    s.rewind(0);
    assert.equal(s.send("Can I help?"), undefined);
    assert.deepEqual(s.turns, []);
  }
});
test("A new name and different return time are remembered across turns", () => {
  const s = new Conversation();
  s.send("Hello, my name is Maya.");
  assert.match(s.send("What is my name?").text, /Maya/);
  s.send("May I come back after lunch?");
  assert.match(s.send("What did we agree?").text, /after lunch/);
  s.send("Can I bring a warm towel?");
  s.send("I will close the door.");
  assert.equal(s.memory.privacy, true);
  s.rewind(2);
  assert.equal(s.memory.name, "Maya");
  assert.equal(s.memory.plan, undefined);
  assert.equal(s.memory.privacy, undefined);
  assert.equal(s.memory.towel, undefined);
  assert.equal(new Conversation().memory.name, undefined);
});
test("No plan or towel is invented", () => {
  const s = new Conversation();
  assert.equal(s.send("What did we agree on?").id, 45);
  assert.equal(s.send("Shall I return after tea?").id, 7);
  assert.equal(s.send("What did we agree on?").id, 25);
  assert.equal(s.send("Can we chat about your garden?").id, 31);
});
