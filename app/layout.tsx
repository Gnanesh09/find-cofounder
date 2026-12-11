import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Buildmate — Swipe. Match. Build.",
  description:
    "Find your complementary skills. Share your ambition. Build together. Free cofounder matching.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
