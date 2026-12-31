> [!definicao]
>
> O pacote **`@react-three/postprocessing`** põe efeitos de tela no React Three Fiber: brilho, vinheta, desfoque, contorno. Cada efeito é uma **tag** dentro do `<EffectComposer>`. Por baixo está a biblioteca `postprocessing`, que é diferente da que vem nos addons do Three.js.

> [!analogia] As camadas do sanduíche
>
> Pão, queijo, tomate, folha, pão. Trocar a ordem ainda dá um sanduíche, mas a folha embaixo do queijo quente murcha. Nos efeitos de tela é assim: a imagem passa por uma camada de cada vez, e a de cima recebe **o que a de baixo deixou**.

```animacao
camadas-do-sanduiche-threejs
```

## Uma placa de neon

```tsx App.jsx
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

function Neon({ raio, cor, z }) {
  return (
    <mesh position-z={z}>
      <torusGeometry args={[raio, 0.05, 16, 96]} />
      <meshStandardMaterial color="black" emissive={cor} emissiveIntensity={5} />
    </mesh>
  );
}

export default function App() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [1.5, 0.6, 5], fov: 45 }}>
      <color attach="background" args={["#0b0d16"]} />
      <ambientLight intensity={0.8} />
      <pointLight position={[0, 0, 1]} intensity={12} color="#ff5fa8" />

      <Neon raio={1.4} cor="#ff2d87" z={0} />
      <Neon raio={1} cor="#27c4ff" z={0.2} />
      <mesh position-z={-0.6}>
        <boxGeometry args={[7, 5, 0.2]} />
        <meshStandardMaterial color="#5a4a55" roughness={0.9} />
      </mesh>

      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.8} />
        <Vignette offset={0.25} darkness={0.7} />
        <Noise opacity={0.04} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}
```

Três coisas fazem o neon funcionar:

- O material tem **`emissive`** com intensidade 5. A cor passa de 1, e é isso que o `luminanceThreshold={1}` procura.
- O `mipmapBlur` faz o brilho largo e macio.
- A parede tem uma cor comum, abaixo de 1. Ela recebe luz e **não brilha**.

Se a cena inteira ficou embaçada, o limite está baixo demais. O raciocínio completo está em [Bloom](/conceitos/bloom).

## Por que ToneMapping é uma tag

No Canvas comum, o Three.js comprime as cores fortes na hora de mandar para a tela. Com efeitos, a imagem vai primeiro para uma textura, e essa etapa não acontece. Sem ela, o claro estoura e as cores saem diferentes do que você tinha.

A tag `<ToneMapping>` devolve a etapa, e ela vai no **fim**: o bloom precisa ver os valores antes de serem comprimidos.

## Os mais usados

| Efeito | Para que serve | Peso |
| --- | --- | --- |
| `Bloom` | Brilho em volta do que emite luz | Médio |
| `Vignette` | Escurece os cantos | Quase nada |
| `Noise` | Grão de filme | Quase nada |
| `HueSaturation`, `BrightnessContrast` | Ajuste de cor | Quase nada |
| `LUT` | Paleta pronta, vinda de um programa de foto | Quase nada |
| `SMAA` | Suaviza serrilhado | Baixo |
| `DepthOfField` | Desfoca o que está longe do foco | Alto |
| `Outline` | Contorno no objeto escolhido | Médio |
| `N8AO` | Sombra nos cantinhos | Alto |

Os de peso "quase nada" são **juntados** em um shader só. Ter quatro deles custa quase o mesmo que ter um. Os outros precisam ler a imagem muitas vezes, e não entram nessa conta.

## Contornar o que foi escolhido

O `Outline` precisa saber quais objetos contornar. O pacote traz um par de tags para isso:

```tsx Contorno.jsx
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Outline, Select, Selection } from "@react-three/postprocessing";

function Peca({ x, cor }) {
  const [emCima, setEmCima] = useState(false);
  return (
    <Select enabled={emCima}>
      <mesh position-x={x} onPointerOver={() => setEmCima(true)} onPointerOut={() => setEmCima(false)}>
        <sphereGeometry args={[0.7, 32, 16]} />
        <meshStandardMaterial color={cor} />
      </mesh>
    </Select>
  );
}

createRoot(document.getElementById("root")).render(
  <Canvas>
    <color attach="background" args={["#2a3042"]} />
    <hemisphereLight args={["white", "gray", 3]} />
    <Selection>
      <EffectComposer autoClear={false}>
        <Outline blur edgeStrength={8} visibleEdgeColor="white" />
      </EffectComposer>
      <Peca x={-1} cor="tomato" />
      <Peca x={1} cor="seagreen" />
    </Selection>
  </Canvas>,
);
```

Passe o mouse, e a peça ganha a borda. O `<Selection>` abraça tudo, e cada `<Select>` diz se a sua parte está marcada.

## Desligar no aparelho fraco

Efeito é a primeira coisa a cortar. Como tudo é componente, basta um `if`:

```tsx no Vite
{aparelhoForte && (
  <EffectComposer>
    <Bloom mipmapBlur luminanceThreshold={1} />
  </EffectComposer>
)}
```

> [!nao] Serrilhado depois de ligar os efeitos
>
> O `antialias` do Canvas não vale para a textura intermediária. O `EffectComposer` tem o próprio, no `multisampling`, que já vem em 8. Se alguém pôs `multisampling={0}` para ganhar desempenho, acrescente o `<SMAA />`.

> [!atencao] Dois pacotes com nomes parecidos
>
> Os passes de `three/addons/postprocessing` **não servem** aqui, nem os daqui servem lá. Antes de copiar um exemplo, olhe a linha do `import`.
