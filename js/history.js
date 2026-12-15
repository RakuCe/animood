document.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page !== "history") return;
  const list = $("#history-list");
  if (!list) return;
  let hist = [];
  try { hist = JSON.parse(localStorage.getItem("animood-quiz-history") || "[]"); } catch { hist = []; }
  hist.sort((a, b) => (b.t || 0) - (a.t || 0));

  const fmt = t => {
    const d = new Date(t);
    const p = n => String(n).padStart(2, "0");
    return `${String(d.getFullYear()).slice(2)}/${p(d.getMonth() + 1)}/${p(d.getDate())}-${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  if (!hist.length) {
    list.innerHTML = `<div class="empty-box is-visible"><span class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 5.5v5h5"/><path d="M12 8v4l2.5 1.5"/><text x="18.4" y="21.2" fill="#ffd23f" stroke="none" font-size="12" font-weight="700" text-anchor="middle" font-family="sans-serif">?</text></svg></span><p>診断履歴がありません。</p><p><a href="../html/quiz.html"><strong>気分診断</strong></a>で診断しよう！</p></div>`;
    return;
  }

  hist.forEach(entry => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-item";
    const imgs = (entry.ids || []).map(id => findWork(id)).filter(w => w && w.img);
    const strip = [...imgs, ...imgs].map(w =>
      `<img src="${esc(resolveImageUrl(thumbImagePath(w.img)))}" alt="">`
    ).join("");
    btn.innerHTML = `
      <div class="history-bg"><div class="history-zoom"><div class="history-strip">${strip || ""}</div></div></div>
      <div class="history-body">
        <p class="history-date">${fmt(entry.t)}</p>
        <p class="history-trend">${esc(entry.trend || "")}</p>
        <div class="chip-row">${(entry.chips || []).map(c => `<span class="chip trend-chip">${esc(c)}</span>`).join("")}</div>
      </div>`;
    btn.addEventListener("click", () => {
      location.href = "../html/history-detail.html?t=" + encodeURIComponent(entry.t);
    });
    list.appendChild(btn);
    const elStrip = btn.querySelector(".history-strip");
    const tune = () => {
      if (!elStrip) return;
      const loop = Math.max(1, elStrip.scrollWidth / 2);
      elStrip.style.animationDuration = (loop / 22) + "s";
    };
    const elImgs = btn.querySelectorAll(".history-strip img");
    if (!elImgs.length) tune();
    else {
      let left = elImgs.length;
      elImgs.forEach(img => {
        if (img.complete) { if (--left === 0) tune(); }
        else img.addEventListener("load", () => { if (--left === 0) tune(); }, { once: true });
      });
    }
  });
});
