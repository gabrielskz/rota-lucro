import type { Metadata, Viewport } from "next";
import { Barlow } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { EntriesProvider } from "@/components/entries-provider";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });

export const metadata: Metadata = {
  title: "Rota Lucro | Controle de ganhos",
  description: "Calcule combustível, lucro diário e acompanhe seus resultados mensais.",
  applicationName: "Rota Lucro",
  appleWebApp: {
    capable: true,
    title: "Rota Lucro",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#101312" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={barlow.variable}>
      <body>
        <ToastProvider>
          <EntriesProvider>
            <AppShell>{children}</AppShell>
          </EntriesProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
