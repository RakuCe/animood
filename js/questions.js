const QUESTIONS = [
  {
    id: "q1", type: "choice",
    text: "今いちばん欲しい気分はどれ?",
    options: [
      { label: "熱くなってスカッとしたい", w: { action: 3 } },
      { label: "ときめき・恋愛がほしい",   w: { love: 3 } },
      { label: "笑って気分を上げたい",     w: { comedy: 3 } },
      { label: "謎や考察に没頭したい",     w: { mystery: 3 } },
      { label: "ほっこり癒やされたい",     w: { daily: 2, heal: 2 } }
    ]
  },
  {
    id: "q2", type: "choice",
    text: "物語の舞台はどれがいい?",
    options: [
      { label: "異世界・ファンタジー", w: { isekai: 3, fantasy: 3 }, must: { genres: ["異世界", "ファンタジー"], tags: ["異世界", "転生", "魔法"] } },
      { label: "今の現実に近い日常", w: { daily: 3 }, must: { genres: ["日常"] }, avoid: { genres: ["異世界"] } },
      { label: "近未来・宇宙・SF", w: { sf: 4 }, must: { genres: ["SF"] } },
      { label: "歴史・時代もの", w: { history: 3 }, must: { genres: ["歴史"] } },
      { label: "どこでもいい", w: {} }
    ]
  },
  {
    id: "q3", type: "choice",
    text: "バトルや対立の描き方は?",
    options: [
      { label: "熱い戦いが主軸でいい", w: { action: 3 } },
      { label: "頭脳戦・心理戦がいい", w: { mystery: 3 } },
      { label: "大規模なSF・メカ戦", w: { sf: 2, mecha: 2 } },
      { label: "争いはほぼなくていい", w: {}, avoid: { genres: ["バトル"] } }
    ]
  },
  {
    id: "q4", type: "choice",
    text: "恋愛要素の比重は?",
    options: [
      { label: "恋愛が主軸がいい", w: { love: 4 } },
      { label: "サブで少しあればいい", w: { love: 1 } },
      { label: "ほぼなくていい", w: {}, avoid: { genres: ["恋愛"] } }
    ]
  },
  {
    id: "q5", type: "choice",
    text: "観終わったあとに残ってほしいのは?",
    options: [
      { label: "爽快感", w: { action: 1, comedy: 1 } },
      { label: "余韻・感動", w: { drama: 3 } },
      { label: "ほっこりした安心", w: { daily: 2, heal: 1 } },
      { label: "特にこだわらない", w: {} }
    ]
  },
  {
    id: "q6", type: "choice",
    text: "舞台の生活感は?",
    options: [
      { label: "学園ものがいい", w: { youth: 2 } },
      { label: "仕事・職場ものがいい", w: { daily: 1 } },
      { label: "こだわらない", w: {} }
    ]
  },
  {
    id: "q7", type: "choice",
    text: "転生・無双・チートは?",
    options: [
      { label: "転生や無双がいい", w: { isekai: 2, action: 1 } },
      { label: "なくてもいい", w: {}, avoid: { tags: ["無双", "チート"] } }
    ]
  },
  {
    id: "q8", type: "choice",
    text: "出てほしいキャラの寄りは?",
    options: [
      { label: "人外・魔物・獣寄りがいい", w: { nonhuman: 4 } },
      { label: "群像でいろんな人がいい", w: { drama: 2 } },
      { label: "アイドルやアーティストがいい", w: { music: 3 } },
      { label: "こだわらない", w: {} }
    ]
  },

  { id: "q9", type: "scale", text: "今ほしいトーンは?", low: "明るく軽い", high: "重くシリアス",
    param: "serious", plus: [["drama", 0.4], ["dark", 0.3]], minus: [["comedy", 0.6]] },
  { id: "q10", type: "scale", text: "展開のテンポは?", low: "ゆっくり", high: "テンポよく",
    param: "tempo", plus: [], minus: [] },
  { id: "q11", type: "scale", text: "伏線や謎の複雑さは?", low: "単純でいい", high: "複雑がいい",
    param: "story", plus: [["mystery", 0.5]], minus: [] },
  { id: "q12", type: "scale", text: "作画・映像の美しさは重視する?", low: "気にしない", high: "かなり重視",
    param: "sakuga", plus: [], minus: [] },
  { id: "q13", type: "scale", text: "音楽や主題歌は作品選びに効く?", low: "気にしない", high: "かなり重視",
    param: "music", plus: [["music", 0.9]], minus: [] },
  { id: "q14", type: "scale", text: "スポーツ競技の熱さは欲しい?", low: "いらない", high: "とても欲しい",
    param: null, plus: [["sports", 1.2]], minus: [] },
  { id: "q15", type: "scale", text: "青春や成長の熱さは欲しい?", low: "いらない", high: "とても欲しい",
    param: null, plus: [["youth", 1.2]], minus: [] },
  { id: "q16", type: "scale", text: "ご飯・グルメ描写は嬉しい?", low: "いらない", high: "とても嬉しい",
    param: null, plus: [["gourmet", 1.2]], minus: [] },
  { id: "q17", type: "scale", text: "ダークで残酷な描写は?", low: "苦手", high: "むしろ好き",
    param: null, plus: [["dark", 1]], minus: [["heal", 0.5], ["daily", 0.3]] },
  { id: "q18", type: "scale", text: "感動して泣ける話は今ほしい?", low: "いらない", high: "とてもほしい",
    param: null, plus: [["drama", 1]], minus: [] },
  { id: "q19", type: "scale", text: "ゲームやゲーム世界の話は?", low: "いらない", high: "とても欲しい",
    param: null, plus: [["game", 1.2]], minus: [] },
  { id: "q20", type: "scale", text: "ほのぼの・癒しの空気は欲しい?", low: "いらない", high: "とても欲しい",
    param: null, plus: [["heal", 1.2]], minus: [] }
];
