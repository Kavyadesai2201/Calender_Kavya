import type { Metadata } from 'next';
import {
  Playfair_Display,
  DM_Serif_Display,
  DM_Sans
} from 'next/font/google';
import { RootProvider } from './providers';
import './globals.css';

const playfair = Playfair_Display({
  weight: ['400', '500', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-script',
});

const dmSerif = DM_Serif_Display({
  weight: ['400'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-serif',
});

const dmSans = DM_Sans({
  weight: ['300', '400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Futuristic Calendar | 2026',
  description: 'A stunning glassmorphic calendar with AI insights, weather tracking, and immersive animations',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75" fill="%236C5CE7">🌌</text></svg>',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${dmSerif.variable} ${dmSans.variable}`}>
      <head>
        <meta name="theme-color" content="#1a1a2e" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const isDark = localStorage.getItem('darkMode') !== 'false';
                if (isDark) {
                  document.documentElement.classList.add('dark');
                  document.body.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased font-sans" suppressHydrationWarning>
        <RootProvider>
          <div className="w-full">
            {children}
          </div>
        </RootProvider>
      </body>
    </html>
  );
}
