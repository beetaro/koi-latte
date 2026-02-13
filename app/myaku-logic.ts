// ファイル配置先: src/app/myaku-logic.ts
// （新規ファイル）

// ━━━ 入力型定義 ━━━
export interface MyakuInput {
  lineLog: string;           // LINEのやりとり（コピペ）
  dateCount: number;         // デート回数
  whoInvited: "me" | "them" | "both";  // 誘ったのはどちら
  nextPlan: "yes" | "vague" | "no";    // 次の予定
  contactFreq: "everyday" | "few_week" | "once_week" | "less";  // 連絡頻度
  theyInvited: "yes" | "sometimes" | "no";  // 相手からの誘い
  meetingVibe: "great" | "good" | "normal" | "awkward";  // 会った時の雰囲気
}

// ━━━ LINE簡易分析 ━━━
interface LineAnalysis {
  totalLength: number;
  lineCount: number;
  hasEmoji: boolean;
  hasQuestion: boolean;
  hasExclamation: boolean;
  avgLength: number;
  score: number;  // 0〜100
}

function analyzeLine(log: string): LineAnalysis {
  if (!log || log.trim().length === 0) {
    return {
      totalLength: 0, lineCount: 0, hasEmoji: false,
      hasQuestion: false, hasExclamation: false, avgLength: 0, score: 50,
    };
  }

  const lines = log.split("\n").filter(l => l.trim().length > 0);
  const totalLength = log.length;
  const lineCount = lines.length;

  // 絵文字・顔文字の検出
  const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[😀-🙏]|[❤️💕💓💗💖💛🥰😍🤗]|[（(][＾^>＞<＜][）)]|[wW]{2,}|笑|ー{2,}/gu;
  const hasEmoji = emojiRegex.test(log);

  // 質問（相手の関心を示す）
  const questionRegex = /[？?]|どう|何|いつ|どこ|教えて|聞きたい|気になる/g;
  const hasQuestion = questionRegex.test(log);

  // テンションの高さ
  const exclamationRegex = /[！!]{1,}|めっちゃ|すごい|楽し|嬉し|最高|やばい|ありがと/g;
  const hasExclamation = exclamationRegex.test(log);

  const avgLength = lineCount > 0 ? totalLength / lineCount : 0;

  // LINEスコア算出
  let score = 50; // ベース

  // 文量が多い → 関心が高い
  if (totalLength > 500) score += 10;
  else if (totalLength > 200) score += 5;
  else if (totalLength < 50) score -= 10;

  // やりとりの回数
  if (lineCount > 20) score += 8;
  else if (lineCount > 10) score += 5;
  else if (lineCount < 3) score -= 8;

  // 絵文字あり → 親密さ
  if (hasEmoji) score += 7;

  // 質問がある → 関心
  if (hasQuestion) score += 8;

  // テンション高い表現 → ポジティブ
  if (hasExclamation) score += 5;

  // 平均文字数が長い → 丁寧にやりとり
  if (avgLength > 30) score += 5;
  else if (avgLength < 5) score -= 5;

  return {
    totalLength, lineCount, hasEmoji, hasQuestion,
    hasExclamation, avgLength: Math.round(avgLength),
    score: Math.min(100, Math.max(0, score)),
  };
}

// ━━━ 行動スコア算出（70%） ━━━
function calcBehaviorScore(input: MyakuInput, lineAnalysis: LineAnalysis): number {
  let score = 0;

  // デート回数（0〜25点）
  if (input.dateCount >= 5) score += 25;
  else if (input.dateCount >= 3) score += 20;
  else if (input.dateCount >= 2) score += 15;
  else if (input.dateCount >= 1) score += 8;
  else score += 0;

  // 連絡頻度（0〜20点）
  switch (input.contactFreq) {
    case "everyday": score += 20; break;
    case "few_week": score += 15; break;
    case "once_week": score += 8; break;
    case "less": score += 2; break;
  }

  // 相手からの誘い（0〜20点）
  switch (input.theyInvited) {
    case "yes": score += 20; break;
    case "sometimes": score += 12; break;
    case "no": score += 3; break;
  }

  // 誰が誘ったか（0〜15点）
  switch (input.whoInvited) {
    case "them": score += 15; break;
    case "both": score += 12; break;
    case "me": score += 5; break;
  }

  // LINE分析からのボーナス（0〜20点）
  score += Math.round(lineAnalysis.score * 0.2);

  // 0〜100に正規化
  return Math.min(100, Math.max(0, score));
}

// ━━━ 関係進展スコア算出（30%） ━━━
function calcProgressScore(input: MyakuInput): number {
  let score = 0;

  // 次の予定（0〜35点）
  switch (input.nextPlan) {
    case "yes": score += 35; break;
    case "vague": score += 15; break;
    case "no": score += 0; break;
  }

  // 会った時の雰囲気（0〜35点）
  switch (input.meetingVibe) {
    case "great": score += 35; break;
    case "good": score += 25; break;
    case "normal": score += 12; break;
    case "awkward": score += 3; break;
  }

  // デート回数の進展性（0〜30点）
  if (input.dateCount >= 5) score += 30;
  else if (input.dateCount >= 3) score += 22;
  else if (input.dateCount >= 2) score += 15;
  else if (input.dateCount >= 1) score += 8;
  else score += 0;

  return Math.min(100, Math.max(0, score));
}

// ━━━ フェーズ判定 ━━━
export type Phase = "grow" | "adjust" | "protect";

export interface PhaseInfo {
  phase: Phase;
  name: string;
  emoji: string;
  range: string;
  description: string;
  tips: string[];
}

