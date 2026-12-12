import { useCallback, useEffect, useRef, useState } from "react";
import { blobToBase64 } from "../services/translationApi";

export interface RecordedAudio {
  audioBase64: string;
  mimeType: string;
  durationSec: number;
}

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const startTimeRef = useRef<number>(0);

  const cleanupStreams = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupStreams();
    };
  }, [cleanupStreams]);

  const startRecording = useCallback(async () => {
    setRecorderError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecorderError("Microphone recording is not supported in this browser.");
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const mimeType =
        preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) || "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      mediaRecorderRef.current = recorder;
      startTimeRef.current = Date.now();
      setElapsedSec(0);
      setIsRecording(true);
      recorder.start(150);

      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);

      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const sampleLevel = () => {
          analyser.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const v = (dataArray[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / dataArray.length);
          setAudioLevel(Math.min(1, rms * 3.8));
          rafRef.current = window.requestAnimationFrame(sampleLevel);
        };
        rafRef.current = window.requestAnimationFrame(sampleLevel);
      } catch {
        // Level metering is optional; recording still proceeds.
      }

      return true;
    } catch (err: unknown) {
      cleanupStreams();
      setIsRecording(false);
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Microphone permission was declined. Allow microphone access in your browser settings or type below."
          : "Could not access microphone. Please check your audio device.";
      setRecorderError(msg);
      return false;
    }
  }, [cleanupStreams]);

  const stopRecording = useCallback((): Promise<RecordedAudio | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === "inactive") {
        cleanupStreams();
        setIsRecording(false);
        resolve(null);
        return;
      }

      recorder.onstop = async () => {
        const durationSec = Math.max(
          1,
          Math.round((Date.now() - startTimeRef.current) / 1000)
        );
        const actualMime = recorder.mimeType || "audio/webm";
        const baseMime = actualMime.split(";")[0] || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: baseMime });
        cleanupStreams();
        setIsRecording(false);

        if (blob.size < 400) {
          setRecorderError("Recording was too short. Hold or speak for at least one second.");
          resolve(null);
          return;
        }

        try {
          const audioBase64 = await blobToBase64(blob);
          resolve({ audioBase64, mimeType: baseMime, durationSec });
        } catch {
          setRecorderError("Could not process recorded audio.");
          resolve(null);
        }
      };

      recorder.stop();
    });
  }, [cleanupStreams]);

  return {
    isRecording,
    elapsedSec,
    audioLevel,
    recorderError,
    clearRecorderError: () => setRecorderError(null),
    startRecording,
    stopRecording,
  };
}
