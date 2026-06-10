import type { Metadata } from "next";
import { Playfair_Display, Inter, Caveat } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cartas para a Clara — Diário de Amor Digital",
  description: "Um diário de amor digital onde posso escrever e publicar cartas e gerir fotos de momentos inesquecíveis.",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>❤️</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className={`${playfair.variable} ${inter.variable} ${caveat.variable}`}>
      <body className="font-sans antialiased min-h-screen">
        <Toaster position="top-right" toastOptions={{
          style: {
            background: "#8B3A4A",
            color: "#FAF6F0",
          },
        }} />
        {children}
      </body>
    </html>
  );
}
