document.addEventListener("DOMContentLoaded", () => {
  if (!$("#result-grid") || $("#history-list")) return;
  const t = Number(new URLSearchParams(location.search).get("t") || 0);
  let hist = [];
  try { hist = JSON.parse(localStorage.getItem("animood-quiz-history") || "[]"); } catch { hist = []; }
  const entry = hist.find(h => Number(h.t) === t);
  if (!entry) {
    $("#trend-text").textContent = "この診断結果は見つかりませんでした。";
    return;
  }
  Object.keys(answers).forEach(k => delete answers[k]);
  const raw = entry.answers && typeof entry.answers === "object" ? entry.answers : {};
  Object.keys(raw).forEach(k => {
    const v = Number(raw[k]);
    if (Number.isFinite(v)) answers[k] = v;
  });
  const paint = () => {
    $("#trend-text").textContent = entry.trend || "";
    $("#trend-chips").innerHTML = (entry.chips || []).map(c => `<span class="chip trend-chip">${esc(c)}</span>`).join("");
    const grid = $("#result-grid");
    grid.innerHTML = "";
    const scored = computeScores(includeChecked);
    const recs = pickRecommendations(scored, false);
    if (recs.length) {
      recs.forEach(({ work }) => grid.appendChild(createCard(work)));
    } else {
      (entry.ids || []).forEach(id => {
        const work = findWork(id);
        if (work) grid.appendChild(createCard(work));
      });
    }
  };
  paint();
  const includeToggle = $("#include-checked-toggle");
  includeToggle?.addEventListener("click", e => {
    e.preventDefault();
    includeChecked = !includeChecked;
    includeToggle.classList.toggle("is-on", includeChecked);
    includeToggle.setAttribute("aria-pressed", String(includeChecked));
    paint();
  });
});
