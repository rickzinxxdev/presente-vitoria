import { useEffect, useRef } from 'react';
import { getCoupleInfo } from "../lib/couple"

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

let apiLoaded = false;
const readyCallbacks: (() => void)[] = [];

function loadYouTubeAPI(callback: () => void) {
  if (typeof window === 'undefined') return;
  if (window.YT && window.YT.Player) {
    callback();
    return;
  }
  readyCallbacks.push(callback);
  if (!apiLoaded) {
    apiLoaded = true;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    if (firstScriptTag && firstScriptTag.parentNode) {
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    } else {
      document.head?.appendChild(tag);
    }
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousReady && typeof previousReady === 'function') {
        try { previousReady(); } catch (e) {}
      }
      while (readyCallbacks.length > 0) {
        const cb = readyCallbacks.shift();
        if (cb) {
          try { cb(); } catch (e) {}
        }
      }
    };
  }
}

function getVideoId(url: string): string {
  if (url.includes("v=")) {
    return url.split("v=")[1]?.split("&")[0] || "";
  } else if (url.includes("youtu.be/")) {
    return url.split("youtu.be/")[1]?.split("?")[0] || "";
  }
  return "";
}

interface MusicPlayerProps {
  url: string;
  playing: boolean;
}

export default function MusicPlayer({ url, playing }: MusicPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const isReadyRef = useRef(false);
  const playingRef = useRef(playing);
  const videoId = getVideoId(url);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    if (!videoId) return;

    let isMounted = true;

    loadYouTubeAPI(() => {
      if (!isMounted || !containerRef.current) return;
      if (playerRef.current) return;

      playerRef.current = new window.YT.Player(containerRef.current, {
        height: '1',
        width: '1',
        videoId: videoId,
        playerVars: {
          autoplay: playingRef.current ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: videoId,
          modestbranding: 1,
          playsinline: 1
        },
        events: {
          onReady: (event: any) => {
            isReadyRef.current = true;
            if (playingRef.current) {
              try {
                if (typeof event.target.playVideo === 'function') {
                  event.target.playVideo();
                }
              } catch (e) {
                // Ignore autoplay interruption
              }
            }
          },
          onStateChange: (event: any) => {
            // 0 = YT.PlayerState.ENDED: reiniciar imediatamente para loop infinito
            if (event.data === 0 && playingRef.current) {
              try {
                if (typeof event.target.playVideo === 'function') {
                  event.target.playVideo();
                }
              } catch (e) {}
            }
          }
        }
      });
    });

    return () => {
      isMounted = false;
      if (playerRef.current) {
        try {
          if (typeof playerRef.current.stopVideo === 'function') {
            playerRef.current.stopVideo();
          }
          if (typeof playerRef.current.destroy === 'function') {
            playerRef.current.destroy();
          }
        } catch (e) {}
      }
    };
  }, [videoId]);

  const keepAliveAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReadyRef.current) return;

    try {
      if (playing) {
        if (typeof player.playVideo === 'function') {
          player.playVideo();
          // Ao voltar de uma tela que pausou a trilha (galeria/declaração),
          // o primeiro play pode cair no meio da transição e ser ignorado;
          // tenta de novo enquanto o estado continuar "tocando".
          [600, 1500].forEach((ms) => setTimeout(() => {
            if (playingRef.current && playerRef.current &&
                typeof playerRef.current.getPlayerState === 'function' &&
                playerRef.current.getPlayerState() !== 1) {
              try { playerRef.current.playVideo(); } catch (e) {}
            }
          }, ms));
        }
        if (keepAliveAudioRef.current) {
          keepAliveAudioRef.current.play().catch(() => {});
        }
        if ('mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: 'Dia, Lugar e Hora',
            artist: 'Luan Santana • Henrique (Rick) & Vitória',
            album: `${getCoupleInfo().monthsLabel} de Nós • Desde o Dia 29`,
            artwork: [
              {
                src: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                sizes: '480x360',
                type: 'image/jpeg',
              },
            ],
          });
          navigator.mediaSession.setActionHandler('play', () => {
            if (typeof player.playVideo === 'function') player.playVideo();
          });
          navigator.mediaSession.setActionHandler('pause', () => {
            if (typeof player.pauseVideo === 'function') player.pauseVideo();
          });
        }
      } else {
        if (typeof player.pauseVideo === 'function') {
          player.pauseVideo();
        }
        if (keepAliveAudioRef.current) {
          keepAliveAudioRef.current.pause();
        }
      }
    } catch (e) {
      // Ignore interruption exceptions
    }
  }, [playing, videoId]);

  return (
    <div className="fixed bottom-0 left-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden -z-50">
      <div ref={containerRef} />
      <audio
        ref={keepAliveAudioRef}
        loop
        playsInline
        preload="auto"
        src="data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"
      />
    </div>
  );
}


