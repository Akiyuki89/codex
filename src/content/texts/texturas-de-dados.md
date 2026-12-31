> [!definicao]
>
> **`DataTexture`** é uma textura feita de uma **lista de números** que você mesmo escreve. Não há arquivo, nem canvas: só um array, a largura e a altura.

> [!analogia] O gráfico de ponto cruz
>
> A bordadeira segue um papel quadriculado. Cada quadradinho tem um número, e cada número é uma cor de linha. A flor não está no papel: ela **aparece** quando alguém borda os números. A placa de vídeo borda a sua lista.

```animacao
grafico-de-ponto-cruz-threejs
```

## Um tabuleiro de números

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const lado = 8;
const dados = new Uint8Array(lado * lado * 4); // 4 números por quadradinho

for (let y = 0; y < lado; y++) {
  for (let x = 0; x < lado; x++) {
    const i = (y * lado + x) * 4;
    const claro = (x + y) % 2 === 0;
    dados[i] = claro ? 240 : 40;                  // vermelho
    dados[i + 1] = Math.round((x / 7) * 255);     // verde cresce para a direita
    dados[i + 2] = Math.round((y / 7) * 255);     // azul cresce para cima
    dados[i + 3] = 255;                           // opaco
  }
}

const imagem = new THREE.DataTexture(dados, lado, lado);
imagem.colorSpace = THREE.SRGBColorSpace;
imagem.needsUpdate = true; // obrigatório: sem isto, fica preta

const quadro = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, 2.4),
  new THREE.MeshBasicMaterial({ map: imagem }),
);
cena.add(quadro);
```

Aparece um xadrez de 8 por 8 em que as cores mudam aos poucos. Os quadrados são nítidos porque a `DataTexture` nasce com `NearestFilter`.

## A conta do índice

A lista é uma fila só. Para achar o ponto (x, y), pule as linhas de baixo, ande na linha e multiplique por quatro:

```js indice.js
const lado = 8;
const indice = (x, y) => (y * lado + x) * 4;

console.log("ponto (0, 0):", indice(0, 0));
console.log("ponto (1, 0):", indice(1, 0));
console.log("ponto (0, 1):", indice(0, 1));
console.log("ponto (7, 7):", indice(7, 7), "| tamanho da lista:", lado * lado * 4);
```

```bash
node indice.js
```

```text saída
ponto (0, 0): 0
ponto (1, 0): 4
ponto (0, 1): 32
ponto (7, 7): 252 | tamanho da lista: 256
```

A linha 0 fica **embaixo**, ao contrário do canvas. Se o seu desenho saiu de cabeça para baixo, é isto.

## Formatos menores ou mais precisos

Nem sempre quatro números de 0 a 255 servem:

| Preciso de | Formato e tipo |
| --- | --- |
| Uma imagem colorida | `RGBAFormat` e `UnsignedByteType` (o padrão) |
| Um número por ponto, como uma altura | `RedFormat` |
| Números quebrados ou negativos | `FloatType`, com `Float32Array` |
| Quebrados com metade da memória | `HalfFloatType` |

```js trecho
const alturas = new Float32Array(64 * 64); // um número por ponto
const mapa = new THREE.DataTexture(alturas, 64, 64, THREE.RedFormat, THREE.FloatType);
mapa.needsUpdate = true;
```

Não existe mais o formato de três números, o antigo `RGBFormat`. Use quatro e deixe o último em 255.

## Para que serve no dia a dia

- **Degraus do desenho animado**: três a cinco pixels no `gradientMap`, como em [Toon](/conceitos/toon-normal-e-matcap).
- **Mapa de calor**: a temperatura de cada ponto de uma sala vira cor.
- **Terreno**: a lista de alturas entra no `displacementMap`.
- **Dados para um shader**: a posição de cem mil partículas cabe em uma textura, três números por ponto. É a base das partículas calculadas na placa.

Há duas primas. A `Data3DTexture` empilha camadas em um **bloco**, como uma tomografia. A `DataArrayTexture` guarda várias imagens do mesmo tamanho, escolhidas por número.

## Mudar com o tempo

Altere os números e marque `needsUpdate`. A lista inteira é enviada outra vez:

```js trecho
aCadaQuadro((segundos) => {
  for (let i = 0; i < dados.length; i += 4) {
    dados[i] = Math.sin(segundos * 3 + i) * 127 + 128;
  }
  imagem.needsUpdate = true;
});
```

Com 64 por 64, isso é leve. Com 2048 por 2048, são 16 MB por quadro, e a conta deve ir para a placa.

> [!nao] A textura sai preta ou torta
>
> Preta: faltou o primeiro `needsUpdate`. Torta, com listras: o tamanho da lista não bate com largura × altura × 4. Confira a multiplicação antes de culpar o Three.js.

> [!atencao] Canvas ou dados?
>
> Se você pensa em formas, como círculo e letra, use o canvas. Se pensa em **contas**, um valor calculado para cada ponto, use a lista. A lista é mais direta e não passa pela conversão de cores do canvas.
