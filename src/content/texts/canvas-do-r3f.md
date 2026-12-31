> [!definicao]
>
> O **`<Canvas>`** é a porta de entrada do React Three Fiber. Ele coloca na página um elemento `canvas` e prepara o que toda cena precisa: a câmera, o renderizador e o laço que desenha a cada quadro. Tudo o que você escreve **dentro** dele passa a fazer parte da cena.

> [!analogia] A cesta de piquenique
>
> Ela já vem com toalha, pratos, copos e talheres, cada um no seu lugar. Você só escolhe a comida. Dá para trocar o copo por outro, se quiser. E a cesta não decide o **tamanho do gramado**: isso já estava lá quando ela chegou.

```animacao
cesta-de-piquenique-threejs
```

## Uma cena completa

```tsx App.jsx
import { Canvas } from "@react-three/fiber";

function Banco({ x, cor }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position-y={0.5} castShadow>
        <boxGeometry args={[1.2, 0.15, 0.6]} />
        <meshStandardMaterial color={cor} />
      </mesh>
      {[-0.45, 0.45].map((lado) => (
        <mesh key={lado} position={[lado, 0.22, 0]} castShadow>
          <boxGeometry args={[0.12, 0.44, 0.5]} />
          <meshStandardMaterial color="#5b4636" />
        </mesh>
      ))}
    </group>
  );
}

export default function App() {
  return (
    <div style={{ height: "100vh" }}>
      <Canvas shadows="percentage" dpr={[1, 2]} camera={{ position: [0, 2.2, 5], fov: 45 }}>
        <color attach="background" args={["#dfe8f3"]} />
        <hemisphereLight args={["white", "#8a7a66", 1.5]} />
        <directionalLight position={[3, 5, 3]} intensity={3} castShadow />

        <Banco x={-1.6} cor="tomato" />
        <Banco x={0} cor="gold" />
        <Banco x={1.6} cor="seagreen" />

        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#b9c9a5" />
        </mesh>
      </Canvas>
    </div>
  );
}
```

Aqui aparece a vantagem de usar React. O `Banco` é um componente como outro qualquer: recebe `x` e `cor`, e é usado três vezes. No Three.js puro, você escreveria uma função que monta um grupo.

A lista com `map` pede `key`, como sempre.

## O que cada prop faz

| Prop | Para que serve | Sem ela |
| --- | --- | --- |
| `camera` | Posição, `fov`, `near` e `far` | Em `[0, 0, 5]`, com 75 graus |
| `shadows="percentage"` | Liga o mapa de sombras | Sem sombra |
| `dpr` | Limite de nitidez, como `[1, 2]` | Já é `[1, 2]` |
| `orthographic` | Troca para a câmera sem perspectiva | Perspectiva |
| `frameloop="demand"` | Desenha só quando algo muda | Desenha sempre |
| `gl` | Opções do renderizador | `antialias` ligado |
| `onCreated` | Roda uma vez, com tudo pronto | |
| `fallback` | O que mostrar sem WebGL | Nada |

O `shadows` sozinho também funciona, mas pede um tipo de sombra que o r188 retirou, e o console avisa. Com `"percentage"`, você pede o que existe.

O Canvas já aponta a câmera para o centro da cena e usa o tone mapping ACES. Por isso, a mesma cor pode sair um pouco diferente da cena feita à mão.

A prop `camera` vale **só na criação**. Mudar os números dela depois não move nada. Para mexer na câmera com a página aberta, use o `useThree` ou os controles do drei.

## O tamanho vem do pai

O `<Canvas>` ocupa 100% do elemento em que está. Se esse elemento não tem altura, 100% de nada é nada, e sobra a altura padrão de um `canvas`. Compare os dois casos:

```tsx Medida.jsx
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";

const medir = (nome) => ({ size }) => console.log(nome, size.width, "x", size.height);

createRoot(document.getElementById("root")).render(
  <>
    <div>
      <Canvas onCreated={medir("pai sem altura:")} />
    </div>
    <div style={{ height: 300 }}>
      <Canvas onCreated={medir("pai com 300px: ")} />
    </div>
  </>,
);
```

O `onCreated` conta o tamanho com que cada um nasceu:

```text console
pai com 300px:  640 x 300
pai sem altura: 640 x 150
```

Para uma cena de página inteira, dê `height: 100vh` ao pai, como no primeiro exemplo. Para um quadro no meio do texto, uma altura fixa ou um `aspect-ratio` resolvem.

## Dentro e fora

**O que vai em cada lugar**

```fluxo
Página: cabeçalho, botões, texto (HTML)
Canvas: a fronteira
Dentro: mesh, luz, grupo, modelo (Three.js)
```

Os dois lados conversam por **estado** do React. Um botão fora muda uma variável, e a variável chega à malha como prop:

```tsx no Vite
const [cor, setCor] = useState("tomato");

<button onClick={() => setCor("gold")}>Dourado</button>
<Canvas><Banco x={0} cor={cor} /></Canvas>
```

> [!nao] O Canvas saiu pequeno, no topo da página
>
> O modelo do Vite traz um CSS próprio, que limita a largura do `#root` e centraliza tudo. Limpe o `index.css`, e ponha altura no elemento em volta. No inspetor do navegador, suba de pai em pai até achar o que está sem altura.

> [!atencao] Um Canvas por página
>
> Cada `<Canvas>` cria um contexto WebGL, e o navegador só permite poucos. Se você quer dez produtos girando em uma lista, use um Canvas só com várias vistas, que é o papel do componente `View` do drei.
