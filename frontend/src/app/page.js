import SiteHeader from '@/components/SiteHeader';
import Hero from '@/components/Hero';
import Ticker from '@/components/Ticker';
import Sede from '@/components/Sede';
import Zones from '@/components/Zones';
import Method from '@/components/Method';
import Plans from '@/components/Plans';
import Account from '@/components/Account';
import Cta from '@/components/Cta';
import SiteFooter from '@/components/SiteFooter';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import PageEffects from '@/components/PageEffects';

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <SiteHeader />
      <main id="contenido">
        <Hero />
        <Ticker />
        <Sede />
        <Zones />
        <Method />
        <Plans />
        <Account />
        <Cta />
      </main>
      <SiteFooter />
      <CartDrawer />
      <CheckoutModal />
      <PageEffects />
    </>
  );
}
