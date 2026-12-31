> [!definicao]
>
> **UV** são as coordenadas que ligam cada ponto da forma a um lugar da **imagem**. `u` vai da esquerda para a direita e `v`, de baixo para cima, os dois de 0 a 1.

> [!analogia] O molde da camisa
>
> Uma camisa é tecido plano, cortado por um molde e costurado em volta do corpo. O molde diz que pedaço do pano vai em cada parte. A UV é o **molde ao contrário**: para cada canto da forma, ela diz de que lugar do pano ele saiu.

```animacao
molde-da-camisa-threejs
```

## Uma régua para enxergar

Para entender UV, use uma imagem que mostre onde está cada pedaço. Dá para pintar uma em um canvas, sem arquivo:

```js regua.js
import * as THREE from "three";

export function regua() {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 256;
  const ctx = tela.getContext("2d");
  const cores = ["tomato", "gold", "mediumseagreen", "dodgerblue"];
  ["A", "B", "C", "D"].forEach((letra, i) => {
    const x = (i % 2) * 128;
    const y = Math.floor(i / 2) * 128;
    ctx.fillStyle = cores[i];
    ctx.fillRect(x, y, 128, 128);
    ctx.fillStyle = "black";
    ctx.font = "bold 90px sans-serif";
    ctx.fillText(letra, x + 32, y + 96);
  });
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}
```

A imagem tem quatro quadros: A e B em cima, C e D embaixo. Agora vista as formas:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";
import { regua } from "./regua.js";

const tinta = new THREE.MeshBasicMaterial({ map: regua() });

const caixa = new THREE.Mesh(new THREE.BoxGeometry(), tinta);
const bola = new THREE.Mesh(new THREE.SphereGeometry(0.7), tinta);

const pedaco = new THREE.PlaneGeometry(1, 1);
const uv = pedaco.attributes.uv;
for (let i = 0; i < uv.count; i++) {
  uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5 + 0.5); // só o quadro A
}
const recorte = new THREE.Mesh(pedaco, tinta);

caixa.position.x = -1.9;
recorte.position.x = 1.7;
cena.add(caixa, bola, recorte);
```

A caixa mostra a imagem inteira em **cada** face. Na bola, a imagem dá a volta toda, e as letras se espremem nos polos. O quadrado da direita mostra só o A, usando a mesma textura.

## Os números de um plano

```js numeros.js
import * as THREE from "three";

const { position, uv } = new THREE.PlaneGeometry(2, 2).attributes;
for (let i = 0; i < position.count; i++) {
  console.log(`ponto ${i}: x ${position.getX(i)}, y ${position.getY(i)}  ->  u ${uv.getX(i)}, v ${uv.getY(i)}`);
}
```

```bash
node numeros.js
```

```text saída
ponto 0: x -1, y 1  ->  u 0, v 1
ponto 1: x 1, y 1  ->  u 1, v 1
ponto 2: x -1, y -1  ->  u 0, v 0
ponto 3: x 1, y -1  ->  u 1, v 0
```

O tamanho do plano não entra na UV. Um plano de 2 por 2 e um de 100 por 100 têm os mesmos quatro pares, e a imagem estica para caber.

É por isso que uma foto quadrada fica **esticada** em uma parede comprida: faça o plano com a mesma proporção da imagem, ou repita a textura.

## Escrever a UV à mão

Uma forma nova precisa das suas:

```js trecho
forma.setAttribute("uv", new THREE.Float32BufferAttribute([
  0, 0, // ponto 0: canto de baixo, à esquerda
  1, 0, // ponto 1
  0, 1, // ponto 2
  1, 1, // ponto 3
], 2)); // dois números por ponto
```

Sem o atributo, todo ponto lê o canto (0, 0) da imagem, e a peça sai com **uma cor só**.

Um caso comum é o `ShapeGeometry`, que usa a posição como UV. Em um desenho de 5 unidades de largura, a UV vai de 0 a 5, e a imagem aparece no cantinho ou se repete. Divida pela largura para trazer tudo para a faixa de 0 a 1.

## Costura

Na bola, a imagem dá a volta e encontra o próprio começo. O mesmo lugar do espaço precisa de `u` igual a 0 e de `u` igual a 1. Um ponto só tem uma UV, então ele é **escrito duas vezes**. Essa linha se chama costura, e é um dos motivos para haver pontos repetidos, como na [caixa](/conceitos/faces-e-indices).

Formas complicadas, como um rosto, são abertas em um programa como o Blender. O modelo já chega com a UV pronta.

> [!nao] A imagem aparece de cabeça para baixo
>
> A UV conta de baixo para cima, e as imagens contam de cima para baixo. O Three.js vira a imagem ao carregar (`flipY` é `true`). Modelos glTF já vêm preparados e pedem `flipY = false` na textura que **você** trocar neles.

> [!atencao] Uma imagem, muitas peças
>
> Com UV, cinquenta objetos podem usar pedaços diferentes de **uma** imagem grande, com um só material. Isso se chama atlas, e reduz os pedidos de desenho.
