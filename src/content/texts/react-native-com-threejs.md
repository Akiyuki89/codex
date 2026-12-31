> [!definicao]
>
> Um aplicativo **React Native** não tem navegador, nem elemento `canvas`. O pacote **`expo-gl`** abre uma área na tela onde o WebGL funciona, e o React Three Fiber tem uma entrada própria para ela, `@react-three/fiber/native`. A cena que você escreveu para a web roda ali **quase** sem mudança.

> [!analogia] O circo que troca de cidade
>
> O número do trapezista é igual em toda cidade. O que muda é o terreno: aqui o chão é duro, ali falta energia, acolá a entrada é estreita. O circo tem uma equipe só para montar a lona. No aplicativo, a cena é o **número**, e o `expo-gl` com o Metro são a lona.

```animacao
circo-na-estrada-threejs
```

## O que foi executado aqui

O componente abaixo foi executado na web, no laboratório deste artigo. A parte do aplicativo vem da documentação do React Three Fiber e do Expo, e **não** foi rodada em um celular.

## A parte que serve aos dois

Este arquivo só usa tags do Three.js e o `useFrame`. Ele não sabe se está no navegador ou em um aplicativo:

```tsx Moeda.jsx
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";

export function Moeda() {
  const grupo = useRef();
  const [rapida, setRapida] = useState(false);

  useFrame((_, delta) => {
    grupo.current.rotation.y += delta * (rapida ? 8 : 1.2);
  });

  return (
    <group ref={grupo} rotation-y={0.5} onClick={() => setRapida(!rapida)}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[1, 1, 0.16, 64]} />
        <meshStandardMaterial color="gold" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh>
        <torusGeometry args={[1, 0.09, 12, 64]} />
        <meshStandardMaterial color="#d99a1c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.55, 0.55, 0.22, 5]} />
        <meshStandardMaterial color="#fff1b8" roughness={0.5} />
      </mesh>
    </group>
  );
}
```

Na web, ela entra em um Canvas comum:

```tsx App.jsx
import { Canvas } from "@react-three/fiber";
import { Moeda } from "./Moeda.jsx";

export default function App() {
  return (
    <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
      <color attach="background" args={["#1a1d29"]} />
      <hemisphereLight args={["white", "gray", 2]} />
      <directionalLight position={[2, 3, 5]} intensity={4} />
      <Moeda />
    </Canvas>
  );
}
```

## A parte do aplicativo

```bash no terminal
npx create-expo-app@latest meu-app
cd meu-app
npx expo install expo-gl expo-asset expo-file-system
npm install three @react-three/fiber @react-three/drei
```

A tela troca o endereço do import, e o Canvas vai dentro de uma `View`:

```tsx App.tsx
import { View } from "react-native";
import { Canvas } from "@react-three/fiber/native";
import { Moeda } from "./Moeda";

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
        <hemisphereLight args={["white", "gray", 2]} />
        <directionalLight position={[2, 3, 5]} intensity={4} />
        <Moeda />
      </Canvas>
    </View>
  );
}
```

O `onClick` responde ao **toque**. O `flex: 1` faz o papel da altura: sem ele, a área some, como na web.

O número da versão manda aqui também. O React Three Fiber 9 pede React 19, e o React vem amarrado à versão do Expo. Use o `npx expo install`, que escolhe as versões que combinam.

## Carregar um modelo

O **Metro**, que junta os arquivos do aplicativo, não conhece `.glb`. Ele precisa ser avisado:

```js metro.config.js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push("glb", "gltf");
module.exports = config;
```

Depois, o modelo é importado como arquivo, e o `useGLTF` vem da entrada nativa do drei:

```tsx no celular
import { useGLTF } from "@react-three/drei/native";
import arquivo from "./assets/moeda.glb";

const { scene } = useGLTF(arquivo);
```

## O que muda em relação à web

| Assunto | No aplicativo |
| --- | --- |
| HTML por cima | Não há. Use `View` e `Text` do React Native, fora do Canvas |
| `Html` do drei | Não funciona |
| `OrbitControls` do drei | Feito para mouse. Há pacotes próprios para o toque |
| Texturas KTX2, Draco | Nem sempre: dependem do que o `expo-gl` aceita |
| Simulador do iPhone | A documentação avisa que ele falha. Use um aparelho |
| WebGPU | Pacote separado, o `react-native-webgpu` |

## Antes de escolher este caminho

```ramos
Como mostrar 3D no aplicativo?
Um produto para girar -> WebView com model-viewer
Cena que conversa com as telas do app -> React Three Fiber com expo-gl
Jogo grande -> motor de jogos, como Unity ou Godot
Realidade aumentada -> recursos do próprio sistema
```

A `WebView` abre uma página dentro do aplicativo. Ela é pouco elegante, e resolve em uma tarde o que o caminho nativo leva uma semana.

> [!nao] A tela fica preta só no celular
>
> Confira nesta ordem: a `View` tem `flex: 1`? Há luz? O modelo entrou no `assetExts`, e o Metro foi reiniciado com `npx expo start --clear`? Uma textura grande demais também some sem aviso em aparelho antigo.

> [!atencao] Bateria e calor
>
> O aplicativo fica aberto por mais tempo que uma página. Use `frameloop="demand"` sempre que a cena puder ficar parada, e desmonte o Canvas quando a pessoa troca de tela.
