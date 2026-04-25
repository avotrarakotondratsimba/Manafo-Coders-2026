// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// Vérifie que le nom du fichier est bien "ThemeProvider" (majuscules incluses)
import { ThemeProvider } from "@/components/ThemeProvider" 
import LayoutWrapper from "@/components/LayoutWrapper"
import { ChatWidget } from "@/components/chat/ChatWidget";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DevHunt - Hackathon",
  description: "Application créée en 12h",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <ThemeProvider 
          attribute="class" 
          defaultTheme="system" 
          enableSystem
          disableTransitionOnChange
        >
          <LayoutWrapper>
            {children}
            <ChatWidget/>
          </LayoutWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}