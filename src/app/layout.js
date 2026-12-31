import { Inter, Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MainConditionalLayout } from "@/components/MainConditionalLayout";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "https://doc-schedule.vercel.app"),
  title: "DocSchedule – Find the right doctor. Book a time that works.",
  description: "Find trusted doctors, compare fees, and book a clinic visit in a few calm steps.",
  applicationName: "DocSchedule",
  icons: {
    icon: [
      { url: "/brand/logo-mark.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "DocSchedule – Find the right doctor. Book a time that works.",
    description: "Find trusted doctors, compare fees, and book a clinic visit in a few calm steps.",
    siteName: "DocSchedule",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${plusJakarta.variable} ${geistMono.variable} bg-background font-sans text-foreground antialiased`}
      >
        <MainConditionalLayout>
          {children}
        </MainConditionalLayout>
      </body>
    </html>
  );
}