function getPhase(score: number): PhaseInfo {
  if (score >= 80) {
    return {
      phase: "grow",
      name: "育てるフェーズ",
      emoji: "🌱",
      range: "80〜100",
      description: "関係が芽吹いてるよ！自然体でいるのが一番の近道。相手もあなたに好意がある可能性が高いから、素直な気持ちを大切にして。",
      tips: [
        "素直な気持ちを伝えてOK",
        "二人だけの時間を増やしてみて",
        "未来の話を軽くしてみよう",
        "相手の好意を素直に受け取って",
      ],
    };
  }
  if (score >= 50) {
    return {
      phase: "adjust",
      name: "整えるフェーズ",
      emoji: "☕",
      range: "50〜79",
      description: "可能性は十分あるよ！でもまだお互い探り合ってる段階。焦りが一番の敵。ラテでも飲んで、自分のペースを大切にしよう。",
      tips: [
        "返信速度を気にしすぎない",
        "自分の生活も充実させて",
        "小さな行動の変化に注目",
        "次に会う口実を自然に作ろう",
      ],
    };
  }
  return {
    phase: "protect",
    name: "守るフェーズ",
    emoji: "🧸",
    range: "0〜49",
    description: "今は少し立ち止まる時期かも。でもこれは「ダメ」って意味じゃない。自分の気持ちとエネルギーを守ることも、恋愛では大切な戦略だよ。",
    tips: [
      "自分を責めないでね",
      "好きなことに時間を使おう",
      "信頼できる人に気持ちを話して",
      "距離を置くのも立派な選択肢",
    ],
  };
}

// ━━━ アドバイス生成 ━━━
interface Advice {
  actions: string[];
  lineInsight: string | null;
}

function generateAdvice(input: MyakuInput, lineAnalysis: LineAnalysis, score: number): Advice {
  const actions: string[] = [];

  // スコア帯に応じた基本アドバイス
  if (score >= 80) {
    actions.push("☕ この流れを大切に。自然体のあなたが一番魅力的だよ");
  } else if (score >= 50) {
    actions.push("☕ 返信は焦らず、自分のタイミングで大丈夫");
  } else {
    actions.push("☕ 今は無理しなくていいよ。自分を大切にしてね");
  }

  // 入力内容に応じた具体的アドバイス
  if (input.nextPlan === "no" && score >= 40) {
    actions.push("🍰 次に会う約束を軽く提案してみて。「あのお店気になるんだけど」くらいの温度で");
  }
  if (input.nextPlan === "yes") {
    actions.push("✨ 次の予定があるのは好サイン！楽しみにしてることを素直に伝えて");
  }
  if (input.whoInvited === "me" && input.theyInvited === "no") {
    actions.push("👀 少し待ってみるのもあり。相手から連絡が来るか、様子を見てみよう");
  }
  if (input.theyInvited === "yes") {
    actions.push("💛 相手から誘ってくれてるのは、あなたと過ごしたい証拠だよ");
  }
  if (input.contactFreq === "less" && score >= 30) {
    actions.push("💬 連絡頻度が少なくても、会った時の質が大事。次会える時に集中しよう");
  }
  if (input.meetingVibe === "great") {
    actions.push("🌟 会った時の雰囲気がいいのは最大の好サイン。対面の空気感を信じて");
  }

  // LINE分析からのインサイト
  let lineInsight: string | null = null;
  if (lineAnalysis.totalLength > 0) {
    if (lineAnalysis.hasQuestion && lineAnalysis.hasEmoji) {
      lineInsight = "やりとりに質問と絵文字が含まれてるね。相手があなたに興味を持ってくれてる可能性が高いよ。";
    } else if (lineAnalysis.hasQuestion) {
      lineInsight = "やりとりに質問が含まれてるね。相手があなたのことをもっと知りたいと思ってるサインかも。";
    } else if (lineAnalysis.lineCount < 5 && lineAnalysis.avgLength < 10) {
      lineInsight = "やりとりがあっさりめだけど、それだけで判断しないで。LINEが苦手な人もいるから、会った時の態度も合わせて見てみて。";
    } else if (lineAnalysis.hasExclamation) {
      lineInsight = "テンション高めのやりとりができてるね！お互い楽しんでる様子が伝わるよ。";
    } else {
      lineInsight = "やりとりの雰囲気は落ち着いた感じ。穏やかに関係を築けているサインだよ。";
    }
  }

  return { actions: actions.slice(0, 4), lineInsight };
}

// ━━━ 公開API ━━━
export interface MyakuResult {
  totalScore: number;
  behaviorScore: number;
  progressScore: number;
  phase: PhaseInfo;
  advice: Advice;
  lineAnalysis: LineAnalysis;
  aishoBonus: number;
}

export function diagnoseMyaku(input: MyakuInput, aishoScore?: number): MyakuResult {
  const lineAnalysis = analyzeLine(input.lineLog);
  const behaviorScore = calcBehaviorScore(input, lineAnalysis);
  const progressScore = calcProgressScore(input);

  let totalScore = Math.round(behaviorScore * 0.7 + progressScore * 0.3);

  // 相性ボーナス（相性診断済みの場合のみ）
  let aishoBonus = 0;
  if (aishoScore !== undefined) {
    if (aishoScore >= 85) aishoBonus = 7;
    else if (aishoScore >= 75) aishoBonus = 5;
    else if (aishoScore >= 65) aishoBonus = 3;
    else if (aishoScore >= 50) aishoBonus = 1;
    totalScore = Math.min(100, totalScore + aishoBonus);
  }

  const phase = getPhase(totalScore);
  const advice = generateAdvice(input, lineAnalysis, totalScore);

  return {
    totalScore,
    behaviorScore,
    progressScore,
    phase,
    advice,
    lineAnalysis,
    aishoBonus,
  };
}
