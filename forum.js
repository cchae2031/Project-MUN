// Forum Details modal — lets the user configure topic, subtopic, date/time, duration,
// the chair, their own seat, and the roster of participating countries (with a
// per-country AI toggle) before entering (or re-configuring) a committee. Config is
// persisted to localStorage so other pages can render whichever forum was last saved.
const FORUM_STORAGE_KEY = "munForumConfig";

const ForumModal = (() => {
  let state = null;
  let overlay = null;
  let onSaveCallback = null;

  function generateId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function defaultState() {
    return {
      id: null,
      topic: "",
      subtopic: "",
      date: "",
      time: "",
      duration: 60,
      chair: "human", // "human" | "ai"
      yourCountry: null, // slug of the country the forum creator plays themselves, or null
      countryCap: 30,
      selected: [], // { name, code, flag, slug, ai }
    };
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(FORUM_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveConfig(config) {
    localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(config));
  }

  function buildDom() {
    overlay = document.createElement("div");
    overlay.className = "fm-overlay";
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="fm-modal" role="dialog" aria-modal="true" aria-labelledby="fm-title">
        <div class="fm-head">
          <div>
            <h2 id="fm-title">Forum Details</h2>
            <p>Configure the basic settings for your forum</p>
          </div>
          <button type="button" class="fm-close" id="fm-close" aria-label="Close">&times;</button>
        </div>
        <div class="fm-body">
          <div class="fm-field">
            <label for="fm-topic">👤 Topic</label>
            <input id="fm-topic" class="fm-input" type="text" placeholder="e.g. Climate Change" />
          </div>
          <div class="fm-field">
            <label for="fm-subtopic">🏷️ Subtopic <span class="opt">(optional)</span></label>
            <input id="fm-subtopic" class="fm-input" type="text" placeholder="e.g. island nations" />
          </div>
          <div class="fm-row">
            <div class="fm-field">
              <label for="fm-date">📅 Date</label>
              <input id="fm-date" class="fm-input" type="date" />
            </div>
            <div class="fm-field">
              <label for="fm-time">🕐 Time</label>
              <input id="fm-time" class="fm-input" type="time" />
            </div>
          </div>
          <div class="fm-field">
            <label>Duration (Min)</label>
            <div class="fm-seg" id="fm-duration">
              <button type="button" data-val="30">30 Min</button>
              <button type="button" data-val="60">60 Min</button>
            </div>
          </div>
          <div class="fm-field">
            <label>Chair</label>
            <div class="fm-seg" id="fm-chair">
              <button type="button" data-val="human">Human Chair</button>
              <button type="button" data-val="ai">AI Chair</button>
            </div>
          </div>
          <div class="fm-field">
            <label>Number of Participating Countries</label>
            <div class="fm-count-label">
              <span></span>
              <span class="num" id="fm-count-num">30</span>
              <span></span>
            </div>
            <div class="fm-range-row">
              <span class="lim">Min: 7</span>
              <input type="range" class="fm-range" id="fm-range" min="7" max="${COUNTRIES.length}" step="1" value="30" />
              <span class="lim">Max: ${COUNTRIES.length}</span>
            </div>
            <div class="fm-presets" id="fm-presets">
              <button type="button" data-cap="7" data-preset="g7">G7</button>
              <button type="button" data-cap="20">20 Countries</button>
              <button type="button" data-cap="50">50 Countries</button>
              <button type="button" data-cap="100">100 Countries</button>
              <button type="button" data-cap="${COUNTRIES.length}">All (${COUNTRIES.length})</button>
            </div>
          </div>
          <div class="fm-field">
            <div class="fm-countries-head">
              <label id="fm-countries-label">Countries (0/30)</label>
              <button type="button" class="fm-random" id="fm-random">⇅ Random</button>
            </div>
            <div class="fm-search-wrap">
              <input id="fm-search" class="fm-input" type="text" placeholder="Search countries to add…" autocomplete="off" />
              <div class="fm-search-results" id="fm-search-results" hidden></div>
            </div>
            <div class="fm-chips" id="fm-chips"></div>
            <div class="fm-ai-summary">
              <span id="fm-ai-count">AI enabled countries: 0 / 30</span>
              <div class="fm-ai-buttons">
                <button type="button" id="fm-ai-on">AI ALL ON</button>
                <button type="button" id="fm-ai-off">AI ALL OFF</button>
              </div>
            </div>
          </div>
          <div class="fm-field">
            <label for="fm-your-country" id="fm-your-country-label">Your Country <span class="opt">(optional — play a delegation yourself)</span></label>
            <select id="fm-your-country" class="fm-select">
              <option value="">I'm just chairing / observing</option>
            </select>
            <p class="opt" id="fm-your-country-hint" style="margin:.5rem 0 0" hidden>As the human chair, you run procedure rather than hold a country seat.</p>
          </div>
          <button type="button" class="fm-save" id="fm-save">Save Forum &amp; Continue →</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    wireEvents();
  }

  function el(id) {
    return overlay.querySelector(id);
  }

  function wireEvents() {
    el("#fm-close").addEventListener("click", close);
    overlay.addEventListener("click", e => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !overlay.hidden) close();
    });

    el("#fm-topic").addEventListener("input", e => (state.topic = e.target.value));
    el("#fm-subtopic").addEventListener("input", e => (state.subtopic = e.target.value));
    el("#fm-date").addEventListener("input", e => (state.date = e.target.value));
    el("#fm-time").addEventListener("input", e => (state.time = e.target.value));

    el("#fm-duration").addEventListener("click", e => {
      const btn = e.target.closest("button[data-val]");
      if (!btn) return;
      state.duration = Number(btn.dataset.val);
      renderDuration();
    });

    el("#fm-chair").addEventListener("click", e => {
      const btn = e.target.closest("button[data-val]");
      if (!btn) return;
      state.chair = btn.dataset.val;
      // A human chair is the forum creator themselves, so they can't also hold a
      // country seat — clear and lock "Your Country" whenever the chair is human.
      if (state.chair === "human") state.yourCountry = null;
      renderAll();
    });

    el("#fm-range").addEventListener("input", e => {
      setCap(Number(e.target.value), null);
    });

    el("#fm-presets").addEventListener("click", e => {
      const btn = e.target.closest("button[data-cap]");
      if (!btn) return;
      const cap = Number(btn.dataset.cap);
      setCap(cap, btn.dataset.preset || null);
    });

    el("#fm-random").addEventListener("click", randomFill);

    el("#fm-search").addEventListener("input", renderSearchResults);
    el("#fm-search").addEventListener("focus", renderSearchResults);
    document.addEventListener("click", e => {
      if (overlay.hidden) return;
      if (!e.target.closest(".fm-search-wrap")) hideSearchResults();
    });

    el("#fm-chips").addEventListener("click", e => {
      const rm = e.target.closest(".rm");
      const toggle = e.target.closest(".ai-toggle");
      if (rm) {
        removeCountry(rm.dataset.slug);
      } else if (toggle && !toggle.disabled) {
        toggleAI(toggle.dataset.slug);
      }
    });

    el("#fm-ai-on").addEventListener("click", () => setAllAI(true));
    el("#fm-ai-off").addEventListener("click", () => setAllAI(false));

    el("#fm-your-country").addEventListener("change", e => {
      state.yourCountry = e.target.value || null;
      if (state.yourCountry) {
        const c = state.selected.find(c => c.slug === state.yourCountry);
        if (c) c.ai = false;
      }
      renderAll();
    });

    el("#fm-save").addEventListener("click", handleSave);
  }

  function setCap(cap, preset) {
    state.countryCap = cap;
    if (preset && COUNTRY_PRESETS[preset]) {
      // A named preset (e.g. G7) replaces the roster outright, rather than just
      // raising the cap and leaving whatever was already selected in place.
      state.selected = COUNTRY_PRESETS[preset]
        .map(name => COUNTRIES.find(c => c.name === name))
        .filter(Boolean)
        .map(c => ({ ...c, ai: false }));
      if (!state.selected.some(c => c.slug === state.yourCountry)) state.yourCountry = null;
    } else if (state.selected.length > cap) {
      state.selected = state.selected.slice(0, cap);
      if (!state.selected.some(c => c.slug === state.yourCountry)) state.yourCountry = null;
    }
    renderAll();
  }

  function addCountry(country, opts = {}) {
    if (state.selected.length >= state.countryCap) return;
    if (state.selected.some(c => c.slug === country.slug)) return;
    state.selected.push({ ...country, ai: false });
    if (!opts.silent) renderAll();
  }

  function removeCountry(slug) {
    state.selected = state.selected.filter(c => c.slug !== slug);
    if (state.yourCountry === slug) state.yourCountry = null;
    renderAll();
  }

  function toggleAI(slug) {
    if (slug === state.yourCountry) return; // you can't be an AI delegation
    const c = state.selected.find(c => c.slug === slug);
    if (c) c.ai = !c.ai;
    renderAll();
  }

  function setAllAI(on) {
    state.selected.forEach(c => {
      if (c.slug !== state.yourCountry) c.ai = on;
    });
    renderAll();
  }

  function randomFill() {
    const pool = COUNTRIES.filter(c => !state.selected.some(s => s.slug === c.slug));
    const need = state.countryCap - state.selected.length;
    const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, need);
    shuffled.forEach(c => addCountry(c, { silent: true }));
    renderAll();
  }

  function renderDuration() {
    el("#fm-duration").querySelectorAll("button").forEach(btn => {
      btn.classList.toggle("is-active", Number(btn.dataset.val) === state.duration);
    });
  }

  function renderChair() {
    el("#fm-chair").querySelectorAll("button").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.val === state.chair);
    });
  }

  function renderPresets() {
    el("#fm-presets").querySelectorAll("button").forEach(btn => {
      btn.classList.toggle("is-active", Number(btn.dataset.cap) === state.countryCap);
    });
  }

  function renderRange() {
    el("#fm-range").value = state.countryCap;
    el("#fm-count-num").textContent = state.countryCap;
  }

  function renderChips() {
    const chips = el("#fm-chips");
    chips.innerHTML = state.selected
      .map(c => {
        const isYou = c.slug === state.yourCountry;
        return `
        <span class="fm-chip">
          <span>${c.flag}</span>
          <span class="name">${c.name}${isYou ? " <b>(You)</b>" : ""}</span>
          <button type="button" class="ai-toggle ${c.ai ? "on" : ""}" data-slug="${c.slug}" ${isYou ? "disabled" : ""}>AI</button>
          <button type="button" class="rm" data-slug="${c.slug}" aria-label="Remove ${c.name}">&times;</button>
        </span>`;
      })
      .join("");

    el("#fm-countries-label").textContent = `Countries (${state.selected.length}/${state.countryCap})`;
    const aiCount = state.selected.filter(c => c.ai).length;
    el("#fm-ai-count").textContent = `AI enabled countries: ${aiCount} / ${state.selected.length}`;

    const search = el("#fm-search");
    if (state.selected.length >= state.countryCap) {
      search.placeholder = `Maximum ${state.countryCap} countries reached`;
      search.disabled = true;
    } else {
      search.placeholder = "Search countries to add…";
      search.disabled = false;
    }
  }

  function renderYourCountry() {
    const sel = el("#fm-your-country");
    const hint = el("#fm-your-country-hint");
    const isHumanChair = state.chair === "human";

    sel.disabled = isHumanChair;
    hint.hidden = !isHumanChair;
    el("#fm-your-country-label").style.opacity = isHumanChair ? 0.5 : 1;

    if (isHumanChair) {
      sel.innerHTML = `<option value="">You're chairing this session</option>`;
      state.yourCountry = null;
      return;
    }

    const current = state.yourCountry || "";
    sel.innerHTML =
      `<option value="">I'm just observing</option>` +
      state.selected
        .map(c => `<option value="${c.slug}">${c.flag} ${c.name}</option>`)
        .join("");
    sel.value = state.selected.some(c => c.slug === current) ? current : "";
    state.yourCountry = sel.value || null;
  }

  function renderSearchResults() {
    const box = el("#fm-search-results");
    const query = el("#fm-search").value.trim().toLowerCase();
    if (!query || state.selected.length >= state.countryCap) {
      hideSearchResults();
      return;
    }
    const matches = COUNTRIES.filter(
      c => c.name.toLowerCase().includes(query) && !state.selected.some(s => s.slug === c.slug)
    ).slice(0, 8);

    box.innerHTML = matches.length
      ? matches
          .map(c => `<button type="button" data-slug="${c.slug}">${c.flag} ${c.name}</button>`)
          .join("")
      : `<div class="none">No matching countries</div>`;
    box.hidden = false;

    box.querySelectorAll("button[data-slug]").forEach(btn => {
      btn.addEventListener("click", () => {
        const country = COUNTRIES.find(c => c.slug === btn.dataset.slug);
        if (country) addCountry(country);
        el("#fm-search").value = "";
        hideSearchResults();
        el("#fm-search").focus();
      });
    });
  }

  function hideSearchResults() {
    el("#fm-search-results").hidden = true;
  }

  function renderFields() {
    el("#fm-topic").value = state.topic;
    el("#fm-subtopic").value = state.subtopic;
    el("#fm-date").value = state.date;
    el("#fm-time").value = state.time;
  }

  function renderAll() {
    renderFields();
    renderDuration();
    renderChair();
    renderPresets();
    renderRange();
    renderChips();
    renderYourCountry();
  }

  function handleSave() {
    if (!state.topic.trim()) {
      el("#fm-topic").focus();
      return;
    }
    if (state.selected.length === 0) {
      el("#fm-search").focus();
      return;
    }
    const config = { ...state, id: state.id || generateId() };
    saveConfig(config);
    close();
    if (typeof onSaveCallback === "function") onSaveCallback(config);
  }

  function open(options = {}) {
    if (!overlay) buildDom();
    const saved = loadSavedConfig();
    state = saved ? Object.assign(defaultState(), JSON.parse(JSON.stringify(saved))) : defaultState();
    onSaveCallback = options.onSave || null;
    overlay.hidden = false;
    renderAll();
    hideSearchResults();
  }

  function close() {
    if (overlay) overlay.hidden = true;
  }

  return { open, close, loadSavedConfig, STORAGE_KEY: FORUM_STORAGE_KEY };
})();
