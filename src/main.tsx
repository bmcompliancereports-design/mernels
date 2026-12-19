// Must load first: keeps the full motion experience on every computer.
import './lib/forceMotion';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {parseShopHash} from './shop/route';
import {ShopApp} from './shop/ShopApp';
import './index.css';

// Order status, test checkout and the staff dashboard live on their own hash routes.
const shopRoute = parseShopHash(window.location.hash);
const root = createRoot(document.getElementById('root')!);
if (shopRoute) {
  root.render(<ShopApp initial={shopRoute} />);
} else {
  root.render(<App />);
  // Opening a shop link from the story site (e.g. after placing an order) switches apps.
  window.addEventListener('hashchange', () => {
    if (parseShopHash(window.location.hash)) window.location.reload();
  });
}
