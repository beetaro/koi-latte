// ファイル配置先: src/app/aisho-logic.ts
// （新規ファイル）

// ━━━ 星座判定 ━━━
export type ZodiacSign =
  | "牡羊座" | "牡牛座" | "双子座" | "蟹座" | "獅子座" | "乙女座"
  | "天秤座" | "蠍座" | "射手座" | "山羊座" | "水瓶座" | "魚座";

export function getZodiacSign(month: number, day: number): ZodiacSign {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "牡羊座";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "牡牛座";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return "双子座";
  if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return "蟹座";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "獅子座";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "乙女座";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return "天秤座";
  if ((month === 10 && day >= 24) || (month === 11 && day <= 22)) return "蠍座";
  if ((month === 11 && day >= 23) || (month === 12 && day <= 21)) return "射手座";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "山羊座";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "水瓶座";
  return "魚座";
}

// ━━━ エレメント（火・地・風・水） ━━━
type Element = "火" | "地" | "風" | "水";

const signElement: Record<ZodiacSign, Element> = {
  "牡羊座": "火", "獅子座": "火", "射手座": "火",
  "牡牛座": "地", "乙女座": "地", "山羊座": "地",
  "双子座": "風", "天秤座": "風", "水瓶座": "風",
  "蟹座": "水", "蠍座": "水", "魚座": "水",
};

// エレメント相性スコア（ベース）
const elementCompat: Record<string, number> = {
  "火-火": 80, "火-地": 45, "火-風": 88, "火-水": 40,
  "地-火": 45, "地-地": 82, "地-風": 50, "地-水": 85,
  "風-火": 88, "風-地": 50, "風-風": 78, "風-水": 55,
  "水-火": 40, "水-地": 85, "水-風": 55, "水-水": 90,
};

// ━━━ 星座ごとの性格特徴 ━━━
const signTraits: Record<ZodiacSign, { keyword: string; strength: string; weakness: string }> = {
  "牡羊座": { keyword: "情熱的でまっすぐ", strength: "行動力と素直さ", weakness: "せっかちになりやすい" },
  "牡牛座": { keyword: "穏やかで芯が強い", strength: "安定感と包容力", weakness: "変化に慎重になりすぎる" },
  "双子座": { keyword: "好奇心旺盛で軽やか", strength: "会話力と適応力", weakness: "気持ちが読みにくい" },
  "蟹座": { keyword: "愛情深くて繊細", strength: "思いやりと直感力", weakness: "心配しすぎてしまう" },
  "獅子座": { keyword: "華やかで頼もしい", strength: "リーダーシップと温かさ", weakness: "プライドが邪魔することも" },
  "乙女座": { keyword: "丁寧で気配り上手", strength: "観察力と誠実さ", weakness: "完璧を求めすぎてしまう" },
  "天秤座": { keyword: "調和を大切にする", strength: "バランス感覚と美意識", weakness: "決断に時間がかかる" },
  "蠍座": { keyword: "一途で深い愛情", strength: "集中力と忠誠心", weakness: "嫉妬心が強くなりやすい" },
  "射手座": { keyword: "自由で楽天的", strength: "ポジティブさと冒険心", weakness: "束縛を嫌いすぎる" },
  "山羊座": { keyword: "真面目で努力家", strength: "忍耐力と責任感", weakness: "甘えるのが苦手" },
  "水瓶座": { keyword: "独創的でマイペース", strength: "個性と知性", weakness: "感情表現が苦手" },
  "魚座": { keyword: "ロマンチストで共感力が高い", strength: "優しさと想像力", weakness: "流されやすい" },
};

