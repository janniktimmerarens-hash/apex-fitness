
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "APEX – Personal Fitness",
  description: "Dein persönlicher Trainings- und Fitness-Coach.",
  applicationName: "APEX",
};

export const viewport: Viewport = {
  themeColor: "#090D12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
