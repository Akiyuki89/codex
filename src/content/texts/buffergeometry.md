> [!definicao]
>
> **`BufferGeometry`** é a classe por trás de toda forma do Three.js. Ela guarda **atributos**: listas de números, uma para as posições, outra para as normais, outra para a imagem.

> [!analogia] O desenho de ligar os pontos
>
> A revista traz só pontos numerados. Lendo na ordem, você liga e o desenho aparece. A placa de vídeo faz igual: recebe uma lista de pontos, pega **de três em três** e pinta o triângulo entre eles.

```animacao
ligar-os-pontos-threejs
```

## Um triângulo do zero

```js triangulo.js
import * as THREE from "three";
import { cena } from "./palco.js";

const numeros = new Float32Array([
  -1, -0.7, 0, // ponto 0: x, y, z
   1, -0.7, 0, // ponto 1
   0,  1.0, 0, // ponto 2
]);

const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.BufferAttribute(numeros, 3));

cena.add(new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: "gold" })));
```

Aparece um triângulo dourado. O `3` no fim é o **tamanho do item**: diz que a lista deve ser lida de três em três números. `Float32Array` é uma lista de JavaScript em que todo número tem 4 bytes, o formato que a placa espera.

## O que há dentro de uma caixa

```js dentro.js
import * as THREE from "three";

const caixa = new THREE.BoxGeometry(2, 2, 2);

for (const [nome, lista] of Object.entries(caixa.attributes)) {
  console.log(nome.padEnd(9), "|", lista.count, "itens de", lista.itemSize, "números");
}

const ponto = new THREE.Vector3().fromBufferAttribute(caixa.attributes.position, 0);
console.log("primeiro ponto:", ponto.toArray());
console.log("números crus:  ", [...caixa.attributes.position.array.slice(0, 6)]);
```

```bash
node dentro.js
```

```text saída
position  | 24 itens de 3 números
normal    | 24 itens de 3 números
uv        | 24 itens de 2 números
primeiro ponto: [ 1, 1, 1 ]
números crus:   [ 1, 1, 1, 1, 1, -1 ]
```

| Atributo | Números por ponto | Para quê |
| --- | --- | --- |
| `position` | 3 | Onde o ponto está |
| [`normal`](/conceitos/normais-no-threejs) | 3 | Para onde a superfície aponta |
| [`uv`](/conceitos/uv-no-threejs) | 2 | Que pedaço da imagem vai ali |
| `color` | 3 | Cor do ponto, com `vertexColors: true` |

Todas as listas têm a mesma quantidade de itens. O item 5 de cada uma fala do **mesmo ponto**.

## Uma cor em cada ponto

```js cores.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.Float32BufferAttribute(
  [-1, -0.7, 0, 1, -0.7, 0, 0, 1, 0], 3));
forma.setAttribute("color", new THREE.Float32BufferAttribute(
  [1, 0, 0, 0, 1, 0, 0, 0, 1], 3)); // vermelho, verde, azul

cena.add(new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ vertexColors: true })));
```

As três cores se misturam no meio do triângulo. A placa **interpola** todo atributo entre os pontos, e é assim que a luz e a imagem também se espalham pela face. O `Float32BufferAttribute` é um atalho que aceita uma lista comum.

## Mexer depois de pronto

```js mexer.js
import * as THREE from "three";

const forma = new THREE.PlaneGeometry(1, 1);
forma.computeBoundingSphere();
console.log("raio antes: ", forma.boundingSphere.radius.toFixed(2));

const pos = forma.attributes.position;
pos.setXYZ(0, -10, 10, 0); // leva um canto para longe
pos.needsUpdate = true;    // reenvie esta lista à placa

console.log("sem refazer:", forma.boundingSphere.radius.toFixed(2));
forma.computeBoundingSphere();
console.log("refeito:    ", forma.boundingSphere.radius.toFixed(2));
```

```bash
node mexer.js
```

```text saída
raio antes:  0.71
sem refazer: 0.71
refeito:     7.42
```

São dois avisos diferentes:

1. **`needsUpdate = true`** manda a lista nova para a placa. Sem isso, a tela não muda.
2. **`computeBoundingSphere()`** refaz a bola imaginária que envolve a forma. O Three.js só desenha o objeto se essa bola aparece na câmera. Com a bola velha, o objeto **some** quando ainda deveria estar visível.

## O tamanho não muda

A lista tem tamanho fixo. Para crescer com o tempo, reserve espaço de sobra e diga quanto usar:

```js trecho
const maximo = 1000;
forma.setAttribute("position", new THREE.BufferAttribute(new Float32Array(maximo * 3), 3));
forma.setDrawRange(0, 30); // por enquanto, só os 30 primeiros pontos
```

É assim que se desenha um rastro que cresce ou um traço feito com o mouse.

> [!nao] Trocar x, y e z por um único número errado
>
> Uma conta que resulta em `NaN` estraga a forma toda, e o console avisa: `computeBoundingSphere(): Computed radius is NaN`. Procure divisão por zero, texto no lugar de número ou lista com número faltando.

> [!atencao] Leia as prontas antes de criar
>
> Imprima os `attributes` de uma `PlaneGeometry` de um segmento: são quatro pontos, e cabe tudo na tela. É o melhor exemplo de como montar a sua.
