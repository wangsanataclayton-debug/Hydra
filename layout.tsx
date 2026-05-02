import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hydra Command Center',
  description: 'Real-time modernization dashboard for deterministic code refactoring',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-hydra-dark text-white antialiased">
        {children}
      </body>
    </html>
  );
}

// Made with Bob
