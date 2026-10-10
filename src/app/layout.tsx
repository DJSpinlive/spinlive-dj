import "./globals.css";

import type { Metadata } from "next";
import { Geist_Mono as GeistMono, Outfit } from "next/font/google";
import { ReactNode } from "react";

import { Providers } from "./providers";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = GeistMono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Next Starter",
  description: "Next starter",
  icons: {
    icon: "/images/logo2.png", // refers to file in /public directory
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
