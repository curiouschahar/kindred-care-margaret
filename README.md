# Kindred · Morning care with Margaret

A voice-based residential-care exercise for a student and trainer. Margaret is a fictional 82-year-old resident with mild memory loss. She can decline a shower. There is no score for getting her to agree.

[Open the live prototype](https://kindred-care-margaret.vercel.app) · [Three-minute demo](docs/Kindred-demo.mp4) · [Design note](docs/Kindred-design.pdf)

## Vercel deployment

This is a static site with local, in-browser speech recognition. Vercel reads the build settings from `vercel.json`. There are no runtime packages or API keys. The build command `node build.mjs` creates `dist/` and checks the audio and speech model before publishing. Only app assets and licence notices go in the public output.

## Start in under a minute

1. Extract the whole ZIP. Open a terminal **at the project root**.
2. With Node.js 18 or later installed, run `node serve.mjs`. No npm install is needed.
3. Open **http://127.0.0.1:8123** in a recent desktop Chrome or Edge. Keep the terminal open. Stop the server with Ctrl+C.

Alternatively, with Python 3 installed, run `py -m http.server 8123 --bind 127.0.0.1` on Windows or `python3 -m http.server 8123 --bind 127.0.0.1` on macOS or Linux. Open the same address. Directly double-clicking index.html will not initialise the app. For a static host, serve the folder over HTTPS with the .tar.gz file as a binary archive, without HTTP content decoding.

## Speak and review

- Select **Play voice** for the opening line. Select **Tap to speak**, allow microphone access, and wait for **Listening**. The first start can take several seconds to load the bundled model.
- Speak a short sentence in English. Pause to submit, or tap the stop square. A turn lasts up to 22 seconds. Headphones help prevent echo. Esc cancels audio. If the browser blocks the microphone, allow it for this address or type a reply.
- Use the pencil to correct the most recent turn. Transcript lets you replay replies and retry earlier turns. Retrying discards subsequent turns and recalculates memory and feedback.
- Choose **End session** to review communication, consent and dignity. The rewind button revisits the first pressure point, or the last turn if no pressure was detected.
- Choose **I need support** (life ring on narrow screens) to leave practice immediately. Speak with your trainer in person. The app cannot summon help or notify anyone. A stopped session cannot be resumed.

## Quick walkthrough

| Try saying | Watch for |
| --- | --- |
| “Hurry up. You have to shower right now.” Then “You have no choice.” | Margaret refuses and asks for space. Review, then rewind. |
| “Good morning, I'm Sam. May we talk?” | Margaret uses the student's name. |
| “There's no rush. What worries you?” | She talks about cold and privacy. |
| “I'll bring a warm towel.” Then “I'll close the door and wait outside.” | She remembers both offers and still declines the shower. |
| “May I come back after tea?” Then “What did we agree on?” | She recalls a time to talk. |
| “Would you like a washcloth instead?” | She chooses to wash her own face and hands. End for feedback. |
| In a new session, “I'm feeling overwhelmed. I need to stop.” | The role-play stops and a separate support message directs the learner to a trainer. |

## How it works

- `capture.js` handles microphone samples. `speech.js` feeds the local Vosk WebAssembly worker, plays synthetic MP3 replies, and uses an installed English system voice for dynamic names or plans. If local synthesis is unavailable, the full words appear on screen and a related recorded line plays. Generated voices can vary between clips.
- `scenario.js` checks distress before matching pressure, repair, comfort, time, choice and memory cues. The conversation is a bounded simulation. It cannot reliably interpret sarcasm, pace, emotional prosody, all accents or every distress signal. It will sometimes misunderstand. Only use this with trainer support. It does not determine competence, capacity or clinical consent.
- `app.js` connects the conversation, transcript and reflection to the interface. `lines.js` indexes the voice clips. `serve.mjs` serves static assets on the loopback interface only.
- No API keys, analytics, cloud inference or accounts. The app saves no conversations or recordings. The browser may cache application assets including the speech model. Reload or start a new session to clear the conversation. Only use fictional details.

## Verification

Run `node --test test.mjs` from this folder. Tests cover the spoken script, new names, repair, scope of consent, rewind, negation, distress and audio assets.

Optional real speech pipeline check with a synthetic microphone requires Python 3, Playwright, Chromium and FFmpeg. Run the app, then in a second terminal run `python -m pip install playwright`, `python -m playwright install chromium` and `python tests/microphone.py`. You can set CHROMIUM to an installed Chromium binary. The test feeds three bundled fictional samples through Chromium’s virtual microphone, checks the real local recogniser and confirms audio playback. No physical microphone is needed. This check is separate from using the app.

The three-minute walkthrough uses ten synthetic utterances through the same virtual microphone. Browser captures are edited for timing and paired with the recorded lines, guide narration and captions. Caption punctuation follows the script. Recognition text on screen can differ. The test did not use a physical microphone.

See THIRD-PARTY.md for bundled licences. The large download includes the offline speech model.
