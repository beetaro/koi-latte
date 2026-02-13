// ファイル配置先: src/app/page.tsx
// （既存のpage.tsxを丸ごと置き換えてください）

"use client";

import { useState, useEffect } from "react";
import "./globals.css";
import { diagnoseAisho, type AishoResult } from "./aisho-logic";
import { diagnoseMyaku, type MyakuInput, type MyakuResult } from "./myaku-logic";
import { worries, getDailyMessage, getDailyPsychology, getMyakuLinkedAdvice } from "./mental-logic";

// ━━━ 画面ID ━━━
const SCREENS = {
  HOME: "home",
  AISHO: "aisho",
  AISHO_RESULT: "aisho_result",
  MYAKU: "myaku",
  MYAKU_RESULT: "myaku_result",
  PHASE: "phase",
  MENTAL: "mental",
  GRAPH: "graph",
  SETTINGS: "settings",
  REPORT: "report",
} as const;

type ScreenId = (typeof SCREENS)[keyof typeof SCREENS];

// ━━━ テーマカラー ━━━
const theme = {
  bg: "#FDF8F3",
  bgWarm: "#FAF0E6",
  bgLatte: "#F5EBE0",
  bgCard: "#FFFFFF",
  caramel: "#C4893B",
  caramelSoft: "#F7E8D0",
  caramelDeep: "#A8702E",
  milk: "#EDE0D4",
  brown: "#6B4D30",
  brownSoft: "#8B6B4A",
  tea: "#B08968",
  teaSoft: "#E6D5C3",
  foam: "#FFF8F0",
  pink: "#D4917B",
  pinkSoft: "#F7E6DF",
  mint: "#8AAE92",
  mintSoft: "#E8F2EA",
  text: "#3E2E1E",
  textSub: "#8B7B6B",
  textMuted: "#BBA998",
  border: "rgba(107,77,48,0.08)",
  shadow: "0 2px 16px rgba(180,137,59,0.06)",
};

// ━━━ Floating Dots ━━━
function FloatingDots() {
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      pointerEvents: "none", zIndex: 0, overflow: "hidden",
      maxWidth: 430, margin: "0 auto",
    }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} style={{
          position: "absolute",
          left: `${10 + (i * 17) % 80}%`,
          top: `${-5 - i * 3}%`,
          width: 4 + (i % 3) * 2,
          height: 4 + (i % 3) * 2,
          borderRadius: "50%",
          background: [theme.caramel, theme.tea, "#D4A04A"][i % 3],
          opacity: 0.1,
          animation: `floatDown ${10 + i * 2.5}s linear infinite`,
          animationDelay: `${i * 2}s`,
        }} />
      ))}
    </div>
  );
}

// ━━━ 共通コンポーネント ━━━

function AppShell({ children, title, onBack, screen, onNavigate }: {
  children: React.ReactNode; title?: string; onBack?: () => void;
  screen: ScreenId; onNavigate: (s: ScreenId) => void;
}) {
  return (
    <div style={{
      minHeight: "100vh", background: theme.bg, color: theme.text,
      fontFamily: "'Zen Maru Gothic', sans-serif",
      maxWidth: 430, margin: "0 auto", position: "relative",
    }}>
      <FloatingDots />
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 180,
        background: `linear-gradient(180deg, ${theme.caramelSoft}80 0%, transparent 100%)`,
        pointerEvents: "none", zIndex: 0,
      }} />
      {title && (
        <div style={{
          padding: "54px 24px 14px", position: "relative", zIndex: 2,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          {onBack && (
            <button onClick={onBack} style={{
              background: theme.bgCard, border: `1px solid ${theme.border}`,
              borderRadius: 10, width: 36, height: 36,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: theme.textSub, fontSize: 15,
              boxShadow: theme.shadow,
            }}>←</button>
          )}
          <span style={{ fontSize: 16, fontWeight: 700, color: theme.brown }}>{title}</span>
        </div>
      )}
      <div style={{ position: "relative", zIndex: 1, paddingBottom: 100 }}>{children}</div>
      <BottomNav screen={screen} onNavigate={onNavigate} />
    </div>
  );
}

