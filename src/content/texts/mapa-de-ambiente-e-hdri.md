> [!definicao]
>
> Um **mapa de ambiente** é uma imagem que envolve a cena, usada como luz e como reflexo. O **HDRI** é o melhor tipo: uma foto em 360 graus em que o sol é **milhares de vezes** mais claro que a parede, como no mundo.

> [!analogia] A bola de Natal na sala
>
> Olhe para a bola prateada: a sala inteira está nela, com a janela, o lustre e você. Agora vire a sala do avesso. O HDRI é a sala guardada em uma bola, e o seu objeto fica **no meio**, recebendo a luz de cada canto.

```animacao
bola-de-natal-na-sala-threejs
```

## Antes e depois

```js cena.js
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { cena, sol, renderer } from "./palco.js";

const ceu = await new HDRLoader().loadAsync("/por-do-sol.hdr");
ceu.mapping = THREE.EquirectangularReflectionMapping; // é uma foto em 360 graus

cena.environment = ceu; // luz e reflexo para todos
sol.intensity = 0;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const receitas = [
  { color: "white", metalness: 1, roughness: 0 },
  { color: "gold", metalness: 1, roughness: 0.3 },
  { color: "white", metalness: 0, roughness: 0.6 },
];
receitas.forEach((receita, i) => {
  const bola = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 64, 32),
    new THREE.MeshStandardMaterial(receita),
  );
  bola.position.x = (i - 1) * 1.5;
  cena.add(bola);
});
```

Nenhuma luz direcional está acesa. A primeira bola mostra uma praça ao entardecer, com o céu em cima e o calçamento embaixo. A segunda mostra a mesma praça, borrada e dourada. A branca sai macia, sem um lado preto.

O arquivo é o "Venice Sunset", do Poly Haven, em CC0. Salve em `public/` com o nome que quiser.

Exemplos antigos usam `RGBELoader`. É o mesmo carregador, com o nome trocado na r180.

## Por que HDR, e não um JPG

```js forca.js
const jpg = { parede: 200, ceu: 255, sol: 255 };         // 255 é o teto
const hdr = { parede: 0.6, ceu: 1.5, sol: 5000 };        // sem teto

console.log("no JPG, o sol é", (jpg.sol / jpg.parede).toFixed(1), "vezes a parede");
console.log("no HDR, o sol é", Math.round(hdr.sol / hdr.parede), "vezes a parede");
```

```bash
node forca.js
```

```text saída
no JPG, o sol é 1.3 vezes a parede
no HDR, o sol é 8333 vezes a parede
```

Os valores são ilustrativos. No JPG, o sol e uma folha de papel são o mesmo branco. A cena iluminada por ele fica **lavada**, sem direção. Um JPG ainda serve para reflexo.

## Sem baixar nada

O `RoomEnvironment` é uma sala com painéis de luz, montada por código:

```js trecho
const gerador = new THREE.PMREMGenerator(renderer);
cena.environment = gerador.fromScene(new RoomEnvironment()).texture;
```

O `PMREMGenerator` prepara versões cada vez mais borradas da imagem, uma para cada aspereza. Com um HDRI, o Three.js faz isso sozinho na primeira vez.

## Os botões

| Propriedade | O que faz |
| --- | --- |
| `cena.environmentIntensity` | Força da luz do mapa |
| `cena.environmentRotation.y` | Gira o ambiente, para o sol vir de outro lado |
| `material.envMap` | Um mapa só para aquele material |
| `material.envMapIntensity` | Força **desse** mapa próprio |

O mapa ilumina, mas **não aparece** no fundo. Para mostrá-lo, veja [fundo da cena](/conceitos/fundo-da-cena).

## O que ele não faz

- **Sombra.** O objeto parece flutuar. Junte uma `DirectionalLight` na mesma direção do sol da foto, com sombra ligada.
- **Reflexo do vizinho.** Uma bola não reflete a outra, só a foto. Para isso há a [câmera cúbica](/conceitos/reflexos-no-threejs).
- **Materiais sem PBR.** O `MeshLambertMaterial` e o `MeshPhongMaterial` não usam `cena.environment`.

> [!nao] Baixar o HDRI em 8K
>
> São uns 100 MB para iluminar uma bola. A luz é uma média de áreas grandes, e 1K dá o mesmo resultado. Só o fundo visível pede mais, e para ele há jeitos mais leves.

> [!atencao] Peso menor
>
> O formato Ultra HDR é um JPG comum com um segundo mapa de brilho escondido. Ele pesa uma fração do `.hdr` e é lido pelo `UltraHDRLoader`. O Poly Haven e outras fontes têm conversores gratuitos.
