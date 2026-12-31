> [!definicao]
>
> O **react-three-rapier** liga o motor de física **Rapier** ao React Three Fiber. Você põe as malhas dentro de um `<RigidBody>`, e o conjunto dentro de um `<Physics>`. Ele cria o corpo, calcula a forma de colisão e copia a posição de volta para a malha a cada quadro.

> [!analogia] A mesa de sinuca
>
> Você arruma as bolas, as tabelas e as caçapas. Depois dá **uma tacada**. Ninguém diz a cada bola para onde ir: a mesa resolve. Com física é igual. Você descreve a arrumação, aplica um empurrão, e lê o resultado.

```animacao
mesa-de-sinuca-threejs
```

## Derrubar uma pilha

```tsx App.jsx
import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";

const latas = [
  [-0.9, 0.5], [0, 0.5], [0.9, 0.5],
  [-0.45, 1.5], [0.45, 1.5],
  [0, 2.5],
];

function Bola() {
  const corpo = useRef();
  const chutar = () => corpo.current.applyImpulse({ x: 0, y: 6, z: -45 }, true);

  return (
    <RigidBody
      ref={corpo}
      colliders="ball"
      position={[0, 0.5, 4]}
      density={6}
      ccd
      onCollisionEnter={({ other }) => {
        if (other.rigidBodyObject?.name === "lata") console.log("bateu na pilha");
      }}
    >
      <mesh onClick={chutar} castShadow>
        <sphereGeometry args={[0.5, 32, 16]} />
        <meshStandardMaterial color="tomato" />
      </mesh>
    </RigidBody>
  );
}

export default function App() {
  return (
    <Canvas shadows="percentage" camera={{ position: [4, 3.5, 8], fov: 45 }}>
      <color attach="background" args={["#dfe8f3"]} />
      <hemisphereLight args={["white", "gray", 2]} />
      <directionalLight position={[4, 8, 4]} intensity={3} castShadow />

      <Suspense>
        <Physics gravity={[0, -9.81, 0]}>
          {latas.map(([x, y]) => (
            <RigidBody key={`${x} ${y}`} name="lata" colliders="hull" position={[x, y, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.4, 0.4, 1, 24]} />
                <meshStandardMaterial color="steelblue" metalness={0.4} roughness={0.4} />
              </mesh>
            </RigidBody>
          ))}
          <Bola />

          <RigidBody type="fixed">
            <CuboidCollider args={[10, 0.1, 10]} position-y={-0.1} />
            <mesh rotation-x={-Math.PI / 2} receiveShadow>
              <planeGeometry args={[20, 20]} />
              <meshStandardMaterial color="#b9c9a5" />
            </mesh>
          </RigidBody>
        </Physics>
      </Suspense>
    </Canvas>
  );
}
```

Clique na bola, e ela sai na direção das latas. No console:

```text console
bateu na pilha
```

O `<Suspense>` é obrigatório: o motor é um arquivo WebAssembly, e leva um instante para ficar pronto.

## As três camadas

**Quem cuida de quê**

```fluxo
Physics: gravidade e relógio
RigidBody: peso, velocidade, tipo
Colisor: a forma que bate
mesh: só a aparência
```

| `type` do corpo | Comportamento |
| --- | --- |
| `dynamic` | O padrão. Cai, bate e rola |
| `fixed` | Não sai do lugar: chão, parede |
| `kinematicPosition` | Você diz a posição; empurra os outros: elevador, porta |

A forma sai da geometria, conforme o `colliders`:

| `colliders` | Forma | Custo |
| --- | --- | --- |
| `cuboid` | Uma caixa em volta (padrão) | Baixo |
| `ball` | Uma esfera em volta | O mais baixo |
| `hull` | A malha embrulhada, sem buracos | Médio |
| `trimesh` | A malha exata | Alto; só em corpo parado |
| `{false}` | Nenhuma: você põe a sua | |

No chão do exemplo, um plano não tem espessura, e coisas rápidas atravessam. Por isso há um `<CuboidCollider>` grosso logo abaixo. O `args` dele é a **metade** de cada lado, diferente do `boxGeometry`.

O `ccd` na bola evita que ela atravesse uma lata por ser rápida demais.

## Mover do jeito certo

Depois que a física começa, a malha **obedece ao corpo**. Mudar a prop `position` ou a `mesh.position` não funciona como você espera. Fale com o corpo, pelo `ref`:

| Quero | Uso |
| --- | --- |
| Dar um empurrão | `applyImpulse({ x, y, z }, true)` |
| Fixar a velocidade | `setLinvel({ x, y, z }, true)` |
| Levar de volta ao início | `setTranslation({ x, y, z }, true)`, e zere a velocidade |
| Mover um elevador | `setNextKinematicTranslation({ x, y, z })`, no `useFrame` |

O `true` no fim **acorda** o corpo, caso ele tenha parado e dormido.

## Saber que bateu

O `onCollisionEnter` recebe `other`, com o corpo e o objeto do outro lado. Dê `name` aos corpos para reconhecer quem é. Para uma área que percebe sem barrar, como a linha de chegada, use um sensor:

```tsx no Vite
<CuboidCollider args={[2, 1, 0.1]} sensor onIntersectionEnter={() => setChegou(true)} />
```

## Ver as formas de colisão

`<Physics debug>` desenha as formas em linhas coloridas. É a primeira coisa a ligar quando um objeto flutua, atravessa ou treme. Quase sempre a forma não está onde você achava.

> [!nao] Os objetos explodem para longe no primeiro quadro
>
> Dois corpos nasceram um **dentro** do outro, e o motor os separa com força. Suba um pouco a posição, ou diminua as formas. O `debug` mostra a sobreposição.

> [!atencao] Muitos corpos iguais
>
> Para cem moedas ou mais, troque os `RigidBody` soltos pelo `<InstancedRigidBodies>`, com um `<instancedMesh>` dentro. A física continua calculando cada uma, e o desenho sai em um pedido só.
