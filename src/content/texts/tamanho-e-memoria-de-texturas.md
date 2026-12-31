> [!definicao]
>
> Para a placa de vídeo, uma imagem é uma grade de pixels **abertos**, com 4 bytes cada. O peso do JPG no disco não conta. O que conta é a largura vezes a altura.

> [!analogia] O suco em pó
>
> O envelope é fininho e cabe no bolso. Misturado, enche uma **jarra de um litro**. Quem calcula o espaço da geladeira pelo tamanho do envelope se dá mal. O JPG é o envelope, e a placa guarda a jarra.

```animacao
suco-em-po-threejs
```

## A conta

```js conta.js
const mb = (largura, altura, mipmaps = true) =>
  (largura * altura * 4 * (mipmaps ? 4 / 3 : 1)) / 1024 ** 2;

console.log("logo      512 x 512  ", mb(512, 512).toFixed(1), "MB");
console.log("piso     1024 x 1024 ", mb(1024, 1024).toFixed(1), "MB");
console.log("celular  4000 x 3000 ", mb(4000, 3000).toFixed(1), "MB");
console.log("céu      8192 x 4096 ", mb(8192, 4096).toFixed(1), "MB");
```

```bash
node conta.js
```

```text saída
logo      512 x 512   1.3 MB
piso     1024 x 1024  5.3 MB
celular  4000 x 3000  61.0 MB
céu      8192 x 4096  170.7 MB
```

A terceira linha é uma foto tirada com o telefone, sem reduzir. Dez delas passam de 600 MB. É assim que um site leve de baixar derruba a aba de um celular.

## Quanto a peça ocupa na tela

O tamanho certo vem da **tela**. Se a peça nunca passa de 500 pixels de largura, uma imagem de 1024 já sobra. De 4096, três quartos da largura são jogados fora.

| Uso | Lado sugerido |
| --- | --- |
| Peça pequena ou distante | 256 |
| Material que se repete | 1024 |
| Produto no centro da tela | 2048 |
| Céu em 360 graus | 2048 a 4096 de largura |

As placas têm um limite por textura, e o Three.js **reduz** a imagem que passa dele, com um aviso:

```js limite.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

cena.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial()));
const { maxTextureSize, maxTextures } = renderer.capabilities;
console.log("maior lado aceito:", maxTextureSize, "| texturas por material:", maxTextures);
```

O console desta máquina mostra:

```text saída
maior lado aceito: 8192 | texturas por material: 32
```

Há celulares em que o limite é 4096 de lado. Dezesseis texturas por material valem em quase todo lugar.

## Potência de dois

São os números 256, 512, 1024, 2048: cada um é o dobro do anterior. No WebGL 1, uma imagem fora dessa lista não podia se repetir nem ter mipmaps. No WebGL 2, que é o de hoje, **pode**.

Ainda assim, vale preferir:

- as cópias menores saem exatas, sempre a metade certa;
- os formatos comprimidos trabalham em blocos de 4 por 4, e o lado precisa ser múltiplo de 4;
- o atlas fica alinhado.

A imagem não precisa ser quadrada: 2048 por 512 serve.

## Montar um orçamento

Escolha um teto e divida. Para um site que abre em celular, **100 a 150 MB** de texturas é um alvo prudente. Não é um limite oficial: cada aparelho tem o seu, e nenhum informa.

```ramos
Passou do orçamento?
Peça pequena com imagem grande -> reduza a imagem
Vários mapas em cinza -> junte em um arquivo ARM
Muitas imagens grandes e necessárias -> converta para KTX2
Texturas de uma fase que acabou -> dispose
```

O que já está na placa aparece em `renderer.info.memory.textures`. Ele conta **quantas**, e não quanto pesam.

## Devolver a memória

O JavaScript limpa sozinho o que você deixou de usar. A placa, **não**:

```js trecho
material.map.dispose(); // tira a textura da placa
material.dispose();     // descartar o material não descarta a textura
```

Se a textura for usada de novo, o Three.js a reenvia. Descartar cedo demais custa um engasgo, e não um erro.

> [!nao] Reduzir o JPG pela qualidade
>
> Salvar com qualidade 40 deixa o arquivo menor e a memória da placa **igual**. Isso ajuda no download. Para a memória, mude a largura e a altura.

> [!atencao] O teste do aparelho velho
>
> Abra o site no celular mais antigo que você conseguir. Se a página recarrega sozinha ao entrar na cena, é memória. Corte as texturas pela metade do lado e teste de novo: a conta cai para um quarto.
