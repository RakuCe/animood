/* ---------------------------------------------------------------------
 * 診断の軸(12軸)
 *   label    : 結果画面に表示する名前
 *   sentence : その軸が1位のときの「今の観たい傾向」コメント
 *   genres   : 作品の genres と照合するキーワード(強いマッチ)
 *   tags     : 作品の tags と照合するキーワード(弱いマッチ)
 * ------------------------------------------------------------------- */
const AXES = {
  action:  { label: "バトル・アクション", sentence: "ド派手なバトルやアクションでスカッとしたい気分",
            genres: ["バトル", "冒険"], tags: ["無双", "チート", "アクション", "バトル", "復讐", "ざまぁ", "少年漫画"] },
  fantasy: { label: "ファンタジー", sentence: "剣と魔法の世界に飛び込みたい気分",
            genres: ["ファンタジー"], tags: ["魔法", "魔女", "ダークファンタジー"] },
  isekai:  { label: "異世界・転生", sentence: "異世界や転生の物語に入りたい気分",
            genres: ["異世界"], tags: ["異世界", "転生"] },
  love:    { label: "恋愛・ラブコメ", sentence: "キュンとする恋愛ものを求めている気分",
            genres: ["恋愛"], tags: ["ラブコメ", "純愛", "百合", "BL", "甘々", "両片想い", "幼馴染", "片想い", "結婚", "婚活", "イチャコラ", "大人の恋"] },
  comedy:  { label: "コメディ・ギャグ", sentence: "とにかく笑って元気をチャージしたい気分",
            genres: ["コメディ"], tags: ["ギャグ", "ドタバタ", "パロディ", "シュール", "ポンコツ", "掛け合い", "勘違い"] },
  daily:   { label: "日常", sentence: "ゆったりした日常ものがほしい気分",
            genres: ["日常"], tags: ["ほのぼの", "家族", "ふたり旅", "寮生活", "職場", "お仕事"] },
  heal:    { label: "癒し", sentence: "ほっこり癒やされたい気分",
            genres: ["癒し"], tags: ["癒やし", "ほのぼの", "やさしい世界"] },
  mystery: { label: "ミステリー・考察", sentence: "謎解きや考察にじっくり没頭したい気分",
            genres: ["ミステリー", "スリラー"], tags: ["考察", "頭脳戦", "人狼", "デスゲーム", "騙し合い", "心理戦", "陰謀", "タイムループ"] },
  dark:    { label: "ダーク・ホラー", sentence: "少しダークで強い刺激を求めている気分",
            genres: ["ホラー", "サスペンス"], tags: ["ダーク", "怪異", "残酷", "絶望", "呪い", "怨念", "ギャグホラー", "病みかわ", "重厚"] },
  occult:  { label: "超常・怪異", sentence: "超常現象や怪異に触れたい気分",
            genres: ["超常現象"], tags: ["怪異", "呪い", "怨念"] },
  sf:      { label: "SF・近未来", sentence: "SFや近未来の世界観に浸りたい気分",
            genres: ["SF"], tags: ["宇宙", "近未来", "ポストアポカリプス", "終末世界", "社会派"] },
  mecha:   { label: "メカ", sentence: "ロボットやメカの迫力を見たい気分",
            genres: ["メカ"], tags: ["巨大ロボ", "ロボット"] },
  sports:  { label: "スポーツ", sentence: "競技やスポーツの熱さに浸りたい気分",
            genres: ["スポーツ"], tags: ["スポーツ", "競技", "試合"] },
  youth:   { label: "青春・成長", sentence: "青春や成長の熱さに心を燃やしたい気分",
            genres: ["青春"], tags: ["部活", "青春", "成長", "師弟", "学園"] },
  music:   { label: "音楽・舞台", sentence: "音楽や舞台の高揚感を楽しみたい気分",
            genres: ["音楽"], tags: ["歌で戦う", "舞台", "歌劇学校", "アーティスト", "ダンス", "ラジオ"] },
  drama:   { label: "人間ドラマ・感動", sentence: "じんわり心に残る人間ドラマを味わいたい気分",
            genres: ["ドラマ"], tags: ["群像劇", "家族", "情感", "喪失と再生", "切ない", "寓話"] },
  gourmet: { label: "グルメ・ご飯", sentence: "美味しそうなご飯やグルメ描写に癒やされたい気分",
            genres: ["グルメ"], tags: ["ご飯", "グルメ", "魔物グルメ", "ワイン"] },
  history: { label: "歴史", sentence: "歴史や時代ものに浸りたい気分",
            genres: ["歴史"], tags: ["歴史", "伝統芸能"] },
  game:    { label: "ゲーム", sentence: "ゲームやゲーム世界の話がほしい気分",
            genres: ["ゲーム"], tags: ["ゲーム"] },
  nonhuman: { label: "人外", sentence: "人外や魔物寄りのキャラが見たい気分",
            genres: [], tags: ["人外"] }
};

