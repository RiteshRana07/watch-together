import "./globals.css";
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
  display: "swap",
});

export const metadata = {
  title: "Vynema — Your cinema. Your people. One moment.",
  description: "Upload a movie to pCloud or paste a YouTube, Vimeo, or video link, invite your people, and watch in perfect real-time sync.",
};

export const viewport = {
  themeColor: "#120d0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="velvet-palace" className={`${inter.variable} ${serif.variable}`}>
      <body className="font-sans vynema-bg text-[#f3ece9] min-h-screen antialiased">
        <ThemeInit />
        {children}
      </body>
    </html>
  );
}
