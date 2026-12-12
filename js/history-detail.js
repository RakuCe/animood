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
  if (entry.answers && typeof entry.answers === "object") {
    Object.keys(answers).forEach(k => delete answers[k]);
    Object.assign(answers, entry.answers);
  }
  const paint = () => {
    $("#trend-text").textContent = entry.trend || "";
    $("#trend-chips").innerHTML = (entry.chips || []).map(c => `<span class="chip trend-chip">${esc(c)}</span>`).join("");
    const grid = $("#result-grid");
    grid.innerHTML = "";
    if (entry.answers && typeof computeScores === "function") {
      const recs = pickRecommendations(computeScores());
      const axisPts = {};
      Object.keys(AXES).forEach(a => axisPts[a] = 0);
      QUESTIONS.forEach(q => {
        const v = answers[q.id];
        if (v === undefined) return;
        if (q.type === "choice") {
          for (const [axis, pt] of Object.entries(q.options[v].w)) axisPts[axis] += pt;
        }
      });
      recs.forEach(({ work }) => grid.appendChild(createCard(work, reasonTagsFor(work, axisPts))));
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
