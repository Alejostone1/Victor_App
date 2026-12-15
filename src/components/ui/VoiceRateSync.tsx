"use client";

import { useEffect } from "react";
import { setVoiceRate, warmUpVoices } from "@/lib/speech/tts";

/** Aplica la velocidad de voz del perfil a toda la app (Explorar, palabras, repaso). */
export function VoiceRateSync({ rate }: { rate: number }) {
  useEffect(() => {
    setVoiceRate(rate);
  }, [rate]);
  // Deja la voz en inglés cargada antes del primer toque (iPhone la necesita lista).
  useEffect(() => {
    warmUpVoices();
  }, []);
  return null;
}
