import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Autonomous Academic Operations Center (AAOC)',
  description: 'An autonomous educational operating system that observes student performance, diagnoses weaknesses, generates interventions, executes them, and measures outcomes closed-loop.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