function BottomNav({ screen, onNavigate }: { screen: ScreenId; onNavigate: (s: ScreenId) => void }) {
  const items: { id: ScreenId; icon: string; label: string }[] = [
    { id: SCREENS.HOME, icon: "☕", label: "ホーム" },
    { id: SCREENS.MYAKU, icon: "♡", label: "脈あり度" },
    { id: SCREENS.MENTAL, icon: "✎", label: "こころ整理" },
    { id: SCREENS.SETTINGS, icon: "⚙", label: "設定" },
  ];
  return (
    <div style={{
      position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
      width: "100%", maxWidth: 430,
      background: "rgba(253,248,243,0.96)", backdropFilter: "blur(16px)",
      borderTop: `1px solid ${theme.border}`,
      display: "flex", justifyContent: "space-around",
      padding: "6px 0 env(safe-area-inset-bottom, 14px)", zIndex: 100,
    }}>
      {items.map(item => {
        const active = screen === item.id ||
          (item.id === SCREENS.HOME && [SCREENS.AISHO, SCREENS.AISHO_RESULT].includes(screen as any)) ||
          (item.id === SCREENS.MYAKU && [SCREENS.MYAKU_RESULT, SCREENS.PHASE].includes(screen as any)) ||
          (item.id === SCREENS.MENTAL && screen === SCREENS.GRAPH);
        return (
          <button key={item.id} onClick={() => onNavigate(item.id)} style={{
            background: active ? theme.caramelSoft : "none",
            border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            padding: "8px 18px", borderRadius: 14, transition: "all 0.25s",
          }}>
            <span style={{ fontSize: 17, lineHeight: 1 }}>{item.icon}</span>
            <span style={{
              fontSize: 10, letterSpacing: "0.03em",
              color: active ? theme.caramelDeep : theme.textMuted,
              fontWeight: active ? 700 : 400,
            }}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Card({ children, style, onClick }: {
  children: React.ReactNode; style?: React.CSSProperties; onClick?: () => void;
}) {
  return (
    <div onClick={onClick} style={{
      background: theme.bgCard, border: `1px solid ${theme.border}`,
      borderRadius: 18, padding: 20, boxShadow: theme.shadow,
      cursor: onClick ? "pointer" : "default", transition: "all 0.3s", ...style,
    }}>{children}</div>
  );
}

function Button({ children, onClick, variant = "primary", style, disabled }: {
  children: React.ReactNode; onClick?: () => void;
  variant?: "primary" | "pink" | "secondary" | "ghost";
  style?: React.CSSProperties; disabled?: boolean;
}) {
  const v: Record<string, React.CSSProperties> = {
    primary: {
      background: `linear-gradient(135deg, ${theme.caramel}, ${theme.caramelDeep})`,
      color: "#FFF", fontWeight: 700,
      boxShadow: "0 4px 16px rgba(196,137,59,0.25)",
    },
    pink: {
      background: `linear-gradient(135deg, ${theme.pink}, #C07B66)`,
      color: "#FFF", fontWeight: 700,
      boxShadow: "0 4px 16px rgba(212,145,123,0.25)",
    },
    secondary: { background: theme.caramelSoft, color: theme.caramelDeep, fontWeight: 600 },
    ghost: {
      background: "transparent", color: theme.textSub, fontWeight: 500,
      border: `1.5px solid ${theme.border}`,
    },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", padding: "15px 24px", border: "none",
      borderRadius: 14, fontSize: 14, cursor: disabled ? "not-allowed" : "pointer",
      letterSpacing: "0.04em", transition: "all 0.25s",
      opacity: disabled ? 0.4 : 1, ...v[variant], ...style,
    }}>{children}</button>
  );
}

function ScoreCircle({ score, label, sub }: { score: number; label?: string; sub?: string }) {
  const c = score >= 80 ? theme.mint : score >= 50 ? theme.caramel : theme.pink;
  const circ = 2 * Math.PI * 54;
  const off = circ - (score / 100) * circ;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width={150} height={150} viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke={theme.milk} strokeWidth="8" />
        <circle cx="60" cy="60" r="54" fill="none" stroke={c} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={off}
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dashoffset 1.2s ease" }} />
        <text x="60" y="50" textAnchor="middle" fill={theme.text}
          style={{ fontSize: 34, fontWeight: 800 }}>{score}</text>
        <text x="60" y="70" textAnchor="middle" fill={theme.textSub}
          style={{ fontSize: 10, letterSpacing: "0.1em", fontWeight: 500 }}>{label}</text>
        {sub && <text x="60" y="88" textAnchor="middle" fill={theme.textMuted}
          style={{ fontSize: 9 }}>{sub}</text>}
      </svg>
    </div>
  );
}

function SoftMessage({ text, style }: { text: string; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: theme.caramelSoft, borderRadius: 16,
      padding: "16px 20px", fontSize: 13, lineHeight: 1.9,
      color: theme.text, position: "relative", overflow: "hidden", ...style,
    }}>
      {text}
      <span style={{ position: "absolute", bottom: -6, right: 8, fontSize: 36, opacity: 0.06 }}>☕</span>
    </div>
  );
}

function Tag({ children, color, bg }: { children: React.ReactNode; color?: string; bg?: string }) {
  const c = color || theme.caramelDeep;
  return (
    <span style={{
      display: "inline-block", padding: "5px 14px", borderRadius: 20,
      fontSize: 11, background: bg || `${c}18`, color: c,
      letterSpacing: "0.04em", fontWeight: 600,
    }}>{children}</span>
  );
}

function Input({ label, value, onChange, placeholder, type = "text", textarea }: {
  label?: string; value: string; onChange: (e: any) => void;
  placeholder?: string; type?: string; textarea?: boolean;
}) {
  const shared: React.CSSProperties = {
    width: "100%", boxSizing: "border-box",
    background: theme.foam, border: `1.5px solid ${theme.border}`,
    borderRadius: 12, padding: "13px 16px",
    color: theme.text, fontSize: 14, outline: "none", fontFamily: "inherit",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{
        display: "block", fontSize: 12, color: theme.textSub, marginBottom: 6, fontWeight: 500,
      }}>{label}</label>}
      {textarea ? (
        <textarea value={value} onChange={onChange} placeholder={placeholder}
          rows={5} style={{ ...shared, resize: "vertical", lineHeight: 1.7 }} />
      ) : (
        <input type={type} value={value} onChange={onChange}
          placeholder={placeholder} style={shared} />
      )}
    </div>
  );
}

function RadioGroup({ options, value, onChange }: {
  options: { value: string; label: string }[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)} style={{
          padding: "9px 16px", borderRadius: 22, fontSize: 13, cursor: "pointer",
          border: `1.5px solid ${value === opt.value ? theme.caramel : theme.border}`,
          background: value === opt.value ? theme.caramelSoft : theme.bgCard,
          color: value === opt.value ? theme.caramelDeep : theme.textSub,
          fontWeight: value === opt.value ? 600 : 400, transition: "all 0.2s",
        }}>{opt.label}</button>
      ))}
    </div>
  );
}

// ━━━━━━━━━━━━━━ 画面コンポーネント ━━━━━━━━━━━━━━

function HomeScreen({ onNavigate }: { onNavigate: (s: ScreenId) => void }) {
  const [greeting, setGreeting] = useState("");
  useEffect(() => {
    const h = new Date().getHours();
    if (h < 6) setGreeting("夜更かしさん、ホットミルクでもどう？");
    else if (h < 12) setGreeting("おはよう。\n今日もいい日にしよ。");
    else if (h < 18) setGreeting("おつかれさま。\nちょっとひと息つこ。");
    else setGreeting("おかえり。\nあったかいもの飲もっか。");
  }, []);

  return (
    <AppShell screen={SCREENS.HOME} onNavigate={onNavigate}>
      <div style={{ padding: "20px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 28, paddingTop: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 14, animation: "bounce 3s ease-in-out infinite" }}>☕</div>
          <h1 style={{ fontSize: 21, fontWeight: 700, marginBottom: 10, lineHeight: 1.6, whiteSpace: "pre-line", color: theme.brown }}>{greeting}</h1>
          <p style={{ fontSize: 12, color: theme.textSub, letterSpacing: "0.06em" }}>恋愛のノイズキャンセリング</p>
        </div>

        <SoftMessage text="考えすぎちゃうのは、それだけ大切に想ってる証拠だよ。今のあなたは、間違ってないからね。" style={{ marginBottom: 24 }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Card onClick={() => onNavigate(SCREENS.AISHO)} style={{
            display: "flex", alignItems: "center", gap: 16,
            background: `linear-gradient(135deg, ${theme.foam}, ${theme.pinkSoft})`,
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg, ${theme.pinkSoft}, ${theme.pink}30)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🔮</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 3, color: theme.brown }}>相性診断</div>
              <div style={{ fontSize: 11, color: theme.textSub }}>ふたりの相性、のぞいてみない？</div>
            </div>
            <span style={{ color: theme.textMuted, fontSize: 18 }}>›</span>
          </Card>

          <Card onClick={() => onNavigate(SCREENS.MYAKU)} style={{
            display: "flex", alignItems: "center", gap: 16,
            background: `linear-gradient(135deg, ${theme.foam}, ${theme.caramelSoft})`,
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg, ${theme.caramelSoft}, ${theme.caramel}25)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>♡</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 3, color: theme.brown }}>脈あり度チェック</div>
              <div style={{ fontSize: 11, color: theme.textSub }}>あの人の気持ち、そっと数字に</div>
            </div>
            <span style={{ color: theme.textMuted, fontSize: 18 }}>›</span>
          </Card>

          <Card onClick={() => onNavigate(SCREENS.MENTAL)} style={{
            display: "flex", alignItems: "center", gap: 16,
            background: `linear-gradient(135deg, ${theme.foam}, ${theme.mintSoft})`,
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg, ${theme.mintSoft}, ${theme.mint}25)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>✎</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 3, color: theme.brown }}>こころの整理</div>
              <div style={{ fontSize: 11, color: theme.textSub }}>恋の不安、ここで降ろしていこう</div>
            </div>
            <Tag color={theme.tea} bg={theme.teaSoft}>PRO</Tag>
          </Card>

          <Card onClick={() => onNavigate(SCREENS.GRAPH)} style={{
            display: "flex", alignItems: "center", gap: 16,
            background: `linear-gradient(135deg, ${theme.foam}, ${theme.bgLatte})`,
          }}>
            <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg, ${theme.bgLatte}, ${theme.tea}25)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>〜</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 3, color: theme.brown }}>きもちの記録</div>
              <div style={{ fontSize: 11, color: theme.textSub }}>恋の温度、グラフで振り返り</div>
            </div>
            <Tag color={theme.tea} bg={theme.teaSoft}>PRO</Tag>
          </Card>
        </div>

        <Card style={{ marginTop: 16, textAlign: "center", background: theme.caramelSoft, border: `1px solid ${theme.caramel}12` }}>
          <p style={{ fontSize: 11, color: theme.caramelDeep, fontWeight: 600, marginBottom: 8 }}>今日の恋愛ヒント</p>
          <p style={{ fontSize: 14, lineHeight: 1.8, color: theme.text, fontWeight: 500 }}>
            「既読つかない＝嫌われた」じゃないよ。<br />忙しいだけかも。深呼吸、深呼吸。
          </p>
        </Card>
      </div>
    </AppShell>
  );
}

