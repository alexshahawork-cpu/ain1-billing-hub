/**
 * Owner Panel gets its own visual identity — a dark "control room" feel
 * with an animated circuit-grid + scanning glow, distinct from the
 * customer-facing gold/red storefront theme (which the owner can
 * recolour freely from Appearance; this background never changes with
 * that, on purpose, so the Owner Panel always reads as "you're in the
 * back office now"). Pure CSS — no new dependencies, no images to host.
 */
export default function OwnerVipBackground() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden" style={{ background: "#05060A" }} aria-hidden="true">
      <div className="ain1-vip-grid" />
      <div className="ain1-vip-glow ain1-vip-glow--cyan" />
      <div className="ain1-vip-glow ain1-vip-glow--violet" />
      <div className="ain1-vip-scanline" />
      <style>{`
        .ain1-vip-grid {
          position: absolute;
          inset: -2px;
          background-image:
            linear-gradient(to right, rgba(0,229,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,229,255,0.06) 1px, transparent 1px);
          background-size: 42px 42px;
          animation: ain1GridDrift 18s linear infinite;
        }
        @keyframes ain1GridDrift {
          0% { background-position: 0 0, 0 0; }
          100% { background-position: 42px 42px, 42px 42px; }
        }
        .ain1-vip-glow {
          position: absolute;
          width: 60vw;
          height: 60vw;
          border-radius: 999px;
          filter: blur(80px);
          opacity: 0.16;
          animation: ain1VipFloat 22s ease-in-out infinite;
        }
        .ain1-vip-glow--cyan { background: #00E5FF; top: -20%; left: -15%; }
        .ain1-vip-glow--violet { background: #7C3AED; bottom: -25%; right: -15%; animation-duration: 26s; animation-direction: reverse; }
        @keyframes ain1VipFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(4%, 6%) scale(1.08); }
        }
        .ain1-vip-scanline {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, transparent 0%, rgba(0,229,255,0.05) 50%, transparent 100%);
          background-size: 100% 200%;
          animation: ain1Scan 6s linear infinite;
        }
        @keyframes ain1Scan {
          0% { background-position: 0 -100%; }
          100% { background-position: 0 100%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ain1-vip-grid, .ain1-vip-glow, .ain1-vip-scanline { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
