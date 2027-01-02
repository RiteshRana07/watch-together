import "./globals.css";
<<<<<<< HEAD
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
=======
import { Inter, Cormorant_Garamond } from "next/font/google";
import ThemeInit from "../components/ThemeInit";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
>>>>>>> 1bfbb14 (second commit)
  display: "swap",
});

export const metadata = {
<<<<<<< HEAD
  title: "WatchTogether — Private Synced Cinema",
  description: "Watch movies from your pCloud library, YouTube, Vimeo, and more in real-time sync with friends on PC, mobile, or tablet.",
};

export const viewport = {
  themeColor: "#07070c",
=======
  title: "Vynema — Your cinema. Your people. One moment.",
  description: "Upload a movie to pCloud or paste a YouTube, Vimeo, or video link, invite your people, and watch in perfect real-time sync.",
};

export const viewport = {
  themeColor: "#120d0d",
>>>>>>> 1bfbb14 (second commit)
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
<<<<<<< HEAD
    <html lang="en" className="dark">
      <body className={`${inter.className} cinema-bg text-neutral-100 min-h-screen antialiased`}>
=======
    <html lang="en" data-theme="velvet-palace" className={`${inter.variable} ${serif.variable}`}>
      <body className="font-sans vynema-bg text-[#f3ece9] min-h-screen antialiased">
        <ThemeInit />
>>>>>>> 1bfbb14 (second commit)
        {children}
      </body>
    </html>
  );
}
