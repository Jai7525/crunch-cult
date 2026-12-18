import type { Metadata } from "next";
import { Anton, DM_Sans } from "next/font/google";
import { FooterSection } from "@/components/layout/FooterSection";
import { Header } from "@/components/layout/Header";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { OrderBar } from "@/components/layout/OrderBar";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { OrderProvider } from "@/context/OrderContext";
import { SmoothScrollProvider } from "@/context/SmoothScrollContext";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const dmSans = DM_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CRUNCH CULT — Fried Chicken, Burgers & Shakes Takeaway",
  description:
    "Crunchy fried chicken, burgers, sandwiches and shakes. Order on WhatsApp for quick takeaway.",
  openGraph: {
    title: "CRUNCH CULT — Fried Chicken, Burgers & Shakes Takeaway",
    description:
      "Crunchy fried chicken, burgers, sandwiches and shakes. Order on WhatsApp for quick takeaway.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${anton.variable} ${dmSans.variable}`}>
      <body className="bg-char text-cream font-sans antialiased selection:bg-crunch selection:text-char">
        <OrderProvider>
          <SmoothScrollProvider>
            <Header />
            <MobileMenu />
            {children}
            <FooterSection />
            <WhatsAppFab />
            <OrderBar />
          </SmoothScrollProvider>
        </OrderProvider>
      </body>
    </html>
  );
}
