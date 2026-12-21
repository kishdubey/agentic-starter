import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Starter web profile' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ margin: '3rem auto', padding: '0 1rem', maxWidth: '42rem', fontFamily: 'system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
