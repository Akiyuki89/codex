import { Arrow, Cylinder, Diagram, Label, Node } from "./primitives";

const services = [
  { x: 72, name: "Catalog" },
  { x: 200, name: "Orders" },
  { x: 328, name: "Payments" },
];

export function MicroservicesTopology() {
  return (
    <Diagram
      width={400}
      height={300}
      label="A internet e o PSP entram pelo WAF e pelo ALB. A internet segue para o API Gateway, que chama Catalog e Orders por gRPC. O webhook do PSP vai direto para Payments. Orders pede a cotação a Catalog por gRPC. Cada serviço tem o próprio banco."
    >
      <Arrow points={[[136, 34], [136, 53]]} />
      <Arrow points={[[328, 34], [328, 53]]} />
      <Node x={136} y={20} w={110} h={28} tone="neutro" lines={["Internet"]} />
      <Node x={328} y={20} w={110} h={28} tone="neutro" lines={["PSP"]} />
      <Node x={200} y={68} w={372} h={28} tone="neutro" dashed lines={["WAF / ALB"]} />
      <Arrow points={[[136, 82], [136, 101]]} />
      <Node x={136} y={116} w={232} h={28} tone="lilas" lines={["API Gateway"]} />
      <Arrow points={[[72, 130], [72, 173]]} />
      <Arrow points={[[200, 130], [200, 173]]} />
      <Label x={136} y={154} muted>gRPC</Label>
      <Arrow points={[[328, 82], [328, 173]]} />
      <Label x={360} y={130} muted>webhook</Label>
      <Arrow points={[[152, 190], [122, 190]]} />
      <Label x={136} y={214} muted>cotação</Label>
      {services.map(({ x, name }) => (
        <g key={name}>
          <Node x={x} y={190} w={94} h={32} lines={[name]} />
          <Arrow points={[[x, 206], [x, 239]]} />
          <Cylinder x={x} y={266} w={104} h={40} />
          <Label x={x} y={269}>{`DB ${name}`}</Label>
        </g>
      ))}
    </Diagram>
  );
}
