import type { Metadata, Viewport } from "next";
import { Martian_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import { BezelFrame } from "@/components/BezelFrame";
import { Console } from "@/components/Console";

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const introSeenScript =
  "try{if(sessionStorage.getItem('intro-seen'))document.documentElement.classList.add('intro-seen')}catch(e){}";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.headline}`,
  description: profile.summary,
  openGraph: {
    title: `${profile.name} | ${profile.headline}`,
    description: profile.summary,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1a0f08",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${martian.variable} ${newsreader.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introSeenScript }} />
      </head>
      <body className="scanlines min-h-full flex flex-col">
        <BezelFrame />
        {children}
        <Console />
      </body>
    </html>
  );
}
