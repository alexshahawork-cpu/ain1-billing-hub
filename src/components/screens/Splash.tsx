import { BG, RED, GOLD } from "../../constants/theme";

export default function Splash() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: BG }}
      role="status"
      aria-label="Loading AIN1 ChickenX"
    >
      <div className="relative">
        <div
          className="absolute inset-0 blur-2xl opacity-40 animate-pulse"
          style={{ background: `radial-gradient(circle, ${RED}, transparent 70%)` }}
          aria-hidden="true"
        />
        <h1
          className="relative text-5xl tracking-[0.2em] font-bold"
          style={{ fontFamily: "Georgia, serif", color: "#F2EDE4" }}
        >
          AIN<span style={{ color: RED }}>1</span>
        </h1>
      </div>
      <div className="mt-4 w-40 h-[2px] overflow-hidden rounded-full" style={{ background: "#262220" }}>
        <div className="h-full" style={{ background: GOLD, animation: "loadbar 1.8s ease-in-out forwards" }} />
      </div>
      <style>{`@keyframes loadbar{from{width:0%}to{width:100%}}`}</style>
    </div>
  );
}
