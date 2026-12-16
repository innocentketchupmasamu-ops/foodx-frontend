import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoodX — Good food, ready for collection",
  description: "Discover local restaurants, order your favourites and collect when ready.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
