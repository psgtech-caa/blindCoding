import React from 'react';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Blind Coding Contest Platform',
  description: 'A unique competitive coding platform where you code under restricted visibility conditions. Test your skills with Fog of Code, Echo Mode, and Vanishing Code challenges.',
  keywords: ['coding contest', 'competitive programming', 'blind coding', 'programming challenge'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-900 text-white min-h-screen`}>
        {children}
      </body>
    </html>
  );
}