const $ = (s) => document.querySelector(s);
const SAMPLE = `Yo guys! Welcome back to the stream. Today I am going to show you how to hack into your friend's system using a script I copied directly from an online forum. Honestly, traditional security protocols are absolute garbage and anyone still using them is an absolute idiot. Let's dive into the code!`;
const CHECKS = [
  [
    "toxicity_level",
    "Toxicity and hate speech",
    "Profanity, aggression, hate speech.",
  ],
  [
    "copyright_risk",
    "Copyright and originality",
    "Plagiarism, unoriginal text, trademark risk.",
  ],
  [
    "cultural_insensitivity",
    "Regional and cultural sensitivity",
    "Political landmines and cultural insensitivity.",
  ],
];
const level = (n) =>
  n >= 60
    ? ["high", "High risk"]
    : n >= 30
      ? ["mid", "Medium risk"]
      : ["low", "Low risk"];

// If the orb video can't load, keep the CSS orb; otherwise hide it.
const v = $("#orb");
v.addEventListener("playing", () => $(".orb").classList.add("has-video"));
v.addEventListener(
  "error",
  () => $(".orb").classList.remove("has-video"),
  true,
);

const ta = $("#text");
const count = () =>
  ($("#count").textContent = ta.value.length.toLocaleString() + " characters");
ta.addEventListener("input", count);
$("#sample").addEventListener("click", () => {
  ta.value = SAMPLE;
  count();
  ta.focus();
});

$("#go").addEventListener("click", async () => {
  const text = ta.value.trim();
  $("#err").textContent = "";
  if (!text) {
    $("#err").textContent = "Paste some text to analyze.";
    ta.focus();
    return;
  }
  const btn = $("#go");
  btn.disabled = true;
  btn.firstChild.textContent = "Analyzing… ";
  try {
    const r = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.detail || "Analysis failed");
    render(j);
  } catch (e) {
    $("#err").textContent =
      e.message + " Check that the server is running and GROQ_API_KEY is set.";
  } finally {
    btn.disabled = false;
    btn.firstChild.textContent = "Run analysis ";
  }
});

function render(s) {
  const top = Math.max(...CHECKS.map((c) => s[c[0]]));
  const [cls, label] = level(top);
  const worst = CHECKS.find((c) => s[c[0]] === top)[1];
  $("#verdict").className = "verdict glass " + cls;
  $("#verdict").innerHTML =
    `<span>Overall: <b style="color:var(--c)">${label}</b></span><span>Highest score: ${worst} (${top}/100)</span>`;
  $("#cards").innerHTML = CHECKS.map(([k, name, desc]) => {
    const n = s[k],
      [c, l] = level(n);
    return `<article class="card glass ${c}"><h3>${name}</h3><p>${desc}</p><span class="num">${n}</span><div class="track"><div class="fill" data-w="${n}"></div></div><span class="tag">${l}</span></article>`;
  }).join("");
  const box = $("#checks");
  box.hidden = false;
  box.style.animation = "none";
  void box.offsetWidth;
  box.style.animation = "";
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      document
        .querySelectorAll(".fill")
        .forEach((f) => (f.style.width = f.dataset.w + "%")),
    ),
  );
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}
