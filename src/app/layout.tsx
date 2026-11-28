import type { Metadata } from "next";
import { Inter, Kalam } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

// Every page shows whether the learner is logged in, so render on each request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "valuetostart",
    template: "%s · valuetostart",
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
      <body className={`${inter.variable} ${kalam.variable} min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  );
}
