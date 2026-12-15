// "Novedades": lo que cambió en la última actualización. Para anunciar algo nuevo,
// cambia `id` (el aviso vuelve a aparecer una vez), la fecha y la lista.
import { daysBetween } from "@/lib/dates";

export const WHATS_NEW = {
  id: "2026-12-iphone-y-practica",
  /** Fecha local (YYYY-MM-DD) de la actualización. */
  releasedOn: "2026-12-15",
  /** Días que se ven la tarjeta 🎁 y las etiquetas "NUEVO". */
  highlightDays: 21,
  items: [
    { icon: "🔊", tint: "#dcfce7", title: "La voz ya suena en el iPhone", text: "Y el micrófono te entiende mejor." },
    { icon: "🧩", tint: "#ede9fe", title: "Arma palabras con letras", text: "Toca las letras en orden: D-O-G." },
    { icon: "✍️", tint: "#ffedd5", title: "Escribe lo que ves y oyes", text: "Con pista si la necesitas, sin castigo." },
    { icon: "⚡", tint: "#dbeafe", title: "Practicar este tema", text: "Letras, números y colores: 5 minutos distintos cada vez." },
  ],
} as const;

/** ¿Seguimos destacando lo nuevo (tarjeta 🎁 y etiquetas "NUEVO")? */
export function isWhatsNewFresh(today: string): boolean {
  const age = daysBetween(WHATS_NEW.releasedOn, today);
  return age >= 0 && age <= WHATS_NEW.highlightDays;
}

/** Clave de localStorage: guarda el `id` del último aviso que se vio. */
export const WHATS_NEW_STORAGE_KEY = "ep-whats-new-seen";
