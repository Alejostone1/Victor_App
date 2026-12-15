// "Frase del día" del inicio: frases útiles para comunicarse, una distinta cada día.
import { daysBetween } from "@/lib/dates";

export type DailyPhrase = { en: string; es: string };

export const DAILY_PHRASES: readonly DailyPhrase[] = [
  { en: "Nice to meet you!", es: "¡Mucho gusto!" },
  { en: "How are you today?", es: "¿Cómo estás hoy?" },
  { en: "I am fine, thank you.", es: "Estoy bien, gracias." },
  { en: "Can you repeat, please?", es: "¿Puede repetir, por favor?" },
  { en: "Slowly, please.", es: "Despacio, por favor." },
  { en: "I don't understand.", es: "No entiendo." },
  { en: "What is your name?", es: "¿Cómo te llamas?" },
  { en: "My name is Victor.", es: "Me llamo Victor." },
  { en: "Where are you from?", es: "¿De dónde eres?" },
  { en: "I am from Colombia.", es: "Soy de Colombia." },
  { en: "Have a nice day!", es: "¡Que tengas un buen día!" },
  { en: "See you tomorrow!", es: "¡Hasta mañana!" },
  { en: "God bless you.", es: "Dios te bendiga." },
  { en: "Thank you very much.", es: "Muchas gracias." },
  { en: "You are welcome.", es: "De nada." },
  { en: "Excuse me.", es: "Disculpe." },
  { en: "How do you say this in English?", es: "¿Cómo se dice esto en inglés?" },
  { en: "I am learning English.", es: "Estoy aprendiendo inglés." },
  { en: "This is my friend.", es: "Este es mi amigo." },
  { en: "What time is it?", es: "¿Qué hora es?" },
  { en: "I like coffee.", es: "Me gusta el café." },
  { en: "How much is it?", es: "¿Cuánto cuesta?" },
  { en: "Where is the church?", es: "¿Dónde queda la iglesia?" },
  { en: "Good morning, everybody!", es: "¡Buenos días a todos!" },
  { en: "Welcome to our community.", es: "Bienvenidos a nuestra comunidad." },
  { en: "Let's pray together.", es: "Oremos juntos." },
  { en: "I would like water, please.", es: "Quisiera agua, por favor." },
  { en: "It is a beautiful day.", es: "Es un día hermoso." },
  { en: "Happy birthday!", es: "¡Feliz cumpleaños!" },
  { en: "Merry Christmas!", es: "¡Feliz Navidad!" },
];

/** La frase de un día local (YYYY-MM-DD): la misma todo el día, distinta al siguiente. */
export function phraseOfDay(today: string): DailyPhrase {
  const n = daysBetween("2026-01-01", today);
  const i = ((n % DAILY_PHRASES.length) + DAILY_PHRASES.length) % DAILY_PHRASES.length;
  return DAILY_PHRASES[i];
}
