import './styles/globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';

import Footer from './(components)/Footer';
import Header from './(components)/Header';
import { LocaleProvider } from './lib/i18n/LocaleProvider';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: 'QamqorAI',
  description: 'Decision support for safer self-care. Not medical advice.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  const initialLocale = cookieStore.get('lang')?.value ?? 'en';

  return (
    <html lang={initialLocale}>
      <body className={`${inter.className} bg-bg-soft text-ink-900 min-h-screen`}> 
        <LocaleProvider initialLocale={initialLocale}>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 px-4 py-6 sm:px-8 lg:px-16">{children}</main>
            <Footer />
          </div>
        </LocaleProvider>
      </body>
    </html>
  );
}
