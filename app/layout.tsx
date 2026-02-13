// ファイル配置先: src/app/layout.tsx
// （既存のlayout.tsxを丸ごと置き換えてください）

import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "恋ラテ - 恋愛のノイズキャンセリング",
  description: "考えすぎちゃう恋を、そっと整える。相性診断・脈あり度チェック・こころの整理。",
  metadataBase: new URL("https://koi-latte.vercel.app"),
  openGraph: {
    title: "恋ラテ ☕",
    description: "考えすぎちゃう恋を、そっと整える。恋愛メンタル安定アプリ。",
    siteName: "恋ラテ",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "恋ラテ ☕",
    description: "考えすぎちゃう恋を、そっと整える。恋愛メンタル安定アプリ。",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#C4893B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>☕</text></svg>" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body style={{ margin: 0, padding: 0, background: "#FDF8F3" }}>
        {children}
      </body>
    </html>
  );
}