function AishoScreen({ onNavigate, myName, setMyName, partnerName, setPartnerName, setAishoResult }: {
  onNavigate: (s: ScreenId) => void;
  myName: string; setMyName: (v: string) => void;
  partnerName: string; setPartnerName: (v: string) => void;
  setAishoResult: (r: AishoResult | null) => void;
}) {
  const [myBirth, setMyBirth] = useState("");
  const [partnerBirth, setPartnerBirth] = useState("");

  return (
    <AppShell title="相性診断" onBack={() => onNavigate(SCREENS.HOME)} screen={SCREENS.HOME} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 20, fontSize: 36 }}>🔮</div>
        <p style={{ fontSize: 14, color: theme.textSub, lineHeight: 1.8, marginBottom: 24, textAlign: "center" }}>
          ニックネームと生年月日で<br />ふたりの相性をそっとのぞいてみよう
        </p>
        <Card style={{ marginBottom: 14, background: theme.pinkSoft, border: `1px solid ${theme.pink}15` }}>
          <p style={{ fontSize: 13, color: theme.pink, marginBottom: 14, fontWeight: 700 }}>🙋‍♀️ あなたのこと</p>
          <Input label="ニックネーム" value={myName} onChange={e => setMyName(e.target.value)} placeholder="例：みく" />
          <Input label="生年月日" value={myBirth} onChange={e => setMyBirth(e.target.value)} placeholder="1998/05/12" />
        </Card>
        <div style={{ textAlign: "center", margin: "4px 0", fontSize: 18, color: theme.caramel }}>♡</div>
        <Card style={{ marginBottom: 24, background: theme.caramelSoft, border: `1px solid ${theme.caramel}15` }}>
          <p style={{ fontSize: 13, color: theme.caramelDeep, marginBottom: 14, fontWeight: 700 }}>🧑 お相手のこと</p>
          <Input label="ニックネーム" value={partnerName} onChange={e => setPartnerName(e.target.value)} placeholder="例：ゆうた" />
          <Input label="生年月日" value={partnerBirth} onChange={e => setPartnerBirth(e.target.value)} placeholder="1996/11/03" />
        </Card>
        <Button variant="pink" onClick={() => {
          const result = diagnoseAisho(myBirth, partnerBirth);
          if (result) {
            setAishoResult(result);
            onNavigate(SCREENS.AISHO_RESULT);
          }
        }} disabled={!myName || !partnerName || !myBirth || !partnerBirth}>診断してみる ♡</Button>
        <p style={{ fontSize: 10, color: theme.textMuted, textAlign: "center", marginTop: 14 }}>※ この診断は心を温めるきっかけです</p>
      </div>
    </AppShell>
  );
}

function AishoResultScreen({ onNavigate, myName, partnerName, result, hasMyaku }: {
  onNavigate: (s: ScreenId) => void;
  myName: string; partnerName: string;
  result: AishoResult | null;
  hasMyaku: boolean;
}) {
  const score = result?.score ?? 0;
  return (
    <AppShell title="診断結果" onBack={() => onNavigate(SCREENS.AISHO)} screen={SCREENS.HOME} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <div style={{ background: theme.pinkSoft, borderRadius: 14, padding: "8px 16px" }}>
            <span style={{ fontSize: 12, color: theme.pink, fontWeight: 600 }}>{myName}</span>
            {result?.sign1 && <span style={{ fontSize: 10, color: theme.textMuted, marginLeft: 6 }}>{result.sign1}</span>}
          </div>
          <span style={{ fontSize: 18, color: theme.caramel }}>♡</span>
          <div style={{ background: theme.caramelSoft, borderRadius: 14, padding: "8px 16px" }}>
            <span style={{ fontSize: 12, color: theme.caramelDeep, fontWeight: 600 }}>{partnerName}</span>
            {result?.sign2 && <span style={{ fontSize: 10, color: theme.textMuted, marginLeft: 6 }}>{result.sign2}</span>}
          </div>
        </div>
        <div style={{ marginBottom: 16 }}><ScoreCircle score={score} label="相性" sub={result?.title ?? ""} /></div>
        <Card style={{ marginBottom: 12, background: theme.pinkSoft }}>
          <p style={{ fontSize: 13, color: theme.pink, marginBottom: 8, fontWeight: 700 }}>ふたりの特徴</p>
          <p style={{ fontSize: 13, lineHeight: 2 }}>{result?.feature ?? ""}</p>
        </Card>
        <Card style={{ marginBottom: 12, background: theme.caramelSoft }}>
          <p style={{ fontSize: 13, color: theme.caramelDeep, marginBottom: 8, fontWeight: 700 }}>相性の良いところ</p>
          <p style={{ fontSize: 13, lineHeight: 2 }}>{result?.good ?? ""}</p>
        </Card>
        <Card style={{ marginBottom: 20, background: theme.teaSoft }}>
          <p style={{ fontSize: 13, color: theme.tea, marginBottom: 8, fontWeight: 700 }}>ちょっと気をつけて</p>
          <p style={{ fontSize: 13, lineHeight: 2 }}>{result?.caution ?? ""}</p>
        </Card>
        <SoftMessage text="相性は可能性のひとつ。大切なのは、あなたがどう感じてるか。今のあなたは、間違ってないからね。" style={{ marginBottom: 20 }} />
        <Button onClick={() => onNavigate(SCREENS.MYAKU)} style={{ marginBottom: 12 }}>脈あり度もチェックしてみる ♡</Button>
        {hasMyaku ? (
          <Button variant="pink" onClick={() => onNavigate(SCREENS.REPORT)}>📊 恋の総合レポートを見る</Button>
        ) : (
          <p style={{ fontSize: 11, color: theme.textMuted, textAlign: "center", marginTop: 4 }}>脈あり度チェックも完了すると、総合レポートが見れるよ</p>
        )}
      </div>
    </AppShell>
  );
}

