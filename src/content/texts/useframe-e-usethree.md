> [!definicao]
>
> **`useFrame`** é um gancho do React Three Fiber que chama a sua função **antes de cada desenho**. É nele que mora a animação. **`useThree`** é o gancho que entrega o que o `<Canvas>` criou: a câmera, a cena, o renderizador e o tamanho da tela.

> [!analogia] O tambor do barco
>
> No barco a remo, alguém bate o tambor. A cada batida, todos remam juntos. Ninguém precisa de relógio próprio, nem combinar o tempo com o vizinho. O `useFrame` é escutar o **tambor**: o laço bate uma vez por quadro, e cada componente faz a sua remada.

```animacao
tambor-do-barco-threejs
```

## Girar um objeto

```tsx App.jsx
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function Helice({ x, velocidade, cor }) {
  const grupo = useRef();

  useFrame((estado, delta) => {
    grupo.current.rotation.z += velocidade * delta;
    grupo.current.position.y = Math.sin(estado.clock.elapsedTime + x) * 0.3;
  });

  return (
    <group ref={grupo} position-x={x}>
      {[0, 1, 2].map((n) => (
        <mesh key={n} rotation-z={(n * Math.PI * 2) / 3}>
          <boxGeometry args={[0.18, 1.6, 0.05]} />
          <meshStandardMaterial color={cor} />
        </mesh>
      ))}
    </group>
  );
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
      <color attach="background" args={["#1a1d29"]} />
      <ambientLight intensity={1} />
      <directionalLight position={[2, 3, 5]} intensity={3} />
      <Helice x={-2} velocidade={1} cor="tomato" />
      <Helice x={0} velocidade={3} cor="gold" />
      <Helice x={2} velocidade={6} cor="skyblue" />
    </Canvas>
  );
}
```

São três peças:

1. O `useRef` guarda o objeto do Three.js que a tag criou.
2. O `useFrame` mexe **direto** nesse objeto, pelo `grupo.current`.
3. O `delta` é o tempo desde o último quadro, em segundos. Multiplicar por ele deixa a velocidade igual em qualquer tela.

O React não fica sabendo do giro, e é isso que se quer. Ele montou a cena uma vez. Dali em diante, a conversa é só entre você e o Three.js.

## Por que não usar useState

Com `useState`, cada quadro pede ao React para **rodar o componente de novo**. São sessenta vezes por segundo comparando a árvore inteira para mudar um número. Veja quantas vezes cada componente rodou em cerca de um segundo:

```tsx Contagem.jsx
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";

const vezes = { estado: 0, ref: 0 };

function ComEstado() {
  vezes.estado++;
  const [giro, setGiro] = useState(0);
  useFrame((_, delta) => setGiro((antes) => antes + delta));
  return <mesh rotation-y={giro} position-x={-1}><boxGeometry /><meshNormalMaterial /></mesh>;
}

function ComRef() {
  vezes.ref++;
  const malha = useRef();
  useFrame((_, delta) => { malha.current.rotation.y += delta; });
  return <mesh ref={malha} position-x={1}><boxGeometry /><meshNormalMaterial /></mesh>;
}

createRoot(document.getElementById("root")).render(<Canvas><ComEstado /><ComRef /></Canvas>);
setTimeout(() => console.log("com useState:", vezes.estado > 20 ? "dezenas de vezes" : vezes.estado, "| com ref:", vezes.ref), 1500);
```

O resultado:

```text console
com useState: dezenas de vezes | com ref: 1
```

Os dois cubos giram igual. O segundo não deu trabalho nenhum ao React.

`useState` continua certo para o que muda **de vez em quando**: a cor escolhida, o item selecionado, o painel aberto.

## O que vem no estado

O primeiro parâmetro do `useFrame` e o retorno do `useThree` são a mesma coisa:

| Campo | O que é |
| --- | --- |
| `camera` | A câmera em uso |
| `scene` | A cena |
| `gl` | O renderizador |
| `size` | Largura e altura em pixels |
| `viewport` | Largura e altura em **unidades da cena** |
| `pointer` | O mouse, de -1 a 1 |
| `clock` | O tempo desde o início |
| `invalidate` | Pede um quadro, no modo sob demanda |

O `viewport` é o mais curioso. Ele responde "quantos metros cabem na tela, na distância do centro da cena", e serve para encostar um objeto na borda.

```tsx no Vite
function Marca() {
  const largura = useThree((estado) => estado.viewport.width);
  return <mesh position-x={largura / 2 - 0.5}>...</mesh>;
}
```

Repare na função dentro do `useThree`. Ela **escolhe um campo**, e o componente só roda de novo quando esse campo muda. Chamado sem nada, `useThree()` roda o componente a cada mudança de qualquer campo.

## Seguir o mouse com suavidade

```tsx no Vite
useFrame(({ pointer, viewport }, delta) => {
  const alvo = (pointer.x * viewport.width) / 2;
  malha.current.position.x = MathUtils.damp(malha.current.position.x, alvo, 4, delta);
});
```

O `damp` é o mesmo de [Suavizar sem depender do FPS](/conceitos/suavizar-sem-depender-do-fps), importado do `three`.

> [!nao] "R3F: Hooks can only be used within the Canvas component!"
>
> O `useFrame` foi chamado no mesmo componente que **devolve** o `<Canvas>`. Ele ainda está do lado de fora. Crie um componente para o que se mexe, e coloque esse componente dentro do Canvas.

> [!atencao] Não crie objetos no useFrame
>
> Um `new THREE.Vector3()` ali dentro nasce e morre sessenta vezes por segundo, e a limpeza de memória causa soluços. Crie fora do componente, ou em um `useMemo`, e reaproveite com `set` e `copy`.
