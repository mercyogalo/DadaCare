import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "DadaCare",
  description:
    "An AI-powered reproductive health companion and sisterhood for Kenyan women living with chronic reproductive conditions.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-text antialiased">{children}</body>
    </html>
  );
}
