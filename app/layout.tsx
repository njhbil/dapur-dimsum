import type { Metadata, Viewport } from "next";
import { Andika, Baloo_2 } from "next/font/google";
import "./globals.css";

const andika = Andika({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-read" });
const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "Dapur Dimsum: Ayo Lancar Membaca",
  description: "Latihan membaca lancar untuk anak yang sudah bisa mengeja: koreksi suara, contoh bacaan, dan level bertahap.",
};
export const viewport: Viewport = { themeColor: "#1f6f5c" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${andika.variable} ${baloo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
