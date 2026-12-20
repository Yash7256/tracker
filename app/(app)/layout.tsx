import { AppProvider } from '@/lib/store';
import Header from '@/components/Header';
import Toaster from '@/components/Toaster';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <Header />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6">{children}</main>
      <Toaster />
    </AppProvider>
  );
}
