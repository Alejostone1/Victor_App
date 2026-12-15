"use client";

import { useSyncExternalStore } from "react";
import { isSpeakingNow, subscribeSpeaking } from "@/lib/speech/tts";
import { cn } from "@/lib/utils";

export type AnnaMood = "happy" | "wave" | "celebrate" | "think";

type Props = {
  mood?: AnnaMood;
  /** Tamaño en px (el dibujo es cuadrado). */
  size?: number;
  /** Mueve la boca mientras suena la voz en inglés. */
  talkWithVoice?: boolean;
  className?: string;
};

/**
 * Anna, la compañera de la app, dibujada en SVG (se ve igual en iPhone, Android y PC).
 * Parpadea, saluda o celebra según `mood`; las animaciones están en globals.css (`anna-*`)
 * y se apagan solas con "reducir movimiento".
 */
export function Anna({ mood = "happy", size = 96, talkWithVoice = false, className }: Props) {
  const speaking = useSyncExternalStore(subscribeSpeaking, isSpeakingNow, () => false);
  const talking = talkWithVoice && speaking;
  const closedEyes = mood === "celebrate";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={cn("shrink-0 overflow-visible", mood === "celebrate" && "anna-jump", className)}
    >
      <circle cx="60" cy="60" r="58" fill="#ffe8cc" />
      {/* Pelo de atrás */}
      <path d="M24 70 C18 30 40 14 62 14 C88 14 104 34 96 74 L88 70 C90 46 78 34 60 34 C42 34 32 46 34 70 Z" fill="#5b3a29" />
      {/* Cuerpo */}
      <path d="M28 120 C30 98 45 90 60 90 C75 90 90 98 92 120 Z" fill="#0d9488" />
      <path d="M52 90 L60 100 L68 90 Z" fill="#f5c9a0" />
      {/* Cara */}
      <ellipse cx="60" cy="60" rx="26" ry="29" fill="#f5c9a0" />
      <path d="M34 50 C40 30 80 26 88 50 C76 40 50 38 34 50 Z" fill="#5b3a29" />
      {/* Ojos */}
      {closedEyes ? (
        <g stroke="#1f2937" strokeWidth="3.4" fill="none" strokeLinecap="round">
          <path d="M45 59 Q50 53 55 59" />
          <path d="M65 59 Q70 53 75 59" />
        </g>
      ) : mood === "think" ? (
        <g className="anna-blink" fill="#1f2937">
          <circle cx="51" cy="56" r="3.6" />
          <circle cx="71" cy="56" r="3.6" />
        </g>
      ) : (
        <g className="anna-blink" fill="#1f2937">
          <circle cx="50" cy="58" r="3.6" />
          <circle cx="70" cy="58" r="3.6" />
        </g>
      )}
      {/* Mejillas */}
      <circle cx="44" cy="68" r="4.5" fill="#f9a8a8" opacity="0.75" />
      <circle cx="76" cy="68" r="4.5" fill="#f9a8a8" opacity="0.75" />
      {/* Boca: habla cuando suena la voz */}
      {talking ? (
        <ellipse className="anna-talk" cx="60" cy="74" rx="6.5" ry="6" fill="#9a3412" />
      ) : mood === "celebrate" ? (
        <path d="M50 71 Q60 84 70 71 Z" fill="#9a3412" />
      ) : mood === "think" ? (
        <path d="M53 75 Q60 72 67 75" stroke="#9a3412" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M51 72 Q60 80 69 72" stroke="#9a3412" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* Mano: saluda o celebra */}
      {(mood === "wave" || mood === "celebrate") && (
        <g className="anna-wave">
          <circle cx="102" cy="88" r="9" fill="#f5c9a0" />
        </g>
      )}
    </svg>
  );
}
