import type { Metadata } from "next";
import { Anuphan, JetBrains_Mono, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  variable: "--font-anuphan",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  variable: "--font-noto-thai",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAMO SCI 69 | สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ.",
  description:
    "ศูนย์กลางสโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์ — รู้จักพวกเรา ทำเนียบสโมสรฯ เว็บไซต์บริการนักศึกษา และช่องทางติดต่ออย่างเป็นทางการ",
  icons: {
    icon: "/assets/logo-notext-white.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${anuphan.variable} ${notoSansThai.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
