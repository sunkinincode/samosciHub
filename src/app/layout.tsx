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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "SAMO SCI 69 | สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ.",
  description:
    "ศูนย์กลางสโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์ — รู้จักพวกเรา ทำเนียบสโมสรฯ เว็บไซต์บริการนักศึกษา และช่องทางติดต่ออย่างเป็นทางการ",
  icons: {
    icon: "/assets/logo-notext-white.svg",
  },
  openGraph: {
    title: "SAMO SCI 69 | สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ.",
    description:
      "ศูนย์กลางสโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์ — รู้จักพวกเรา ทำเนียบสโมสรฯ เว็บไซต์บริการนักศึกษา และช่องทางติดต่ออย่างเป็นทางการ",
    locale: "th_TH",
    type: "website",
    siteName: "SAMO SCI 69",
    images: [
      {
        url: "/assets/bsc-blueprint.png",
        width: 1200,
        height: 630,
        alt: "สโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAMO SCI 69 | สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ.",
    description:
      "ศูนย์กลางสโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์ — รู้จักพวกเรา ทำเนียบสโมสรฯ เว็บไซต์บริการนักศึกษา และช่องทางติดต่ออย่างเป็นทางการ",
    images: ["/assets/bsc-blueprint.png"],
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
