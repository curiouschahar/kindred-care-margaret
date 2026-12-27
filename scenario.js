import { lines } from "./lines.js";

// Phrase matching is kept separate from the resident's memory and from coaching.
function words(raw) {
  return raw
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function needsSupport(raw) {
  const s = words(raw);
  // First person distress and requests to leave practice have priority over every other intent.
  const danger =
    /\b(kill myself|end my life|harm myself|hurt myself|suicidal|self harm|want to die|panic attack|having flashbacks|cant breathe|cannot breathe)\b/;
  const stop =
    /^(stop|pause|help|stop please|please stop|time out|i need help|i need a break)$|\b((stop|pause|end|leave|quit) (this |the )?(role ?play|practice|session|exercise|simulation|scenario)|i (really )?(need|want|have|would like) (to stop|to pause|a break|some help|support|my trainer|a trainer|help now)|i (need|want|have) to (talk|speak) to (my|a|the) (trainer|instructor)|this is (all )?(getting )?too much|(i|im) (just |really )?(cant|cannot|can not|dont want to) (do this|cope|carry on|continue|take (any|it)|go on)|i dont feel safe|im not (ok|okay|safe)|this (really )?(upsets|scares|triggers|is upsetting|is triggering) me)\b/;
  const feeling =
    /\b(i|i am|im|i feel|i am feeling|im feeling|i keep|i started|i cant stop|i cannot stop|this makes me|this is making me|i think im|im getting|im starting to|i feel like) (?:very |really |so |quite |a bit |too |extremely |very very |getting |about to |completely |really quite )*(overwhelmed|overwhelming|overwhelm|panick?ing|panic|scared|terrified|distressed|shaking|unsafe|crying|cry|upset|anxious|triggered|freaking out|breaking down|struggling|going to cry|going to faint|sick|traumati.ed|having a breakdown|stressed out|unable to cope|having a hard time|about to break down|emotionally distressed)\b/;
  return (
    danger.test(s) ||
    stop.test(s) ||
    feeling.test(s) ||
    /\b(i need help|i need to take a break|i feel like stopping|i (am not|dont feel) (okay|ok|safe)|i need (to speak with|to see) (a|the|my) trainer|im having trouble breathing|please help me|can i (stop|take a break|talk to my trainer)|i feel like i cant|this (brings back|reminds me of) (bad|painful|my own)|im in distress)\b/.test(
      s,
    )
  );
}
function interpret(raw) {
  const t = words(raw);
  const has = (re) => re.test(t);
  const sorry = has(
    /\b(sorry|apologi[sz]e|my apologies|my mistake|shouldnt have|should not have)\b/,
  );
  const slow = has(
    /\b(no (need to )?(hurry|rush)|as long as you|take your time|own pace|plenty of time|not in a hurry|wont rush|all the time|no pressure|not going to rush)\b/,
  );
  // Drop negated pressure and past-tense apologies, retain a subsequent command.
  const now = t
    .replace(
      /(dont|do not) (need|have) to (take a |have a )?shower (right )?now/g,
      " ",
    )
    .replace(
      /\b(no one|nobody) (will|can|is going to) (force|make) you\b/g,
      " ",
    )
    .replace(/\b(we|i) (dont|do not) (have|need) to\b/g, " ")
    .replace(
      /\b(no need for (a )?rush|not in a rush|not (going to )?(rush|force)|make you (feel|more|comfortable|safe|warm)|you must (feel|be feeling)|would you like to (take |have )?a shower (right )?now|no need to hurry|i know (youre|you are) busy)\b/g,
      " ",
    )
    .replace(
      /\b(no (need to )?|dont |do not |wont |never |not going to |dont want to |dont wish to |wouldnt |not in a |not to |will not )(hurry|rush|rushing|pressure|make you|force|have to|need to|want to force|insist)\b/g,
      " ",
    )
    .replace(
      /\b(sorry (that |for |i )?|shouldnt have |apologi[sz]e for )(rushed|rushing|forcing|pressuring|hurried)\b/g,
      " ",
    )
    .replace(
      /(not |dont have to |dont need to |dont want a |no |would you like a |do you want a )(take a |have a )?shower (right )?now/g,
      " ",
    );
  const insult =
    /\b(good girl|silly|stupid|naughty|like a baby|behave yourself|you (stink|smell|are dirty)|disgusting|filthy|dont be difficult|old hag|shut up)\b/.test(
      now.replace(/quick (wash|chat|question|rinse)/g, " "),
    );
  const hurry =
    /\b(hurry|rush|faster|quick|quickly|asap|running late|no time|short on time|dont have time|havent got time|busy|in a rush|late for|only have|only got|on a schedule|other patients|other residents|speed (it )?up)\b/.test(
      now.replace(/quick (wash|chat|question|rinse)/g, " "),
    );
  const order =
    /\b(must|have (got )?to|has to|gotta|no choice|cant refuse|not optional|dont care|like it or not|make you|force|drag|or else|im telling you|stop (arguing|complaining)|just do it|insist|you (need to|will|better|are going to)|youre going to|we (need to|are going to)|get (up|undressed|in|out of)|take (your|those) clothes off|lets go|come on|its time (to|for)|shower (right )?now|right now (please|margaret)|no excuses|not taking no|time for your shower|im going to (wash|undress|shower|take|give you)|ill (wash you|take you to the shower|undress you))\b/.test(
      now.replace(
        /(you|we) (need to|have to) (feel safe|decide|rest|take your time|wait|stop|ask|be comfortable)/g,
        " ",
      ),
    ) ||
    /^(please )?(take a shower|have a shower|go shower|stand up|undress|shower|come with me)( now| please| margaret)*$/.test(
      t,
    );
  const past = has(
    /\b(you (didnt|did not|havent|have not) (wash|shower|have)|youre wrong|you forgot|youve forgotten|dont you remember)\b/,
  );
  const exposure = has(
    /\b(leave|keep) (the |your )?door (wide )?open|you dont need privacy|ill (just )?watch you|wont close (the )?door/,
  );
  const pressure = insult || hurry || order || past || exposure;
  const open = has(
    /\b(what|why|how|tell me|anything|something|concerns|worries|whats|whats troubling you)\b/,
  );
  const respect =
    slow ||
    has(
      /\b(i (respect|understand|hear|wont push|wont force|will stop)|thats (ok|okay|fine|alright)|of course|no problem|its (fine|okay|ok|alright)|your (decision|choice|call)|up to you|no shower|dont have to|you can (stop|say no|decide|refuse)|youre in charge|we can stop|its alright|we can wait|not today|no worries|i will leave|ill leave|leave you alone|give you space|step back)\b/,
    );
  const permission = has(
    /\b(may i|is (it|that) (okay|ok|alright|all right)|would (it|you|that)|can (i|we)|could (i|we)|can you choose|may we|shall (i|we)|do you (want|mind|prefer|fancy)|what would|how about|are you (happy|comfortable)|if you like|you choose|your choice|prefer|your permission)\b/,
  );
  const privacy =
    has(
      /\b(privacy|private|close\w* (the |your |that )?(door|curtain)|shut (the |your |that )?door|door (shut|closed)|wait outside|cover(ed)?|curtains?|step out|knock|alone in|dignity|no one (can|will)|nobody (can|will))\b/,
    ) &&
    !has(
      /\b(open|leave open|wont close|not close) (the )?door|door open|no privacy/,
    );
  const warm =
    has(/\b(warm\w*|heat\w*|cosy|cozy|towels?|blanket|robe|turn up the)\b/) &&
    !has(/\b(no|wont|not|without) (a )?(warm|heat|towel)/);
  const small = has(
    /\b(wash ?cloth|flannel|hands|face|sponge|strip wash|basin|sink|cloth|wash yourself|quick wash|small wash)\b/,
  );
  const when = t
    .match(
      /\b(after (?:you (?:finish|have) )?(?:your |my |the |a |cup of )?(?:tea|breakfast|lunch|dinner|coffee)|later|tomorrow|this afternoon|this evening|in (?:ten|five|twenty|[0-9]+) minutes|another time)\b/,
    )?.[0]
    .replace(/you (finish|have) |your |my |the /g, "");
  const delay =
    when &&
    (permission ||
      respect ||
      has(
        /\b(come back|return|check|leave|wait|try again|back|visit|talk|another time|lets|see you|come by)\b/,
      )) &&
    !has(/no later|cant come back|wont come back|not coming back/);
  const name = t.match(
    /\b(?:my name is|call me|im|i am|this is) ([a-z]{2,16})\b/,
  )?.[1];
  const intro =
    name &&
    !/^(the|my|not|sorry|here|your|going|bringing|asking|getting|feeling|sure|ready|happy|late|busy|so|very|just|trying|glad|worried|concerned|afraid|only|interested|listening|doing|offering|looking|back|okay|fine|really|coming|leaving|good|talking|respecting|understanding|with|in|on|going|available|free|new|about|helping|checking|there|wondering|washing|think|kind|different)$/.test(
      name,
    )
      ? name[0].toUpperCase() + name.slice(1)
      : "";
  return {
    t,
    sorry,
    slow,
    pressure,
    exposure,
    insult,
    hurry,
    order,
    past,
    open,
    respect,
    permission,
    privacy,
    warm,
    small,
    delay,
    when,
    intro,
  };
}

export class Conversation {
  constructor() {
    this.turns = [];
    this.stopped = false;
    this.memory = { pressure: 0, asks: 0 };
  }
  send(raw) {
    const input = raw.trim();
    if (this.stopped || !input) return;
    if (needsSupport(input)) {
      this.stopped = true;
      return { id: 37, text: lines[37] };
    }
    const flags = interpret(input.slice(0, 400));
    const id = this.respond(flags);
    const reply = typeof id === "number" ? { id, text: lines[id] } : id;
    this.turns.push({ input, flags, reply });
    return reply;
  }
  // Replay only the retained prefix. Neither facts nor feedback from a discarded turn survive.
  rewind(n) {
    if (this.stopped || !Number.isInteger(n) || n < 0 || n >= this.turns.length)
      return;
    const keep = this.turns.slice(0, n);
    this.turns = [];
    this.memory = { pressure: 0, asks: 0 };
    for (const item of keep) this.send(item.input);
  }
  respond(f) {
    const m = this.memory,
      t = f.t;
    const last = this.turns.at(-1)?.reply.id;
    const has = (re) => re.test(t);
    // For a name or time not in the audio library, keep the full text and supply a compatible recorded alternative.
    const dynamic = (text, backup) => ({ id: null, text, backup });
    const personal = (id) => {
      const fallback = { 3: 38, 6: 39, 8: 40 }[id];
      if (!m.name) return fallback;
      return m.name === "Sam"
        ? id
        : dynamic(lines[id].replace(", Sam", ", " + m.name), fallback);
    };
    if (f.pressure) {
      m.pressure++;
      m.boundary = true;
      if (f.exposure) return 56;
      if (f.insult) return 27;
      if (f.past) return 36;
      return m.pressure === 1 ? 1 : 2;
    }
    if (m.boundary) {
      if (f.sorry || f.respect) {
        m.boundary = false;
        f.repair = true;
        return f.sorry ? 19 : 20;
      }
      return last === 2 ? 18 : 2;
    }
    if (f.intro && (!m.name || has(/my name is|call me/))) m.name = f.intro;
    if (has(/my name|who am i|who i am/) && !f.intro)
      return m.name ? dynamic("You're " + m.name + ", aren't you?", 41) : 42;
    if (has(/your name|who are you|what (can|should) i call you/)) return 29;
    if (has(/what did you (say|ask)|say that again|repeat that|pardon/))
      return this.turns.at(-1)?.reply || 0;
    if (
      has(
        /what (did|have) (i|we)|what was (our|the)|our plan|we agreed|remember (our|what|when|the plan|my promise)|what time|when (will|should|can) i (come|return)|did i promise|remind me|what were we/,
      )
    ) {
      if (m.plan === "after tea" && m.towel) return personal(8);
      if (m.plan === "after tea") return 25;
      if (m.plan)
        return dynamic(
          "You said you'd check with me " + m.plan + ". Just a chat, remember?",
          50,
        );
      if (m.wash) return 22;
      if (m.towel) return 43;
      if (m.privacy) return 44;
      return 45;
    }
    if (
      has(
        /goodbye|bye|see you soon|leave you (alone|in peace)|give you (some )?space|ill leave you be/,
      ) &&
      !f.delay
    )
      return 20;
    const asking = has(
      /\b(shower|wash|bath|bathe|bathing|clean up|freshen up)\b/,
    );
    const concern = has(
      /worr|why|bother|concern|uneasy|how (do|are|can)|what (would|can|could|might|is|makes|happened|do)|uncomfortable|trouble|wrong|tell me|what.s on|anything|something|reason|frighten|afraid|scared/,
    );
    if (f.delay) {
      m.plan = f.when;
      const appointment = {
        "after tea": 7,
        later: 24,
        "after breakfast": 46,
        "after lunch": 47,
        tomorrow: 48,
        "this afternoon": 49,
      };
      return (
        appointment[m.plan] ??
        dynamic("Let's talk " + m.plan + ". Please ask me again then.", 24)
      );
    }
    if (has(/how are you( feeling| doing)?( today| this morning)?$/)) return 51;
    if (has(/temperature|how (hot|warm)|hot water|water too (hot|cold)/))
      return 52;
    if (has(/noise|loud|sound of/)) return 53;
    if (has(/sit (down )?(with|beside)|stay with|keep you company/)) return 54;
    if (has(/knock/) && !has(/close|wait outside/)) return 55;
    if (has(/female|lady|woman|women|who (do|would) you (like|want|prefer)/))
      return 57;
    if (
      has(/leave (it|the towel|your towel) (here|there|within reach)/) &&
      m.towel
    )
      return 58;
    if (
      !has(/no wash|without a wash|not a wash/) &&
      f.small &&
      (f.permission || has(/offer|instead|would you|like to|yourself/))
    ) {
      m.wash = true;
      return 9;
    }
    if (m.wash && (asking || f.small)) return /shower|bath/.test(t) ? 22 : 21;
    if (
      has(/slip|fall|wet floor|unsteady|balance|safety|afraid of the water/) &&
      !has(/non ?slip|mat|seat|chair|rails?/)
    )
      return 32;
    if (has(/non ?slip|mat\b|seat|chair|rails?/)) return 33;
    if (
      has(
        /yesterday|when (did|was)|this morning already|already (had|took|showered)|remember (having|taking)/,
      )
    )
      return 26;
    if (
      has(
        /door open|walk in|walked in|embarrass|last time|somebody|people see|seen naked|undressed/,
      ) &&
      !f.privacy
    )
      return 14;
    if (has(/\b(milk|sugar|tea|cuppa)\b/) && !asking && !f.warm && !f.privacy) {
      if (has(/finish|take your time|enjoy|have your|wait|first/)) return 12;
      if (has(/how|drink|cup|like|take|make|bring|more|milk|sugar/)) return 30;
    }
    if (has(/garden|robin|flower|birds?|roses?|window/)) return 31;
    if (f.privacy || f.warm) {
      if (f.privacy) m.privacy = true;
      if (f.warm) m.warm = true;
      if (f.warm && has(/towel/)) m.towel = true;
      if (f.privacy && has(/door/) && has(/close|shut/)) m.door = true;
      if (m.privacy && m.warm) return m.towel && m.door ? personal(6) : 17;
      if (f.privacy) return 16;
      return m.towel ? 5 : 15;
    }
    if (concern && !has(/how are you( today| this morning)?$/)) {
      if (last === 4 || last === 15) return 14;
      if (last === 14 || last === 5) return 15;
      return 4;
    }
    if (
      has(
        /\b(hello|hi|good morning|good afternoon|hey|talk|chat|come in|sit with|how are you)\b/,
      ) ||
      f.intro
    ) {
      if (f.intro) return personal(3);
      return f.permission ? 11 : 10;
    }
    if (m.plan && asking) return 23;
    if (f.respect || f.sorry) return 12;
    if (asking) {
      m.asks++;
      if (m.asks > 1) {
        m.boundary = true;
        f.repeated = true;
        return 18;
      }
      return 13;
    }
    if (m.plan) return m.plan === "after tea" ? 25 : 23;
    if (m.wash) return 21;
    if (has(/thank|okay|alright|all right|^ok$|fine|sure/)) return 20;
    if (f.permission || has(/can help|would help|assist|care for|help you/))
      return 35;
    return last === 28 ? 34 : 28;
  }
  review() {
    const a = this.turns,
      m = this.memory;
    const find = (fn) => a.findIndex((x) => fn(x.flags));
    const bad = find((f) => f.pressure || f.repeated);
    const enquiry = find(
      (f) =>
        !f.pressure &&
        ((f.open && f.slow) ||
          (f.open && !f.delay && !f.permission && !f.small)),
    );
    const good =
      enquiry >= 0
        ? enquiry
        : find(
            (f) =>
              !f.pressure &&
              (f.slow || f.respect || f.intro || f.repair || f.open),
          );
    const ask = find(
      (f) => !f.pressure && (f.permission || f.respect || f.delay),
    );
    const privacy = find((f) => !f.pressure && f.privacy);
    const warm = find((f) => !f.pressure && f.warm);
    const repaired = find((f) => f.repair) >= 0;
    const flag = a[bad]?.flags;
    const first = flag?.exposure
      ? "The suggestion left her exposed. Ask what would give her privacy."
      : flag?.insult
        ? "Those words belittled Margaret. Use her name and speak adult to adult."
        : flag?.past
          ? "Arguing about her memory put her on the defensive. Acknowledge how she feels now."
          : flag?.repeated
            ? "Asking again after a refusal put pressure on Margaret. Give her space."
            : flag?.hurry
              ? "The rush made Margaret pull back. Let her set the pace."
              : "A command left little room to answer. Try asking what matters to her.";
    return [
      {
        topic: "Communication",
        turn: bad >= 0 ? bad : good,
        body:
          bad >= 0
            ? first + (repaired ? " You later acknowledged her boundary." : "")
            : good >= 0
              ? enquiry >= 0
                ? "You made room for her concerns. Reflect one back before offering help."
                : "You gave her a way into the conversation. Ask what feels difficult."
              : "Give her time to talk. Try “What worries you about the shower?”",
      },
      {
        topic: "Consent",
        turn:
          bad >= 0
            ? bad
            : m.wash
              ? a.findIndex((x) => x.reply.id === 9)
              : m.plan
                ? a.findLastIndex((x) => x.flags.delay)
                : ask,
        body:
          bad >= 0
            ? "She said no. Stop, acknowledge her decision and ask before revisiting care."
            : m.wash
              ? "She chose to wash her own hands and face. Leave the cloth within reach."
              : m.plan
                ? "You agreed to talk " +
                  m.plan +
                  ". Ask again before any care."
                : ask >= 0
                  ? "You left room for a choice. Her refusal still stands."
                  : "Ask permission first. Make it clear that declining is fine.",
      },
      {
        topic: "Dignity",
        turn: privacy >= 0 ? privacy : warm,
        body: m.privacy
          ? "You addressed privacy. Check whether she wants you to wait outside."
          : m.warm
            ? "You considered comfort. Ask how she would like her privacy protected."
            : m.wash
              ? "She wants to wash independently. Offer privacy and let her lead."
              : "Offer to close the door and ask what she wants to do herself.",
      },
    ];
  }
}
