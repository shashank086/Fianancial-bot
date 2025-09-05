import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Financial Chatbot",
  description: "AI-powered chatbot for finance and banking",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-gray-100">
        {children}
      </body>
    </html>
  );
}
