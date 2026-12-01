import type { Metadata } from "next";
import "./globals.css";
import { OfflineRegister } from "./offline-register";
import { ToastProvider } from "../components/ui/Toast";

export const metadata: Metadata = {
  title: "MEKU-In | MEKU SOLUTIONS",
  description: "Bar inventory, sales and cash control for Kenyan bars, lounges and nightclubs.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <OfflineRegister />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
