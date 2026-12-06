import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/context";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AppErrorBoundary } from "@/components/ui/ErrorBoundary";
import { OfflineRegister } from "@/components/ui/OfflineRegister";
import type { Language } from "@/types/database";

export const metadata: Metadata = {
  title: "KAAM-SETU | Har Hunar Ki Pehchaan. Har Worker Ko Kaam.",
  description:
    "Digital identity, voice onboarding, verifiable work portfolios, and QR identity cards for India's skilled informal workforce.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#123C35",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("kaamsetu_lang")?.value;
  const initialLang: Language =
    rawLang === "hi" || rawLang === "mr" || rawLang === "en" ? rawLang : "en";

  return (
    <html lang={initialLang}>
      <body
        className="min-h-screen flex flex-col bg-[#F6F4EE] text-[#252B29]"
        style={{
          fontFamily:
            "'Inter', 'Noto Sans Devanagari', 'Nirmala UI', 'Kohinoor Devanagari', system-ui, -apple-system, sans-serif",
        }}
      >
        <LanguageProvider initialLang={initialLang}>
          <ToastProvider>
            <OfflineRegister />
            <Navbar />
            <main className="flex-1">
              <AppErrorBoundary>{children}</AppErrorBoundary>
            </main>
            <Footer />
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
