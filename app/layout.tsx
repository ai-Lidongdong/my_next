'use client'
import "./globals.css";
import SiweNavBar from '@/app/components/SiweNavBar';
import { Providers } from './components/Providers';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
            <Providers>
            <SiweNavBar/>
              {children}
              </Providers>
      </body>
    </html>
  );
}
