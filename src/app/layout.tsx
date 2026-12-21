import type { Metadata } from "next";
import { CartProvider } from "@/app/components/CartProvider";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import "./globals.css";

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
    <html lang="en">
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
