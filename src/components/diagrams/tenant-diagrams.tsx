import { Arrow, Cylinder, Diagram, Label, Node } from "./primitives";

const [auroraX, orionX] = [95, 265];

function Tenants({ y = 22 }: { y?: number }) {
  return (
    <>
      <Node x={auroraX} y={y} w={100} h={28} lines={["Aurora"]} />
      <Node x={orionX} y={y} w={100} h={28} tone="lilas" lines={["Orion"]} />
    </>
  );
}

export function IsolationSilo() {
  return (
    <Diagram width={360} height={196} label="Silo: Aurora e Orion têm, cada um, a própria aplicação e o próprio banco, sem nada em comum.">
      {[auroraX, orionX].map((x) => (
        <g key={x}>
          <Node x={x} y={122} w={144} h={136} tone="neutro" dashed />
          <Arrow points={[[x, 36], [x, 72]]} />
          <Node x={x} y={88} w={104} h={30} tone="neutro" lines={["Aplicação"]} />
          <Arrow points={[[x, 103], [x, 132]]} />
          <Cylinder x={x} y={157} w={86} h={38} />
          <Label x={x} y={160}>Banco</Label>
        </g>
      ))}
      <Tenants />
    </Diagram>
  );
}

export function IsolationBridge() {
  return (
    <Diagram width={360} height={196} label="Bridge: Aurora e Orion usam a mesma aplicação, que grava os dados de cada um em um schema ou banco separado.">
      <Tenants />
      <Node x={180} y={88} w={300} h={30} tone="neutro" lines={["Aplicação compartilhada"]} />
      {[auroraX, orionX].map((x, i) => (
        <g key={x}>
          <Arrow points={[[x, 36], [x, 72]]} />
          <Arrow points={[[x, 103], [x, 132]]} />
          <Cylinder x={x} y={157} w={124} h={38} />
          <Label x={x} y={160}>{i ? "Schema da Orion" : "Schema da Aurora"}</Label>
        </g>
      ))}
    </Diagram>
  );
}

export function IsolationPool() {
  const rows = [["Aurora", "R$ 150"], ["Orion", "R$ 300"], ["Aurora", "R$ 500"]] as const;
  return (
    <Diagram width={360} height={246} label="Pool: Aurora e Orion usam a mesma aplicação e a mesma tabela. A coluna tenant_id diz de quem é cada linha.">
      <Tenants />
      <Node x={180} y={88} w={300} h={30} tone="neutro" lines={["Aplicação compartilhada"]} />
      {[auroraX, orionX].map((x) => <Arrow key={x} points={[[x, 36], [x, 72]]} />)}
      <Arrow points={[[180, 103], [180, 128]]} />
      <Node x={180} y={184} w={230} h={110} tone="neutro" />
      <Label x={125} y={144} muted mono>tenant_id</Label>
      <Label x={235} y={144} muted mono>total</Label>
      {rows.map(([tenant, total], i) => (
        <g key={total}>
          <Node x={180} y={168 + i * 26} w={214} h={21} tone={tenant === "Aurora" ? "verde" : "lilas"} />
          <Label x={125} y={168 + i * 26}>{tenant}</Label>
          <Label x={235} y={168 + i * 26}>{total}</Label>
        </g>
      ))}
    </Diagram>
  );
}

export function Planes() {
  const control = ["Tenants", "Assinaturas", "Domínios", "Planos e limites", "Provisionamento"];
  const data = ["Usuários", "Pedidos", "Pagamentos"];
  return (
    <Diagram
      width={400}
      height={262}
      label="O Control Plane cuida de tenants, assinaturas, domínios, planos, limites e provisionamento, com banco próprio. Ele informa ao Data Plane o registro e as políticas de cada tenant. O Data Plane cuida de usuários, pedidos e pagamentos, com os dados dos tenants em outro banco."
    >
      <Node x={86} y={131} w={156} h={246} tone="lilas" />
      <Node x={314} y={131} w={156} h={246} />
      <Label x={86} y={24} size={13} weight={700}>Control Plane</Label>
      <Label x={314} y={24} size={13} weight={700}>Data Plane</Label>
      {control.map((name, i) => <Node key={name} x={86} y={52 + i * 29} w={132} h={23} tone="neutro" lines={[name]} />)}
      {data.map((name, i) => <Node key={name} x={314} y={52 + i * 29} w={132} h={23} tone="neutro" lines={[name]} />)}
      <Arrow points={[[164, 110], [236, 110]]} />
      <Label x={200} y={84}>registro e</Label>
      <Label x={200} y={98}>políticas</Label>
      <Cylinder x={86} y={222} w={120} h={34} />
      <Label x={86} y={225}>Registro</Label>
      <Cylinder x={314} y={222} w={120} h={34} />
      <Label x={314} y={225}>Dados dos tenants</Label>
    </Diagram>
  );
}

export function TenantLifecycle() {
  return (
    <Diagram
      width={400}
      height={236}
      label="PROVISIONING passa a ACTIVE quando tudo fica pronto. ACTIVE passa a SUSPENDED na suspensão e volta na reativação. Se o preparo falha, PROVISIONING passa a FAILED, e uma nova tentativa controlada volta a PROVISIONING. O offboarding de um tenant suspenso fica para uma evolução futura."
    >
      <Node x={86} y={42} w={118} h={34} tone="neutro" mono lines={["PROVISIONING"]} />
      <Node x={314} y={42} w={118} h={34} mono lines={["ACTIVE"]} />
      <Node x={86} y={150} w={118} h={34} tone="neutro" dashed mono lines={["FAILED"]} />
      <Node x={314} y={150} w={118} h={34} tone="lilas" mono lines={["SUSPENDED"]} />
      <Arrow points={[[145, 42], [254, 42]]} />
      <Label x={200} y={30} muted>pronto</Label>
      <Arrow points={[[70, 59], [70, 132]]} />
      <Label x={64} y={96} anchor="end" muted>falha</Label>
      <Arrow points={[[102, 133], [102, 60]]} dashed />
      <Label x={108} y={96} anchor="start" muted>nova tentativa</Label>
      <Arrow points={[[298, 59], [298, 132]]} />
      <Label x={292} y={96} anchor="end" muted>suspender</Label>
      <Arrow points={[[330, 133], [330, 60]]} />
      <Label x={336} y={96} anchor="start" muted>reativar</Label>
      <Arrow points={[[314, 167], [314, 194]]} dashed />
      <Node x={314} y={210} w={148} h={30} tone="neutro" dashed lines={["offboarding futuro"]} />
    </Diagram>
  );
}
