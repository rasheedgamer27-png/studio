import type {Metadata} from 'next';
import './globals.css';
import { InterviewProvider } from '@/context/InterviewContext';
import { Toaster } from "@/components/ui/toaster"

export const metadata: Metadata = {
  title: 'Verbal Insights',
  description: 'AI-powered interview practice',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <InterviewProvider>
          {children}
          <Toaster />
        </InterviewProvider>
      </body>
    </html>
  );
}
