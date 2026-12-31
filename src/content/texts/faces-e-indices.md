> [!definicao]
>
> Um **índice** é uma segunda lista, só com números de pontos. De três em três, ela diz quais pontos formam cada triângulo. Assim um ponto usado por dois triângulos é guardado **uma vez só**.

> [!analogia] A lista de presença e os grupos
>
> A turma tem uma lista numerada. Para montar os grupos do trabalho, a professora escreve só números: "grupo 1: 0, 1 e 2; grupo 2: 2, 1 e 3". Ninguém é escrito duas vezes na lista, mesmo estando em dois grupos.

```animacao
grupos-da-turma-threejs
```

## Um quadrado: quatro pontos, dois triângulos

```js quadrado.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.Float32BufferAttribute([
  -1, -1, 0, // 0: embaixo, à esquerda
   1, -1, 0, // 1: embaixo, à direita
  -1,  1, 0, // 2: em cima, à esquerda
   1,  1, 0, // 3: em cima, à direita
], 3));
forma.setIndex([0, 1, 2,  2, 1, 3]);

cena.add(new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: "gold", wireframe: true })));
```

Aparece um quadrado com uma diagonal. Os pontos 1 e 2 estão nos dois triângulos, e cada um foi escrito uma vez.

## A ordem decide a frente

Olhe o primeiro triângulo: 0, 1, 2. Siga com o dedo: embaixo à esquerda, embaixo à direita, em cima. O dedo girou no sentido **anti-horário**. Esse é o sinal de "estou de frente".

Troque dois números e o triângulo vira de costas. Por economia, o Three.js não desenha as costas:

```js frente.js
import * as THREE from "three";

const [a, b, c] = [[-1, -1, 0], [1, -1, 0], [-1, 1, 0]].map((p) => new THREE.Vector3(...p));

const frente = (t) => t.getNormal(new THREE.Vector3()).z > 0 ? "de frente" : "de costas";
console.log("0, 1, 2:", frente(new THREE.Triangle(a, b, c)));
console.log("0, 2, 1:", frente(new THREE.Triangle(a, c, b)));
```

```bash
node frente.js
```

```text saída
0, 1, 2: de frente
0, 2, 1: de costas
```

Se a sua forma aparece com **buracos**, é quase sempre isto: alguns triângulos têm a ordem trocada. Inverta dois números deles. Pintar os dois lados também esconde o problema, mas a luz fica errada; veja [lados da face](/conceitos/lados-da-face).

## Por que a caixa tem 24 pontos

Um cubo tem 8 cantos. O `BoxGeometry` guarda 24. Parece desperdício, até você olhar um canto de perto: ele pertence a **três faces**, e cada face aponta para um lado. Um ponto só pode ter **uma** normal e **uma** posição na imagem. Então o canto é escrito três vezes: 8 × 3 = 24.

Dá para ver o que acontece quando os cantos são divididos:

```js cena.js
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { cena } from "./palco.js";

const viva = new THREE.BoxGeometry();

const magra = new THREE.BoxGeometry();
magra.deleteAttribute("normal");
magra.deleteAttribute("uv");
const lisa = mergeVertices(magra); // junta os pontos que ficaram iguais
lisa.computeVertexNormals();

console.log("com repetição:", viva.attributes.position.count, "pontos");
console.log("sem repetição:", lisa.attributes.position.count, "pontos");

const tinta = new THREE.MeshStandardMaterial({ color: "coral" });
const esquerda = new THREE.Mesh(viva, tinta);
const direita = new THREE.Mesh(lisa, tinta);
esquerda.position.x = -1;
direita.position.x = 1;
cena.add(esquerda, direita);
```

O console mostra:

```text saída
com repetição: 24 pontos
sem repetição: 8 pontos
```

A caixa da direita fica com 8 pontos e uma luz **borrada**, como um sabonete mal iluminado. Cada canto tem uma normal só, que é a média das três faces, e a luz escorre de uma face para a outra.

```ramos
Dividir ou repetir o ponto?
Superfície lisa, como uma bola -> dividir com índice
Quina viva, como uma caixa -> repetir, um ponto por face
A imagem muda ali -> repetir, com outra UV
```

## Quanto o índice economiza

```js economia.js
import * as THREE from "three";

const bola = new THREE.SphereGeometry(1, 64, 32);
const solta = bola.toNonIndexed();
const pontos = (g) => g.attributes.position.count;
const kb = (g) => ((Object.values(g.attributes).reduce((s, a) => s + a.array.byteLength, 0)
  + (g.index?.array.byteLength ?? 0)) / 1024).toFixed(0);

console.log("com índice:", pontos(bola), "pontos,", kb(bola), "KB");
console.log("sem índice:", pontos(solta), "pontos,", kb(solta), "KB");
```

```bash
node economia.js
```

```text saída
com índice: 2145 pontos, 90 KB
sem índice: 11904 pontos, 372 KB
```

O desenho é o mesmo. Com índice, a placa ainda aproveita contas já feitas para pontos que se repetem.

`toNonIndexed()` tem o seu uso: separa todos os triângulos. É o que se faz para dar uma cor a cada face ou para fazer a peça explodir em cacos.

> [!nao] Índice que aponta para um ponto que não existe
>
> Com 4 pontos, os números válidos vão de 0 a 3. Um 4 na lista não dá erro claro: o triângulo some ou aparece um risco atravessando a tela. Confira o maior número da lista.

> [!atencao] Mais de um material na mesma forma
>
> A caixa aceita uma lista de seis materiais, um por face. Quem separa são os **grupos**: `forma.addGroup(inicio, quantidade, material)`. Cada grupo é um pedido de desenho a mais.
