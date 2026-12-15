/* トップカード */
document.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page !== "home" && document.body.dataset.page !== "rankings") return;

  const cards = $$('[data-visual-card]');
  const candidates = WORKS.filter(work => work && work.img && work.title);
  if (!cards.length || !candidates.length) return;

  let previousIds = [];
  const DISPLAY_TIME = 5000;
  const FADE_TIME = 1000;

  /* 作品選択 */
  function pickWorks(count) {
    const pool = candidates.filter(work => !previousIds.includes(work.id));
    const source = pool.length >= count ? pool : candidates;
    const picked = [...source].sort(() => Math.random() - 0.5).slice(0, count);
    previousIds = picked.map(work => work.id);
    return picked;
  }

  /* 画像レイヤー */
  function ensureLayers(card) {
    let current = card.querySelector('.visual-img-current');
    let next = card.querySelector('.visual-img-next');

    if (!current) {
      current = card.querySelector('img');
      if (!current) {
        current = document.createElement('img');
        card.appendChild(current);
      }
      current.className = 'visual-img-current';
    }

    if (!next) {
      next = document.createElement('img');
      next.className = 'visual-img-next';
      next.alt = '';
      next.setAttribute('aria-hidden', 'true');
      card.appendChild(next);
    }

    current.style.opacity = '1';
    next.style.opacity = '0';
    return { current, next };
  }

  /* 初期表示 */
  function setInitial(card, work) {
    const { current, next } = ensureLayers(card);
    current.src = resolveImageUrl(thumbImagePath(work.img));
    current.alt = work.title;
    attachImageFallback(current, work);
    attachImageFallback(current, work);
    current.removeAttribute('aria-hidden');
    next.removeAttribute('src');
    next.alt = '';
    next.setAttribute('aria-hidden', 'true');
    card.dataset.workId = work.id;
    card.setAttribute('aria-label', work.title);
  }

  /* クロスフェード */
  function fadeTo(card, work) {
    if (card.dataset.fading === 'true') return;
    card.dataset.fading = 'true';

    const { current, next } = ensureLayers(card);
    const preload = new Image();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;

        current.classList.remove('visual-img-current');
      current.classList.add('visual-img-next');
      current.style.opacity = '0';
      current.setAttribute('aria-hidden', 'true');
      current.alt = '';

      next.classList.remove('visual-img-next');
      next.classList.add('visual-img-current');
      next.style.opacity = '1';
      next.removeAttribute('aria-hidden');
      next.alt = work.title;

      card.dataset.workId = work.id;
      card.setAttribute('aria-label', work.title);
      card.dataset.fading = 'false';
    };

    preload.onload = () => {
        const ready = typeof preload.decode === 'function'
        ? preload.decode().catch(() => {})
        : Promise.resolve();

      ready.then(() => {
        next.src = preload.src;
        next.alt = work.title;
        next.removeAttribute('aria-hidden');

            requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            current.style.opacity = '0';
            next.style.opacity = '1';
          });
        });

        window.setTimeout(finish, FADE_TIME);
      });
    };

    preload.onerror = () => {
      card.dataset.fading = 'false';
    };
    preload.src = resolveImageUrl(thumbImagePath(work.img));
    attachImageFallback(preload, work);
  }

  /* 5秒表示 → 1秒クロスフェード → 5秒表示 */
  function rotateCards() {
    const nextWorks = pickWorks(cards.length);
    cards.forEach((card, index) => {
      if (nextWorks[index]) fadeTo(card, nextWorks[index]);
    });
  }

  pickWorks(cards.length).forEach((work, index) => setInitial(cards[index], work));
  window.setInterval(rotateCards, DISPLAY_TIME + FADE_TIME);
});

function rankPageSize() {
  return window.matchMedia("(max-width: 720px)").matches ? 2 : 4;
}

function listCardWidth() {
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const min = mobile ? 160 : 250;
  const gap = mobile ? 12 : 20;
  const pad = 40;
  const inner = Math.min(1080, window.innerWidth) - pad;
  const n = Math.max(1, Math.floor((inner + gap) / (min + gap)));
  return (inner - (n - 1) * gap) / n;
}

function fillRankPlaceholders(track, n) {
  track.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const item = document.createElement("div");
    item.className = "rank-item is-placeholder";
    item.innerHTML = `<span class="rank-num">${i + 1}</span><article class="card rank-ph" aria-hidden="true"><div class="card-img-wrap"></div><div class="card-body"><div class="card-title">&nbsp;</div></div></article>`;
    track.appendChild(item);
  }
}

