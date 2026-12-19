import { useEffect, useState } from 'react';
import { MockPayPage, OrderStatusPage } from './LiveOrder';
import { parseShopHash, type ShopRoute } from './route';
import StaffDashboard from './StaffDashboard';

/** The shop pages: order status, test checkout and the staff dashboard. */
export function ShopApp({ initial }: { initial: ShopRoute }) {
  const [route, setRoute] = useState<ShopRoute | null>(initial);
  useEffect(() => {
    const onHash = () => {
      const next = parseShopHash(window.location.hash);
      // Leaving the shop pages: reload so the story site starts clean.
      if (!next) window.location.reload();
      else setRoute(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (!route) return null;
  if (route.view === 'order') return <OrderStatusPage key={route.ref} ref={route.ref} q={route.q} />;
  if (route.view === 'pay') return <MockPayPage key={route.ref} ref={route.ref} q={route.q} />;
  return <StaffDashboard />;
}