// ━━━ ペア別の特徴テキスト（全144組 → 代表パターンで網羅） ━━━
function getPairTexts(sign1: ZodiacSign, sign2: ZodiacSign, score: number) {
  const el1 = signElement[sign1];
  const el2 = signElement[sign2];
  const t1 = signTraits[sign1];
  const t2 = signTraits[sign2];

  // 同じ星座
  if (sign1 === sign2) {
    return {
      title: `${sign1}同士、分かり合える関係`,
      feature: `同じ${sign1}同士だから、言葉にしなくても「あ、分かる」が多い相性。価値観が近い分、居心地の良さはピカイチ。ただし似ているからこそ、${t1.weakness}ところも共鳴しやすいから注意してね。`,
      good: `${t1.strength}が二人とも備わっているから、お互いを自然に理解できるよ。「なんでそうするの？」って思うことが少ない、ストレスの少ない関係。`,
      caution: `似すぎて刺激が足りなくなることも。たまには相手の新しい一面を見つけようとしてみて。マンネリ防止には、一緒に新しいことを始めるのがおすすめ。`,
    };
  }

  // 同じエレメント
  if (el1 === el2) {
    return {
      title: `${el1}のエレメント同士、自然と惹かれ合う`,
      feature: `${t1.keyword}な${sign1}と、${t2.keyword}な${sign2}。同じ${el1}のエネルギーを持っているから、一緒にいて自然体でいられる相性だよ。`,
      good: `${sign1}の${t1.strength}と${sign2}の${t2.strength}が、お互いを高め合えるいい組み合わせ。価値観のベースが近いから、大きなすれ違いが起きにくいよ。`,
      caution: `心地よさに甘えて、大事なことを後回しにしがち。気持ちは察し合えるけど、言葉で伝えることも忘れないでね。`,
    };
  }

  // 相性の良いエレメント（火×風、地×水）
  if ((el1 === "火" && el2 === "風") || (el1 === "風" && el2 === "火") ||
      (el1 === "地" && el2 === "水") || (el1 === "水" && el2 === "地")) {
    return {
      title: `支え合える、理想的なバランス`,
      feature: `${t1.keyword}な${sign1}と、${t2.keyword}な${sign2}。異なる魅力が補い合って、一緒にいると二人とも輝ける相性。`,
      good: `${sign1}の${t1.strength}が${sign2}に安心感を与え、${sign2}の${t2.strength}が${sign1}の背中を押してくれる。お互いに「この人といると自分らしくいられる」と感じやすいよ。`,
      caution: `タイプが違うからこそ、「なんでそうするの？」と思う場面も。それは相手の個性。否定せず「こういう人なんだな」と受け止めるのがコツだよ。`,
    };
  }

  // チャレンジ相性（火×水、風×地）
  if ((el1 === "火" && el2 === "水") || (el1 === "水" && el2 === "火") ||
      (el1 === "風" && el2 === "地") || (el1 === "地" && el2 === "風")) {
    return {
      title: `ちょっとだけ努力が必要な、成長できる相性`,
      feature: `${t1.keyword}な${sign1}と、${t2.keyword}な${sign2}。一見テンポが違うけど、それが逆にお互いに新しい視点をくれる関係。`,
      good: `${sign1}にとって${sign2}の${t2.strength}は新鮮で学びになるし、${sign2}にとっても${sign1}の${t1.strength}は刺激になる。一緒にいると世界が広がるよ。`,
      caution: `ペースの違いにイライラしやすいかも。でもそれは「合わない」んじゃなくて「違う」だけ。お互いのペースを尊重することが、この相性を輝かせるカギだよ。`,
    };
  }

  // デフォルト（その他の組み合わせ）
  return {
    title: `${sign1}と${sign2}、意外性のある組み合わせ`,
    feature: `${t1.keyword}な${sign1}と、${t2.keyword}な${sign2}。一見タイプが違うようで、実は深いところで通じ合えるものがある相性。`,
    good: `${sign1}の${t1.strength}と${sign2}の${t2.strength}、それぞれの得意分野が違うから、一緒にいるとバランスが取れるよ。`,
    caution: `${sign1}の${t1.weakness}ところと、${sign2}の${t2.weakness}ところがぶつかることも。お互いの弱さを責めずに、「そういうところもあるよね」と受け入れる気持ちが大切だよ。`,
  };
}

// ━━━ スコア算出 ━━━
function calcScore(sign1: ZodiacSign, sign2: ZodiacSign): number {
  const el1 = signElement[sign1];
  const el2 = signElement[sign2];
  let base = elementCompat[`${el1}-${el2}`] || 60;

  // 同じ星座ボーナス
  if (sign1 === sign2) base = Math.max(base, 75);

  // 星座インデックスの差で微調整（再現性のあるバリエーション）
  const signs: ZodiacSign[] = [
    "牡羊座", "牡牛座", "双子座", "蟹座", "獅子座", "乙女座",
    "天秤座", "蠍座", "射手座", "山羊座", "水瓶座", "魚座",
  ];
  const i1 = signs.indexOf(sign1);
  const i2 = signs.indexOf(sign2);
  const diff = Math.abs(i1 - i2);

  // 対向星座（180度）は引かれ合う
  if (diff === 6) base += 5;
  // 隣接星座は親近感
  if (diff === 1 || diff === 11) base += 3;
  // トライン（120度）は調和
  if (diff === 4 || diff === 8) base += 4;

  // 35〜95の範囲に収める
  return Math.min(95, Math.max(35, base));
}

// ━━━ 公開API ━━━
export interface AishoResult {
  score: number;
  sign1: ZodiacSign;
  sign2: ZodiacSign;
  title: string;
  feature: string;
  good: string;
  caution: string;
}

export function parseBirthday(input: string): { month: number; day: number } | null {
  // "1998/05/12", "19980512", "5/12", "05-12" などに対応
  const cleaned = input.replace(/[年月]/g, "/").replace(/日/g, "").trim();

  // YYYY/MM/DD or YYYY-MM-DD
  let m = cleaned.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (m) return { month: parseInt(m[2]), day: parseInt(m[3]) };

  // MM/DD or MM-DD
  m = cleaned.match(/^(\d{1,2})[\/\-](\d{1,2})$/);
  if (m) return { month: parseInt(m[1]), day: parseInt(m[2]) };

  // YYYYMMDD
  m = cleaned.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return { month: parseInt(m[2]), day: parseInt(m[3]) };

  return null;
}

export function diagnoseAisho(birth1: string, birth2: string): AishoResult | null {
  const b1 = parseBirthday(birth1);
  const b2 = parseBirthday(birth2);
  if (!b1 || !b2) return null;

  const sign1 = getZodiacSign(b1.month, b1.day);
  const sign2 = getZodiacSign(b2.month, b2.day);
  const score = calcScore(sign1, sign2);
  const texts = getPairTexts(sign1, sign2, score);

  return {
    score,
    sign1,
    sign2,
    ...texts,
  };
}
