import type { Metadata, Viewport } from "next";
import { CleanModeProvider } from "@/components/shared/CleanModeContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "PawBridge — Rainbow Bridge Pet Portraits & Letters",
  description:
    "Turn everyday photos of your beloved pet into sunlit Rainbow Bridge memorial portraits and a deeply personal first-person keepsake letter.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0A0912",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <CleanModeProvider>{children}</CleanModeProvider>
      </body>
    </html>
  );
}
