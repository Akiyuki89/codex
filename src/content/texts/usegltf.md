> [!definicao]
>
> O **`useGLTF`** é um gancho do drei que baixa um arquivo glTF e entrega as partes prontas. Enquanto o arquivo não chega, o componente fica **suspenso**: o React não o mostra, e põe no lugar o que você escreveu no `<Suspense>`. Assim, some o "se já carregou, então" do seu código.

> [!analogia] A placa de "volto já"
>
> A dona da loja saiu para buscar mercadoria. Na porta, ela deixou uma placa. Quem passa entende que ali tem loja, e que é questão de esperar. Quando a mercadoria chega, a placa sai. O `Suspense` é a **placa**: alguém decide antes o que o cliente vê durante a espera.

```animacao
placa-de-volto-ja-threejs
```

## Um robô que dança

```tsx App.jsx
import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";

function Robo({ acao, ...props }) {
  const { scene, animations } = useGLTF("/robo.glb");
  const { ref, actions } = useAnimations(animations);

  useEffect(() => {
    actions[acao].reset().fadeIn(0.3).play();
    return () => actions[acao].fadeOut(0.3);
  }, [acao, actions]);

  return <primitive ref={ref} object={scene} {...props} />;
}

function Espera() {
  return (
    <mesh position-y={1}>
      <boxGeometry args={[1, 2, 1]} />
      <meshBasicMaterial color="slategray" wireframe />
    </mesh>
  );
}

export default function App() {
  return (
    <Canvas camera={{ position: [2, 2, 5], fov: 45 }}>
      <color attach="background" args={["#dfe8f3"]} />
      <hemisphereLight args={["white", "gray", 2]} />
      <directionalLight position={[3, 5, 4]} intensity={3} />
      <Suspense fallback={<Espera />}>
        <Robo acao="Dance" scale={0.4} position-y={-0.5} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload("/robo.glb");
```

Por partes:

- **`primitive`** põe na cena um objeto que **já existe**. Ele não é criado pela tag, e sim entregue em `object`.
- **`useAnimations`** monta o `AnimationMixer`, e avança o relógio dele a cada quadro.
- **`Espera`** é uma caixa de arame do tamanho do modelo. O visitante já vê que algo vai ocupar aquele lugar.
- **`preload`** começa a baixar antes de o componente aparecer.

O arquivo fica na pasta `public` do Vite, e o endereço começa com barra.

## O que vem dentro

```tsx Partes.jsx
import { Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

function Olhar() {
  const { nodes, materials, animations } = useGLTF("/robo.glb");
  console.log("materiais: ", Object.keys(materials).join(", "));
  console.log("malhas:    ", Object.values(nodes).filter((n) => n.isMesh).slice(0, 4).map((n) => n.name).join(", "), "...");
  console.log("animações: ", animations.slice(0, 4).map((a) => a.name).join(", "), "...");
}

createRoot(document.getElementById("root")).render(<Canvas><Suspense><Olhar /></Suspense></Canvas>);
```

O console lista o que dá para usar:

```text console
materiais:  Grey, Main, Black
malhas:     FootL_1, Torso_2, Torso_3, Head_2 ...
animações:  Dance, Death, Idle, Jump ...
```

Com `nodes` e `materials`, dá para montar o modelo peça por peça em JSX, e trocar só uma cor. A ferramenta de linha de comando **gltfjsx** escreve esse componente para você. Segundo a documentação dela, o uso é este:

```bash no terminal
npx gltfjsx public/robo.glb --transform
```

O `--transform` ainda comprime o modelo, e gera um arquivo menor ao lado do original.

## O mesmo modelo duas vezes

O drei guarda cada arquivo pelo endereço. Dois componentes que pedem `/robo.glb` recebem **o mesmo objeto**. E um objeto só tem um pai: o segundo tira do primeiro, e aparece um robô no lugar de dois.

```tsx Dupla.jsx
import { Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { Clone, useGLTF } from "@react-three/drei";

function Repetido({ x }) {
  const { scene } = useGLTF("/robo.glb");
  return <group position={[x, 0.2, 0]} scale={0.35}><primitive object={scene} /></group>;
}

function Clonado({ x }) {
  const { scene } = useGLTF("/robo.glb");
  return <Clone object={scene} position={[x, -2, 0]} scale={0.35} />;
}

createRoot(document.getElementById("root")).render(
  <Canvas camera={{ position: [0, 0, 7], fov: 40 }}>
    <hemisphereLight args={["white", "gray", 4]} />
    <Suspense>
      <Repetido x={-1.5} />
      <Repetido x={1.5} />
      <Clonado x={-1.5} />
      <Clonado x={1.5} />
    </Suspense>
  </Canvas>,
);
```

Na fileira de cima, com `primitive`, sobra um robô. Na de baixo, com `<Clone>`, aparecem os dois. A cópia divide geometria e textura com o original, então quase não pesa.

## Mostrar o progresso

O componente `<Loader />` do drei desenha uma barra em HTML, **fora** do Canvas:

```tsx no Vite
<Canvas>...</Canvas>
<Loader />
```

Para fazer a sua, o gancho `useProgress` devolve `progress`, de 0 a 100, e também funciona fora do Canvas.

> [!nao] "Could not load /robo.glb" e a cena inteira some
>
> Arquivo com nome errado vira um **erro do React**, e sem barreira ele derruba a árvore toda. Envolva o modelo em um [error boundary](/conceitos/error-boundaries) com um plano B, e confira o endereço na aba Rede.

> [!atencao] Um Suspense por modelo
>
> Com um `Suspense` só em volta de tudo, a cena espera o arquivo mais pesado. Com um para cada modelo, o chão e as luzes aparecem na hora, e as peças vão chegando.
