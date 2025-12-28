import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollToTop } from './ScrollToTop';
import { MobileBottomNav } from './MobileBottomNav';
import { LivePurchaseNotification } from './LivePurchaseNotification';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-grow pb-20 md:pb-0">
        {children}
      </main>
      <Footer />
      <ScrollToTop />
      <MobileBottomNav />
      <LivePurchaseNotification />
    </div>
  );
}