function MyakuScreen({ onNavigate, setMyakuResult, aishoScore }: {
  onNavigate: (s: ScreenId) => void;
  setMyakuResult: (r: MyakuResult) => void;
  aishoScore?: number;
}) {
  const [lineLog, setLineLog] = useState("");
  const [dateCount, setDateCount] = useState("");
  const [whoInvited, setWhoInvited] = useState("");
  const [nextPlan, setNextPlan] = useState("");
  const [contactFreq, setContactFreq] = useState("");
  const [theyInvited, setTheyInvited] = useState("");
  const [meetingVibe, setMeetingVibe] = useState("");

  return (
    <AppShell title="脈あり度チェック" onBack={() => onNavigate(SCREENS.HOME)} screen={SCREENS.MYAKU} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 20, fontSize: 36 }}>♡</div>
        <p style={{ fontSize: 14, color: theme.textSub, lineHeight: 1.8, marginBottom: 24, textAlign: "center" }}>あの人の行動から<br />可能性をそっと数字にしてみるよ</p>
        <Input label="LINEのやりとり（コピペ）" value={lineLog} onChange={e => setLineLog(e.target.value)} placeholder="最近のやりとりを貼ってね…" textarea />
        <Input label="デートした回数" value={dateCount} onChange={e => setDateCount(e.target.value)} placeholder="例：3" type="number" />
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>連絡の頻度は？</label>
          <RadioGroup options={[
            { value: "everyday", label: "ほぼ毎日" },
            { value: "few_week", label: "週2〜3回" },
            { value: "once_week", label: "週1くらい" },
            { value: "less", label: "それ以下" },
          ]} value={contactFreq} onChange={setContactFreq} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>誘ったのはどっち？</label>
          <RadioGroup options={[
            { value: "me", label: "🙋‍♀️ 自分から" },
            { value: "them", label: "🙋‍♂️ 相手から" },
            { value: "both", label: "🤝 半々くらい" },
          ]} value={whoInvited} onChange={setWhoInvited} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>相手から誘ってくれる？</label>
          <RadioGroup options={[
            { value: "yes", label: "誘ってくれる" },
            { value: "sometimes", label: "たまに" },
            { value: "no", label: "ない" },
          ]} value={theyInvited} onChange={setTheyInvited} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>会った時の雰囲気は？</label>
          <RadioGroup options={[
            { value: "great", label: "✨ すごくいい" },
            { value: "good", label: "🙂 いい感じ" },
            { value: "normal", label: "😐 ふつう" },
            { value: "awkward", label: "😶 微妙かも" },
          ]} value={meetingVibe} onChange={setMeetingVibe} />
        </div>
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 12, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>次に会う予定は？</label>
          <RadioGroup options={[
            { value: "yes", label: "ある！" },
            { value: "vague", label: "なんとなく" },
            { value: "no", label: "まだない" },
          ]} value={nextPlan} onChange={setNextPlan} />
        </div>
        <Button onClick={() => {
          const input: MyakuInput = {
            lineLog,
            dateCount: parseInt(dateCount) || 0,
            whoInvited: whoInvited as MyakuInput["whoInvited"],
            nextPlan: nextPlan as MyakuInput["nextPlan"],
            contactFreq: contactFreq as MyakuInput["contactFreq"],
            theyInvited: theyInvited as MyakuInput["theyInvited"],
            meetingVibe: meetingVibe as MyakuInput["meetingVibe"],
          };
          const result = diagnoseMyaku(input, aishoScore);
          setMyakuResult(result);
          onNavigate(SCREENS.MYAKU_RESULT);
        }}>分析してみる</Button>
        <p style={{ fontSize: 10, color: theme.textMuted, textAlign: "center", marginTop: 14 }}>🔒 LINEの内容はサーバーに保存されません</p>
      </div>
    </AppShell>
  );
}

