import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JobPortal POC - Smart Job Matching',
  description: 'AI-powered job search portal with resume upload, skill extraction, and weighted job matching',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}