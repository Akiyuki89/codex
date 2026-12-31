> [!definicao]
>
> O **drei** (`@react-three/drei`) é um pacote com mais de cem componentes e ganchos prontos para o React Three Fiber. "Drei" é "três" em alemão. Ele não é obrigatório, mas quase todo projeto usa, porque resolve em uma tag o que levaria uma tarde.

> [!analogia] Os temperos da feira
>
> A banca vende o tempero já misturado: um saquinho para feijão, outro para peixe. Você poderia comprar cada erva e acertar a medida. Mas, na maioria dos dias, o saquinho resolve. E no dia em que o prato pede outra coisa, você ainda sabe **o que há dentro dele**.

```animacao
temperos-da-feira-threejs
```

## Uma vitrine com cinco peças

```tsx App.jsx
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";

export default function App() {
  return (
    <Canvas camera={{ position: [3, 2, 5], fov: 40 }}>
      <color attach="background" args={["#e8ecf4"]} />

      <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
        <RoundedBox args={[1.4, 1.4, 1.4]} radius={0.15} position-y={1}>
          <meshStandardMaterial color="tomato" roughness={0.15} metalness={0.3} />
        </RoundedBox>
      </Float>

      <ContactShadows position-y={0} opacity={0.5} blur={2.5} far={3} />

      <Environment resolution={256}>
        <Lightformer position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={6} intensity={3} />
        <Lightformer position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} intensity={2} />
        <Lightformer position={[5, 1, 3]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} intensity={1.5} color="#ffd9b0" />
      </Environment>

      <OrbitControls target={[0, 0.8, 0]} enablePan={false} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
```

Nenhuma luz comum foi criada. Tudo o que clareia a caixa vem do `Environment`, que aqui é montado com três painéis acesos, os `Lightformer`. É um estúdio de foto sem baixar nenhuma imagem.

- **`Float`** faz o filho flutuar devagar.
- **`RoundedBox`** é a caixa com cantos arredondados.
- **`ContactShadows`** é a sombra macia no chão, sem luz nem mapa de sombra.
- **`OrbitControls`** é o mesmo de sempre, já ligado à câmera.

## O que mais existe

| Precisa de | Procure |
| --- | --- |
| Girar o objeto, e não a câmera | `PresentationControls` |
| Enquadrar um modelo sozinho | `Bounds`, `Center`, `Stage` |
| Texto nítido | `Text`, `Text3D` |
| HTML preso a um ponto | `Html` |
| Vidro com refração | `MeshTransmissionMaterial` |
| Muitas cópias | `Instances`, `Merged` |
| Trocar o modelo pela distância | `Detailed` |
| Várias vistas em um Canvas | `View` |
| Rolagem que move a cena | `ScrollControls`, `useScroll` |
| Teclas | `KeyboardControls` |
| Textura, com espera | `useTexture` |

Quando um nome parecer com o de um artigo desta trilha, é porque faz a mesma coisa. O `Detailed` é o [LOD](/conceitos/lod-no-threejs), e o `Instances` é o [InstancedMesh](/conceitos/instancedmesh). Saber o que há embaixo ajuda no dia em que a peça pronta não faz o que você quer.

## Html: um rótulo que segue o objeto

O `<Html>` põe um elemento comum da página em cima de um ponto da cena:

```tsx Rotulo.jsx
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { Html } from "@react-three/drei";

function Produto() {
  const [aberto, setAberto] = useState(false);
  return (
    <mesh onClick={() => setAberto(!aberto)}>
      <sphereGeometry args={[1, 48, 24]} />
      <meshStandardMaterial color="seagreen" />
      {aberto && (
        <Html position={[0.8, 0.8, 0]}>
          <p style={{ background: "white", padding: 8, borderRadius: 6, width: 140 }}>Bola de jardim, 30 cm</p>
        </Html>
      )}
    </mesh>
  );
}

createRoot(document.getElementById("root")).render(
  <Canvas>
    <color attach="background" args={["#1a1d29"]} />
    <hemisphereLight args={["white", "gray", 3]} />
    <Produto />
  </Canvas>,
);
```

Um clique na bola, e o rótulo abre ao lado.

Um cuidado, visto nos testes deste artigo: com drei 10.7.9 e React 19.3, um `<Html>` que já existe **no primeiro quadro** sai vazio, e usado como `fallback` do Suspense ele derruba a cena. Aberto depois, como aqui, funciona. Para um rótulo sempre visível, deixe o Canvas nascer antes:

```tsx no Vite
function Rotulo(props) {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const espera = setTimeout(() => setPronto(true), 0);
    return () => clearTimeout(espera);
  }, []);
  return pronto && <Html {...props} />;
}
```

## O que ele baixa sem avisar

Algumas peças buscam arquivos em outro endereço, se você não der os seus:

| Peça | O que busca | Como evitar |
| --- | --- | --- |
| `Environment preset="city"` | Uma imagem HDR | `files="/estudio.hdr"`, ou `Lightformer` |
| `Text` sem `font` | Uma fonte | `font="/fonte.woff"` |
| `useGLTF` com Draco | O decodificador | `useGLTF(url, "/draco/")` |

A documentação do drei avisa que os `preset` **não são para produção**: o endereço pode sair do ar. Guarde os arquivos no seu site.

> [!nao] Tudo ficou preto depois de tirar o Environment
>
> Metal e vidro mostram o que há em volta. Sem ambiente, não há nada para mostrar. Troque por outro `Environment`, ou acrescente luzes.

> [!atencao] Leia o código da peça
>
> Cada componente do drei é um arquivo curto e aberto. Quando um não servir, copie, mude o que precisa e use o seu. É também um ótimo lugar para aprender Three.js.