function MyakuResultScreen({ onNavigate, result, hasAisho }: {
  onNavigate: (s: ScreenId) => void;
  result: MyakuResult | null;
  hasAisho: boolean;
}) {
  const total = result?.totalScore ?? 0;
  const behavior = result?.behaviorScore ?? 0;
  const progress = result?.progressScore ?? 0;
  const phase = result?.phase;
  const phaseColor = total >= 80 ? theme.mint : total >= 50 ? theme.caramelDeep : theme.pink;
  const phaseBg = total >= 80 ? theme.mintSoft : total >= 50 ? theme.caramelSoft : theme.pinkSoft;

  return (
    <AppShell title="脈あり度 結果" onBack={() => onNavigate(SCREENS.MYAKU)} screen={SCREENS.MYAKU} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ marginBottom: 12 }}><ScoreCircle score={total} label="脈あり度" sub={(phase?.description.slice(0, 25) ?? "") + "…"} /></div>
        <Card style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 12, color: theme.textSub, marginBottom: 14, fontWeight: 600 }}>スコア内訳</p>
          {[{ label: "行動スコア（70%）", score: behavior, color: theme.caramel }, { label: "関係進展スコア（30%）", score: progress, color: theme.pink }].map((item, i) => (
            <div key={i} style={{ marginBottom: i === 0 ? 14 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: theme.textSub }}>{item.label}</span>
                <span style={{ fontSize: 14, color: item.color, fontWeight: 700 }}>{item.score}</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: `${item.color}18`, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 4, width: `${item.score}%`, background: `linear-gradient(90deg, ${item.color}, ${item.color}CC)`, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </Card>
        {result && result.aishoBonus > 0 && (
          <div style={{ marginBottom: 12, background: theme.pinkSoft, borderRadius: 14, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>✨</span>
            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: theme.pink }}>相性ボーナス +{result.aishoBonus}点</span>
              <span style={{ fontSize: 11, color: theme.textSub, marginLeft: 8 }}>相性診断の結果が反映されています</span>
            </div>
          </div>
        )}
        <Card style={{ marginBottom: 12, background: phaseBg, border: `1px solid ${phaseColor}18` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <Tag color={phaseColor}>{phase?.emoji} {phase?.name}</Tag>
            <span style={{ fontSize: 11, color: theme.textMuted }}>{phase?.range}</span>
          </div>
          <p style={{ fontSize: 13, lineHeight: 2 }}>{phase?.description}</p>
        </Card>
        {result?.advice.lineInsight && (
          <Card style={{ marginBottom: 12, background: theme.bgLatte }}>
            <p style={{ fontSize: 13, color: theme.brownSoft, marginBottom: 8, fontWeight: 700 }}>💬 LINEのやりとり分析</p>
            <p style={{ fontSize: 13, lineHeight: 2 }}>{result.advice.lineInsight}</p>
          </Card>
        )}
        <Card style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 13, color: theme.mint, marginBottom: 10, fontWeight: 700 }}>今できること</p>
          <div style={{ fontSize: 13, lineHeight: 2.2 }}>
            {result?.advice.actions.map((action, i) => (
              <p key={i}>{action}</p>
            ))}
          </div>
        </Card>
        <SoftMessage text="今のあなたは間違ってないよ。可能性は数字だけじゃ測れない。あなたの直感も、大切にしてね。" style={{ marginBottom: 20 }} />
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <Button variant="secondary" onClick={() => onNavigate(SCREENS.PHASE)} style={{ flex: 1 }}>フェーズ詳細</Button>
          <Button variant="ghost" onClick={() => onNavigate(SCREENS.MENTAL)} style={{ flex: 1 }}>こころ整理</Button>
        </div>
        {hasAisho ? (
          <Button variant="pink" onClick={() => onNavigate(SCREENS.REPORT)}>📊 恋の総合レポートを見る</Button>
        ) : (
          <Button variant="ghost" onClick={() => onNavigate(SCREENS.AISHO)} style={{ fontSize: 13 }}>🔮 相性診断もやると総合レポートが見れるよ</Button>
        )}
      </div>
    </AppShell>
  );
}

function PhaseScreen({ onNavigate, currentPhase }: {
  onNavigate: (s: ScreenId) => void;
  currentPhase: string | null;
}) {
  const phases = [
    { id: "grow", range: "80〜100", name: "育てるフェーズ", color: theme.mint, bg: theme.mintSoft, emoji: "🌱", desc: "関係が芽吹いてるよ！自然体でいるのが一番の近道。", tips: ["素直な気持ちを伝えてOK", "二人の時間を大切に", "未来の話をしてみて"] },
    { id: "adjust", range: "50〜79", name: "整えるフェーズ", color: theme.caramelDeep, bg: theme.caramelSoft, emoji: "☕", desc: "可能性は十分ある！でも焦りが一番の敵になりやすい時期。ラテでも飲んで落ち着こう。", tips: ["返信速度を気にしすぎない", "自分の生活も充実させて", "小さな変化に注目"] },
    { id: "protect", range: "0〜49", name: "守るフェーズ", color: theme.pink, bg: theme.pinkSoft, emoji: "🧸", desc: "今は少し距離を取ることも、自分を守る大切な選択肢だよ。", tips: ["自分を責めないでね", "好きなことに時間を", "信頼できる人に話して"] },
  ].map(p => ({ ...p, active: p.id === currentPhase }));

  return (
    <AppShell title="フェーズ診断" onBack={() => onNavigate(SCREENS.MYAKU_RESULT)} screen={SCREENS.MYAKU} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <p style={{ fontSize: 14, color: theme.textSub, lineHeight: 1.8, marginBottom: 24, textAlign: "center" }}>今のあなたにぴったりのアドバイス</p>
        {phases.map((p, i) => (
          <Card key={i} style={{ marginBottom: 14, background: p.active ? p.bg : theme.bgCard, border: p.active ? `2px solid ${p.color}30` : `1px solid ${theme.border}`, position: "relative" }}>
            {p.active && <div style={{ position: "absolute", top: 12, right: 12 }}><Tag color="#fff" bg={p.color}>👈 あなたはここ</Tag></div>}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 26 }}>{p.emoji}</span>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: p.color }}>{p.name}</div>
                <div style={{ fontSize: 11, color: theme.textMuted }}>{p.range}</div>
              </div>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.9, marginBottom: 12 }}>{p.desc}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {p.tips.map((t, j) => (
                <span key={j} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 10, background: `${p.color}12`, color: p.color, fontWeight: 500 }}>{t}</span>
              ))}
            </div>
          </Card>
        ))}
        <SoftMessage text="どのフェーズにいても、あなたの気持ちは大切なもの。今のあなたは、間違ってないからね。" />
      </div>
    </AppShell>
  );
}

