import SecurityProvider from "@/components/security/SecurityProvider";
import type { Metadata, Viewport } from "next";
import "../styles/admin-theme.css";
import "./globals.css";


export const metadata: Metadata = {
  title: "BioVision",
  description: "Bringing Organic Farm Yields to the people",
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
  themeColor: '#2E7D32',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans" suppressHydrationWarning>
        <SecurityProvider>
          {children}
        </SecurityProvider>
      </body>
    </html>
  );
}
