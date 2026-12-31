> [!definicao]
>
> O **React Three Fiber**, ou **R3F**, é uma biblioteca que deixa escrever uma cena do Three.js com componentes do React. No lugar de `new THREE.Mesh(...)` e `cena.add(...)`, você escreve `<mesh>`. Ele **não troca** o Three.js por outra coisa: por baixo, os objetos criados são os mesmos.

> [!analogia] As legendas do filme
>
> O filme estrangeiro é um só: mesmas cenas, mesmos atores. A legenda deixa quem fala português acompanhar. O React Three Fiber é a **legenda**: conta a cena do Three.js na língua que o time de React já fala. Quem não conhece o filme, porém, continua sem entender a história.

```animacao
legendas-do-filme-threejs
```

## A mesma cena, dos dois jeitos

No Three.js puro, você dá **ordens**, uma depois da outra:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
cubo.position.set(0, 0.5, 0);
cena.add(cubo);
```

No React Three Fiber, você **descreve** o que deve existir:

```tsx App.jsx
import { Canvas } from "@react-three/fiber";

export default function App() {
  return (
    <Canvas camera={{ position: [3, 2, 5], fov: 50 }}>
      <color attach="background" args={["#1a1d29"]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={3} />

      <mesh position={[0, 0.5, 0]} ref={(malha) => malha && console.log("isMesh:", malha.isMesh, "|", malha.geometry.type)}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="tomato" />
      </mesh>
    </Canvas>
  );
}
```

O `ref` entrega o objeto que foi criado. No console, dá para ver quem ele é:

```text console
isMesh: true | BoxGeometry
```

É uma `Mesh` de verdade, com uma `BoxGeometry` de verdade. Tudo o que você aprendeu nesta trilha vale para ela.

## Como a tradução funciona

| No JSX | No Three.js |
| --- | --- |
| `<mesh>` | `new THREE.Mesh()` |
| `<boxGeometry args={[1, 2, 1]} />` | `new THREE.BoxGeometry(1, 2, 1)` |
| Uma tag dentro da outra | `pai.add(filho)` |
| Geometria e material dentro da malha | `malha.geometry` e `malha.material` |
| `position={[0, 1, 0]}` | `objeto.position.set(0, 1, 0)` |
| `position-y={1}` | `objeto.position.y = 1` |
| `color="tomato"` | `material.color.set("tomato")` |
| `attach="background"` | Guarda em `pai.background` |

A regra do nome é curta: pegue a classe, troque a primeira letra por **minúscula**, e está pronta a tag. `MeshPhysicalMaterial` vira `<meshPhysicalMaterial>`. Componente **seu** continua com maiúscula, como em todo [JSX](/conceitos/jsx).

O `args` é a lista do `new`, na mesma ordem. Se ele muda, o objeto é **jogado fora e criado de novo**, porque o construtor só roda uma vez. As outras props só mudam uma propriedade.

## O que ele faz por você

- Cria o renderizador, a cena e a câmera.
- Ajusta tudo quando a janela muda de tamanho.
- Roda o laço de animação.
- Descobre em que objeto o mouse clicou.
- Chama `dispose` quando o componente sai da tela.

Esse último item é o assunto que mais dá trabalho no Three.js puro, como mostra [Liberar memória com dispose](/conceitos/dispose-no-threejs).

## O que ele não faz

Ele não ensina 3D. Luz, câmera, material e textura continuam do mesmo jeito, e a tela preta tem as mesmas causas. Quem começa pelo R3F sem conhecer o Three.js acaba copiando exemplos que não sabe consertar.

```ramos
Usar o React Three Fiber?
O site já é em React -> sim
A cena muda conforme botões, filtros e dados -> sim, é onde ele mais ajuda
Página sem framework, com uma cena só -> Three.js puro
O time usa Vue ou Svelte -> TresJS ou Threlte
Um motor de jogo grande, com milhares de objetos -> pode ser; meça antes
```

## Instalar

O projeto React nasce com o Vite, e as bibliotecas entram depois:

```bash no terminal
npm create vite@latest meu-3d -- --template react
cd meu-3d
npm install three @react-three/fiber @react-three/drei
npm run dev
```

Os exemplos deste módulo rodaram com React 19.3, `three` r188 e `@react-three/fiber` 9.8. O número maior do R3F acompanha o do React: a versão **9** é para o React **19**. Quem está no React 18 usa a versão 8.

Nessa combinação aparece no console um aviso de que `THREE.Clock` está obsoleta. Ele vem de dentro do React Three Fiber, e não do seu código. Pode ignorar até a próxima versão.

> [!nao] "R3F: Div is not part of the THREE namespace!"
>
> Dentro do `<Canvas>` só entram objetos do Three.js. Uma `<div>`, um `<p>` ou um botão lá dentro param tudo com essa mensagem. HTML fica **fora** do `<Canvas>`, ou dentro do componente `Html` do [drei](/conceitos/drei).

> [!atencao] Aprenda nesta ordem
>
> Faça uma cena no Three.js puro, com luz, modelo e clique. Só então refaça a mesma cena no React Three Fiber. Você vai reconhecer cada peça, e saber em qual das duas camadas mora o problema quando algo não aparecer.
