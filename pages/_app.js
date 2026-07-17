import { Inter } from "next/font/google";
import "@/styles/globals.css";

// Inter self-hosted no build (next/font) — zero request externo em runtime.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export default function App({ Component, pageProps }) {
  return (
    <div className={`${inter.variable} font-sans`}>
      <Component {...pageProps} />
    </div>
  );
}
