> [!definicao]
>
> A **normal** é uma seta de tamanho 1 que sai da superfície, bem em pé em relação a ela. Cada ponto da geometria tem a sua, no atributo `normal`.

> [!analogia] Os palitos na laranja
>
> Espete palitos por toda a laranja, retos para fora. Leve para perto da janela. Os palitos que **apontam para a janela** saem da parte clara. Os que apontam para o lado oposto saem da sombra. A luz do Three.js lê os palitos.

```animacao
palitos-na-laranja-threejs
```

## Como a luz usa a seta

A conta é o [produto escalar](/conceitos/produtos-de-vetores-no-threejs) entre a normal e a direção da luz. De frente dá 1, e a luz vale inteira. De lado dá 0.

```js luz.js
import * as THREE from "three";

const paraLuz = new THREE.Vector3(0, 1, 0); // a luz está em cima
const normais = {
  "topo da mesa": new THREE.Vector3(0, 1, 0),
  "rampa de 45°": new THREE.Vector3(0, 1, 1).normalize(),
  "parede":       new THREE.Vector3(0, 0, 1),
  "embaixo":      new THREE.Vector3(0, -1, 0),
};

for (const [lugar, n] of Object.entries(normais)) {
  console.log(lugar.padEnd(13), Math.max(0, n.dot(paraLuz)).toFixed(2));
}
```

```bash
node luz.js
```

```text saída
topo da mesa  1.00
rampa de 45°  0.71
parede        0.00
embaixo       0.00
```

Repare que a posição do ponto não entrou na conta. Só a **direção** importa. Por isso dá para enganar a luz mexendo na normal, sem mexer na forma.

## Lisa ou facetada

```js cena.js
import * as THREE from "three";
import { VertexNormalsHelper } from "three/addons/helpers/VertexNormalsHelper.js";
import { cena } from "./palco.js";

const forma = new THREE.SphereGeometry(0.7, 12, 8);

const lisa = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "orange" }));
const facetada = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({
  color: "orange",
  flatShading: true,
}));
lisa.position.x = -1;
facetada.position.x = 1;
cena.add(lisa, facetada);

lisa.updateMatrixWorld();
cena.add(new VertexNormalsHelper(lisa, 0.25, "cyan")); // desenha os palitos
```

As duas bolas usam a **mesma** geometria. À esquerda, a luz desliza de um ponto ao outro, e a bola parece lisa; as setas azuis são as normais. À direita, `flatShading` ignora as normais guardadas e usa uma por triângulo. É o visual *low poly*.

O `VertexNormalsHelper` é a primeira coisa a ligar quando a luz parece errada.

## Calcular as normais

Forma feita à mão nasce **sem** normais. E forma que você deformou fica com as normais **antigas**. Nos dois casos, peça a conta:

```js calcular.js
import * as THREE from "three";

const forma = new THREE.PlaneGeometry(2, 2, 1, 1);
const normal = (i) => new THREE.Vector3().fromBufferAttribute(forma.attributes.normal, i)
  .toArray().map((n) => n.toFixed(2)).join(" ");

console.log("plano reto:        ", normal(0));
forma.attributes.position.setZ(0, 1); // puxa um canto para a frente
console.log("dobrado, sem conta:", normal(0));
forma.computeVertexNormals();
console.log("com a conta:       ", normal(0));
```

```bash
node calcular.js
```

```text saída
plano reto:         0.00 0.00 1.00
dobrado, sem conta: 0.00 0.00 1.00
com a conta:        0.41 -0.41 0.82
```

`computeVertexNormals()` faz, em cada ponto, a média das normais dos triângulos que o usam. É daí que vem a regra das [faces](/conceitos/faces-e-indices): ponto dividido fica liso, ponto repetido fica com quina.

## Cores que ajudam a enxergar

O `MeshNormalMaterial` pinta cada ponto conforme a direção da normal, sem precisar de luz: rosa para a direita, verde para cima, azul para a câmera. Se um pedaço da peça tem a cor trocada, a normal dali está invertida.

```js trecho
peca.material = new THREE.MeshNormalMaterial();
```

| O que aparece | Causa provável |
| --- | --- |
| Peça toda preta, com luz na cena | Falta o atributo `normal` |
| Clara do lado errado | Normais viradas para dentro |
| Quina borrada | Pontos divididos onde devia haver quina |
| Triângulos à mostra em peça lisa | Pontos repetidos: use `mergeVertices` antes da conta |
| Luz parada em forma que ondula | Faltou `computeVertexNormals()` |

> [!nao] Escalar com número negativo para espelhar
>
> `scale.x = -1` espelha a peça, e o Three.js corrige o lado das faces na hora de desenhar. Mas ao **aplicar** isso na geometria com `forma.scale(-1, 1, 1)`, os triângulos ficam do avesso. Nesse caso, inverta também a ordem do índice.

> [!atencao] Relevo de mentira
>
> Um *normal map* é uma imagem que guarda uma normal por pixel. Um muro com dois triângulos ganha a luz de centenas de tijolos. A silhueta continua reta, e quase ninguém percebe.
