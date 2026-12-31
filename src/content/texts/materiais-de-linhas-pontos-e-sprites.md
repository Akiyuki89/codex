> [!definicao]
>
> Linhas, pontos e sprites não têm triângulos seus, e cada um tem o seu material: **`LineBasicMaterial`**, **`PointsMaterial`** e **`SpriteMaterial`**. Nenhum deles calcula luz.

> [!analogia] Barbante, confete e cartaz
>
> O barbante liga dois pregos. O confete é só um pingo de cor. O cartaz do vendedor **vira para você** de qualquer lugar da rua. Nenhum deles é um objeto com volume, e nenhum precisa de sombra.

```animacao
barbante-confete-e-cartaz-threejs
```

## Os quatro em uma cena

```js cena.js
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { cena } from "./palco.js";

const onda = Array.from({ length: 60 }, (_, i) =>
  new THREE.Vector3(i / 15 - 2, Math.sin(i / 6) * 0.3, 0));

// 1. linha comum
const fina = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(onda),
  new THREE.LineBasicMaterial({ color: "white" }),
);
fina.position.y = 1.2;

// 2. linha tracejada
const tracejada = new THREE.Line(
  fina.geometry,
  new THREE.LineDashedMaterial({ color: "gold", dashSize: 0.12, gapSize: 0.08 }),
);
tracejada.computeLineDistances(); // sem isto, sai contínua
tracejada.position.y = 0.5;

// 3. linha grossa
const grossa = new Line2(
  new LineGeometry().setPositions(onda.flatMap((p) => p.toArray())),
  new LineMaterial({ color: "tomato", linewidth: 8 }), // em pixels
);
grossa.position.y = -0.2;

// 4. pontos
const pontos = new THREE.Points(
  fina.geometry,
  new THREE.PointsMaterial({ color: "deepskyblue", size: 0.08 }), // em unidades
);
pontos.position.y = -0.9;

cena.add(fina, tracejada, grossa, pontos);
```

De cima para baixo: um fio branco, um tracejado dourado, uma fita vermelha grossa e uma fila de quadradinhos azuis.

## A linha que não engrossa

`LineBasicMaterial` aceita `linewidth: 10`, e a linha continua com 1 pixel. O WebGL deixa cada sistema decidir a maior espessura, e quase todos decidiram 1.

O `Line2` resolve desenhando cada pedaço como uma **faixa de triângulos**. Ele traz opções próprias:

| Opção | O que faz |
| --- | --- |
| `linewidth` | Espessura em pixels |
| `worldUnits: true` | A espessura passa a ser em unidades: de longe, afina |
| `dashed: true` | Tracejado, com `dashSize` e `gapSize` |
| `vertexColors: true` | Uma cor por ponto, com `setColors` na geometria |

Os pontos entram por `setPositions`, uma lista corrida de números, e não por `setFromPoints`. Há ainda o `LineSegments2`, para pedaços soltos.

## O tracejado

O material precisa saber **a quantos passos** do começo cada ponto está, para decidir se ali é traço ou espaço. Essa conta é o `computeLineDistances()`:

```js distancias.js
import * as THREE from "three";

const linha = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(3, 0, 0), new THREE.Vector3(3, 4, 0),
  ]),
  new THREE.LineDashedMaterial(),
);
console.log("antes: ", linha.geometry.attributes.lineDistance);
linha.computeLineDistances();
console.log("depois:", [...linha.geometry.attributes.lineDistance.array]);
```

```bash
node distancias.js
```

```text saída
antes:  undefined
depois: [ 0, 3, 7 ]
```

Mudou os pontos, chame de novo.

## Pontos

O `size` está em unidades do mundo, e o ponto distante fica menor. Com `sizeAttenuation: false`, o tamanho passa a ser em pixels e não muda com a distância. É a escolha para estrelas.

Todo ponto é um **quadrado**. Para fazer uma bolinha ou um floco, dê uma imagem redonda em `map`, com `transparent: true` e `depthWrite: false`. Sem o último, o canto invisível de um ponto recorta o vizinho.

## Sprites

```js sprite.js
import * as THREE from "three";
import { cena } from "./palco.js";

const tela = document.createElement("canvas");
tela.width = 256;
tela.height = 128;
const ctx = tela.getContext("2d");
ctx.fillStyle = "#0f766e";
ctx.roundRect(4, 4, 248, 120, 24);
ctx.fill();
ctx.fillStyle = "white";
ctx.font = "bold 56px sans-serif";
ctx.textAlign = "center";
ctx.fillText("R$ 9,90", 128, 84);

const imagem = new THREE.CanvasTexture(tela);
imagem.colorSpace = THREE.SRGBColorSpace;

const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ map: imagem }));
etiqueta.scale.set(1, 0.5, 1); // a mesma proporção da imagem
etiqueta.position.y = 1;

const produto = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "burlywood" }),
);
cena.add(produto, etiqueta);
```

Aparece uma caixa com uma etiqueta de preço em cima. Gire a cena: a etiqueta continua de frente. O tamanho dela vem do `scale`, porque o sprite não tem geometria para medir.

Para que a etiqueta apareça **por cima** de tudo, use `depthTest: false`. Para manter o tamanho na tela, `sizeAttenuation: false`.

> [!nao] Milhares de sprites
>
> Cada `Sprite` é um pedido de desenho. Cem etiquetas vão bem; dez mil flocos, não. Para muitos, use `Points`, que desenha todos em um pedido só.

> [!atencao] Linha não recebe luz nem sombra
>
> Se você precisa de um cabo que brilhe e faça sombra, use [`TubeGeometry`](/conceitos/curvas-e-tubegeometry), que é uma malha de verdade.
