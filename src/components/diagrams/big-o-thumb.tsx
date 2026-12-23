import { curvePath, growthFunctions, xPosition, yPosition, type PlotArea } from "@/lib/growth";
import { Diagram, Label } from "./primitives";

const area: PlotArea = { left: 44, top: 8, width: 178, height: 118 };

/** Miniatura do gráfico: mesmos cálculos do artigo, com menos rótulos. */
export function BigOThumb() {
  const bottom = area.top + area.height;
  return (
    <Diagram
      width={322}
      height={166}
      label="Gráfico de n de 2 a 1024 com eixo vertical logarítmico. Da menor para a maior: O(1), O(log n), O(n), O(n log n) e O(n²)."
    >
      {[0, 2, 4, 6].map((exponent) => {
        const y = yPosition(10 ** exponent, area);
        return (
          <g key={exponent}>
            <line x1={area.left} x2={area.left + area.width} y1={y} y2={y} stroke="var(--grade)" />
            <Label x={area.left - 7} y={y} anchor="end" size={10.5} muted>
              {exponent === 0 ? "1" : <>10<tspan dy={-4} fontSize={8}>{exponent}</tspan></>}
            </Label>
          </g>
        );
      })}
      <path d={`M${area.left} ${area.top}V${bottom}H${area.left + area.width}`} fill="none" stroke="var(--texto-2)" />
      {[2, 512, 1024].map((n) => (
        <Label key={n} x={xPosition(n, area)} y={bottom + 12} size={10.5} muted>{n}</Label>
      ))}
      <Label x={area.left + area.width / 2} y={bottom + 29} size={10.5} muted>Tamanho da entrada (n)</Label>
      <text
        transform={`translate(8 ${area.top + area.height / 2}) rotate(-90)`}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10.5}
        fill="var(--texto-2)"
      >
        Operações (log)
      </text>
      {growthFunctions.map((fn) => (
        <path key={fn.id} d={curvePath(fn, area)} fill="none" stroke={fn.color} strokeWidth={2} strokeLinejoin="round" />
      ))}
      {[...growthFunctions].reverse().map((fn, i) => (
        <g key={fn.id}>
          <line x1={238} x2={256} y1={20 + i * 24} y2={20 + i * 24} stroke={fn.color} strokeWidth={2.4} />
          <Label x={264} y={20 + i * 24} anchor="start" size={11}>{fn.notation}</Label>
        </g>
      ))}
    </Diagram>
  );
}
