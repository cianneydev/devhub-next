import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevHub Next",
  description: "Your Entire Development World in One Place.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}