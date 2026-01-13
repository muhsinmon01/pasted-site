import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pasted.site - Paste → Live Website",
  description: "Simple static site hosting. Paste HTML/CSS, validate, and publish instantly to a free subdomain.",
  keywords: ["static hosting", "HTML", "CSS", "free subdomain", "website builder"],
  authors: [{ name: "Pasted.site" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Pasted.site - Paste → Live Website",
    description: "Simple static site hosting. Paste HTML/CSS, validate, and publish instantly.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pasted.site - Paste → Live Website",
    description: "Simple static site hosting. Paste HTML/CSS, validate, and publish instantly.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
