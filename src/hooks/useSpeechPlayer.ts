import { useCallback, useEffect, useRef, useState } from "react";
import { synthesizeSpeech } from "../services/translationApi";
import type { VoiceOption } from "../types/translation";

export function useSpeechPlayer() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setSpeakingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speak = useCallback(
    async (params: {
      id: string;
      text: string;
      language?: string;
      voiceName?: VoiceOption;
    }) => {
      const { id, text, language, voiceName = "Kore" } = params;
      if (!text.trim()) return;

      if (speakingId === id) {
        stop();
        return;
      }

      stop();
      setSpeechError(null);
      setLoadingId(id);

      try {
        const { audioBase64, mimeType } = await synthesizeSpeech({
          text,
          language,
          voiceName,
        });

        const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
        audioRef.current = audio;

        audio.onended = () => {
          setSpeakingId(null);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setSpeakingId(null);
          setSpeechError("Audio playback failed in this browser.");
          audioRef.current = null;
        };

        setLoadingId(null);
        setSpeakingId(id);
        await audio.play();
      } catch (err: unknown) {
        setLoadingId(null);
        setSpeakingId(null);
        setSpeechError(
          err instanceof Error ? err.message : "Could not generate spoken audio."
        );
      }
    },
    [speakingId, stop]
  );

  return {
    speakingId,
    loadingId,
    speechError,
    clearSpeechError: () => setSpeechError(null),
    speak,
    stop,
  };
}
