> [!definicao]
>
> No React Three Fiber, uma malha aceita **eventos** como um botão: `onClick`, `onPointerOver`, `onPointerOut`. Por trás, ele usa o mesmo `Raycaster` do Three.js, que solta uma linha reta a partir do mouse e vê o que ela encontra. A diferença para o HTML é que essa linha **atravessa** os objetos.

> [!analogia] O interfone do prédio
>
> Alguém aperta o botão lá embaixo, e a chamada toca na portaria. Se o porteiro não atende, ela segue para o apartamento. Se ele atende e **resolve ali mesmo**, ninguém lá em cima fica sabendo. O `stopPropagation` é o porteiro dizendo: deixa comigo.

```animacao
interfone-do-predio-threejs
```

## Passar o mouse e clicar

```tsx App.jsx
import { useState } from "react";
import { Canvas } from "@react-three/fiber";

function Tecla({ x, nome }) {
  const [emCima, setEmCima] = useState(false);
  const [ligada, setLigada] = useState(false);

  return (
    <mesh
      position={[x, emCima ? 0.15 : 0, 0]}
      onPointerOver={() => setEmCima(true)}
      onPointerOut={() => setEmCima(false)}
      onClick={() => setLigada(!ligada)}
    >
      <boxGeometry args={[1, 0.4, 1]} />
      <meshStandardMaterial color={ligada ? "gold" : "slategray"} emissive={emCima ? "#443300" : "black"} />
    </mesh>
  );
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 3, 4], fov: 45 }}>
      <color attach="background" args={["#1a1d29"]} />
      <ambientLight intensity={1} />
      <directionalLight position={[2, 5, 3]} intensity={3} />
      {[-1.2, 0, 1.2].map((x) => <Tecla key={x} x={x} />)}
    </Canvas>
  );
}
```

Aqui o `useState` é o lugar certo: o mouse entra e sai **de vez em quando**, e não a cada quadro. Cada tecla guarda o seu próprio estado.

## O clique atravessa

Duas caixas, uma na frente da outra. Um clique só, no meio da tela:

```tsx Atravessa.jsx
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";

const segurar = new URLSearchParams(location.search).has("segurar");

function Caixa({ nome, z, cor }) {
  const clicar = (evento) => {
    if (segurar) evento.stopPropagation();
    console.log("clicou na", nome, "| distância", evento.distance.toFixed(1));
  };
  return (
    <mesh position-z={z} onClick={clicar}>
      <boxGeometry />
      <meshBasicMaterial color={cor} />
    </mesh>
  );
}

createRoot(document.getElementById("root")).render(
  <Canvas>
    <Caixa nome="caixa de trás" z={-2} cor="skyblue" />
    <Caixa nome="caixa da frente" z={1} cor="tomato" />
  </Canvas>,
);
```

O console mostra que as duas receberam, da mais perto para a mais longe:

```text console
clicou na caixa da frente | distância 3.5
clicou na caixa de trás | distância 6.5
```

Com `stopPropagation`, a da frente segura:

```text console
clicou na caixa da frente | distância 3.5
```

No HTML, um botão tapado por outro não recebe clique. Aqui recebe. Por isso, em cena com muitos objetos, comece quase todo tratador com `evento.stopPropagation()`.

O evento também **sobe** para os pais, como no HTML. Um `<group onClick>` recebe o clique de qualquer filho.

## O que vem no evento

| Campo | O que diz |
| --- | --- |
| `object` | A malha atingida |
| `eventObject` | Quem tem o `onClick`; pode ser um grupo acima |
| `point` | O ponto do toque, em coordenadas do mundo |
| `distance` | A distância até a câmera |
| `face`, `uv` | O triângulo e o ponto da textura |
| `instanceId` | Qual cópia, em um `instancedMesh` |
| `delta` | Quantos pixels o mouse andou entre apertar e soltar |

O `delta` resolve um incômodo comum. Quem gira a câmera com o `OrbitControls` aperta, arrasta e solta em cima de um objeto. Isso conta como clique. A defesa cabe em uma linha:

```tsx no Vite
onClick={(evento) => {
  if (evento.delta > 5) return; // foi arrasto, e não clique
  selecionar(evento.object.name);
}}
```

## Clicar no vazio

A prop `onPointerMissed` avisa quando o clique **não acertou nada**. No `<Canvas>`, ela é o jeito de fechar um painel ou tirar a seleção:

```tsx no Vite
<Canvas onPointerMissed={() => setSelecionado(null)}>
```

## O cursor de mãozinha

A malha não muda o cursor sozinha. O drei tem um gancho para isso:

```tsx no Vite
import { useCursor } from "@react-three/drei";

const [emCima, setEmCima] = useState(false);
useCursor(emCima);
```

## Deixar um objeto fora do jogo

Um vidro na frente da vitrine recebe o clique no lugar do produto. Para o raio ignorar o vidro, desligue o teste dele:

```tsx no Vite
<mesh raycast={() => null}>
```

Quanto menos objetos com eventos, menos contas. O React Three Fiber só testa quem tem algum tratador, e quem está dentro dele.

> [!nao] O painel HTML por cima não deixa clicar na cena
>
> O elemento em cima do `<Canvas>` recebe o mouse, mesmo na parte transparente. Ponha `pointer-events: none` no painel, e `pointer-events: auto` só nos botões dele.

> [!atencao] Mouse não é o único jeito
>
> Quem usa teclado não alcança uma malha com `Tab`. Para tudo o que se clica no 3D, ofereça um botão de HTML que faça a mesma coisa, como em [Teclado em cenas 3D](/conceitos/teclado-em-cenas-3d).