/* 軸が作品にマッチする度合い: ジャンル一致=1.0 / タグ一致=0.65 / 不一致=0 */
function axisMatch(axis, work) {
  const a = AXES[axis];
  if (work.genres.some(g => a.genres.includes(g))) return 1.0;
  if (work.tags.some(t => a.tags.includes(t))) return 0.65;
  return 0;
}

function workHits(work, list, key) {
  const want = list || [];
  if (!want.length) return false;
  const have = work[key] || [];
  return want.some(v => have.includes(v));
}
function matchRule(work, rule) {
  if (!rule) return true;
  const g = rule.genres || [];
  const t = rule.tags || [];
  if (g.length || t.length) {
    if (!(workHits(work, g, "genres") || workHits(work, t, "tags"))) return false;
  }
  return true;
}
function matchAvoid(work, rule) {
  if (!rule) return true;
  if (workHits(work, rule.genres, "genres")) return false;
  if (workHits(work, rule.tags, "tags")) return false;
  return true;
}

const answers = {}; // { 質問id: 選択肢index or 1〜5 }
let includeChecked = true;
let lastSavedFingerprint = "";
function answersFingerprint() {
  return QUESTIONS.map(q => String(answers[q.id])).join("|");
}

function renderQuestions() {
  const box = $("#question-list");
  QUESTIONS.forEach((q, qi) => {
    const sec = document.createElement("section");
    sec.className = "q-card";
    sec.dataset.qid = q.id;

    if (q.type === "choice") {
      sec.innerHTML = `
        <h2 class="q-title"><span class="q-num">Q${qi + 1}</span>${esc(q.text)}</h2>
        <div class="q-options">
          ${q.options.map((o, oi) =>
            `<button class="q-opt" data-v="${oi}">${esc(o.label)}</button>`).join("")}
        </div>`;
      $$(".q-opt", sec).forEach(b => b.addEventListener("click", () => {
        $$(".q-opt", sec).forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        answers[q.id] = Number(b.dataset.v);
        updateProgress();
        const cards = $$(".q-card");
        const i = cards.indexOf(sec);
        if (cards[i + 1]) cards[i + 1].scrollIntoView({ behavior: "smooth", block: "center" });
      }));
    } else {
      sec.innerHTML = `
        <h2 class="q-title"><span class="q-num">Q${qi + 1}</span>${esc(q.text)}</h2>
        <div class="q-scale">
          <span class="scale-label">${esc(q.low)}</span>
          <div class="scale-btns">
            ${[1, 2, 3, 4, 5].map(v => `<button class="scale-btn" data-v="${v}">${v}</button>`).join("")}
          </div>
          <span class="scale-label">${esc(q.high)}</span>
        </div>`;
      $$(".scale-btn", sec).forEach(b => b.addEventListener("click", () => {
        $$(".scale-btn", sec).forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        answers[q.id] = Number(b.dataset.v);
        updateProgress();
        const cards = $$(".q-card");
        const i = cards.indexOf(sec);
        if (cards[i + 1]) cards[i + 1].scrollIntoView({ behavior: "smooth", block: "center" });
      }));
    }
    box.appendChild(sec);
  });
}

/* 進捗バーと診断ボタンの状態更新 */
function updateProgress() {
  const done = Object.keys(answers).length, total = QUESTIONS.length;
  const fill = $("#progress-fill");
  fill.style.width = `${(done / total) * 100}%`;
  if (fill._completeTimer) { clearTimeout(fill._completeTimer); fill._completeTimer = null; }
  if (done >= total) {
    fill._completeTimer = setTimeout(() => fill.classList.add("is-complete"), 250);
  } else {
    fill.classList.remove("is-complete");
  }
  $("#progress-text").textContent = `${done} / ${total} 問`;
  $("#diagnose-btn").disabled = false;
}

