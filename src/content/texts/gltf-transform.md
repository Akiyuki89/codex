> [!definicao]
>
> O **glTF Transform** é uma ferramenta de linha de comando, e também uma biblioteca, que lê um modelo glTF, faz mudanças e grava outro. Ela não modela: ela **limpa, junta e comprime**.

> [!analogia] O lava-rápido
>
> O carro entra sujo de um lado e passa por **estações**: água, espuma, escova, secador. Você escolhe o programa completo ou só a água. Quem tem um adesivo colado à mão avisa antes, porque a escova não sabe que aquilo era importante.

```animacao
lava-rapido-threejs
```

## O programa completo

```bash
npx @gltf-transform/cli optimize public/abacate.glb public/abacate-leve.glb --texture-compress webp --texture-size 1024
```

```text saída
✔ dedup
✔ instance
✔ palette
✔ flatten
✔ join
✔ weld
✔ simplify
✔ resample
✔ prune
✔ sparse
✔ textureCompress
✔ meshopt
abacate.glb (8.11 MB) → abacate-leve.glb (59.51 KB)
```

Um arquivo mais de cem vezes menor. Quase tudo veio das texturas: de 2048 para 1024 pixels, e de PNG para WebP.

## O que mudou na tela

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { cena, camera, controles } from "./palco.js";

const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // o optimize usa Meshopt
const arquivos = ["/abacate.glb", "/abacate-leve.glb"];

for (const [i, arquivo] of arquivos.entries()) {
  const { scene } = await carregador.loadAsync(arquivo);
  const grupo = new THREE.Group().add(scene);
  grupo.scale.setScalar(40);
  grupo.position.x = (i - 0.5) * 2.4;
  cena.add(grupo);
}
camera.position.set(0, 1.6, 5);
controles.target.set(0, 1.2, 0);
```

O original está à esquerda. Nesta distância, é difícil dizer qual é qual. Aproxime a câmera até o tamanho em que o visitante vai ver, e julgue ali.

## As estações

| Comando | Faz |
| --- | --- |
| `prune` | Joga fora o que ninguém usa |
| `dedup` | Junta imagens e materiais repetidos |
| `weld` | Solda pontos iguais |
| `join` e `flatten` | Une peças do mesmo material em uma |
| `palette` | Troca muitos materiais lisos por um com uma imagem de cores |
| `resample` | Tira quadros de animação que não mudam nada |
| `simplify` | Tira [triângulos](/conceitos/simplificar-malhas) |
| `webp`, `avif`, `etc1s`, `uastc` | Comprimem as texturas |
| `draco`, `meshopt` | Comprimem a [forma](/conceitos/draco-e-meshopt) |

Cada um também funciona sozinho. Os dois comandos de [KTX2](/conceitos/ktx2), `etc1s` e `uastc`, pedem o programa da Khronos instalado à parte.

## Cuidado com o completo

O `optimize` **junta peças**. Menos peças são menos pedidos de desenho. Este teste usa um castelo com um muro e quatro torres, feito em [exportar a cena](/conceitos/exportar-cena-do-threejs):

```bash
npx @gltf-transform/cli optimize public/castelo.glb public/castelo-junto.glb
npx @gltf-transform/cli optimize public/castelo.glb public/castelo-pecas.glb --join false --flatten false
```

```js pecas.js
import { readFileSync } from "node:fs";

for (const nome of ["castelo", "castelo-junto", "castelo-pecas"]) {
  const arquivo = readFileSync(`public/${nome}.glb`);
  const gltf = JSON.parse(arquivo.toString("utf8", 20, 20 + arquivo.readUInt32LE(12)));
  console.log(nome.padEnd(14), `${(arquivo.length / 1024).toFixed(1)} kB`.padStart(8), "| peças na cena:", gltf.nodes.length);
}
```

```bash
node pecas.js
```

```text saída
castelo         44.3 kB | peças na cena: 10
castelo-junto    6.7 kB | peças na cena: 1
castelo-pecas    5.9 kB | peças na cena: 14
```

No segundo, o castelo virou **uma peça só**. Se o seu código levantava uma torre, ela não existe mais. Quando o código troca cor, esconde peça ou abre porta, desligue a união. Quando o modelo é só cenário, deixe ligada. Peças animadas, como as do robô, ele mantém separadas por conta própria.

## Muitos arquivos

A mesma ferramenta é uma biblioteca. Um roteiro cuida da pasta inteira:

```js otimizar.js
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, textureCompress } from "@gltf-transform/functions";
import sharp from "sharp";

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const nome of ["abacate", "robo"]) {
  const documento = await io.read(`public/${nome}.glb`);
  await documento.transform(
    dedup(),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [512, 512] }),
  );
  const saida = await io.writeBinary(documento);
  console.log(nome, "->", Math.round(saida.byteLength / 1024), "kB");
}
```

```bash
node otimizar.js
```

```text saída
abacate -> 41 kB
robo -> 425 kB
```

> [!nao] Otimizar o já otimizado
>
> Cada passada arredonda de novo e recomprime imagens já comprimidas. A qualidade cai um pouco por vez. Guarde o **original**, e gere sempre a partir dele.

> [!atencao] Ponha no projeto
>
> Uma linha em `package.json`, como `"modelos": "node otimizar.js"`, faz a oficina parte da rotina. Quem trocar o modelo daqui a um ano não precisa lembrar das opções.
