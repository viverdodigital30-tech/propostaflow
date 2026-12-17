import { useEffect, useRef, useState } from "react";
import { Eraser, PenTool } from "lucide-react";

type Props = {
  onChange: (dataUrl: string) => void;
};

export function QuadroAssinatura({ onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const desenhandoRef = useRef(false);
  const [temTraco, setTemTraco] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const larguraCss = 480;
    const alturaCss = 132;
    canvas.width = Math.round(larguraCss * dpr);
    canvas.height = Math.round(alturaCss * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
  }, []);

  const pontoNoCanvas = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const escalaX = 480 / rect.width;
    const escalaY = 132 / rect.height;
    return {
      x: (ev.clientX - rect.left) * escalaX,
      y: (ev.clientY - rect.top) * escalaY,
    };
  };

  const iniciar = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(ev.pointerId);
    desenhandoRef.current = true;
    const { x, y } = pontoNoCanvas(ev);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
    if (!temTraco) setTemTraco(true);
  };

  const mover = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    if (!desenhandoRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = pontoNoCanvas(ev);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finalizar = () => {
    if (!desenhandoRef.current) return;
    desenhandoRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const png = canvas.toDataURL("image/png");
      onChange(png);
    } catch {
      // ignora
    }
  };

  const limpar = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setTemTraco(false);
    onChange("");
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-dim)]">
          <PenTool size={12} />
          Rubrica / assinatura manuscrita (opcional)
        </span>
        {temTraco && (
          <button
            type="button"
            onClick={limpar}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <Eraser size={11} />
            Limpar
          </button>
        )}
      </div>

      <div className="relative overflow-hidden rounded-md border border-dashed border-[var(--border-strong)] bg-white">
        {!temTraco && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
            Desenhe sua rubrica aqui com o mouse ou o dedo
          </div>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={iniciar}
          onPointerMove={mover}
          onPointerUp={finalizar}
          onPointerCancel={finalizar}
          style={{ touchAction: "none" }}
          className="block h-[132px] w-full cursor-crosshair select-none"
        />
        <div className="pointer-events-none absolute inset-x-6 bottom-4 border-b border-slate-200" />
      </div>
    </div>
  );
}
