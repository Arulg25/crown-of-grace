import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { CartProvider } from "@/app/components/CartProvider";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import "./globals.css";

// Headings: an elegant high-contrast serif. Text: a clean modern sans.
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Crown of Grace",
    template: "%s | Crown of Grace",
  },
  description:
    "Trending chains, Earrings and bangles for weddings, celebrations and gifting.",
  icons: {
    icon: "/crown-of-grace-logo.png",
    apple: "/crown-of-grace-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
