// Detecta iPhone/iPad para dar instrucciones de permisos que sí sirvan ahí.
// En iOS todos los navegadores (Safari, Chrome, Edge) usan WebKit y los permisos
// se cambian en la app Ajustes del iPhone, no con un candado junto a la dirección.

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13+ se presenta como Mac, pero tiene pantalla táctil.
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
}

/** Chrome, Edge o Firefox en iPhone (CriOS / EdgiOS / FxiOS). */
export function isIOSNonSafari(): boolean {
  return isIOS() && /CriOS|EdgiOS|FxiOS/i.test(navigator.userAgent);
}