function MentalScreen({ onNavigate, myakuResult }: {
  onNavigate: (s: ScreenId) => void;
  myakuResult: MyakuResult | null;
}) {
  const [selectedWorry, setSelectedWorry] = useState<string | null>(null);
  const [selectedFollowUp, setSelectedFollowUp] = useState<string | null>(null);
  const [brakeOn, setBrakeOn] = useState(false);
  const [breath, setBreath] = useState(0);
  const [journalOpen, setJournalOpen] = useState(false);
  const [journalText, setJournalText] = useState("");

  const daily = getDailyMessage();
  const psychology = getDailyPsychology();
  const myakuAdvice = getMyakuLinkedAdvice(myakuResult);

  const currentWorry = worries.find(w => w.id === selectedWorry);
  const followUp = currentWorry?.followUps[0];
  const selectedOption = followUp?.options.find(o => o.id === selectedFollowUp);

  return (
    <AppShell title="こころの整理" screen={SCREENS.MENTAL} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <Tag color={theme.tea} bg={theme.teaSoft}>PRO機能 ─ 月額480円</Tag>
        </div>

        {/* ① 今日のひとこと（日替わり） */}
        <Card style={{ marginBottom: 14, textAlign: "center" }}>
          <p style={{ fontSize: 11, color: theme.textSub, marginBottom: 8, fontWeight: 500 }}>今日のひとこと</p>
          <p style={{ fontSize: 28, marginBottom: 6 }}>{daily.emoji}</p>
          <p style={{ fontSize: 17, lineHeight: 1.9, fontWeight: 700, color: theme.brown, padding: "4px 0", whiteSpace: "pre-line" }}>{daily.text}</p>
          <p style={{ fontSize: 11, color: theme.textMuted, marginTop: 8 }}>毎日届く、あなたへのことば</p>
        </Card>

        {/* ② モヤモヤ選択（8カテゴリ） */}
        <Card style={{ marginBottom: 14, background: theme.caramelSoft, border: "none" }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: theme.brown, marginBottom: 14 }}>☕ 今、何がモヤモヤしてる？</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {worries.map(w => (
              <button key={w.id} onClick={() => {
                setSelectedWorry(selectedWorry === w.id ? null : w.id);
                setSelectedFollowUp(null);
              }} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "12px 16px", borderRadius: 14,
                border: selectedWorry === w.id ? `2px solid ${theme.caramel}` : `1px solid ${theme.border}`,
                background: selectedWorry === w.id ? theme.bgCard : theme.foam,
                cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                boxShadow: selectedWorry === w.id ? "0 2px 12px rgba(196,137,59,0.12)" : "none",
              }}>
                <span style={{ fontSize: 20 }}>{w.emoji}</span>
                <span style={{ fontSize: 13, color: selectedWorry === w.id ? theme.brown : theme.textSub, fontWeight: selectedWorry === w.id ? 600 : 400 }}>{w.label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* ③ 深掘り質問 */}
        {selectedWorry && followUp && (
          <Card style={{ marginBottom: 14, animation: "fadeIn 0.4s ease" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: theme.brown, marginBottom: 12 }}>{followUp.question}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {followUp.options.map(opt => (
                <button key={opt.id} onClick={() => setSelectedFollowUp(opt.id)} style={{
                  padding: "10px 16px", borderRadius: 22, fontSize: 13, cursor: "pointer",
                  border: selectedFollowUp === opt.id ? `2px solid ${theme.caramel}` : `1.5px solid ${theme.border}`,
                  background: selectedFollowUp === opt.id ? theme.caramelSoft : theme.bgCard,
                  color: selectedFollowUp === opt.id ? theme.caramelDeep : theme.textSub,
                  fontWeight: selectedFollowUp === opt.id ? 600 : 400, transition: "all 0.2s",
                }}>{opt.label}</button>
              ))}
            </div>
          </Card>
        )}

        {/* 深掘り回答 */}
        {selectedOption && (
          <Card style={{ marginBottom: 14, background: theme.foam, border: `1px solid ${theme.caramel}15`, animation: "fadeIn 0.4s ease" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 18, background: theme.caramelSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, marginTop: 2 }}>☕</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: theme.textMuted, marginBottom: 6, fontWeight: 500 }}>カフェラテからひとこと</p>
                <p style={{ fontSize: 13, lineHeight: 2, color: theme.text }}>{selectedOption.response}</p>
                <div style={{ height: 1, background: theme.border, margin: "12px 0" }} />
                <p style={{ fontSize: 12, lineHeight: 1.8, color: theme.tea }}>💡 {selectedOption.tip}</p>
              </div>
            </div>
          </Card>
        )}

        {/* ④ 脈あり度連動アドバイス */}
        {myakuAdvice ? (
          <Card style={{ marginBottom: 14, background: theme.caramelSoft, border: `1px solid ${theme.caramel}15` }}>
            <p style={{ fontSize: 13, color: theme.caramelDeep, marginBottom: 10, fontWeight: 700 }}>♡ あなたの恋に合わせたアドバイス</p>
            <p style={{ fontSize: 13, lineHeight: 2, marginBottom: 12 }}>{myakuAdvice.message}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {myakuAdvice.tips.map((tip, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span style={{ fontSize: 11, color: theme.caramelDeep, marginTop: 2 }}>•</span>
                  <span style={{ fontSize: 12, lineHeight: 1.8, color: theme.text }}>{tip}</span>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card style={{ marginBottom: 14, background: theme.bgLatte }}>
            <p style={{ fontSize: 13, color: theme.brownSoft, marginBottom: 10, fontWeight: 600 }}>♡ 脈あり度チェックをすると、あなたに合わせたアドバイスが見れるよ</p>
            <Button variant="secondary" onClick={() => onNavigate(SCREENS.MYAKU)} style={{ fontSize: 13 }}>脈あり度チェックへ →</Button>
          </Card>
        )}

        {/* ⑤ 返信前ブレーキ */}
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 3, color: theme.brown }}>返信前ブレーキ</p>
              <p style={{ fontSize: 11, color: theme.textSub }}>不安なまま送る前に、ひと呼吸おこう</p>
            </div>
            <button onClick={() => { setBrakeOn(!brakeOn); setBreath(0); }} style={{
              width: 52, height: 30, borderRadius: 15, border: "none",
              background: brakeOn ? `linear-gradient(135deg, ${theme.caramel}, ${theme.caramelDeep})` : theme.milk,
              position: "relative", cursor: "pointer", transition: "background 0.3s",
            }}>
              <div style={{ width: 24, height: 24, borderRadius: 12, background: "#fff", position: "absolute", top: 3, left: brakeOn ? 25 : 3, transition: "left 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }} />
            </button>
          </div>
        </Card>

        {brakeOn && (
          <Card style={{ marginBottom: 14, textAlign: "center", background: theme.mintSoft, border: `1px solid ${theme.mint}20` }}>
            <p style={{ fontSize: 13, color: theme.mint, marginBottom: 12, fontWeight: 600 }}>3回深呼吸してから送ろう</p>
            <div style={{
              width: 88, height: 88, borderRadius: "50%",
              background: breath >= 3 ? `radial-gradient(circle, ${theme.caramel}40, ${theme.caramelSoft})` : `radial-gradient(circle, ${theme.mint}25, ${theme.mintSoft})`,
              margin: "0 auto 14px", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, fontWeight: 800, color: breath >= 3 ? theme.caramelDeep : theme.mint,
              animation: "pulse 3s ease-in-out infinite", transition: "all 0.5s",
            }}>{breath >= 3 ? "✓" : `${breath}/3`}</div>
            <Button variant={breath >= 3 ? "primary" : "secondary"} onClick={() => setBreath(Math.min(3, breath + 1))} style={{ maxWidth: 200, margin: "0 auto" }}>
              {breath >= 3 ? "OK、送っていいよ ☕" : "すぅ…はぁ…"}
            </Button>
          </Card>
        )}

        {/* ⑥ 気持ちを書き出す ジャーナル */}
        <Card style={{ marginBottom: 14 }}>
          <button onClick={() => setJournalOpen(!journalOpen)} style={{
            background: "none", border: "none", cursor: "pointer", width: "100%", textAlign: "left",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 3, color: theme.brown }}>✎ 気持ちを書き出す</p>
              <p style={{ fontSize: 11, color: theme.textSub }}>頭の中のモヤモヤ、文字にするとちょっと楽になるよ</p>
            </div>
            <span style={{ fontSize: 16, color: theme.textMuted, transform: journalOpen ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>›</span>
          </button>
          {journalOpen && (
            <div style={{ marginTop: 14 }}>
              <textarea value={journalText} onChange={e => setJournalText(e.target.value)}
                placeholder="今の気持ちを、そのまま書いてみてね。誰にも見られないから大丈夫。" rows={4}
                style={{ width: "100%", boxSizing: "border-box", background: theme.foam, border: `1.5px solid ${theme.border}`, borderRadius: 12, padding: "13px 16px", color: theme.text, fontSize: 14, outline: "none", fontFamily: "inherit", resize: "vertical", lineHeight: 1.7 }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                <span style={{ fontSize: 10, color: theme.textMuted }}>🔒 端末内だけに保存されます</span>
                <Button variant="secondary" style={{ width: "auto", padding: "8px 18px", fontSize: 12 }}>保存する</Button>
              </div>
            </div>
          )}
        </Card>

        {/* ⑦ 知っておくと楽になること（日替わり） */}
        <Card style={{ marginBottom: 14, background: theme.bgLatte }}>
          <p style={{ fontSize: 13, color: theme.brownSoft, marginBottom: 8, fontWeight: 700 }}>知っておくと楽になること ─ {psychology.title}</p>
          <p style={{ fontSize: 13, lineHeight: 2 }}>{psychology.content}</p>
        </Card>

        <Button variant="ghost" onClick={() => onNavigate(SCREENS.GRAPH)}>きもちの記録を見る →</Button>
      </div>
    </AppShell>
  );
}

function GraphScreen({ onNavigate }: { onNavigate: (s: ScreenId) => void }) {
  const data = [
    { day: "月", score: 52 }, { day: "火", score: 58 }, { day: "水", score: 45 },
    { day: "木", score: 62 }, { day: "金", score: 67 }, { day: "土", score: 71 }, { day: "日", score: 67 },
  ];
  const chartH = 160;

  return (
    <AppShell title="きもちの記録" onBack={() => onNavigate(SCREENS.MENTAL)} screen={SCREENS.MENTAL} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Tag color={theme.tea} bg={theme.teaSoft}>PRO機能</Tag></div>
        <Card style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 13, color: theme.textSub, marginBottom: 18, fontWeight: 600 }}>脈あり度の推移（今週）</p>
          <div style={{ position: "relative", height: chartH + 30 }}>
            {[0, 25, 50, 75, 100].map(v => (
              <div key={v} style={{ position: "absolute", left: 28, right: 0, bottom: (v / 100) * chartH + 20, borderBottom: `1px dashed ${theme.border}` }}>
                <span style={{ position: "absolute", left: -28, top: -6, fontSize: 9, color: theme.textMuted }}>{v}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: chartH, paddingLeft: 32 }}>
              {data.map((d, i) => {
                const c = d.score >= 70 ? theme.mint : d.score >= 50 ? theme.caramel : theme.pink;
                return (
                  <div key={i} style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: 10, color: theme.textSub, marginBottom: 4, fontWeight: 600 }}>{d.score}</div>
                    <div style={{ height: (d.score / 100) * chartH, background: `linear-gradient(180deg, ${c}, ${c}30)`, borderRadius: "8px 8px 4px 4px", margin: "0 4px", transition: "height 1s ease", minWidth: 22 }} />
                    <span style={{ fontSize: 11, color: theme.textSub, marginTop: 6, display: "block" }}>{d.day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
        <Card style={{ marginBottom: 14 }}>
          <p style={{ fontSize: 13, color: theme.textSub, marginBottom: 14, fontWeight: 600 }}>今日の気分は？</p>
          <div style={{ display: "flex", justifyContent: "space-around" }}>
            {[{ emoji: "😢", label: "つらい" }, { emoji: "😟", label: "不安" }, { emoji: "😐", label: "ふつう" }, { emoji: "🙂", label: "まあまあ" }, { emoji: "😊", label: "いい感じ" }].map((item, i) => (
              <button key={i} style={{
                fontSize: 28, background: i === 3 ? theme.caramelSoft : "none", border: "none", cursor: "pointer",
                borderRadius: 12, padding: "8px 6px", opacity: i === 3 ? 1 : 0.5, transition: "all 0.2s",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              }}>
                <span>{item.emoji}</span>
                <span style={{ fontSize: 9, color: theme.textMuted }}>{item.label}</span>
              </button>
            ))}
          </div>
        </Card>
        <SoftMessage text="波があるのは自然なこと。下がった日があっても、それは失敗じゃないよ。今のあなたは、間違ってないからね。" />
      </div>
    </AppShell>
  );
}

function ReportScreen({ onNavigate, aishoResult, myakuResult, myName, partnerName }: {
  onNavigate: (s: ScreenId) => void;
  aishoResult: AishoResult;
  myakuResult: MyakuResult;
  myName: string;
  partnerName: string;
}) {
  const aishoScore = aishoResult.score;
  const myakuScore = myakuResult.totalScore;
  const totalScore = Math.round(aishoScore * 0.3 + myakuScore * 0.7);

  // 恋の温度計
  const tempMessage = totalScore >= 85
    ? { emoji: "🔥", text: "かなり熱い！このまま素直にいこう" }
    : totalScore >= 70
    ? { emoji: "☕", text: "いい感じにあったかい。焦らずじっくり" }
    : totalScore >= 55
    ? { emoji: "🌤", text: "可能性は十分。自分のペースで大丈夫" }
    : totalScore >= 40
    ? { emoji: "🌙", text: "ゆっくりでいいよ。自分を大切にしながら" }
    : { emoji: "🧸", text: "今は自分を守る時期。無理しないでね" };

  // クロス分析
  const aishoHigh = aishoScore >= 65;
  const myakuHigh = myakuScore >= 65;
  const crossAnalysis = aishoHigh && myakuHigh
    ? { title: "相性も行動もバッチリ", text: "星の後押しと、二人の努力が噛み合ってるよ。自信を持って！", color: theme.mint, bg: theme.mintSoft }
    : aishoHigh && !myakuHigh
    ? { title: "相性に秘めた可能性", text: "相性的にはいい組み合わせだよ。まだ行動面で距離があるけど、きっかけがあれば一気に近づける可能性あり。", color: theme.caramelDeep, bg: theme.caramelSoft }
    : !aishoHigh && myakuHigh
    ? { title: "行動が物語る関係", text: "星の相性よりも、二人の行動が物語ってる。相性は参考程度。今の関係を大切にしてね。", color: theme.pink, bg: theme.pinkSoft }
    : { title: "立ち止まる時間も大切", text: "今は少しゆっくりするタイミングかも。でもこれは「ダメ」じゃないよ。自分の気持ちを整理する時間にしてね。", color: theme.tea, bg: theme.teaSoft };

  const phase = myakuResult.phase;
  const phaseColor = myakuScore >= 80 ? theme.mint : myakuScore >= 50 ? theme.caramelDeep : theme.pink;
  const phaseBg = myakuScore >= 80 ? theme.mintSoft : myakuScore >= 50 ? theme.caramelSoft : theme.pinkSoft;

  return (
    <AppShell title="恋の総合レポート" onBack={() => onNavigate(SCREENS.HOME)} screen={SCREENS.HOME} onNavigate={onNavigate}>
      <div style={{ padding: "0 24px 24px" }}>
        {/* ヘッダー部分 */}
        <div style={{
          background: `linear-gradient(135deg, ${theme.caramelSoft}, ${theme.pinkSoft}, ${theme.foam})`,
          borderRadius: 18, padding: "24px 20px", marginBottom: 16, textAlign: "center",
        }}>
          <p style={{ fontSize: 11, color: theme.textSub, marginBottom: 10, letterSpacing: "0.08em" }}>📊 ふたりの総合レポート</p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 6 }}>
            <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: 14, padding: "8px 16px" }}>
              <span style={{ fontSize: 13, color: theme.pink, fontWeight: 600 }}>{myName}</span>
              {aishoResult.sign1 && <span style={{ fontSize: 10, color: theme.textMuted, marginLeft: 4 }}>{aishoResult.sign1}</span>}
            </div>
            <span style={{ fontSize: 18, color: theme.caramel }}>♡</span>
            <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: 14, padding: "8px 16px" }}>
              <span style={{ fontSize: 13, color: theme.caramelDeep, fontWeight: 600 }}>{partnerName}</span>
              {aishoResult.sign2 && <span style={{ fontSize: 10, color: theme.textMuted, marginLeft: 4 }}>{aishoResult.sign2}</span>}
            </div>
          </div>
        </div>

        {/* 総合スコアカード */}
        <Card style={{ marginBottom: 16, boxShadow: "0 4px 24px rgba(180,137,59,0.10)" }}>
          <div style={{ textAlign: "center", marginBottom: 8 }}>
            <ScoreCircle score={totalScore} label="総合スコア" />
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: theme.pink }}>{aishoScore}</div>
              <div style={{ fontSize: 10, color: theme.textMuted, marginTop: 2 }}>相性</div>
            </div>
            <div style={{ width: 1, background: theme.border }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: theme.caramel }}>{myakuScore}</div>
              <div style={{ fontSize: 10, color: theme.textMuted, marginTop: 2 }}>脈あり度</div>
            </div>
          </div>
        </Card>

        {/* 恋の温度計 */}
        <Card style={{ marginBottom: 16, background: `linear-gradient(135deg, ${theme.foam}, ${theme.caramelSoft}40)`, textAlign: "center" }}>
          <p style={{ fontSize: 11, color: theme.textSub, marginBottom: 8, fontWeight: 600, letterSpacing: "0.06em" }}>恋の温度計</p>
          <p style={{ fontSize: 32, marginBottom: 6 }}>{tempMessage.emoji}</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: theme.brown, lineHeight: 1.8 }}>{tempMessage.text}</p>
        </Card>

        {/* クロス分析カード */}
        <Card style={{ marginBottom: 16, background: crossAnalysis.bg, border: `1px solid ${crossAnalysis.color}18` }}>
          <p style={{ fontSize: 13, color: crossAnalysis.color, marginBottom: 8, fontWeight: 700 }}>🔍 相性 × 脈あり度 クロス分析</p>
          <Tag color={crossAnalysis.color}>{crossAnalysis.title}</Tag>
          <p style={{ fontSize: 13, lineHeight: 2, marginTop: 10 }}>{crossAnalysis.text}</p>
        </Card>

        {/* フェーズ別アクションプラン */}
        <Card style={{ marginBottom: 16, background: phaseBg, border: `1px solid ${phaseColor}18` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: 22 }}>{phase.emoji}</span>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: phaseColor }}>{phase.name}</p>
              <p style={{ fontSize: 11, color: theme.textMuted }}>あなたへのアクションプラン</p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {phase.tips.slice(0, 3).map((tip, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.6)", borderRadius: 12, padding: "12px 16px",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ width: 28, height: 28, borderRadius: 14, background: `${phaseColor}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12, fontWeight: 700, color: phaseColor }}>{i + 1}</span>
                <span style={{ fontSize: 13, color: theme.text }}>{tip}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* 締めのメッセージ */}
        <SoftMessage text="数字はあくまで参考。一番大切なのは、あなたがどう感じてるか。今のあなたは、間違ってないからね。" style={{ marginBottom: 20 }} />
        <Button variant="secondary" onClick={() => onNavigate(SCREENS.HOME)}>ホームに戻る</Button>
      </div>
    </AppShell>
  );
}

