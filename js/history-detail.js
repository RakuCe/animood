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
  $("#trend-text").textContent = entry.trend || "";
  $("#trend-chips").innerHTML = (entry.chips || []).map(c => `<span class="chip trend-chip">${esc(c)}</span>`).join("");
  const grid = $("#result-grid");
  grid.innerHTML = "";
  (entry.ids || []).forEach(id => {
    const work = findWork(id);
    if (work) grid.appendChild(createCard(work));
  });
});
