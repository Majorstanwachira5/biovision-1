import type { Metadata } from "next";
import "./globals.css";
import "../styles/admin-theme.css";
import SecurityProvider from "@/components/security/SecurityProvider";

import MainNav from "@/components/admin/main-nav";

export const metadata: Metadata = {
  title: "BioVision",
  description: "Bringing Organic Farm Yields to the people",
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  themeColor: '#2E7D32',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BioVision',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <SecurityProvider>
          {children}
        </SecurityProvider>
      </body>
    </html>
  );
}