function SettingsScreen({ onNavigate }: { onNavigate: (s: ScreenId) => void }) {
  return (
    <AppShell title="設定" screen={SCREENS.SETTINGS} onNavigate={onNavigate}>
      <div style={{ padding: "8px 24px" }}>
        <Card style={{ marginBottom: 14, textAlign: "center", background: `linear-gradient(135deg, ${theme.caramelSoft}, ${theme.pinkSoft})`, border: "none" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>☕</div>
          <p style={{ fontSize: 12, color: theme.textSub, marginBottom: 6 }}>現在のプラン</p>
          <p style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>無料プラン</p>
          <p style={{ fontSize: 12, color: theme.textSub, marginBottom: 18, lineHeight: 1.7 }}>PROにすると、もっとあなたに寄り添えるよ</p>
          <Button>PRO（月額480円）にアップグレード</Button>
        </Card>
        <Card style={{ marginBottom: 14 }}>
          <p style={{ fontSize: 13, color: theme.caramelDeep, marginBottom: 14, fontWeight: 700 }}>PROでできること</p>
          {[{ icon: "☕", text: "モヤモヤ相談（こころの整理）" }, { icon: "✎", text: "気持ちジャーナル" }, { icon: "🛑", text: "返信前ブレーキ機能" }, { icon: "〜", text: "きもちの記録グラフ" }, { icon: "💌", text: "毎日のひとこと" }, { icon: "🎯", text: "フェーズ別アドバイス" }].map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 5 ? `1px solid ${theme.border}` : "none" }}>
              <span style={{ fontSize: 16 }}>{f.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{f.text}</span>
            </div>
          ))}
        </Card>
        <Card style={{ marginBottom: 14 }}>
          {["🔔 通知設定", "🔒 プライバシーポリシー", "📄 利用規約", "💬 お問い合わせ", "👋 ログアウト"].map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: i < 4 ? `1px solid ${theme.border}` : "none" }}>
              <span style={{ fontSize: 13 }}>{item}</span>
              <span style={{ fontSize: 14, color: theme.textMuted }}>›</span>
            </div>
          ))}
        </Card>
        <p style={{ fontSize: 10, color: theme.textMuted, textAlign: "center", marginTop: 20, lineHeight: 1.7 }}>ver 1.0.0 · 恋ラテ</p>
      </div>
    </AppShell>
  );
}

