> [!definicao]
>
> Uma **cola** de aparência: materiais, texturas, luzes e sombras, com números para começar. Todos os blocos rodaram no Three.js r188.

> [!analogia] Tabela de temperos
>
> "Peixe: limão, coentro, pouco sal." Ela não cozinha por você. Dá um **ponto de partida** que raramente erra, e o ajuste é no prato.

## Qual material

| Material | Reage à luz | Use para |
| --- | --- | --- |
| `MeshBasicMaterial` | Não | Interface, cor exata, luz já pintada |
| `MeshLambertMaterial` | Sim, sem brilho | Muita coisa fosca, aparelho fraco |
| `MeshPhongMaterial` | Sim, com brilho antigo | Visual retrô |
| `MeshStandardMaterial` | Sim, com metal e rugosidade | O padrão |
| `MeshPhysicalMaterial` | O anterior, e mais | Vidro, verniz, tecido |
| `MeshToonMaterial` | Em degraus | Desenho animado |
| `MeshMatcapMaterial` | Finge, com uma imagem | Escultura, prévia |
| `MeshNormalMaterial` | Não | Conferir a forma |
| `ShadowMaterial` | Só recebe sombra | Chão invisível |

## Receitas

```js cena.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { cena, camera, renderer, controles } from "./palco.js";

const gerador = new THREE.PMREMGenerator(renderer);
cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
cena.background = new THREE.Color("#d5dae3");

const receitas = {
  "plástico": new THREE.MeshStandardMaterial({ color: "tomato", roughness: 0.35, metalness: 0 }),
  borracha: new THREE.MeshStandardMaterial({ color: "#2b2d33", roughness: 0.95, metalness: 0 }),
  ouro: new THREE.MeshStandardMaterial({ color: "#ffd479", roughness: 0.2, metalness: 1 }),
  "aço escovado": new THREE.MeshPhysicalMaterial({ color: "#b8bcc4", roughness: 0.4, metalness: 1, anisotropy: 0.8 }),
  vidro: new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: 0.5, ior: 1.5, roughness: 0.03 }),
  "pintura de carro": new THREE.MeshPhysicalMaterial({ color: "#1d4fa8", metalness: 0.6, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.05 }),
  veludo: new THREE.MeshPhysicalMaterial({ color: "#7a1e3a", roughness: 0.9, sheen: 1, sheenRoughness: 0.4, sheenColor: "#ff9ab5" }),
  "bolha de sabão": new THREE.MeshPhysicalMaterial({ roughness: 0, transmission: 1, thickness: 0, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessMaximum: 250 }),
};

Object.values(receitas).forEach((material, i) => {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 32), material);
  bola.position.set((i % 4) - 1.5, i < 4 ? 0.55 : -0.55, 0);
  cena.add(bola);
});
camera.position.set(0, 0, 4.4);
controles.update();
```

## Mapas de textura

| Propriedade | O que a imagem diz | `colorSpace` |
| --- | --- | --- |
| `map` | A cor | `SRGBColorSpace` |
| `emissiveMap` | Onde acende | `SRGBColorSpace` |
| `normalMap` | Relevo fino | Nenhum |
| `roughnessMap` | Canal verde | Nenhum |
| `metalnessMap` | Canal azul | Nenhum |
| `aoMap` | Canal vermelho, os cantos | Nenhum |
| `displacementMap` | Empurra os vértices | Nenhum |
| `alphaMap` | Transparência | Nenhum |

```js trecho
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

const tela = document.createElement("canvas");            // no projeto: new TextureLoader().load("/tijolo.jpg")
const textura = new THREE.CanvasTexture(tela);
textura.colorSpace = THREE.SRGBColorSpace;                // só nas de cor
textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
textura.repeat.set(4, 4);
textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
cena.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ map: textura })));
```

## Transparência

| Caso | Ajuste |
| --- | --- |
| Folha, grade, cerca | `alphaTest: 0.5`, e nada de `transparent` |
| Fumaça, vidro comum | `transparent: true`, com `depthWrite: false` |
| Brilho, fogo | `blending: AdditiveBlending` |
| Vidro que distorce | `transmission`, no `MeshPhysicalMaterial` |
| Folha de papel, bandeira | `side: DoubleSide` |

## Luzes

| Luz | Ponto de partida | Faz sombra |
| --- | --- | --- |
| `cena.environment` | A base de tudo, 1 | Não |
| `AmbientLight` | 0,5 a 1 | Não |
| `HemisphereLight(céu, chão)` | 1 a 2 | Não |
| `DirectionalLight` | 3; é o sol | Sim |
| `SpotLight` | 50 a 200, a poucos metros | Sim |
| `PointLight` | 10 a 100, a poucos metros | Sim, seis vezes |
| `RectAreaLight` | 5; janela, painel | Não |

`PointLight` e `SpotLight` enfraquecem com o **quadrado** da distância. Afastou o dobro, precisa do quádruplo.

## Sombra

```js trecho
import * as THREE from "three";
import { cena, renderer, sol } from "./palco.js";

renderer.shadowMap.enabled = true;            // 1. o renderizador
sol.castShadow = true;                        // 2. a luz
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.normalBias = 0.03;

const bola = new THREE.Mesh(new THREE.SphereGeometry(0.6), new THREE.MeshStandardMaterial({ color: "gold" }));
const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: "#889" }));
chao.rotation.x = -Math.PI / 2;
chao.position.y = -0.6;
bola.castShadow = true;                       // 3. quem faz sombra
chao.receiveShadow = true;                    // 4. quem recebe
cena.add(bola, chao);
```

| Defeito | Ajuste |
| --- | --- |
| Listras na superfície | `normalBias` um pouco maior |
| Sombra descolada do pé | `bias` ou `normalBias` menor |
| Borda em degraus | Câmera da sombra mais justa; depois, `mapSize` |
| Cortada em linha reta | Câmera da sombra maior |

## Cor final

```js trecho
import * as THREE from "three";
import { renderer } from "./palco.js";

renderer.toneMapping = THREE.AgXToneMapping;   // ou ACESFilmic, Neutral
renderer.toneMappingExposure = 1.1;
```

O `NeutralToneMapping` muda menos a cor do produto. O `AgX` segura melhor as luzes fortes. O `ACESFilmic` tem mais contraste.

> [!nao] Metal preto
>
> Metal quase não tem cor própria: ele mostra o que está em volta. Sem `cena.environment`, não há o que mostrar. Ponha um ambiente antes de mexer nos números.