function computeScores() {
  const axisPts = {}; Object.keys(AXES).forEach(a => axisPts[a] = 0);
  const prefs = {};
  const musts = [];
  const avoids = [];

  QUESTIONS.forEach(q => {
    const v = Number(answers[q.id]);
    if (!Number.isFinite(v)) return;
    if (q.type === "choice") {
      const opt = q.options[v];
      if (!opt) return;
      if (opt.w) for (const [axis, pt] of Object.entries(opt.w)) axisPts[axis] += pt;
      if (opt.must) musts.push(opt.must);
      if (opt.avoid) avoids.push(opt.avoid);
    } else {
      if (q.param && v !== 3) prefs[q.param] = v;
      (q.plus  || []).forEach(([axis, m]) => axisPts[axis] += (v - 3) * m);
      (q.minus || []).forEach(([axis, m]) => axisPts[axis] -= (v - 3) * m);
    }
  });
  const useChecked = arguments.length ? arguments[0] : includeChecked;
  let candidates = useChecked ? WORKS : WORKS.filter(work => !isFav(work.id));
  const strict = candidates.filter(w => musts.every(m => matchRule(w, m)) && avoids.every(a => matchAvoid(w, a)));
  if (strict.length >= 9) candidates = strict;
  return candidates.map(work => {
    let score = 0;
    const hardFail = musts.some(m => !matchRule(work, m)) || avoids.some(a => !matchAvoid(work, a));
    if (hardFail) score -= 90;
    for (const [axis, pt] of Object.entries(axisPts)) {
      if (pt !== 0) score += pt * axisMatch(axis, work) * 3.2;
    }
    for (const [key, pref] of Object.entries(prefs)) {
      const have = Number(work.params[key]);
      if (!Number.isFinite(have)) continue;
      const diff = Math.abs(pref - have);
      score += (2.4 - diff) * 1.2;
    }
    return { work, score };
  }).sort((a, b) => b.score - a.score);
}

/* 上位から9作品を選ぶ(同じメインジャンルが3作品以上連続しないように調整) */
function pickRecommendations(scored, shuffle = true) {
  const picked = [], genreCount = {}, axisSeen = {};
  const mainAxis = work => {
    let best = "", n = -1;
    for (const k of Object.keys(AXES)) {
      const m = axisMatch(k, work);
      if (m > n) { n = m; best = k; }
    }
    return best || "other";
  };
  const topScore = scored[0] ? scored[0].score : 0;
  const floor = topScore > 0 ? topScore * 0.28 : topScore - 80;
  for (const s of scored) {
    if (s.score < floor && picked.length >= 3) continue;
    const g = s.work.genres[0] || "その他";
    const ax = mainAxis(s.work);
    if ((genreCount[g] || 0) >= 4) continue;
    if ((axisSeen[ax] || 0) >= 6) continue;
    genreCount[g] = (genreCount[g] || 0) + 1;
    axisSeen[ax] = (axisSeen[ax] || 0) + 1;
    picked.push(s);
    if (picked.length === 9) break;
  }
  if (picked.length < 9) {
    for (const s of scored) {
      if (picked.includes(s)) continue;
      picked.push(s);
      if (picked.length === 9) break;
    }
  }
  if (shuffle) {
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
  }
  return picked;
}

/* 「おすすめする理由」として表示するタグを集める */
const PARAM_MATCH_LABELS = {
  sakuga: "作画の良さ",
  story: "ストーリーの複雑さ",
  serious: "シリアス度",
  tempo: "テンポ",
  music: "音楽"
};
function reasonTagsFor(work, axisPts, prefs = {}) {
  const topAxes = Object.entries(axisPts).filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1]).map(([a]) => a);
  const tags = [];
  for (const axis of topAxes) {
    const a = AXES[axis];
    work.genres.forEach(g => { if (a.genres.includes(g) && !tags.includes(g)) tags.push(g); });
    work.tags.forEach(t => { if (a.tags.includes(t) && !tags.includes(t)) tags.push(t); });
    if (tags.length >= 3) break;
  }
  PARAM_LABELS.forEach(([k]) => {
    const pref = Number(prefs[k]);
    const have = Number(work.params[k]);
    if (!Number.isFinite(pref) || !Number.isFinite(have)) return;
    if (pref >= 4 && have >= 4 && PARAM_MATCH_LABELS[k] && !tags.includes(PARAM_MATCH_LABELS[k])) {
      tags.push(PARAM_MATCH_LABELS[k]);
    }
  });
  return tags.slice(0, 5);
}

