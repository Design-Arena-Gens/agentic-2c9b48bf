import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Recipe Generator",
  description: "Find perfect recipes based on your ingredients",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
