import SecurityProvider from "@/components/security/SecurityProvider";
import type { Metadata, Viewport } from "next";
import "../styles/admin-theme.css";
import "./globals.css";


export const metadata: Metadata = {
  title: "BioVision",
  description: "Bringing Organic Farm Yields to the people",
  themeColor: '#2E7D32',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BioVision',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