function showResult() {
  const axisPts = {}; Object.keys(AXES).forEach(a => axisPts[a] = 0);
  const prefs = {};
  QUESTIONS.forEach(q => {
    const v = answers[q.id];
    if (q.type === "choice") {
      for (const [axis, pt] of Object.entries(q.options[v].w)) axisPts[axis] += pt;
    } else {
      if (q.param) prefs[q.param] = v;
      (q.plus  || []).forEach(([axis, m]) => axisPts[axis] += (v - 3) * m);
      (q.minus || []).forEach(([axis, m]) => axisPts[axis] -= (v - 3) * m);
    }
  });
  Object.keys(axisPts).forEach(a => axisPts[a] = Math.max(0, axisPts[a]));

  /* --- 今の観たい傾向 --- */
  const ranked = Object.entries(axisPts).sort((a, b) => b[1] - a[1]);
  const top = ranked.filter(([, p]) => p > 0).slice(0, 3);
  if (top.length) {
    $("#trend-text").textContent = AXES[top[0][0]].sentence + "のようです。";
    const paramChips = PARAM_LABELS.filter(([k]) => Number(prefs[k]) >= 4)
      .map(([k]) => PARAM_MATCH_LABELS[k] || k);
    $("#trend-chips").innerHTML = [...top.map(([a]) => AXES[a].label), ...paramChips]
      .map(label => `<span class="chip trend-chip">${esc(label)}</span>`).join("");
  } else {
    $("#trend-text").textContent = "バランスよくいろいろ観たい気分のようです。";
    $("#trend-chips").innerHTML = `<span class="chip trend-chip">バランス型</span>`;
  }

  /* --- おすすめ9作品(順位なし) --- */
  const recs = pickRecommendations(computeScores());
  const grid = $("#result-grid");
  grid.innerHTML = "";
  recs.forEach(({ work }) =>
    grid.appendChild(createCard(work, reasonTagsFor(work, axisPts, prefs))));

  const result = $("#result");
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth" });
  const fp = answersFingerprint();
  if (fp === lastSavedFingerprint) return;
  lastSavedFingerprint = fp;
  try {
    const key = "animood-quiz-history";
    const hist = JSON.parse(localStorage.getItem(key) || "[]");
    hist.unshift({
      t: Date.now(),
      trend: $("#trend-text")?.textContent || "",
      chips: (top.length ? top.map(([a]) => AXES[a].label) : ["バランス型"]).concat(
        PARAM_LABELS.filter(([k]) => Number(prefs[k]) >= 4).map(([k]) => PARAM_MATCH_LABELS[k] || k)
      ),
      ids: recs.map(({ work }) => work.id),
      answers: { ...answers }
    });
    localStorage.setItem(key, JSON.stringify(hist.slice(0, 30)));
  } catch {}
}

document.addEventListener("DOMContentLoaded", () => {
  if (!$("#question-list")) return;
  renderQuestions();
  updateProgress();

  const includeToggle = $("#include-checked-toggle");
  includeToggle?.addEventListener("click", () => {
    includeChecked = !includeChecked;
    includeToggle.classList.toggle("is-on", includeChecked);
    includeToggle.setAttribute("aria-pressed", String(includeChecked));
    if ($("#result") && !$("#result").hidden) showResult();
  });

  $("#diagnose-btn").addEventListener("click", () => {
    const unansweredIndex = QUESTIONS.findIndex(q => answers[q.id] === undefined);
    if (unansweredIndex !== -1) {
      const target = $$(".q-card")[unansweredIndex];
      if (target) {
        $$(".q-card.is-unanswered").forEach(x => x.classList.remove("is-unanswered"));
        target.classList.add("is-unanswered");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => target.classList.remove("is-unanswered"), 1800);
      }
      return;
    }
    showResult();
  });
  $("#retry-btn").addEventListener("click", () => {
    Object.keys(answers).forEach(k => delete answers[k]);
    lastSavedFingerprint = "";
    $$(".q-opt.selected, .scale-btn.selected").forEach(b => b.classList.remove("selected"));
    $("#result").hidden = true;
    includeChecked = true;
    if (includeToggle) {
      includeToggle.classList.add("is-on");
      includeToggle.setAttribute("aria-pressed", "true");
    }
    updateProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
