import { useTema } from "../Tema";
import "./vial.css";

const accesorios = new Set(["sharps-container", "syringes-1ml-31g"]);
export function esAccesorio(id: string) {
  return accesorios.has(id);
}

// La imagen contiene dos fotografías cuadradas con la misma posición de etiqueta.
export function Vial({
  nombre,
  cantidad,
  className = "",
  id,
}: {
  nombre: string;
  cantidad?: string | number;
  className?: string;
  id: string;
}) {
  const oscuro = useTema() === "oscuro";
  const lineas =
    nombre.length > 14
      ? nombre.replace(" + ", " +\n").replace(" (", "\n(").split("\n")
      : [nombre];
  const ancho = Math.max(...lineas.map((t) => t.length));
  const color = oscuro ? "#fff9fb" : "#231922";
  const giro: Record<string, number> = {
    "ghk-cu": -94,
    "tb-500": -42,
    semax: 34,
    nad: 52,
    klow: -64,
    glow: 22,
  };
  const tono = (giro[id] ?? 0) * (oscuro ? 0.23 : 1);
  return (
    <span
      className={"vial-prime " + className}
      role="img"
      aria-label={[nombre, cantidad].filter(Boolean).join(" ")}
      data-acabado={oscuro ? "negro" : "perla"}
    >
      <span
        className="vial-estudio"
        style={{
          backgroundPosition: oscuro ? "100% center" : "0% center",
          filter: tono ? "hue-rotate(" + tono + "deg)" : undefined,
        }}
      />
      <svg
        viewBox="0 0 887 887"
        aria-hidden="true"
        textAnchor="middle"
        fill={color}
        fontFamily="Manrope,sans-serif"
        fontWeight="750"
      >
        <image
          href="/assets/primepep.png"
          x="317"
          y="403"
          width="253"
          height="84"
          style={{ mixBlendMode: oscuro ? "screen" : "normal" }}
        />
        {lineas.map((linea, i) => (
          <text
            x="443.5"
            y={lineas.length === 1 ? 556 : 531 + i * 42}
            key={i}
            fontSize={Math.min(lineas.length === 1 ? 62 : 38, 415 / ancho)}
            letterSpacing="-0.8"
          >
            {linea}
          </text>
        ))}
        <text
          x="443.5"
          y="621"
          fontSize={Math.min(41, 410 / String(cantidad).length)}
          fontWeight="650"
        >
          {cantidad}
        </text>
      </svg>
    </span>
  );
}
