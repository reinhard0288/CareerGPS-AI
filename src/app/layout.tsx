/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// This is a standard Next.js 15 layout component in the App Router framework.
// It serves as the root wrapper for the entire application, configuring global styles, HTML structures, and font variables.

import React from "react";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "../index.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "CareerGPS AI - Production Grade Career Roadmapping",
  description: "Upload resume, parse skillset gaps, map career progression paths, and construct tailored action plans.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800">
        {children}
      </body>
    </html>
  );
}
