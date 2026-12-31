> [!definicao]
>
> Uma mesma lista de pontos pode ser desenhada de formas diferentes. **Mesh** cria superfície. **Line** cria traços. **Points** cria pontinhos. **Sprite** é uma plaquinha que está sempre de frente para a câmera.

> [!analogia] Os alfinetes no mapa
>
> Espete alfinetes em um quadro. Só os alfinetes: **Points**. Passe um barbante de um para o outro: **Line**. Estique um pano entre eles: **Mesh**. E o balão de "você está aqui", que fica de frente para quem entrar na sala: **Sprite**.

```animacao
alfinetes-no-mapa-threejs
```

## Os mesmos pontos, três desenhos

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

camera.position.set(0, 1, 6);
const forma = new THREE.IcosahedronGeometry(0.8, 1);

const malha = new THREE.Mesh(
  forma,
  new THREE.MeshStandardMaterial({ color: "teal", flatShading: true }),
);
const linhas = new THREE.LineSegments(
  new THREE.EdgesGeometry(forma),
  new THREE.LineBasicMaterial({ color: "gold" }),
);
const pontos = new THREE.Points(
  forma,
  new THREE.PointsMaterial({ color: "hotpink", size: 0.12 }),
);

malha.position.x = -2;
pontos.position.x = 2;
cena.add(malha, linhas, pontos);
```

À esquerda, uma pedra lapidada. No meio, só as arestas douradas. À direita, só os vértices cor-de-rosa.

| Tipo | Material que combina |
| --- | --- |
| `Mesh` | Os `Mesh…Material` |
| `Line`, `LineLoop`, `LineSegments` | `LineBasicMaterial`, `LineDashedMaterial` |
| `Points` | `PointsMaterial` |
| `Sprite` | `SpriteMaterial` |

## Os três tipos de linha

Com os pontos A, B, C e D:

| Classe | O que liga |
| --- | --- |
| `Line` | A-B, B-C, C-D |
| `LineLoop` | A-B, B-C, C-D, D-A: fecha |
| `LineSegments` | A-B, C-D: de dois em dois |

```js caminho.js
import * as THREE from "three";
import { cena } from "./palco.js";

const passos = [
  new THREE.Vector3(-2, 0, 0),
  new THREE.Vector3(-1, 1, 0),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(1, 1, 0),
];

const forma = new THREE.BufferGeometry().setFromPoints(passos);
cena.add(new THREE.Line(forma, new THREE.LineBasicMaterial({ color: "aqua" })));
```

Aparece um zigue-zague azul-claro. `setFromPoints` transforma uma lista de `Vector3` em geometria.

**Espessura:** `linewidth: 5` não funciona. A maioria das placas só desenha linhas de 1 pixel. Para linhas grossas, há o addon `Line2`, mostrado em [linhas, pontos e sprites](/conceitos/materiais-de-linhas-pontos-e-sprites).

## Sprite: sempre de frente

```js balao.js
import * as THREE from "three";
import { cena } from "./palco.js";

const balao = new THREE.Sprite(new THREE.SpriteMaterial({ color: "tomato" }));
balao.scale.set(1, 0.5, 1);
balao.position.y = 1.2;

const casa = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "ivory" }),
);
cena.add(casa, balao);
```

Arraste a cena: a casa gira, e a placa vermelha continua encarando você. Com uma imagem no material, ela vira ícone, etiqueta ou árvore distante.

## Qual escolher

```ramos
O que você quer mostrar?
Um objeto com superfície -> Mesh
Um caminho, um contorno, um gráfico -> Line
Estrelas, poeira, nuvem de pontos -> Points
Um ícone que não vira de lado -> Sprite
Mil cópias da mesma malha -> InstancedMesh, do módulo de desempenho
```

> [!nao] Fazer dez mil estrelas com dez mil `Sprite`
>
> São dez mil [pedidos de desenho](/conceitos/cpu-e-gpu). Um único `Points` com dez mil pontos é um pedido só.

> [!atencao] `Line` não some no clique
>
> Clicar em algo de 1 pixel é quase impossível. O `Raycaster` tem uma tolerância para isso: `raycaster.params.Line.threshold`, que vale 1 unidade por padrão. Em cenas pequenas, esse 1 é enorme, e o clique acerta linhas longe do ponteiro.
