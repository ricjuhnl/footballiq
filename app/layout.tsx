import { DM_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from '@/components/ui/sonner';
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler';

export const dynamic = 'force-dynamic';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-sans' });
const jakartaSans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: 'FootballIQ — Smart Football Analysis',
  description:
    "Live standings, results, upcoming fixtures and AI-powered match predictions across Europe's top leagues and European competitions.",
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'FootballIQ — Smart Football Analysis',
    description:
      'Live standings, results, upcoming fixtures and AI-powered match predictions across 8 European competitions.',
    images: ['/og-image.png'],
  },
};

// Minimal FOUC-prevention script (Modern Web Guidance: dark-mode-toggle):
// Runs synchronously right after <meta name="color-scheme"> before first paint.
const COLOR_SCHEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('color-scheme');var m=document.querySelector('meta[name="color-scheme"]');if(m&&(s==='light'||s==='dark')){m.content=s;}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }} />
      </head>
      <body className={`${dmSans.variable} ${jakartaSans.variable} ${jetbrainsMono.variable} font-sans`}>
        <Providers>
          {children}
          <Toaster />
          <ChunkLoadErrorHandler />
        </Providers>
      </body>
    </html>
  );
}
