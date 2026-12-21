import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SplashLoader from "../components/SplashLoader";

// Runs before first paint: decides whether the splash shows this session.
// The 12s timeout is a failsafe so a failed/slow bundle can never leave the page locked under the overlay.
const SPLASH_GATE = `try{var d=document.documentElement,s=false;try{s=!!sessionStorage.getItem("crumella_splash_seen")}catch(e){}d.setAttribute("data-splash",(s||/[?&]nosplash\\b/.test(location.search))?"off":"on");if(d.getAttribute("data-splash")==="on")setTimeout(function(){if(d.getAttribute("data-splash")==="on")d.setAttribute("data-splash","done")},12000)}catch(e){}`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Crumella",
  description: "Made to remember",
  icons:{
    icon: "/favicon2.png"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-white overscroll-none" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_GATE }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-x-hidden bg-white overscroll-none`}
      >
        <SplashLoader />
        <noscript><style>{".splash{display:none!important}"}</style></noscript>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}