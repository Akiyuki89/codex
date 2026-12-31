> [!definicao]
>
> **KTX2** é um tipo de arquivo de textura que a placa de vídeo lê **sem descomprimir**. A imagem continua compacta na memória, e cada pedaço é aberto só na hora de pintar.

> [!analogia] A mala a vácuo
>
> Uma mala comum chega ao hotel pequena, mas você precisa **tirar tudo** para usar, e o quarto lota. O saco a vácuo é diferente: cada blusa fica no seu saquinho achatado, e você abre só a que vai vestir. O quarto continua vazio.

```animacao
mala-a-vacuo-threejs
```

## O tamanho que ninguém vê

```js comparar.js
import { statSync } from "node:fs";

const kb = (arquivo) => Math.round(statSync(`public/tijolo/${arquivo}`).size / 1024);
const naPlaca = (bitsPorPixel) => Math.round((1024 * 1024 * bitsPorPixel * 4) / 3 / 8 / 1024);

console.log("arquivo        | baixar  | na placa");
console.log("cor.jpg        |", kb("cor.jpg"), "KB  |", naPlaca(32), "KB");
console.log("cor-etc1s.ktx2 |", kb("cor-etc1s.ktx2"), "KB  |", naPlaca(4), "KB, em formato de 4 bits");
console.log("cor-uastc.ktx2 |", kb("cor-uastc.ktx2"), "KB |", naPlaca(8), "KB, em formato de 8 bits");
```

```bash
node comparar.js
```

```text saída
arquivo        | baixar  | na placa
cor.jpg        | 748 KB  | 5461 KB
cor-etc1s.ktx2 | 217 KB  | 683 KB, em formato de 4 bits
cor-uastc.ktx2 | 1328 KB | 1365 KB, em formato de 8 bits
```

É a mesma foto de 1024 por 1024. O JPG ocupa **5 MB** na placa, não importa o quanto seja leve para baixar. O primeiro KTX2 é menor nas duas pontas. O segundo é maior para baixar e ocupa um quarto na placa.

O ganho em bits depende do aparelho, porque cada um aceita um formato. Alguns só têm a versão de 8 bits.

## Carregar

```js cena.js
import * as THREE from "three";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { cena, renderer } from "./palco.js";

const carregador = new KTX2Loader()
  .setTranscoderPath("/basis/")  // onde está o conversor
  .detectSupport(renderer);      // que formatos esta placa aceita

const imagem = await carregador.loadAsync("/tijolo/cor-etc1s.ktx2");
console.log("comprimida na placa?", imagem.isCompressedTexture === true);
console.log("cópias menores no arquivo:", imagem.mipmaps.length);

cena.add(new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({ map: imagem }),
));
```

O console mostra:

```text saída
comprimida na placa? true
cópias menores no arquivo: 11
```

Aparece a caixa de tijolos, igual à do JPG.

O **conversor** é um par de arquivos que vem com o Three.js. Copie a pasta `node_modules/three/examples/jsm/libs/basis/` para `public/basis/`. Ele transforma o KTX2 no formato da placa de quem está visitando: um no iPhone, outro no Windows, outro no Android.

O espaço de cor vem gravado no arquivo, e os mipmaps também. Não é preciso marcar nada.

## Os dois sabores

| | ETC1S | UASTC |
| --- | --- | --- |
| Arquivo | Muito pequeno | Maior que o JPG |
| Qualidade | Boa, com blocos em degradês | Alta |
| Use em | Cor, aspereza, oclusão | Normais e a peça de destaque |

O mapa de normais sofre com o ETC1S: a luz mostra degraus. Se só uma textura da cena vai em UASTC, que seja ele.

## Criar os arquivos

A ferramenta oficial é o programa `ktx`, da Khronos. Este é o comando da documentação dela, que não rodamos aqui:

```bash
ktx create --format R8G8B8_SRGB --encode basis-lz --generate-mipmap cor.png cor.ktx2
```

Os arquivos desta página foram feitos em Node, com o pacote `ktx2-encoder`:

```js trecho
const ktx2 = await encodeToKTX2(bytesDaImagem, {
  isUASTC: false,        // false é o ETC1S
  generateMipmap: true,
  isYFlip: true,         // o Three.js não vira este tipo de arquivo
  imageDecoder,          // função que abre o JPG
});
```

Para um modelo inteiro, o [glTF Transform](/conceitos/gltf-transform) converte todas as texturas de uma vez.

> [!nao] A imagem aparece de cabeça para baixo
>
> Texturas comprimidas não podem ser viradas ao carregar, e o `flipY` é ignorado. Vire na hora de criar o arquivo. Em modelos glTF não há problema, porque a UV deles já conta com isso.

> [!atencao] Vale a pena?
>
> Com três texturas de 1K, não: o conversor pesa mais que a economia. Com vinte texturas de 2K, a diferença é entre abrir e **fechar sozinho** no celular. Some a memória antes de decidir.
