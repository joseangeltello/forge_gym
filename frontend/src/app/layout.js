import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@/styles/forge.css';
import Providers from '@/components/Providers';
import BootstrapClient from '@/components/BootstrapClient';

export const metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: 'Forge Gym · Forja tu mejor versión | Bogotá',
  description: 'Forge Gym: una sede en Bogotá con musculación, cardio, zona funcional, clases grupales y zona húmeda con sauna y baño turco. Planes de 3, 6 y 12 meses.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Forge Gym · Forja tu mejor versión',
    description: 'Cinco zonas, una sola sede en Bogotá y planes claros de 3, 6 y 12 meses.',
    type: 'website',
    images: ['/assets/img/hero.webp']
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0b0c'
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" data-bs-theme="dark" className="js">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Barlow:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <BootstrapClient />
          {children}
        </Providers>
      </body>
    </html>
  );
}
