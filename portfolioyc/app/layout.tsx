import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import Shell from './components/lens/Shell';

// Variable Archivo: the home title animates both the wdth and wght axes.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: 'Yanis Chelghoum | Developer',
  description: 'Portfolio presenting my background and my school and personal projects.',
};

// Hides the entrance blocks before hydration so the intro does not flash;
// the engine removes the class as soon as it takes over (4 s fallback).
const INTRO = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('lens-intro');setTimeout(function(){d.classList.remove('lens-intro')},4000)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
