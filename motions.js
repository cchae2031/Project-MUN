// motions.js — Conference Motion System.
//
// There is no backend anywhere in BridgeMUN, so "one authoritative conference
// state" is simulated as a single JSON object per forum in localStorage,
// broadcast to OTHER tabs of the same browser via the native `storage` event
// (the same mechanism that already powers the share-link seat-claim system).
// This is a real, deterministic rules engine — not a decorative mockup — but
// it only synchronizes across tabs of one browser, not across devices.
//
// AI Delegate behavior (suggestions, votes, speeches) is templated from a
// small country-persona table below. There is no LLM call anywhere in this
// app; "AI-generated" here means rule-based text generation grounded in a
// country's declared interests, never invented facts/statistics/treaties.

const MotionEngine = (() => {

  const STAGES = {
    GENERAL_DEBATE: "GENERAL_DEBATE",
    FLOOR_OPEN: "FLOOR_OPEN",           // covers the spec's FLOOR_OPEN + MOTION_COLLECTION —
                                         // placards and motion submission both happen in this window
    MOTION_REVIEW: "MOTION_REVIEW",     // window closed, priority order shown, awaiting "Begin Voting"
    PROCEDURAL_VOTING: "PROCEDURAL_VOTING",
    MODERATED_CAUCUS: "MODERATED_CAUCUS",
    UNMODERATED_CAUCUS: "UNMODERATED_CAUCUS",
    EXTENSION_WINDOW: "EXTENSION_WINDOW",
    SUBSTANTIVE_VOTING: "SUBSTANTIVE_VOTING", // transitional stub after Close Debate passes — no
                                               // resolution is ever invented or auto-approved here
    DEBATE_CLOSED: "DEBATE_CLOSED",
  };

  const STAGE_LABEL = {
    GENERAL_DEBATE: "General Debate",
    FLOOR_OPEN: "Floor Open for Motions",
    MOTION_REVIEW: "Motion Review",
    PROCEDURAL_VOTING: "Procedural Voting",
    MODERATED_CAUCUS: "Moderated Caucus",
    UNMODERATED_CAUCUS: "Unmoderated Caucus",
    EXTENSION_WINDOW: "Extension Window",
    SUBSTANTIVE_VOTING: "Substantive Voting (transitional)",
    DEBATE_CLOSED: "Debate Closed",
  };

  const MOTION_TYPES = {
    CLOSE_DEBATE:       { key: "CLOSE_DEBATE",       label: "Close Debate",       rank: 1, humanOnly: true,
      tooltip: "Moves the committee toward substantive voting. Only Human Delegates may propose this." },
    UNMODERATED_CAUCUS: { key: "UNMODERATED_CAUCUS", label: "Unmoderated Caucus", rank: 2, minTotal: 3, maxTotal: 20,
      tooltip: "Delegates negotiate freely, off the record — no speaker recognition needed." },
    MODERATED_CAUCUS:   { key: "MODERATED_CAUCUS",   label: "Moderated Caucus",   rank: 3, minTotal: 1, maxTotal: 30, minSpeak: 15, maxSpeak: 300,
      tooltip: "A structured discussion on a specific topic in which delegates deliver individual speeches." },
    EXTEND_CAUCUS:      { key: "EXTEND_CAUCUS",      label: "Extend Caucus",      rank: 4,
      tooltip: "Adds time to the caucus currently running, without changing its topic or speaking time." },
  };

  // ---------------------------------------------------------------- utils

  function nowMs() { return Date.now(); }
  function genId(prefix) {
    return prefix + "-" + nowMs().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  // ------------------------------------------------------- country personas

  // A small set of well-known delegations with real-ish, cautious stance
  // language and 2-4 "interest tags" drawn from the fixed ASPECTS vocabulary
  // below. Every other country (of the 189 in countries.js) falls back to a
  // generic archetype so nothing is ever blank — but nothing here invents a
  // specific statistic, law, or treaty; it's deliberately soft language.
  const ASPECTS = {
    workforce:      { topic: "preparing students for an AI-driven workforce", reason: "workforce readiness" },
    privacy:        { topic: "protecting student data privacy", reason: "student privacy" },
    accessibility:  { topic: "expanding access to AI tools in under-resourced schools", reason: "educational accessibility" },
    sovereignty:    { topic: "preserving national control over education technology standards", reason: "technological sovereignty" },
    financing:      { topic: "financing AI adoption without creating new debt burdens", reason: "financing and debt" },
    regulation:     { topic: "establishing clear regulatory guardrails for AI use in schools", reason: "regulatory oversight" },
    innovation:     { topic: "encouraging responsible innovation in classroom AI tools", reason: "innovation policy" },
    infrastructure: { topic: "closing the connectivity and device gap behind AI access", reason: "digital infrastructure" },
    equity:         { topic: "ensuring AI adoption does not widen gender or regional gaps", reason: "equity" },
    cooperation:    { topic: "building shared international standards through cooperation", reason: "international cooperation" },
  };

  const COUNTRY_PERSONAS = {
    "united-states":    { tags: ["workforce", "innovation", "cooperation"], stance: "The United States favors flexible, voluntary guidelines over rigid mandates, paired with public-private partnerships." },
    "china":             { tags: ["accessibility", "sovereignty", "infrastructure"], stance: "China emphasizes universal access and the right of each state to set its own standards for classroom technology." },
    "france":            { tags: ["privacy", "regulation", "equity"], stance: "France prioritizes student data protection and clear regulatory limits on AI use with minors." },
    "germany":           { tags: ["regulation", "privacy", "innovation"], stance: "Germany supports firm but technically precise regulation that does not stifle responsible innovation." },
    "india":             { tags: ["financing", "accessibility", "infrastructure"], stance: "India stresses that new rules must not place compliance costs out of reach for developing education systems." },
    "brazil":            { tags: ["equity", "accessibility", "financing"], stance: "Brazil calls for financing mechanisms that reach public schools, not only private ones." },
    "japan":             { tags: ["innovation", "workforce", "cooperation"], stance: "Japan supports steady, cooperative adoption of AI tools tied closely to workforce needs." },
    "south-korea":       { tags: ["innovation", "workforce", "infrastructure"], stance: "South Korea points to its own classroom technology rollout as a model for scalable infrastructure." },
    "kenya":             { tags: ["financing", "accessibility", "infrastructure"], stance: "Kenya insists that financing arrive as a grant, not debt, if it is meant to reach the students who need it most." },
    "united-kingdom":    { tags: ["regulation", "innovation", "cooperation"], stance: "The United Kingdom favors a principles-based regulatory approach built through international cooperation." },
    "singapore":         { tags: ["innovation", "cooperation", "workforce"], stance: "Singapore looks for practical compromises that keep the committee moving toward implementable standards." },
    "united-arab-emirates": { tags: ["innovation", "financing", "infrastructure"], stance: "The UAE is prepared to help finance infrastructure gaps in exchange for a seat in setting shared standards." },
    "canada":            { tags: ["equity", "privacy", "cooperation"], stance: "Canada supports strong privacy protections paired with equity-focused access programs." },
    "nigeria":            { tags: ["accessibility", "infrastructure", "financing"], stance: "Nigeria reminds the committee that a tablet cannot be charged on a promise — infrastructure must come first." },
    "finland":           { tags: ["equity", "innovation", "regulation"], stance: "Finland points to its own education system as evidence that equity and innovation can reinforce each other." },
    "estonia":           { tags: ["innovation", "infrastructure", "cooperation"], stance: "Estonia champions digital-first schooling built on shared, interoperable national platforms." },
    "russia":            { tags: ["sovereignty", "regulation"], stance: "Russia argues that education technology standards are a matter of national sovereignty, not international mandate." },
    "south-africa":      { tags: ["equity", "accessibility", "financing"], stance: "South Africa calls for solutions that close rather than widen the gap between well-funded and under-resourced schools." },
    "mexico":            { tags: ["financing", "accessibility", "workforce"], stance: "Mexico wants affordable paths to classroom AI that don't require large up-front investment." },
    "indonesia":          { tags: ["accessibility", "infrastructure", "equity"], stance: "Indonesia highlights the challenge of reaching schools across thousands of islands with reliable connectivity." },
    "saudi-arabia":       { tags: ["financing", "innovation"], stance: "Saudi Arabia is willing to invest heavily in AI education infrastructure as part of its broader development plans." },
    "australia":         { tags: ["regulation", "privacy", "cooperation"], stance: "Australia supports a cautious, well-regulated rollout informed by international best practice." },
    "italy":              { tags: ["regulation", "privacy"], stance: "Italy favors European-style protections for minors' data in any classroom AI tool." },
    "spain":              { tags: ["equity", "regulation"], stance: "Spain wants regulation paired with public investment so rules don't simply freeze out public schools." },
    "netherlands":        { tags: ["innovation", "privacy", "cooperation"], stance: "The Netherlands supports pragmatic, innovation-friendly rules with strong privacy baselines." },
    "sweden":             { tags: ["equity", "innovation"], stance: "Sweden points to its welfare-state model as proof equity and innovation need not trade off." },
    "norway":             { tags: ["financing", "equity"], stance: "Norway is open to funding international support mechanisms for under-resourced education systems." },
    "egypt":              { tags: ["accessibility", "financing"], stance: "Egypt calls for support that reaches public education systems serving large, young populations." },
    "pakistan":           { tags: ["financing", "accessibility"], stance: "Pakistan stresses that any agreement must come with real financing, not only guidelines." },
    "bangladesh":         { tags: ["infrastructure", "accessibility"], stance: "Bangladesh highlights the connectivity gap as the first barrier to any AI education policy." },
    "vietnam":            { tags: ["workforce", "infrastructure"], stance: "Vietnam ties AI education policy directly to its growing technology workforce needs." },
    "philippines":        { tags: ["accessibility", "infrastructure"], stance: "The Philippines points to its dispersed, island geography as a reason infrastructure must come before regulation." },
    "argentina":          { tags: ["equity", "financing"], stance: "Argentina wants any agreement to include real financing support for public school systems." },
    "chile":              { tags: ["innovation", "equity"], stance: "Chile supports steady modernization paired with safeguards for equitable access." },
    "colombia":           { tags: ["accessibility", "financing"], stance: "Colombia calls for financing that reaches rural and urban schools alike." },
    "turkey":             { tags: ["sovereignty", "innovation"], stance: "Turkey favors national leadership over education technology standards, within international cooperation." },
    "israel":             { tags: ["innovation", "workforce"], stance: "Israel points to its technology sector as a model for workforce-aligned AI education." },
    "poland":             { tags: ["regulation", "cooperation"], stance: "Poland supports EU-aligned regulatory standards developed through cooperation." },
    "new-zealand":        { tags: ["equity", "privacy"], stance: "New Zealand favors careful, equity-minded adoption with strong privacy protections." },
    "ireland":            { tags: ["innovation", "regulation"], stance: "Ireland supports innovation-friendly rules consistent with its role hosting major technology firms." },
  };

  // Static fallback archetypes so every one of the 189 countries resolves to
  // something usable, never a blank persona.
  const SMALL_ISLAND = new Set(["fiji","kiribati","marshall-islands","micronesia","nauru","palau","samoa",
    "solomon-islands","tonga","tuvalu","vanuatu","maldives","seychelles","comoros","sao-tome-and-principe",
    "trinidad-and-tobago","barbados","dominica","grenada","saint-lucia","bahamas"]);
  const WEALTHY = new Set(["luxembourg","switzerland","denmark","austria","belgium","iceland","monaco",
    "liechtenstein","san-marino","qatar","kuwait","bahrain"]);

  function archetypeFor(slug) {
    if (SMALL_ISLAND.has(slug)) return { tags: ["infrastructure", "financing", "equity"],
      stance: "This delegation stresses that small states need durable financing and connectivity support, not only guidelines." };
    if (WEALTHY.has(slug)) return { tags: ["innovation", "regulation", "cooperation"],
      stance: "This delegation supports well-funded, carefully regulated adoption developed through international cooperation." };
    return { tags: ["accessibility", "financing", "equity"],
      stance: "This delegation calls for any agreement to include real support for schools that cannot yet afford AI tools on their own." };
  }

  function personaFor(slug) {
    return COUNTRY_PERSONAS[slug] || archetypeFor(slug);
  }

  // ------------------------------------------------------------- persistence

  function storageKey(forumId) { return "bridgemun-conf-" + forumId; }

  function load(forumId) {
    try {
      const raw = localStorage.getItem(storageKey(forumId));
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function save(state) {
    try {
      localStorage.setItem(storageKey(state.forumId), JSON.stringify(state));
      window.dispatchEvent(new CustomEvent("mun-conf-update", { detail: { forumId: state.forumId } }));
    } catch { /* storage unavailable — state only lives for this render */ }
    return state;
  }

  function onUpdate(forumId, handler) {
    const same = e => { if (!e.detail || e.detail.forumId === forumId) handler(); };
    window.addEventListener("mun-conf-update", same);
    window.addEventListener("storage", e => {
      if (e.key === storageKey(forumId)) handler();
    });
  }

  // --------------------------------------------------------------- init

  function init(forumId, forumConfig, visitorId) {
    let state = load(forumId);
    if (state) return state;

    const roster = forumConfig.selected.map(c => ({ slug: c.slug, name: c.name, flag: c.flag, ai: !!c.ai }));
    state = {
      forumId,
      createdAt: nowMs(),
      topicShort: forumConfig.topic || "the committee topic",
      stage: STAGES.GENERAL_DEBATE,
      settings: {
        educational: true,
        voiceNarration: true,
        humanMajoritySafeguard: true,
        extensionsAllowed: 1,
        motionWindowSec: 30,
        aiHumanFirstSec: 10,
        aiMaxSuggestionsPerWindow: 2,
        aiMaxAcceptedPerWindow: 1,
        demo: !!forumConfig.demo,
      },
      roster,
      chairType: forumConfig.chair === "ai" ? "ai" : "human",
      yourCountry: forumConfig.yourCountry || null,
      creatorVisitorId: visitorId,
      round: 1,
      messages: [],
      placards: [],
      motionWindow: null,
      motionQueue: [],
      aiSuggestions: [],
      aiSuggestionCount: {},
      aiAcceptedCount: {},
      aiCooldownUntilRound: {},
      currentVote: null,
      caucus: null,
      extensionWindow: null,
      history: [],
    };
    addMessage(state, "system", null, "System", "system",
      `Conference initialized. ${state.chairType === "ai" ? "An AI Chair" : "A Human Chair"} will preside over this session.`);
    return save(state);
  }

  // --------------------------------------------------------------- helpers

  function findCountry(state, slug) { return state.roster.find(c => c.slug === slug); }
  function isAI(state, slug) { const c = findCountry(state, slug); return !!c && c.ai; }
  function humanSeats(state) { return state.roster.filter(c => !c.ai); }
  function aiSeats(state) { return state.roster.filter(c => c.ai); }
  function isChairVisitor(state, visitorId) {
    // Demo mode has no second "real" participant to test against — any tab
    // driving the demo console is treated as the chair/operator.
    if (state.settings && state.settings.demo) return true;
    return !!visitorId && visitorId === state.creatorVisitorId;
  }

  function addMessage(state, kind, authorSlug, authorName, authorType, text) {
    const msg = { id: genId("m"), ts: nowMs(), kind, authorSlug, authorName, authorType, text };
    state.messages.push(msg);
    state.history.push({ ts: msg.ts, type: "message", kind, authorName, text });
    return msg;
  }

  function chair(state, text) { addMessage(state, "chair", null, "Chair", "chair", text); }
  function system(state, text) { addMessage(state, "system", null, "System", "system", text); }

  function fmtMin(sec) { return sec % 60 === 0 ? (sec / 60) + "-minute" : (sec / 60).toFixed(1) + "-minute"; }
  function fmtSpeak(sec) { return sec >= 60 ? Math.round(sec / 60) + "-minute" : sec + "-second"; }

  function motionSentence(name, delegateType, m) {
    if (m.type === "MODERATED_CAUCUS") {
      return `${name} motions for a ${fmtMin(m.totalSec)} moderated caucus with a ${fmtSpeak(m.speakSec)} individual speaking time on the topic of ${m.topic}.`;
    }
    if (m.type === "UNMODERATED_CAUCUS") {
      return `${name} motions for a ${fmtMin(m.totalSec)} unmoderated caucus for the purpose of ${m.purpose || m.topic}.`;
    }
    if (m.type === "EXTEND_CAUCUS") {
      return `${name} motions to extend the current caucus by ${fmtSpeak(m.extraSec)}.`;
    }
    if (m.type === "CLOSE_DEBATE") {
      return `${name} motions to close debate${m.reason ? " on the grounds that " + m.reason : ""}.`;
    }
    return `${name} motions for ${MOTION_TYPES[m.type].label}.`;
  }

  // --------------------------------------------------------------- gating

  function canDo(state, action, ctx) {
    ctx = ctx || {};
    switch (action) {
      case "openFloor":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can open the floor.");
        if (![STAGES.GENERAL_DEBATE].includes(state.stage)) return no("The floor can only be opened from general debate.");
        return yes();
      case "raisePlacardMotion":
        if (state.stage !== STAGES.FLOOR_OPEN || (state.motionWindow && state.motionWindow.closed))
          return no("The floor is currently closed for motions.");
        return yes();
      case "submitMotion":
        if (state.stage !== STAGES.FLOOR_OPEN || (state.motionWindow && state.motionWindow.closed))
          return no("The floor is currently closed for motions.");
        return yes();
      case "closeMotionWindow":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can close the floor.");
        if (state.stage !== STAGES.FLOOR_OPEN) return no("The floor isn't open.");
        return yes();
      case "beginVoting":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can begin voting.");
        if (state.stage !== STAGES.MOTION_REVIEW) return no("There is nothing queued to vote on yet.");
        return yes();
      case "vote":
        if (state.stage !== STAGES.PROCEDURAL_VOTING || !state.currentVote || state.currentVote.resolved)
          return no("There is no motion currently being voted on.");
        if (isAI(state, ctx.slug)) return no("AI Delegate votes are cast automatically.");
        if (state.currentVote.votes[ctx.slug]) return no("You have already voted on this motion.");
        return yes();
      case "tally":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can close voting and announce the result.");
        if (state.stage !== STAGES.PROCEDURAL_VOTING || !state.currentVote) return no("No vote is open.");
        return yes();
      case "raisePlacardSpeak":
        if (state.stage !== STAGES.MODERATED_CAUCUS) return no("Placards for speaking are only raised during a moderated caucus.");
        return yes();
      case "recognizeSpeaker":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can recognize the next speaker.");
        if (state.stage !== STAGES.MODERATED_CAUCUS) return no("No moderated caucus is in progress.");
        if (state.caucus.current) return no("A delegate currently has the floor.");
        return yes();
      case "endSpeech":
        if (!state.caucus || state.caucus.current !== ctx.slug) return no("You do not currently have the floor.");
        return yes();
      case "requestExtension":
        if (state.stage !== STAGES.EXTENSION_WINDOW) return no("The chair has not opened an extension window.");
        return yes();
      case "openExtensionWindow":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can open an extension window.");
        if (!state.caucus) return no("No caucus is running.");
        if (state.caucus.extended) return no("This caucus has already been extended once.");
        return yes();
      case "endCaucus":
        if (!isChairVisitor(state, ctx.visitorId)) return no("Only the chair can end the caucus.");
        if (!state.caucus) return no("No caucus is running.");
        return yes();
      case "closeDebate":
        if (ctx.delegateType === "ai") return no("AI Delegates cannot initiate a motion to close debate.");
        return yes();
      default:
        return yes();
    }
    function yes() { return { ok: true }; }
    function no(reason) { return { ok: false, reason }; }
  }

  // --------------------------------------------------------- floor & motions

  function openFloor(state, visitorId) {
    const g = canDo(state, "openFloor", { visitorId });
    if (!g.ok) return g;
    state.stage = STAGES.FLOOR_OPEN;
    state.motionWindow = { openedAt: nowMs(), closesAt: nowMs() + state.settings.motionWindowSec * 1000, closed: false };
    state.placards = [];
    state.aiSuggestionCount = {};
    chair(state, "The floor is now open for motions. Are there any motions on the floor?");
    return { ok: true };
  }

  function raisePlacard(state, slug, visitorId, mySlugs) {
    if (state.stage === STAGES.MODERATED_CAUCUS) {
      const g = canDo(state, "raisePlacardSpeak", {});
      if (!g.ok) return g;
      if (!mySlugs.includes(slug) && !isAI(state, slug)) return { ok: false, reason: "You can only raise your own placard." };
      if (isAI(state, slug)) {
        const elapsed = nowMs() - state.caucus.startedAt;
        if (elapsed < state.settings.aiHumanFirstSec * 1000)
          return { ok: false, reason: "Human Delegates get the floor first." };
      }
      if (!state.caucus.requests) state.caucus.requests = [];
      if (state.caucus.requests.some(r => r.slug === slug)) return { ok: true };
      state.caucus.requests.push({ slug, ts: nowMs() });
      system(state, `${nameOf(state, slug)} has raised its placard.`);
      return { ok: true };
    }
    const g = canDo(state, "raisePlacardMotion", {});
    if (!g.ok) return g;
    if (!mySlugs.includes(slug)) return { ok: false, reason: "You can only raise your own placard." };
    if (state.placards.some(p => p.slug === slug)) return { ok: true };
    state.placards.push({ slug, ts: nowMs() });
    system(state, `${nameOf(state, slug)} has raised its placard.`);
    return { ok: true };
  }

  function lowerPlacard(state, slug) {
    state.placards = state.placards.filter(p => p.slug !== slug);
    if (state.caucus && state.caucus.requests) state.caucus.requests = state.caucus.requests.filter(r => r.slug !== slug);
    return { ok: true };
  }

  function nameOf(state, slug) { const c = findCountry(state, slug); return c ? c.name : slug; }

  function validateMotion(state, m, delegateType) {
    const type = MOTION_TYPES[m.type];
    if (!type) return "Unknown motion type.";
    if (type.humanOnly && delegateType === "ai") return "AI Delegates cannot propose motions to close debate.";
    if (delegateType === "ai") return "This AI-generated motion requires approval from a Human Delegate.";

    if (m.type === "MODERATED_CAUCUS" || m.type === "UNMODERATED_CAUCUS") {
      if (!m.totalSec || m.totalSec < type.minTotal * 60 || m.totalSec > type.maxTotal * 60)
        return `Total duration must be between ${type.minTotal} and ${type.maxTotal} minutes.`;
    }
    if (m.type === "MODERATED_CAUCUS") {
      if (!m.topic || !m.topic.trim()) return "A moderated caucus needs a topic.";
      if (!m.speakSec || m.speakSec < type.minSpeak || m.speakSec > type.maxSpeak)
        return "The proposed speaking time is incompatible with the total caucus duration.";
      if (m.speakSec > m.totalSec) return "The proposed speaking time is incompatible with the total caucus duration.";
    }
    if (m.type === "UNMODERATED_CAUCUS" && (!m.purpose || !m.purpose.trim()))
      return "An unmoderated caucus needs a stated purpose.";
    if (m.type === "EXTEND_CAUCUS") {
      if (state.stage !== STAGES.EXTENSION_WINDOW) return "The chair has not opened an extension window.";
      if (state.caucus.extended) return "The current caucus has already been extended.";
      if (!m.extraSec || m.extraSec <= 0 || m.extraSec > state.caucus.totalSec)
        return "The extension cannot exceed the original caucus duration.";
    }
    if (m.type === "CLOSE_DEBATE" && (!m.reason || !m.reason.trim()))
      return "A motion to close debate needs a stated reason.";

    const activeWindow = m.type === "EXTEND_CAUCUS" ? STAGES.EXTENSION_WINDOW : STAGES.FLOOR_OPEN;
    if (state.stage !== activeWindow) return "The floor is currently closed for motions.";
    if (m.type !== "EXTEND_CAUCUS" && state.motionWindow && state.motionWindow.closed)
      return "The floor is currently closed for motions.";

    const dup = state.motionQueue.some(q => q.submittedBySlug === m.submittedBySlug &&
      ["Queued", "Accepted", "Currently Voting"].includes(q.status) && (m.type !== "EXTEND_CAUCUS" || q.type === "EXTEND_CAUCUS"));
    if (dup) return "You have already submitted a motion during this round.";

    return null;
  }

  function submitMotion(state, input, submittedBySlug, delegateType) {
    const country = findCountry(state, submittedBySlug);
    if (!country) return { ok: false, reason: "That delegation is not part of this conference." };
    const m = {
      id: genId("mo"),
      type: input.type,
      submittedBySlug,
      submittedByName: country.name,
      delegateType,
      topic: input.topic || "", purpose: input.purpose || "",
      totalSec: input.totalSec || 0, speakSec: input.speakSec || 0, extraSec: input.extraSec || 0,
      reason: input.reason || "", caucusId: state.caucus ? state.caucus.id : null,
      submittedAt: nowMs(),
      humanApprovalStatus: "n/a", humanApproverSlug: null,
      status: "Queued", votesFor: 0, votesAgainst: 0, result: null,
    };
    const err = validateMotion(state, m, delegateType);
    if (err) return { ok: false, reason: err };

    state.motionQueue.push(m);
    const sentence = motionSentence(country.name, delegateType, m);
    if (m.type !== "EXTEND_CAUCUS") chair(state, `${country.name}, to what point or motion do you rise?`);
    addMessage(state, "delegate", submittedBySlug, country.name, delegateType === "human" ? "human" : "ai", sentence);
    return { ok: true, motion: m };
  }

  function closeMotionWindow(state, visitorId) {
    const g = canDo(state, "closeMotionWindow", { visitorId });
    if (!g.ok) return g;
    state.motionWindow.closed = true;
    state.aiSuggestions.forEach(s => { if (s.humanApprovalStatus === "Pending Human Approval") s.humanApprovalStatus = "Expired"; });
    const eligible = state.motionQueue.filter(q => q.status === "Queued");
    const sorted = sortByPriority(eligible);
    sorted.forEach((m, i) => { m.status = "Accepted"; m.priorityOrder = i + 1; });
    state.stage = STAGES.MOTION_REVIEW;
    if (sorted.length) {
      chair(state, "Seeing no further motions, we will now move into voting procedure, beginning with the most disruptive motion.");
    } else {
      chair(state, "Seeing no motions, we return to general debate.");
      state.stage = STAGES.GENERAL_DEBATE;
    }
    return { ok: true };
  }

  // ------------------------------------------------------------ priority

  function sortByPriority(motions) {
    const arr = motions.slice().sort((a, b) => {
      const ra = MOTION_TYPES[a.type].rank, rb = MOTION_TYPES[b.type].rank;
      if (ra !== rb) return ra - rb;
      if (a.totalSec !== b.totalSec) return b.totalSec - a.totalSec;
      if (a.type === "MODERATED_CAUCUS" && a.speakSec !== b.speakSec) return b.speakSec - a.speakSec;
      if (a.delegateType !== b.delegateType) return a.delegateType === "human" ? -1 : 1;
      if (a.submittedAt !== b.submittedAt) return a.submittedAt - b.submittedAt;
      return 0;
    });
    arr.forEach((m, i) => {
      if (i === 0) { m.priorityReason = "Most procedurally disruptive motion type under consideration."; return; }
      const prev = arr[i - 1];
      if (MOTION_TYPES[m.type].rank !== MOTION_TYPES[prev.type].rank) m.priorityReason = "A less disruptive motion type than the one above.";
      else if (m.totalSec !== prev.totalSec) m.priorityReason = "Shorter total caucus duration than the motion above.";
      else if (m.type === "MODERATED_CAUCUS" && m.speakSec !== prev.speakSec) m.priorityReason = "Shorter individual speaking time than the motion above.";
      else if (m.delegateType !== prev.delegateType) m.priorityReason = "Human Delegate motions are considered before AI-originated motions when otherwise equally disruptive.";
      else if (m.submittedAt !== prev.submittedAt) m.priorityReason = "Submitted slightly later than the motion above.";
      else m.priorityReason = "Exact tie with the motion above — the chair may resolve the order manually.";
    });
    return arr;
  }

  // ------------------------------------------------------------- voting

  function votingThreshold(eligible, type) {
    const simple = Math.floor(eligible / 2) + 1;
    const twoThirds = Math.ceil((eligible * 2) / 3);
    return type === "CLOSE_DEBATE" ? twoThirds : simple;
  }

  function beginVoting(state, visitorId) {
    const g = canDo(state, "beginVoting", { visitorId });
    if (!g.ok) return g;
    const next = state.motionQueue.filter(m => m.status === "Accepted").sort((a, b) => a.priorityOrder - b.priorityOrder)[0];
    if (!next) { state.stage = STAGES.GENERAL_DEBATE; return { ok: true }; }
    return openVoteOn(state, next);
  }

  function openVoteOn(state, motion) {
    state.stage = STAGES.PROCEDURAL_VOTING;
    motion.status = "Currently Voting";
    state.currentVote = { motionId: motion.id, opensAt: nowMs(), closesAt: nowMs() + 30000, votes: {}, resolved: false };
    chair(state, `We will now vote on ${motion.submittedByName}'s motion: a ${motion.type === "MODERATED_CAUCUS" ? fmtMin(motion.totalSec) + " moderated caucus on " + motion.topic : motion.type === "UNMODERATED_CAUCUS" ? fmtMin(motion.totalSec) + " unmoderated caucus" : motion.type === "EXTEND_CAUCUS" ? "extending the caucus by " + fmtSpeak(motion.extraSec) : "closing debate"}. In favor, or against?`);
    // AI seats vote immediately — there is no "AI clicking a button," the
    // engine computes their simulated position right away.
    aiSeats(state).forEach(c => { state.currentVote.votes[c.slug] = generateAIVote(state, motion, c.slug); });
    return { ok: true, motion };
  }

  function castVote(state, slug, choice) {
    const g = canDo(state, "vote", { slug });
    if (!g.ok) return g;
    state.currentVote.votes[slug] = choice;
    return { ok: true };
  }

  function tally(state, visitorId) {
    const g = canDo(state, "tally", { visitorId });
    if (!g.ok) return g;
    const motion = state.motionQueue.find(m => m.id === state.currentVote.motionId);
    const votes = state.currentVote.votes;
    const eligible = state.roster.length;
    const votesFor = Object.values(votes).filter(v => v === "for").length;
    const votesAgainst = Object.values(votes).filter(v => v === "against").length;
    const required = votingThreshold(eligible, motion.type);
    let passed = votesFor >= required;

    let humanNote = "";
    if (state.settings.humanMajoritySafeguard) {
      const hSeats = humanSeats(state);
      const humanEligible = hSeats.length;
      const humanFor = hSeats.filter(c => votes[c.slug] === "for").length;
      const humanRequired = humanEligible > 0 ? votingThreshold(humanEligible, motion.type) : 0;
      if (humanEligible > 0 && humanFor < humanRequired) {
        passed = false;
        humanNote = ` (Failed the Human Delegate majority safeguard: ${humanFor}/${humanEligible} human votes in favor, ${humanRequired} required.)`;
      }
    }

    motion.votesFor = votesFor; motion.votesAgainst = votesAgainst;
    motion.status = passed ? "Passed" : "Failed";
    motion.result = passed ? "Passed" : "Failed";
    chair(state, `With ${votesFor} votes in favor and ${votesAgainst} votes against, this motion ${passed ? "passes" : "fails"}.${humanNote}`);
    state.currentVote.resolved = true;
    state.currentVote = null;

    if (passed) {
      state.motionQueue.filter(m => m.status === "Accepted").forEach(m => { m.status = "Not Considered"; });
      return advanceOnPass(state, motion);
    }
    const next = state.motionQueue.filter(m => m.status === "Accepted").sort((a, b) => a.priorityOrder - b.priorityOrder)[0];
    if (next) return openVoteOn(state, next);
    if (motion.type === "EXTEND_CAUCUS") {
      state.stage = STAGES.MODERATED_CAUCUS === state.caucus?.priorStage ? state.caucus.priorStage : state.stage;
      endCaucus(state, state.creatorVisitorId, true);
    } else {
      chair(state, "Seeing no further motions passing, we return to general debate.");
      state.stage = STAGES.GENERAL_DEBATE;
    }
    return { ok: true };
  }

  function advanceOnPass(state, motion) {
    if (motion.type === "MODERATED_CAUCUS") return beginCaucus(state, "MODERATED_CAUCUS", motion);
    if (motion.type === "UNMODERATED_CAUCUS") return beginCaucus(state, "UNMODERATED_CAUCUS", motion);
    if (motion.type === "EXTEND_CAUCUS") {
      state.caucus.totalSec += motion.extraSec;
      state.caucus.endsAt += motion.extraSec * 1000;
      state.caucus.extended = true;
      state.stage = state.caucus.type;
      state.extensionWindow = null;
      chair(state, `This caucus is extended by ${fmtSpeak(motion.extraSec)}. We continue.`);
      return { ok: true };
    }
    if (motion.type === "CLOSE_DEBATE") {
      state.stage = STAGES.SUBSTANTIVE_VOTING;
      chair(state, "Debate on this topic is now closed. The committee moves toward substantive voting procedure. (This prototype stops here — no resolution text is generated or approved automatically.)");
      return { ok: true };
    }
    return { ok: true };
  }

  // ------------------------------------------------------------- caucuses

  function beginCaucus(state, type, motion) {
    state.stage = type === "MODERATED_CAUCUS" ? STAGES.MODERATED_CAUCUS : STAGES.UNMODERATED_CAUCUS;
    state.caucus = {
      id: genId("cx"), type, topic: motion.topic || motion.purpose,
      totalSec: motion.totalSec, speakSec: motion.speakSec || null,
      startedAt: nowMs(), endsAt: nowMs() + motion.totalSec * 1000,
      proposerSlug: motion.submittedBySlug, proposerChoicePending: type === "MODERATED_CAUCUS",
      proposerChoiceOpenedAt: nowMs(), speakerWindowOpenedAt: nowMs(),
      speakFirst: null, requests: [], current: null, speechEndsAt: null, spoken: [], consecutiveAI: 0,
      extended: false, aiContributed: {},
    };
    if (type === "MODERATED_CAUCUS") {
      chair(state, `With this motion passing, we are now in a ${fmtMin(motion.totalSec)} moderated caucus with a ${fmtSpeak(motion.speakSec)} individual speaking time on the topic of ${motion.topic}.`);
      chair(state, `${motion.submittedByName}, as the country that proposed this motion, would you like to speak first or last?`);
    } else {
      chair(state, `With this motion passing, we are now in a ${fmtMin(motion.totalSec)} unmoderated caucus for the purpose of ${motion.purpose}.`);
      system(state, "No cameras, no formal recognition needed — delegates may negotiate freely until time runs out.");
    }
    return { ok: true };
  }

  function chooseSpeakOrder(state, choice) {
    if (!state.caucus || !state.caucus.proposerChoicePending) return { ok: false, reason: "Nothing pending." };
    state.caucus.speakFirst = choice === "first";
    state.caucus.proposerChoicePending = false;
    if (choice === "first") state.caucus.requests.push({ slug: state.caucus.proposerSlug, ts: nowMs(), reserved: "first" });
    else state.caucus.reserveLastFor = state.caucus.proposerSlug;
    state.caucus.speakerWindowOpenedAt = nowMs();
    chair(state, `${nameOf(state, state.caucus.proposerSlug)} will speak ${choice}.`);
    return { ok: true };
  }

  function nextSpeakerSlug(state) {
    const c = state.caucus;
    const pending = c.requests.filter(r => !c.spoken.includes(r.slug));
    if (!pending.length) return null;
    const humansPending = pending.filter(r => !isAI(state, r.slug));
    const untouchedHumans = humansPending.filter(r => !c.spoken.includes(r.slug));
    if (untouchedHumans.length && c.consecutiveAI >= 0 && (humansPending.length || c.consecutiveAI < 2)) {
      if (untouchedHumans.length) return untouchedHumans[0].slug;
    }
    if (humansPending.length && c.consecutiveAI >= 2) return humansPending[0].slug;
    const aiPending = pending.filter(r => isAI(state, r.slug));
    if (!humansPending.length) return aiPending.length ? aiPending[0].slug : null;
    if (c.consecutiveAI >= 2) return humansPending[0].slug;
    return pending[0].slug;
  }

  function doRecognize(state, slug) {
    const c = state.caucus;
    c.current = slug;
    c.speechEndsAt = nowMs() + (c.speakSec || 60) * 1000;
    c.requests = c.requests.filter(r => r.slug !== slug);
    c.consecutiveAI = isAI(state, slug) ? c.consecutiveAI + 1 : 0;
    chair(state, `${nameOf(state, slug)}, you have the floor.`);
    if (isAI(state, slug)) {
      const priorSpeeches = state.messages.filter(m => m.kind === "delegate" && m.ts >= c.startedAt);
      const text = generateAISpeech(state, slug, c.topic, priorSpeeches);
      addMessage(state, "delegate", slug, nameOf(state, slug), "ai", text);
      c.spoken.push(slug);
      c.current = null;
      c.speechEndsAt = null;
      c.speakerWindowOpenedAt = nowMs();
    }
    return { ok: true, slug };
  }

  function recognizeSpeaker(state, visitorId) {
    const g = canDo(state, "recognizeSpeaker", { visitorId });
    if (!g.ok) return g;
    const slug = nextSpeakerSlug(state);
    if (!slug) return { ok: false, reason: "No delegates are currently requesting to speak." };
    return doRecognize(state, slug);
  }

  // Lets the chair pick a specific delegate off the raised-placard list,
  // rather than only the automatic human-priority pick.
  function recognizeSpecific(state, slug, visitorId) {
    const g = canDo(state, "recognizeSpeaker", { visitorId });
    if (!g.ok) return g;
    const c = state.caucus;
    if (!c.requests.some(r => r.slug === slug)) {
      return { ok: false, reason: `${nameOf(state, slug)} has not raised its placard to speak.` };
    }
    return doRecognize(state, slug);
  }

  function endSpeech(state, slug, text) {
    const g = canDo(state, "endSpeech", { slug });
    if (!g.ok) return g;
    addMessage(state, "delegate", slug, nameOf(state, slug), "human", text || "(yields the remainder of their time)");
    state.caucus.spoken.push(slug);
    state.caucus.current = null;
    state.caucus.speechEndsAt = null;
    state.caucus.speakerWindowOpenedAt = nowMs();
    return { ok: true };
  }

  function aiContribution(state) {
    if (!state.caucus || state.caucus.type !== "UNMODERATED_CAUCUS") return { ok: false, reason: "Not in an unmoderated caucus." };
    const c = state.caucus;
    const available = aiSeats(state).filter(s => !c.aiContributed[s.slug]);
    if (!available.length) return { ok: false, reason: "Every AI Delegate has already contributed once." };
    const slug = available[0].slug;
    const text = generateAISpeech(state, slug, c.topic, state.messages.filter(m => m.kind === "delegate" && m.ts >= c.startedAt));
    addMessage(state, "delegate", slug, nameOf(state, slug), "ai", text);
    c.aiContributed[slug] = true;
    return { ok: true };
  }

  function openExtensionWindow(state, visitorId) {
    const g = canDo(state, "openExtensionWindow", { visitorId });
    if (!g.ok) return g;
    state.caucus.priorStage = state.stage;
    state.stage = STAGES.EXTENSION_WINDOW;
    state.extensionWindow = { openedAt: nowMs() };
    chair(state, "Are there any motions to extend the current caucus?");
    return { ok: true };
  }

  function endCaucus(state, visitorId, skipGuard) {
    if (!skipGuard) { const g = canDo(state, "endCaucus", { visitorId }); if (!g.ok) return g; }
    const type = state.caucus.type === "MODERATED_CAUCUS" ? "moderated caucus" : "unmoderated caucus";
    chair(state, `Thank you, delegates. The time for this ${type} has elapsed.`);
    state.history.push({ ts: nowMs(), type: "caucus-complete", caucus: state.caucus });
    state.caucus = null;
    state.extensionWindow = null;
    state.round += 1;
    state.stage = STAGES.GENERAL_DEBATE;
    chair(state, "Seeing no motions to extend, the floor is now open for motions.");
    return openFloor(state, visitorId);
  }

  // ---------------------------------------------------- AI chair autonomy
  //
  // When a conference's chair is configured as AI, nobody should have to
  // click through "Open Floor" / "Recognize Next Speaker" / "Tally" on its
  // behalf — the AI chair drives procedure itself. This is called on an
  // interval by whichever tab(s) happen to be open; it reads the latest
  // saved state and only acts when a real condition is met, so it is safe
  // for more than one open tab to call it (each no-ops once another tab's
  // call has already moved the state on). Calls use state.creatorVisitorId
  // (captured once, at init) so they satisfy the normal chair-authority
  // check without weakening it for anyone else.
  function autoAdvanceIfAIChair(state) {
    if (state.chairType !== "ai") return false;
    const op = state.creatorVisitorId;
    const S = STAGES;
    if (state.stage === S.GENERAL_DEBATE) {
      return openFloor(state, op).ok;
    }
    if (state.stage === S.FLOOR_OPEN && state.motionWindow && !state.motionWindow.closed &&
        nowMs() >= state.motionWindow.closesAt) {
      return closeMotionWindow(state, op).ok;
    }
    if (state.stage === S.MOTION_REVIEW) {
      return beginVoting(state, op).ok;
    }
    if (state.stage === S.PROCEDURAL_VOTING && state.currentVote) {
      const everyoneVoted = state.roster.every(c => state.currentVote.votes[c.slug]);
      if (everyoneVoted || nowMs() >= state.currentVote.closesAt) return tally(state, op).ok;
      return false;
    }
    if (state.stage === S.MODERATED_CAUCUS && state.caucus) {
      const c = state.caucus;
      if (c.proposerChoicePending) {
        if (isAI(state, c.proposerSlug) || nowMs() - c.proposerChoiceOpenedAt > 15000) {
          return chooseSpeakOrder(state, "first").ok;
        }
        return false;
      }
      if (!c.current) {
        if (nowMs() >= c.endsAt) {
          return c.extended ? endCaucus(state, op).ok : openExtensionWindow(state, op).ok;
        }
        if (c.requests.length && nowMs() - (c.speakerWindowOpenedAt || 0) > 5000) {
          return recognizeSpeaker(state, op).ok;
        }
      }
      return false;
    }
    if (state.stage === S.UNMODERATED_CAUCUS && state.caucus && nowMs() >= state.caucus.endsAt) {
      return endCaucus(state, op).ok;
    }
    if (state.stage === S.EXTENSION_WINDOW && state.extensionWindow &&
        nowMs() - state.extensionWindow.openedAt > 15000) {
      return endCaucus(state, op).ok;
    }
    return false;
  }

  // ------------------------------------------- human chair: typed commands
  //
  // There is no LLM anywhere in this app, so this is a small fixed-phrase
  // command grammar, not open-ended natural-language understanding. Text
  // typed by the chair that doesn't match a recognized phrasing is treated
  // as the chair simply speaking (chairSay), not silently dropped.
  function matchCountryByName(state, text) {
    const t = text.trim().toLowerCase();
    if (!t) return null;
    return state.roster.find(c => c.name.toLowerCase() === t) ||
      state.roster.find(c => c.name.toLowerCase().startsWith(t)) ||
      state.roster.find(c => c.slug === t.replace(/\s+/g, "-"));
  }

  function parseCommand(state, text) {
    const low = text.trim().toLowerCase();
    if (!low) return null;
    if (/^open(\s+the)?\s+floor\b/.test(low)) return { action: "openFloor" };
    if (/^close(\s+the)?\s+(motion\s+)?(floor|window)\b/.test(low)) return { action: "closeMotionWindow" };
    if (/^(begin|start)\s+voting\b/.test(low)) return { action: "beginVoting" };
    if (/^(tally|announce( the result)?|close voting)\b/.test(low)) return { action: "tally" };
    if (/^end(\s+the)?\s+caucus\b/.test(low)) return { action: "endCaucus" };
    if (/^(open\s+)?extension(\s+window)?\b/.test(low)) return { action: "openExtensionWindow" };
    let m;
    if ((m = low.match(/^(?:recognize|call on|let)\s+(.+?)(?:\s+speak)?$/))) {
      const who = m[1].trim();
      if (who === "next" || who === "the next speaker") return { action: "recognizeSpeaker" };
      const c = matchCountryByName(state, who);
      if (c) return { action: "recognizeSpecific", slug: c.slug };
      return { action: "error", reason: `No delegate matching "${m[1]}" in this roster.` };
    }
    if ((m = low.match(/^approve\s+(.+)$/))) {
      const c = matchCountryByName(state, m[1]);
      if (c) return { action: "approveSuggestion", slug: c.slug };
    }
    if ((m = low.match(/^reject\s+(.+)$/))) {
      const c = matchCountryByName(state, m[1]);
      if (c) return { action: "rejectSuggestion", slug: c.slug };
    }
    return null;
  }

  function chairSay(state, text) {
    chair(state, text);
    return { ok: true };
  }

  // --------------------------------------------------------------- AI logic

  function topicCoverageTags(state) {
    const text = state.messages.map(m => m.text).join(" ").toLowerCase() +
      " " + state.motionQueue.map(m => m.topic + " " + m.purpose).join(" ").toLowerCase() +
      " " + state.aiSuggestions.map(m => m.topic).join(" ").toLowerCase();
    return Object.keys(ASPECTS).filter(tag => text.includes(ASPECTS[tag].topic.split(" ").slice(-2).join(" ")) || text.includes(tag));
  }

  function generateAISuggestion(state, slug) {
    const persona = personaFor(slug);
    const covered = topicCoverageTags(state);
    const tag = persona.tags.find(t => !covered.includes(t)) || persona.tags[0];
    const aspect = ASPECTS[tag];
    const name = nameOf(state, slug);
    return {
      type: "MODERATED_CAUCUS",
      submittedBySlug: slug, submittedByName: name, delegateType: "ai",
      topic: aspect.topic,
      totalSec: 12 * 60, speakSec: 60,
      reason: `Previous contributions have focused on other aspects of ${state.topicShort}. ${name} believes the committee should also discuss ${aspect.reason}.`,
    };
  }

  function isDuplicateTopic(state, topic) {
    const words = topic.toLowerCase().split(/\W+/).filter(w => w.length > 4);
    const existing = state.motionQueue.concat(state.aiSuggestions).map(m => (m.topic || "").toLowerCase());
    return existing.some(t => words.filter(w => t.includes(w)).length >= Math.max(2, Math.ceil(words.length * 0.5)));
  }

  function maybeGenerateAISuggestions(state) {
    if (state.stage !== STAGES.FLOOR_OPEN || !state.motionWindow || state.motionWindow.closed) return false;
    if (nowMs() - state.motionWindow.openedAt < state.settings.aiHumanFirstSec * 1000) return false;
    const shownThisRound = state.aiSuggestions.filter(s => s.round === state.round).length;
    if (shownThisRound >= state.settings.aiMaxSuggestionsPerWindow) return false;
    let changed = false;
    for (const c of aiSeats(state)) {
      if (shownThisRound + (changed ? 1 : 0) >= state.settings.aiMaxSuggestionsPerWindow) break;
      if ((state.aiCooldownUntilRound[c.slug] || 0) > state.round) continue;
      if (state.aiSuggestionCount[c.slug]) continue;
      const suggestion = generateAISuggestion(state, c.slug);
      if (isDuplicateTopic(state, suggestion.topic)) { state.aiSuggestionCount[c.slug] = 1; continue; }
      suggestion.id = genId("ai");
      suggestion.round = state.round;
      suggestion.humanApprovalStatus = "Pending Human Approval";
      suggestion.dismissedBy = [];
      suggestion.submittedAt = nowMs();
      state.aiSuggestions.push(suggestion);
      state.aiSuggestionCount[c.slug] = 1;
      changed = true;
    }
    return changed;
  }

  function approveAISuggestion(state, suggestionId, approverSlug) {
    const s = state.aiSuggestions.find(x => x.id === suggestionId);
    if (!s) return { ok: false, reason: "Suggestion not found." };
    if (s.humanApprovalStatus !== "Pending Human Approval") return { ok: false, reason: "This suggestion is no longer pending." };
    if (isAI(state, approverSlug)) return { ok: false, reason: "AI Delegates cannot approve motion suggestions." };
    const acceptedThisRound = state.aiAcceptedCount[state.round] || 0;
    if (acceptedThisRound >= state.settings.aiMaxAcceptedPerWindow)
      return { ok: false, reason: "Only one AI-originated motion may enter the formal queue this round." };

    s.humanApprovalStatus = "Human Approved";
    s.humanApproverSlug = approverSlug;
    system(state, `${nameOf(state, approverSlug)} has approved a motion suggestion from the ${s.submittedByName} AI Delegate.`);
    chair(state, `${s.submittedByName}, you have been recognized.`);
    const sub = submitMotion(state, s, s.submittedBySlug, "ai-approved");
    if (!sub.ok) return sub;
    sub.motion.humanApprovalStatus = "Human Approved";
    sub.motion.humanApproverSlug = approverSlug;
    sub.motion.delegateType = "ai";
    state.aiAcceptedCount[state.round] = acceptedThisRound + 1;
    return { ok: true };
  }

  function dismissAISuggestionFor(state, suggestionId, viewerSlug) {
    const s = state.aiSuggestions.find(x => x.id === suggestionId);
    if (!s) return { ok: false };
    if (!s.dismissedBy.includes(viewerSlug)) s.dismissedBy.push(viewerSlug);
    return { ok: true };
  }

  function chairRejectSuggestion(state, suggestionId, visitorId) {
    if (!isChairVisitor(state, visitorId)) return { ok: false, reason: "Only the chair can reject a suggestion globally." };
    const s = state.aiSuggestions.find(x => x.id === suggestionId);
    if (!s) return { ok: false };
    s.humanApprovalStatus = "Rejected";
    chair(state, `The chair has rejected the suggested motion from ${s.submittedByName} as not procedurally appropriate at this time.`);
    return { ok: true };
  }

  function generateAIVote(state, motion, slug) {
    const persona = personaFor(slug);
    const topicWords = (motion.topic || "").toLowerCase();
    const overlap = persona.tags.some(t => topicWords.includes(ASPECTS[t].topic.split(" ").slice(-2).join(" ")) || topicWords.includes(t));
    const h = hash(motion.id + slug) % 20;
    const base = overlap ? 65 : 42;
    const chance = clamp(base + h - 10, 5, 95);
    return (hash(slug + motion.id + "x") % 100) < chance ? "for" : "against";
  }

  const CLOSERS = [
    "This delegation believes the committee can find common ground here.",
    "We remain open to a compromise that keeps developing and developed states aligned.",
    "We ask fellow delegates to keep this concern in mind as debate continues.",
  ];

  function generateAISpeech(state, slug, caucusTopic, priorSpeeches) {
    const persona = personaFor(slug);
    const name = nameOf(state, slug);
    const others = priorSpeeches.filter(m => m.authorSlug && m.authorSlug !== slug);
    const seen = new Set();
    const refs = [];
    for (let i = others.length - 1; i >= 0 && refs.length < 2; i--) {
      if (!seen.has(others[i].authorSlug)) { seen.add(others[i].authorSlug); refs.unshift(others[i].authorName); }
    }
    const open = refs.length
      ? `${name} recognizes the point${refs.length > 1 ? "s" : ""} raised by ${refs.join(" and ")} regarding ${caucusTopic}.`
      : `${name} would like to address ${caucusTopic}.`;
    const closer = CLOSERS[hash(slug + caucusTopic) % CLOSERS.length];
    return `${open} ${persona.stance} ${closer}`;
  }

  // ---------------------------------------------------------------- public

  return {
    STAGES, STAGE_LABEL, MOTION_TYPES, ASPECTS,
    load, save, init, onUpdate,
    canDo, personaFor,
    openFloor, raisePlacard, lowerPlacard,
    submitMotion, validateMotion, closeMotionWindow,
    sortByPriority, votingThreshold,
    beginVoting, castVote, tally,
    beginCaucus, chooseSpeakOrder, recognizeSpeaker, recognizeSpecific, endSpeech, aiContribution,
    openExtensionWindow, endCaucus,
    maybeGenerateAISuggestions, approveAISuggestion, dismissAISuggestionFor, chairRejectSuggestion,
    generateAISuggestion, generateAIVote, generateAISpeech,
    autoAdvanceIfAIChair, parseCommand, chairSay,
    isChairVisitor, humanSeats, aiSeats, isAI, nameOf, findCountry,
  };
})();
