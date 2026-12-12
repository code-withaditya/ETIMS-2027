import type { Metadata } from 'next';
import './globals.css';
import { DelegateAuthProvider } from '@/context/DelegateAuthProvider';
import { AdminAuthProvider } from '@/context/AdminAuthProvider';
import { AdminLockProvider } from '@/context/AdminLockProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ChatWidget } from '@/components/ai/ChatWidget';

export const metadata: Metadata = {
  title: 'ETIMS 2027 — 1st National Conference | NSIT Bihta, Patna',
  description: '1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027), 23–24 July 2027 at Netaji Subhas Institute of Technology, Bihta, Patna – 801106. Notice Ref: NSIT/DO/NOT/128/26.',
  keywords: ['ETIMS 2027', 'NSIT Bihta', 'National Conference', 'Patna', 'Emerging Technologies', 'Multidisciplinary Studies', 'AICTE'],
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('etims.theme');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href={(() => { try { return new URL(process.env.NEXT_PUBLIC_API_URL || 'https://etims-backend.vercel.app/api').origin; } catch { return 'https://etims-backend.vercel.app'; } })()} crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=JetBrains+Mono:wght@500;700;800&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&family=Playfair+Display:ital,wght@0,600..900;1,600..900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <DelegateAuthProvider>
          <AdminAuthProvider>
            <AdminLockProvider>
              <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                {/* Skip to Main Content Link for WCAG 2.2 AA Accessibility */}
                <a href="#main-content" className="skip-link">
                  Skip to main content
                </a>

                {/* Global Shell Header */}
                <Navbar />

                {/* Page Content */}
                <main id="main-content" style={{ flex: '1 0 auto' }}>
                  {children}
                </main>

                {/* Global Footer & Chatbot */}
                <Footer />
                <ChatWidget />
              </div>
            </AdminLockProvider>
          </AdminAuthProvider>
        </DelegateAuthProvider>
      </body>
    </html>
  );
}
