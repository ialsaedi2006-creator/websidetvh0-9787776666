import type { Metadata } from "next";
import "../fonts";
import "../globals.css";
import { ThemeProvider } from "@/components/theme";

export const metadata: Metadata = {
  title: "لوحة التحكم | الراية",
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="bg-background"><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
