// Texto a voz con SpeechSynthesis (sección 8 de la especificación).
import { SPEECH_CONFIG } from "@/lib/config";

let cachedVoice: SpeechSynthesisVoice | null = null;
let defaultRate: number = SPEECH_CONFIG.normalRate;

// --- ¿Está sonando la voz? (para que Anna mueva la boca) ---
let speakTurn = 0;
let speakingNow = false;
const speakingListeners = new Set<() => void>();

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Ajusta la velocidad normal (viene de profiles.voice_rate). */
export function setVoiceRate(rate: number): void {
  defaultRate = rate;
}

/** En Android las voces llegan tarde: espera a `voiceschanged` (máx. 1,5 s). */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);

  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener("voiceschanged", done);
      clearTimeout(timer);
      resolve(synth.getVoices());
    };
    const timer = setTimeout(done, 1500);
    synth.addEventListener("voiceschanged", done);
  });
}

function normalizeLang(lang: string): string {
  return lang.replace("_", "-").toLowerCase();
}

/** Prioriza voces en-US "Google" o "Natural", luego cualquier en-US, luego cualquier inglés. */
function chooseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const target = SPEECH_CONFIG.lang.toLowerCase();
  const enUs = voices.filter((v) => normalizeLang(v.lang) === target);
  const preferred = enUs.find((v) => /google|natural|samantha/i.test(v.name));
  const anyEnglish = voices.find((v) => normalizeLang(v.lang).startsWith("en"));
  return preferred ?? enUs[0] ?? anyEnglish ?? null;
}

/** Busca la voz sin esperar: si aún no hay voces, la carga en segundo plano para la próxima vez. */
function voiceNow(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoice = chooseVoice(voices);
    return cachedVoice;
  }
  void loadVoices().then((loaded) => {
    cachedVoice ??= chooseVoice(loaded);
  });
  return null;
}

/** Llamar al cargar la app para tener la voz lista antes del primer toque. */
export function warmUpVoices(): void {
  if (isSpeechSynthesisSupported()) voiceNow();
}

/**
 * Lee el texto en inglés. Cancela cualquier audio anterior. Resuelve al terminar.
 * `speechSynthesis.speak` se llama sin `await` previo: iPhone (Safari) solo deja
 * sonar la voz si se llama en el mismo toque del usuario; si esperamos a las voces, queda mudo.
 */
export function speak(text: string, opts: { slow?: boolean } = {}): Promise<void> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve();
  const synth = window.speechSynthesis;
  const turn = ++speakTurn;
  synth.cancel();
  // Safari a veces deja la síntesis en pausa tras cancelar o al volver a la pestaña.
  if (synth.paused) synth.resume();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_CONFIG.lang;
  utterance.rate = opts.slow ? SPEECH_CONFIG.slowRate : defaultRate;
  const voice = voiceNow();
  if (voice) utterance.voice = voice;

  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      // Solo el audio más reciente apaga el aviso (cancelar el anterior no debe callar a Anna).
      if (turn === speakTurn) setSpeaking(false);
      resolve();
    };
    // Si el navegador nunca avisa el final (pasa en iOS), no dejamos botones bloqueados.
    const guard = setTimeout(finish, Math.max(4000, text.length * 180));
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
    setSpeaking(true);
  });
}

let unlocked = false;

/**
 * iPhone solo deja hablar si la primera voz sale de un toque del usuario.
 * Llamar en el toque cuando la voz llegará después (p. ej. la respuesta del tutor).
 */
export function unlockSpeech(): void {
  if (unlocked || !isSpeechSynthesisSupported()) return;
  unlocked = true;
  const silent = new SpeechSynthesisUtterance(" ");
  silent.volume = 0;
  silent.lang = SPEECH_CONFIG.lang;
  window.speechSynthesis.speak(silent);
  voiceNow();
}

// El primer toque en cualquier parte desbloquea la voz, para que el audio que
// suena solo (al abrir un ejercicio o al llegar la respuesta del tutor) se oiga en iPhone.
if (typeof document !== "undefined") {
  const onFirstTouch = () => {
    unlockSpeech();
    document.removeEventListener("touchend", onFirstTouch, true);
    document.removeEventListener("click", onFirstTouch, true);
  };
  document.addEventListener("touchend", onFirstTouch, true);
  document.addEventListener("click", onFirstTouch, true);
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel();
  speakTurn++;
  setSpeaking(false);
}

function setSpeaking(value: boolean): void {
  if (speakingNow === value) return;
  speakingNow = value;
  speakingListeners.forEach((listener) => listener());
}

/** Para `useSyncExternalStore`: avisa cuando empieza o termina la voz. */
export function subscribeSpeaking(listener: () => void): () => void {
  speakingListeners.add(listener);
  return () => speakingListeners.delete(listener);
}

export function isSpeakingNow(): boolean {
  return speakingNow;
}
