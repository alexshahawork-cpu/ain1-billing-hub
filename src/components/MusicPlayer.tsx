import { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";
import { GOLD, CARD, BORDER } from "../constants/theme";
import type { MusicSettings } from "../types";

interface MusicPlayerProps {
  music: MusicSettings;
}

/**
 * Owner-controlled background music. Fully driven by ShopData.music
 * (set from Owner Panel → Music tab): enabled/url/label/autoplay/loop/volume.
 * Renders a small floating toggle button (bottom-right, above the bottom
 * nav) so customers can mute/unmute — most mobile browsers block audio
 * with sound from starting completely on its own, so the button also
 * doubles as the "tap to start music" affordance on first load.
 */
export default function MusicPlayer({ music }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [triedAutoplay, setTriedAutoplay] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !music.enabled || !music.url) return;
    el.volume = Math.max(0, Math.min(1, music.volume));
    el.loop = music.loop;
    if (music.autoplay && !triedAutoplay) {
      setTriedAutoplay(true);
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false)); // Autoplay blocked — customer taps the button instead.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [music.enabled, music.url]);

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.volume = Math.max(0, Math.min(1, music.volume));
  }, [music.volume]);

  if (!music.enabled || !music.url) return null;

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  return (
    <>
      <audio ref={audioRef} src={music.url} loop={music.loop} preload="none" />
      <button
        onClick={toggle}
        aria-label={playing ? "Mute background music" : "Play background music"}
        aria-pressed={playing}
        className="fixed z-40 bottom-24 right-4 w-11 h-11 rounded-full flex items-center justify-center shadow-lg"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}
        title={music.label || "Background music"}
      >
        {playing ? <Volume2 size={16} color={GOLD} aria-hidden="true" /> : <VolumeX size={16} color="#8a8378" aria-hidden="true" />}
        {playing && (
          <span
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center"
            style={{ background: GOLD }}
            aria-hidden="true"
          >
            <Music size={8} color="#1a1a1a" />
          </span>
        )}
      </button>
    </>
  );
}
