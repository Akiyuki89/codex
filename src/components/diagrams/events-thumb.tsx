import { Arrow, CubeGlyph, Diagram, Label, Node, strokeOf } from "./primitives";

export function EventsThumb() {
  return (
    <Diagram
      width={352}
      height={150}
      label="O serviço de pedidos publica PedidoCriado no broker, que entrega uma cópia ao serviço de notificações e outra ao serviço de estoque."
    >
      <Node x={46} y={84} w={90} h={42} />
      <CubeGlyph x={17} y={84} size={17} />
      <Label x={59} y={77} size={10.5}>Serviço de</Label>
      <Label x={59} y={91} size={10.5}>Pedidos</Label>
      <Label x={176} y={10} size={10.5} muted>Evento</Label>
      <Label x={176} y={24} size={10.5} mono>PedidoCriado</Label>
      <Arrow points={[[176, 34], [176, 58]]} dashed />
      <Arrow points={[[91, 84], [124, 84]]} />
      <Node x={176} y={84} w={102} h={46} tone="lilas" radius={9} />
      <g fill="none" stroke={strokeOf("lilas")} strokeWidth={1.3}>
        <ellipse cx={144} cy={76} rx={10} ry={3.6} />
        <path d="M134 76V92A10 3.6 0 0 0 154 92V76M134 84A10 3.6 0 0 0 154 84" />
      </g>
      <Label x={191} y={77} size={10.5}>Broker de</Label>
      <Label x={191} y={91} size={10.5}>eventos</Label>
      <Arrow points={[[227, 84], [241, 84], [241, 46], [254, 46]]} />
      <Arrow points={[[227, 84], [241, 84], [241, 122], [254, 122]]} />
      {[
        { y: 46, name: "Notificações" },
        { y: 122, name: "Estoque" },
      ].map((service) => (
        <g key={service.name}>
          <Node x={303} y={service.y} w={96} h={42} />
          <CubeGlyph x={269} y={service.y} size={16} />
          <Label x={315} y={service.y - 7} size={10.5}>Serviço de</Label>
          <Label x={315} y={service.y + 7} size={10.5}>{service.name}</Label>
        </g>
      ))}
    </Diagram>
  );
}
