// Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------------- CONFETTI (canvas) ---------------- */
function initConfetti() {
  const c = document.getElementById("confetti");
  if (!c) return;

  const ctx = c.getContext("2d");
  let w, h;

  function resize() {
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  const parts = Array.from({ length: 180 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h - h,
    r: 2 + Math.random() * 4,
    s: 1 + Math.random() * 3.5,
    a: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.25,
  }));

  let running = true;

  function tick() {
    if (!running) return;

    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y += p.s;
      p.x += Math.sin(p.a) * 0.9;
      p.a += p.spin;

      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${(p.x / w) * 360}, 92%, 70%, 0.92)`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  tick();

  // auto stop after 6 seconds
  setTimeout(() => {
    running = false;
    ctx.clearRect(0, 0, w, h);
  }, 6000);
}

/* ---------------- HOLD TO UNLOCK (Final page - modal) ---------------- */
function initHoldToUnlock() {
  const hold = document.getElementById("holdBtn");
  const bar = document.getElementById("holdBar");
  const stage = document.getElementById("finalStage");

  // Not on final.html? Stop.
  if (!hold || !bar || !stage) return;

  let t = null;
  let start = 0;

  function unlock() {
    // open modal
    stage.classList.add("show");

    // reset + show question state
    if (window.__showAskCard) window.__showAskCard();
  }

  function reset() {
    if (t) clearInterval(t);
    t = null;
    start = 0;
    bar.style.width = "0%";
  }

  function begin() {
    start = Date.now();
    t = setInterval(() => {
      const dt = Date.now() - start;
      const pct = Math.min(100, (dt / 1700) * 100);
      bar.style.width = pct + "%";
      if (pct >= 100) {
        clearInterval(t);
        t = null;
        unlock();
      }
    }, 16);
  }

  // desktop
  hold.addEventListener("mousedown", begin);
  window.addEventListener("mouseup", reset);
  hold.addEventListener("mouseleave", reset);

  // mobile
  hold.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      begin();
    },
    { passive: false }
  );
  hold.addEventListener("touchend", reset);
}

/* ---------------- YES / NO GAME (Final page - Premium Modal) ---------------- */
function initYesNoFinal() {
  const stage = document.getElementById("finalStage");
  const closeBtn = document.getElementById("closeFinal");

  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const noMsg = document.getElementById("noMsg");

  const body = document.getElementById("finalBody");
  const celebrateCard = document.getElementById("celebrateCard");

  // Not on final.html? Stop.
  if (!stage || !yesBtn || !noBtn || !noMsg || !body || !celebrateCard) return;

  let noCount = 0;

  const noLines = [
    "Nice try 😌",
    "No is not available today.",
    "Are you sure? Try again 🙃",
    "Wrong button bestie 😂",
    "That’s not an option…",
    "I’ll pretend I didn’t see that.",
    "Ok listen… just say yes 😭",
    "I’m making the No button nervous.",
  ];

  function moveNoButton() {
    const parent = noBtn.parentElement;
    const rect = parent.getBoundingClientRect();
    parent.style.position = "relative";

    const maxX = Math.max(0, rect.width - noBtn.offsetWidth - 10);
    const maxY = Math.max(0, rect.height - noBtn.offsetHeight - 10);

    const x = Math.floor(Math.random() * (maxX + 1));
    const y = Math.floor(Math.random() * (maxY + 1));

    noBtn.style.position = "absolute";
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
  }

  function punishNo() {
    noCount++;
    noMsg.textContent = noLines[Math.min(noCount - 1, noLines.length - 1)];

    // Yes grows a bit
    const scale = Math.min(1.55, 1 + noCount * 0.08);
    yesBtn.style.transform = `scale(${scale})`;

    // No runs away
    moveNoButton();

    if (noCount === 3) noBtn.textContent = "No (are you sure?)";
    if (noCount === 5) noBtn.textContent = "No (this is embarrassing)";
    if (noCount >= 7) noBtn.textContent = "Okay okay 😭";
  }

  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    punishNo();
  });

  // run away on hover after first No (desktop)
  noBtn.addEventListener("mouseenter", () => {
    if (noCount >= 1) moveNoButton();
  });

  yesBtn.addEventListener("click", () => {
    body.style.display = "none";
    celebrateCard.classList.add("show");
    initConfetti();
  });

  closeBtn?.addEventListener("click", () => {
    stage.classList.remove("show");
  });

  // helper called by unlock
  window.__showAskCard = () => {
    // reset
    noCount = 0;
    noMsg.textContent = "";
    yesBtn.style.transform = "";
    noBtn.style.position = "";
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtn.textContent = "No 🙃";

    // show question again
    body.style.display = "block";
    celebrateCard.classList.remove("show");
  };
}

/* ---------------- FEEDBACK SURVEY (Quiz page) ---------------- */
function initFeedbackSurvey() {
  const box = document.getElementById("quizBox");
  if (!box) return;

const questions = [
  {
    id: "moment",
    q: "When did you first feel that our friendship was turning into something more?",
    a: [
      "I felt it slowly, over time",
      "There was one clear moment",
      "I didn’t expect it at all",
      "I think I always knew"
    ],
  },
  {
    id: "trust",
    q: "What made you trust me enough to cross that line with me?",
    a: [
      "You always felt safe",
      "You understood me deeply",
      "I could be myself with you",
      "It just felt right"
    ],
  },
  {
    id: "friendship",
    q: "What part of our friendship do you never want us to lose?",
    a: [
      "The way we talk about everything",
      "The comfort and honesty",
      "Our laughter and jokes",
      "Being best friends first"
    ],
  },
  {
    id: "closeness",
    q: "When do you feel most understood by me?",
    a: [
      "When we talk late at night",
      "When I don’t need to explain myself",
      "When you listen without judging",
      "When we’re just quiet together"
    ],
  },
  {
    id: "us",
    q: "What does being with your best friend and your partner feel like to you?",
    a: [
      "Safe and exciting",
      "Comfortable but special",
      "Deep and emotional",
      "Something I never knew I needed"
    ],
  },
  {
    id: "future",
    q: "Do you feel like we’re building something that will last?",
    a: [
      "Yes, without doubt",
      "Yes, and it feels right",
      "I feel hopeful and happy",
      "I want to find out together"
    ],
  },
];


  const state = { i: 0, answers: {} };

  function saveToLocal(noteText) {
    localStorage.setItem(
      "valentine_feedback",
      JSON.stringify({
        date: new Date().toISOString(),
        answers: state.answers,
        note: noteText || "",
      })
    );
  }

  function renderQuestion() {
    const item = questions[state.i];

    box.innerHTML = `
      <div class="section">
        <h2 style="margin:0 0 6px;">Question ${state.i + 1} of ${questions.length}</h2>
        <p style="margin:0 0 14px; color: var(--muted);">Pick one. No right or wrong 😄</p>

        <div class="titem" style="align-items:center;">
          <div class="dot"></div>
          <div class="tcontent">
            <h4 style="margin:0; font-size:18px;">${item.q}</h4>
          </div>
        </div>

        <div style="display:grid; gap:10px; margin-top:14px;">
          ${item.a
            .map(
              (txt, idx) => `
              <button class="btn" data-idx="${idx}" style="justify-content:flex-start; width:100%;">
                ${txt}
              </button>`
            )
            .join("")}
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
          <button class="btn" id="backBtn" ${state.i === 0 ? "disabled" : ""}>Back</button>
          <button class="btn primary" id="skipBtn">Skip</button>
        </div>
      </div>
    `;

    // Answer click
    $$(".btn[data-idx]", box).forEach((btn) => {
      btn.addEventListener("click", () => {
        const pick = Number(btn.dataset.idx);
        state.answers[item.id] = { q: item.q, a: item.a[pick] };

        if (state.i < questions.length - 1) {
          state.i += 1;
          renderQuestion();
        } else {
          renderSummary();
        }
      });
    });

    $("#backBtn", box)?.addEventListener("click", () => {
      if (state.i > 0) {
        state.i -= 1;
        renderQuestion();
      }
    });

    $("#skipBtn", box)?.addEventListener("click", () => {
      state.answers[item.id] = { q: item.q, a: "Skipped" };
      if (state.i < questions.length - 1) {
        state.i += 1;
        renderQuestion();
      } else {
        renderSummary();
      }
    });
  }

  function renderSummary() {
    const rows = questions
      .map((it) => {
        const ans = state.answers[it.id]?.a || "—";
        return `
          <div class="titem">
            <div class="dot"></div>
            <div class="tcontent">
              <h4>${it.q}</h4>
              <p><b>${ans}</b></p>
            </div>
          </div>
        `;
      })
      .join("");

    box.innerHTML = `
      <div class="section">
        <h2 style="margin:0 0 6px;">Your answers 💖</h2>
        <p style="margin:0 0 14px; color: var(--muted);">
          This stays on this device (private). You can edit by going back.
        </p>

        <div class="timeline">${rows}</div>

        <div class="section" style="margin-top:14px;">
          <h2 style="margin:0 0 10px;">One last thing…</h2>
          <p style="margin:0 0 10px; color: var(--muted);">Write me a tiny message (optional):</p>
          <textarea id="finalNote" rows="4"
            style="width:100%; padding:12px; border-radius:14px; border:1px solid var(--stroke); outline:none; font:inherit;"
            placeholder="Type here…"></textarea>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">
            <button class="btn" id="editBtn">Edit answers</button>
            <button class="btn primary" id="saveBtn">Save</button>
            <a class="btn" href="final.html">Go to Final</a>
          </div>

          <p id="saveMsg" style="margin:10px 0 0; color: var(--muted); font-size:13px;"></p>
        </div>
      </div>
    `;

    $("#editBtn", box)?.addEventListener("click", () => {
      state.i = 0;
      renderQuestion();
    });

    $("#saveBtn", box)?.addEventListener("click", () => {
      const noteText = $("#finalNote", box)?.value || "";
      saveToLocal(noteText);
      $("#saveMsg", box).textContent = "Saved ✅ (only on this device)";
    });
  }

  renderQuestion();
}
function initMusicToggle(){
  const audio = document.getElementById("bgMusic");
  const btn = document.getElementById("musicBtn");
  const label = document.getElementById("musicLabel");
  if(!audio || !btn || !label) return;

  const saved = localStorage.getItem("val_music") || "off";

  function updateUI(isPlaying){
    btn.classList.toggle("playing", isPlaying);
    label.textContent = isPlaying ? "Pause music" : "Play music";
  }

  // 🔁 Restore UI immediately
  updateUI(saved === "on");

  // 🔊 Resume playback AFTER first user interaction
  if(saved === "on"){
    const resume = async () => {
      try {
        await audio.play();
      } catch(e){}
      window.removeEventListener("click", resume);
      window.removeEventListener("touchstart", resume);
    };
    window.addEventListener("click", resume);
    window.addEventListener("touchstart", resume);
  }

  // 🎵 Button toggle
  btn.addEventListener("click", async () => {
    try{
      if(audio.paused){
        await audio.play();
        localStorage.setItem("val_music","on");
        updateUI(true);
      } else {
        audio.pause();
        localStorage.setItem("val_music","off");
        updateUI(false);
      }
    } catch(e){
      label.textContent = "Tap to play";
    }
  });
}


/* ---------------- Init (runs on every page safely) ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  initMusicToggle();  
  initFeedbackSurvey();  // runs only if #quizBox exists
  initYesNoFinal();      // runs only if modal final elements exist
  initHoldToUnlock();    // runs only if holdBtn + finalStage exist
});
