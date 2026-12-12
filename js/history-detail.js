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
  if (entry.answers && typeof entry.answers === "object") {
    Object.keys(entry.answers).forEach(k => {
      const v = entry.answers[k];
      answers[k] = typeof v === "number" ? v : Number(v);
    });
  }
  const paint = () => {
    $("#trend-text").textContent = entry.trend || "";
    $("#trend-chips").innerHTML = (entry.chips || []).map(c => `<span class="chip trend-chip">${esc(c)}</span>`).join("");
    const grid = $("#result-grid");
    grid.innerHTML = "";
    if (typeof computeScores === "function" && Object.keys(answers).length) {
      const recs = pickRecommendations(computeScores(includeChecked), false);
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
  includeToggle?.addEventListener("click", () => {
    includeChecked = !includeChecked;
    includeToggle.classList.toggle("is-on", includeChecked);
    includeToggle.setAttribute("aria-pressed", String(includeChecked));
    paint();
  });
});
