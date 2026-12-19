// Hash routes for the shop pages, kept apart from the story site:
//   #/order/<ref>?t=...   order status and QR claim code
//   #/pay/mock/<ref>?t=... test checkout (only while no PayMongo key is set)
//   #/dashboard           staff and owner dashboard
export type ShopRoute =
  | { view: 'order'; ref: string; q: URLSearchParams }
  | { view: 'pay'; ref: string; q: URLSearchParams }
  | { view: 'dashboard'; q: URLSearchParams };

export function parseShopHash(hash: string): ShopRoute | null {
  const raw = hash.replace(/^#/, '');
  const [path, query = ''] = raw.split('?');
  const q = new URLSearchParams(query);
  let m = /^\/order\/([A-Z0-9-]{3,20})$/i.exec(path);
  if (m) return { view: 'order', ref: m[1].toUpperCase(), q };
  m = /^\/pay\/mock\/([A-Z0-9-]{3,20})$/i.exec(path);
  if (m) return { view: 'pay', ref: m[1].toUpperCase(), q };
  if (/^\/dashboard\/?$/.test(path)) return { view: 'dashboard', q };
  return null;
}

export function goShop(path: string) {
  window.location.hash = path;
}

/** Leaves the shop pages for the story site. */
export function goHome(anchor = '') {
  window.location.href = `${window.location.pathname}${anchor}`;
}
