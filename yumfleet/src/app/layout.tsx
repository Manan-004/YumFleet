
import type { Metadata } from "next";

import "./globals.css";
import Provider from "@/Provider";
import StoreProvider from "@/redux/StoreProvider";
import InitUser from "@/InitUser";




export const metadata: Metadata = {
  title: "YumFleet — Fast Bites. Fresh Delights.",
  description: "Where every Yum travels in a lightning-fast Fleet to reach your door",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="w-full min-h-screen bg-linear-to-b from-green-200 
      to-white">
        <Provider>
          <StoreProvider>
          
        <InitUser/>
        
        {children}
          </StoreProvider>
        </Provider>
      </body>
    </html>
  );
}
