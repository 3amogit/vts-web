import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Every page shows whether the learner is logged in, so render on each request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Start Your Business",
    template: "%s · Start Your Business",
  },
  description: "A step-by-step course on starting your own business.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} min-h-screen antialiased`}>
        <SiteHeader />
        <main>{children}</main>
      </body>
    </html>
  );
}
