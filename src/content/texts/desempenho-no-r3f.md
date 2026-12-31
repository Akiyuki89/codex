> [!definicao]
>
> Quase todo problema de lentidão do Three.js existe também no React Three Fiber: modelo pesado, sombra demais, pedidos demais. Este artigo trata dos outros, os que nascem do **encontro** entre o React e o laço de desenho. Quase todos são o React sendo chamado para um serviço que não é dele.

> [!analogia] A reunião para trocar a lâmpada
>
> A lâmpada do corredor queimou. O condomínio convoca assembleia, todos descem, assinam a ata, e o zelador troca a lâmpada. Funciona. Agora imagine **sessenta lâmpadas por segundo**. Para o serviço miúdo e repetido, dê a escada ao zelador, e deixe a assembleia para as decisões.

```animacao
reuniao-da-lampada-threejs
```

## A escolha que mais pesa

Quatrocentas pedras, de três jeitos. Muda só onde a geometria e o material são criados:

```tsx Pedras.jsx
import { useMemo } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Instance, Instances } from "@react-three/drei";
import { DodecahedronGeometry, MeshStandardMaterial } from "three";

const lugares = Array.from({ length: 400 }, (_, i) => [(i % 20) - 9.5, Math.floor(i / 20) - 9.5, 0]);

const UmaParaCada = () => lugares.map((lugar, i) => (
  <mesh key={i} position={lugar}>
    <dodecahedronGeometry args={[0.35]} />
    <meshStandardMaterial color="tan" />
  </mesh>
));

function Divididas() {
  const forma = useMemo(() => new DodecahedronGeometry(0.35), []);
  const tinta = useMemo(() => new MeshStandardMaterial({ color: "tan" }), []);
  return lugares.map((lugar, i) => <mesh key={i} position={lugar} geometry={forma} material={tinta} />);
}

const Copias = () => (
  <Instances limit={400}>
    <dodecahedronGeometry args={[0.35]} />
    <meshStandardMaterial color="tan" />
    {lugares.map((lugar, i) => <Instance key={i} position={lugar} />)}
  </Instances>
);

function Medir({ nome }) {
  let quadros = 0;
  useFrame(({ gl }) => {
    if (++quadros === 10) console.log(nome.padEnd(13), "| geometrias:", gl.info.memory.geometries, "| pedidos:", gl.info.render.calls);
  });
}

const jeitos = { UmaParaCada, Divididas, Copias };
const nome = new URLSearchParams(location.search).get("jeito") ?? "Copias";
const Jeito = jeitos[nome];

createRoot(document.getElementById("root")).render(
  <Canvas camera={{ position: [0, 0, 24], fov: 50 }}>
    <hemisphereLight args={["white", "gray", 3]} />
    <Jeito />
    <Medir nome={nome} />
  </Canvas>,
);
```

O `?jeito=` no endereço escolhe qual abrir. As três medidas:

```text console
UmaParaCada   | geometrias: 400 | pedidos: 400
Divididas     | geometrias: 1 | pedidos: 400
Copias        | geometrias: 1 | pedidos: 1
```

A imagem é a mesma. Dividir a geometria economiza **memória**; usar `Instances` economiza **memória e pedidos**.

O primeiro jeito é o que sai natural em JSX, e por isso é o tropeço mais comum. Ele serve bem para dez objetos.

## O resto da lista

| Tropeço | O que acontece | Troque por |
| --- | --- | --- |
| `setState` no `useFrame` | O React compara a árvore a cada quadro | `ref` |
| `args` que muda sempre | A geometria é jogada fora e refeita | `scale`, ou `morph` |
| Montar e desmontar ao mostrar | O shader e as texturas voltam a ser preparados | `visible={false}` |
| `useThree()` sem escolher campo | Roda de novo a cada mudança de qualquer coisa | `useThree((e) => e.camera)` |
| Estado no alto da árvore | Mexer no menu roda a cena inteira | Uma [loja](/conceitos/zustand-no-r3f), ou estado mais embaixo |
| `new Vector3()` no `useFrame` | Lixo para o navegador recolher | Um vetor criado fora |

O caso do `args` engana. Para crescer uma caixa, isto refaz a geometria a cada mudança:

```tsx no Vite
<boxGeometry args={[largura, 1, 1]} />
```

E isto muda um número só:

```tsx no Vite
<mesh scale-x={largura}><boxGeometry /></mesh>
```

## Quando nada se mexe

Uma vitrine em que o visitante olha parado não precisa de sessenta desenhos por segundo. Com `frameloop="demand"`, o Canvas desenha quando uma **prop** muda, e quando alguém pede:

```tsx Demanda.jsx
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";

let quadros = 0;
function Contar() { useFrame(() => { quadros++; }); }

function Vitrine() {
  const [cor, setCor] = useState("tomato");
  return (
    <Canvas frameloop="demand" onCreated={() => setTimeout(() => { quadros = 0; }, 500)}>
      <hemisphereLight args={["white", "gray", 3]} />
      <mesh rotation={[0.5, 0.6, 0]} onClick={() => setCor("gold")}>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color={cor} />
      </mesh>
      <Contar />
    </Canvas>
  );
}

createRoot(document.getElementById("root")).render(<Vitrine />);
setTimeout(() => console.log("quadros parado:", quadros), 1500);
setTimeout(() => console.log("quadros após a troca de cor:", quadros > 0 && quadros < 5 ? "só alguns" : quadros), 2500);
```

Cerca de um segundo parado, e depois um clique:

```text console
quadros parado: 0
quadros após a troca de cor: só alguns
```

O que você muda **pelo `ref`** não passa pelo React, e ele não fica sabendo. Nesse caso, chame `invalidate()`, que vem do `useThree`. Os controles do drei já fazem isso sozinhos.

## Ajustar conforme o aparelho

O drei tem duas peças para o aparelho fraco:

- **`AdaptiveDpr`** baixa a nitidez durante o movimento, e devolve quando para.
- **`PerformanceMonitor`** mede os quadros, e chama a sua função quando a média sobe ou cai.

```tsx no Vite
const [dpr, setDpr] = useState(1.5);

<Canvas dpr={dpr}>
  <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
</Canvas>
```

## Medir antes de mexer

O `<Stats />` do drei mostra os quadros por segundo. O `gl.info` conta pedidos e memória, como no teste acima. E o **Profiler** das ferramentas do React diz quais componentes estão rodando: se algum aparece enquanto a cena só gira, achou o culpado.

> [!nao] A lentidão some na versão publicada
>
> Em desenvolvimento, o React faz conferências extras, e o `StrictMode` monta cada componente **duas vezes** para achar defeitos. Meça com `npm run build` e `npm run preview`, e não com `npm run dev`.

> [!atencao] A divisão de trabalho
>
> React: o que **existe** na cena. `useFrame`: como isso **se mexe**. Loja: o que o visitante **escolheu**. Quando cada um fica no seu canto, a parte do React deixa de aparecer nas medições.
