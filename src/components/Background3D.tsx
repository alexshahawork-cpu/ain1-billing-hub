import { useMemo } from "react";
import type { ThemeSettings } from "../types";

interface Background3DProps {
  theme: ThemeSettings;
}

/**
 * Full-viewport, fixed, pointer-events-none background layer that sits
 * behind the whole app. Driven entirely by `theme.bgMode`:
 *  - "solid"    plain background colour
 *  - "gradient" the original radial gold/near-black gradient
 *  - "3d"       animated CSS-3D floating orbs + drifting feather shapes
 *               (perspective + translateZ + rotate), premium/parallax feel
 *  - "image"    owner-uploaded/linked photo, dimmed for readability
 *  - "video"    owner-linked background video, dimmed for readability
 * `theme.particlesEnabled` layers soft floating dust/feather particles on
 * top of any mode. Everything here is pure CSS — no extra npm packages —
 * so it builds and deploys anywhere without extra install steps.
 */
export default function Background3D({ theme }: Background3DProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: Math.round((i * 137.5) % 100),
        size: 4 + ((i * 7) % 10),
        delay: (i % 7) * -2.3,
        duration: 14 + ((i * 3) % 10),
        z: (i % 5) * 40,
      })),
    []
  );

  const base = (() => {
    switch (theme.bgMode) {
      case "solid":
        return <div className="absolute inset-0" style={{ background: theme.bgColor }} />;
      case "image":
        return (
          <div
            className="absolute inset-0"
            style={{
              background: theme.bgImageUrl
                ? `linear-gradient(rgba(10,10,12,0.72),rgba(10,10,12,0.9)), url(${theme.bgImageUrl}) center/cover no-repeat`
                : `radial-gradient(circle at 50% 10%, ${theme.cardColor}, ${theme.bgColor} 70%)`,
            }}
          />
        );
      case "video":
        return (
          <div className="absolute inset-0 overflow-hidden" style={{ background: theme.bgColor }}>
            {theme.bgVideoUrl && (
              <video
                className="w-full h-full object-cover opacity-40"
                src={theme.bgVideoUrl}
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
              />
            )}
            <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(10,10,12,0.55),rgba(10,10,12,0.85))" }} />
          </div>
        );
      case "3d":
        return (
          <div className="absolute inset-0 overflow-hidden" style={{ background: theme.bgColor, perspective: "800px" }}>
            <div className="ain1-3d-layer" style={{ background: `radial-gradient(circle, ${theme.primaryColor}33, transparent 65%)` }} />
            <div className="ain1-3d-layer ain1-3d-layer--2" style={{ background: `radial-gradient(circle, ${theme.accentColor}2b, transparent 65%)` }} />
            <div className="ain1-3d-layer ain1-3d-layer--3" style={{ background: `radial-gradient(circle, ${theme.primaryColor}22, transparent 70%)` }} />
            <div
              className="absolute inset-0"
              style={{ background: `radial-gradient(circle at 50% 0%, ${theme.cardColor}, ${theme.bgColor} 75%)`, mixBlendMode: "normal" }}
            />
          </div>
        );
      case "gradient":
      default:
        return (
          <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 10%, ${theme.cardColor}, ${theme.bgColor} 70%)` }} />
        );
    }
  })();

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
      {base}
      {theme.particlesEnabled && (
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((p) => (
            <span
              key={p.id}
              className="ain1-particle"
              style={{
                left: `${p.left}%`,
                width: p.size,
                height: p.size,
                background: theme.primaryColor,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                transform: `translateZ(${p.z}px)`,
              }}
            />
          ))}
        </div>
      )}
      <style>{`
        .ain1-3d-layer {
          position: absolute;
          inset: -20%;
          border-radius: 999px;
          transform-style: preserve-3d;
          animation: ain1Float3d 16s ease-in-out infinite;
          will-change: transform;
        }
        .ain1-3d-layer--2 { animation-duration: 22s; animation-direction: reverse; }
        .ain1-3d-layer--3 { animation-duration: 28s; }
        @keyframes ain1Float3d {
          0%   { transform: rotateX(8deg) rotateY(0deg) translateZ(0px) scale(1); }
          50%  { transform: rotateX(-6deg) rotateY(180deg) translateZ(60px) scale(1.08); }
          100% { transform: rotateX(8deg) rotateY(360deg) translateZ(0px) scale(1); }
        }
        .ain1-particle {
          position: absolute;
          top: 110%;
          border-radius: 50%;
          opacity: 0.35;
          filter: blur(0.5px);
          animation-name: ain1Rise;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        @keyframes ain1Rise {
          0%   { transform: translateY(0) translateX(0); opacity: 0; }
          10%  { opacity: 0.4; }
          90%  { opacity: 0.25; }
          100% { transform: translateY(-120vh) translateX(24px); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ain1-3d-layer, .ain1-particle { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
