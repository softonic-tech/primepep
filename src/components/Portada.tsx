function Insignia({
  x,
  y,
  ancho,
  angulo = 0,
}: {
  x: number;
  y: number;
  ancho: number;
  angulo?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo})`}>
      <image
        href="/assets/primepep.png"
        x={-ancho / 2}
        y={-ancho / 6}
        width={ancho}
        height={ancho / 3}
        style={{ clipPath: "inset(16% 0 round 3px)" }}
      />
    </g>
  );
}

export default function Portada() {
  return (
    <>
      <svg
        role="img"
        aria-label="Vial de BPC-157"
        className="scene diurna"
        viewBox="0 0 1774 887"
        preserveAspectRatio="xMaxYMid slice"
      >
        <image href="/assets/portada.png" width="1774" height="887" />
        <Insignia x={1351} y={375} ancho={329} angulo={13} />
      </svg>
      <svg
        role="img"
        aria-label="Viales de GHK-Cu, BPC-157 y TB-500"
        className="scene nocturna"
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
      >
        <image href="/assets/noche-portada.png" width="1672" height="941" />
        <Insignia x={550} y={506} ancho={200} />
        <Insignia x={851} y={466} ancho={263} />
        <Insignia x={1162} y={506} ancho={205} />
      </svg>
    </>
  );
}
