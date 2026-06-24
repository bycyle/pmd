import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIPEDAS - Sistem Pengarsipan Digital Sekretariat',
  description: 'Sistem Informasi Pengarsipan Digital PTPN IV Regional 1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