function layoutRankTrack(track, root) {
  const cardW = listCardWidth();
  const itemGap = window.matchMedia("(max-width: 720px)").matches ? 12 : 20;
  const numW = 26;
  const innerGap = 2;
  const itemW = numW + innerGap + cardW;
  if (root) {
    root.style.width = "";
    root.style.maxWidth = "";
    root.style.marginLeft = "";
    root.style.marginRight = "";
    root.style.paddingLeft = "";
    root.style.paddingRight = "";
  }
  track.style.gap = itemGap + "px";
  track.querySelectorAll(".rank-item").forEach(el => {
    el.style.flex = "0 0 " + itemW + "px";
    el.style.width = itemW + "px";
    el.style.gap = innerGap + "px";
    const num = el.querySelector(".rank-num");
    if (num) {
      num.style.minWidth = numW + "px";
      num.style.width = numW + "px";
      num.style.textAlign = "right";
      num.style.boxSizing = "border-box";
      const two = Number(num.textContent) >= 10;
      num.style.transform = two ? "translateX(-1ch)" : "none";
    }
    const card = el.querySelector(".card");
    if (card) {
      card.style.width = cardW + "px";
      card.style.flex = "0 0 " + cardW + "px";
      card.style.minWidth = cardW + "px";
    }
  });
  return itemW + itemGap;
}

function initRankCarousel(root, ids) {
  const track = root.querySelector(".rank-track");
  const prev = root.querySelector(".rank-prev");
  const next = root.querySelector(".rank-next");
  if (!track) return;
  const valid = (ids || []).map(id => findWork(id)).filter(Boolean).slice(0, 20);
  track.innerHTML = "";
  if (!valid.length) {
    fillRankPlaceholders(track, rankPageSize());
  } else {
    valid.forEach((work, i) => {
      const item = document.createElement("div");
      item.className = "rank-item";
      const num = document.createElement("span");
      num.className = "rank-num";
      num.textContent = String(i + 1);
      item.appendChild(num);
      item.appendChild(createCard(work));
      track.appendChild(item);
    });
  }
  root.hidden = false;
  let locked = false;
  const items = () => [...track.querySelectorAll(".rank-item")];
  const setArrow = (btn, off) => {
    if (!btn) return;
    btn.hidden = false;
    btn.style.visibility = off ? "hidden" : "visible";
    btn.style.pointerEvents = off ? "none" : "";
  };
  const updateArrows = () => {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    setArrow(prev, track.scrollLeft <= 2);
    setArrow(next, track.scrollLeft >= max - 2);
  };
  const snapTo = (left) => {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    locked = true;
    track.scrollTo({ left: Math.max(0, Math.min(max, left)), behavior: "smooth" });
    window.setTimeout(() => { locked = false; updateArrows(); }, 450);
  };
  const relayout = () => {
    layoutRankTrack(track, root);
    updateArrows();
  };
  if (prev) prev.onclick = () => {
    if (locked) return;
    const sl = track.scrollLeft;
    let edge = null;
    for (const el of items()) {
      if (el.offsetLeft + el.offsetWidth > sl + 8) { edge = el; break; }
    }
    if (!edge) return;
    snapTo(edge.offsetLeft + edge.offsetWidth - track.clientWidth);
  };
  if (next) next.onclick = () => {
    if (locked) return;
    const visRight = track.scrollLeft + track.clientWidth;
    let edge = null;
    for (const el of items()) {
      if (el.offsetLeft < visRight - 8) edge = el;
    }
    if (!edge) return;
    snapTo(edge.offsetLeft);
  };
  track.addEventListener("scrollend", () => { locked = false; updateArrows(); });
  if (track._rankRo) track._rankRo.disconnect();
  track._rankRo = new ResizeObserver(relayout);
  track._rankRo.observe(track);
  requestAnimationFrame(relayout);
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page !== "home" && document.body.dataset.page !== "rankings") return;
  const rows = [...document.querySelectorAll(".rank-row[data-status]")].map(el => [el.id, el.dataset.status]);
  const base = (POPULAR_API || "").replace(/\/$/, "");
  const titleKey = id => (findWork(id)?.title || String(id));
  const byCountThenKana = (a, b) => (b.n - a.n) || titleKey(a.id).localeCompare(titleKey(b.id), "ja");
  const idsFrom = data => (Array.isArray(data) ? data : [])
    .map(x => ({ id: x.id || x, n: Number(x.n) || 0 }))
    .filter(x => x.id)
    .sort(byCountThenKana)
    .map(x => x.id);
  const loadStatus = status => fetch(base + "/popular?status=" + status + "&limit=20")
    .then(r => r.ok ? r.json() : [])
    .catch(() => []);
  const loadTotal = () => Promise.all(["watched", "watching", "want"].map(loadStatus)).then(lists => {
    const map = new Map();
    lists.forEach(arr => {
      (Array.isArray(arr) ? arr : []).forEach(x => {
        const id = x && (x.id || x);
        if (!id) return;
        const n = Number(x.n);
        map.set(id, (map.get(id) || 0) + (Number.isFinite(n) && n > 0 ? n : 1));
      });
    });
    return [...map.entries()]
      .map(([id, n]) => ({ id, n }))
      .sort(byCountThenKana)
      .map(x => x.id);
  });
  rows.forEach(([elId, status]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.hidden = false;
    const go = (ids) => initRankCarousel(el, ids);
    go([]);
    if (!base) return;
    const req = (status === "total" || status === "all")
      ? loadTotal()
      : loadStatus(status).then(idsFrom);
    req.then(ids => go(ids)).catch(() => go([]));
  });
});