// ━━━ App Root ━━━

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(SCREENS.HOME);
  const [aishoResult, setAishoResult] = useState<AishoResult | null>(null);
  const [myName, setMyName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [myakuResult, setMyakuResult] = useState<MyakuResult | null>(null);

  const renderScreen = () => {
    switch (screen) {
      case SCREENS.AISHO:
        return <AishoScreen onNavigate={setScreen} myName={myName} setMyName={setMyName} partnerName={partnerName} setPartnerName={setPartnerName} setAishoResult={setAishoResult} />;
      case SCREENS.AISHO_RESULT:
        return <AishoResultScreen onNavigate={setScreen} myName={myName} partnerName={partnerName} result={aishoResult} hasMyaku={!!myakuResult} />;
      case SCREENS.HOME: return <HomeScreen onNavigate={setScreen} />;
      case SCREENS.MYAKU: return <MyakuScreen onNavigate={setScreen} setMyakuResult={setMyakuResult} aishoScore={aishoResult?.score} />;
      case SCREENS.MYAKU_RESULT: return <MyakuResultScreen onNavigate={setScreen} result={myakuResult} hasAisho={!!aishoResult} />;
      case SCREENS.REPORT:
        if (aishoResult && myakuResult) {
          return <ReportScreen onNavigate={setScreen} aishoResult={aishoResult} myakuResult={myakuResult} myName={myName} partnerName={partnerName} />;
        }
        return <HomeScreen onNavigate={setScreen} />;
      case SCREENS.PHASE: return <PhaseScreen onNavigate={setScreen} currentPhase={myakuResult?.phase.phase ?? null} />;
      case SCREENS.MENTAL: return <MentalScreen onNavigate={setScreen} myakuResult={myakuResult} />;
      case SCREENS.GRAPH: return <GraphScreen onNavigate={setScreen} />;
      case SCREENS.SETTINGS: return <SettingsScreen onNavigate={setScreen} />;
      default: return <HomeScreen onNavigate={setScreen} />;
    }
  };

  return renderScreen();
}
