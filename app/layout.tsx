import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import Image from "next/image";
import trees from "@/assets/trees.png";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["SOFT"] });
const body = Nunito({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Gift Exchange",
  description: "Pick a box, find out who you're giving a gift to. Only you can see it.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdefee",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <main className="container">{children}</main>
        <footer className="scenery" aria-hidden>
          <Image src={trees} alt="" priority sizes="(max-width: 640px) 100vw, 640px" />
        </footer>
      </body>
    </html>
  );
}
