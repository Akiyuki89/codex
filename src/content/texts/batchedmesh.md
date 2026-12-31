> [!definicao]
>
> O **`BatchedMesh`** guarda **várias geometrias** em um pacote só e desenha muitas cópias delas em um pedido. É o meio do caminho: como o `InstancedMesh`, cada cópia se move; como juntar geometrias, as formas podem ser diferentes. A exigência é um **material** para todos.

> [!analogia] A caixa de bombons
>
> Na caixa há bombom redondo, quadrado e comprido. A fábrica não manda cada um em um pacote: manda **uma caixa**, com um lugar para cada. Trocar um de posição ou tirar um do lugar não exige outra caixa. O que todos dividem é a embalagem.

```animacao
caixa-de-bombons-threejs
```

## Uma cidade em um pedido

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const formas = [
  new THREE.BoxGeometry(0.7, 1, 0.7).translate(0, 0.5, 0),
  new THREE.CylinderGeometry(0.35, 0.35, 1, 24).translate(0, 0.5, 0),
  new THREE.ConeGeometry(0.4, 1, 4).translate(0, 0.5, 0),
];
const total = 900;
const vertices = formas.reduce((soma, f) => soma + f.attributes.position.count, 0);
const indices = formas.reduce((soma, f) => soma + f.index.count, 0);

const cidade = new THREE.BatchedMesh(total, vertices, indices, new THREE.MeshStandardMaterial());
const numeros = formas.map((forma) => cidade.addGeometry(forma)); // guarda cada forma uma vez

const boneco = new THREE.Object3D(), cor = new THREE.Color();
for (let i = 0; i < total; i++) {
  const x = (i % 30) - 14.5, z = Math.floor(i / 30) - 14.5;
  const predio = cidade.addInstance(numeros[i % 3]); // põe uma cópia, e recebe o número dela
  boneco.position.set(x, 0, z);
  boneco.scale.y = 0.4 + (1 + Math.random() * 5) * Math.exp(-(x * x + z * z) / 40);
  boneco.updateMatrix();
  cidade.setMatrixAt(predio, boneco.matrix);
  cidade.setColorAt(predio, cor.setHSL(0.55 + Math.random() * 0.12, 0.45, 0.6));
}
cena.add(cidade);
camera.position.set(12, 9, 19);
controles.update();
renderer.render(cena, camera);
console.log("prédios:", total, "| formas:", formas.length, "| pedidos:", renderer.info.render.calls);
```

O console confere a conta:

```text console
prédios: 900 | formas: 3 | pedidos: 1
```

Uma cidade azulada, com caixas, cilindros e pirâmides, mais alta no centro. São três formas diferentes, 900 prédios e **um** pedido.

## Dois passos, dois números

**Encher a caixa**

```fluxo
new BatchedMesh -> reserva o espaço: quantas cópias, quantos vértices, quantos índices
addGeometry -> guarda a forma e devolve o número da forma
addInstance -> cria uma cópia e devolve o número da cópia
setMatrixAt -> põe a cópia no lugar
```

Não confunda os números. O da **forma** serve para criar cópias. O da **cópia** serve para mover, pintar e esconder.

## Mudar depois

```js trecho
const caixa = new THREE.BatchedMesh(10, 500, 1000, new THREE.MeshStandardMaterial());
const casa = caixa.addGeometry(new THREE.BoxGeometry());
const torre = caixa.addGeometry(new THREE.CylinderGeometry());
const a = caixa.addInstance(casa);

caixa.setVisibleAt(a, false);      // some, e continua na lista
caixa.setVisibleAt(a, true);
caixa.setGeometryIdAt(a, torre);   // a casa virou torre
caixa.deleteInstance(a);           // o lugar fica livre para outra
caixa.setInstanceCount(200);       // agora cabem 200 cópias
```

O `setGeometryIdAt` serve para trocar um modelo detalhado por um mais leve conforme a distância, sem sair do pacote.

## Comparar

| | InstancedMesh | BatchedMesh | Juntar geometrias |
| --- | --- | --- | --- |
| Formas | Uma | Várias | Várias |
| Mover uma cópia | Sim | Sim | Não |
| Esconder o que está fora da tela | O grupo todo ou nada | **Cada cópia** | O grupo todo ou nada |
| Ordenar por distância | Não | Sim | Não |
| Trabalho por quadro | Quase nenhum | Confere cópia por cópia | Nenhum |

A terceira linha é uma vantagem de verdade: com `perObjectFrustumCulled`, ligado de fábrica, só vão para a placa as cópias que aparecem. O preço está na última: com dezenas de milhares, conferir uma a uma pesa. Se tudo está sempre à vista, desligue `perObjectFrustumCulled` e `sortObjects`.

## E as texturas?

Um material, uma textura. Para cada prédio ter a sua fachada, junte as imagens em um [atlas](/conceitos/atlas-de-texturas) e ajuste a UV de cada geometria **antes** do `addGeometry`.

As geometrias precisam ter os **mesmos** atributos: se uma tem `uv`, todas têm. E ou todas têm índice, ou nenhuma tem.

> [!nao] "Reserved space request exceeds the maximum buffer size"
>
> A caixa encheu. O espaço de vértices e índices é reservado na criação. Some os números das geometrias, como no exemplo, ou aumente com `setGeometrySize(vertices, indices)`.

> [!atencao] Nem todo aparelho faz de verdade
>
> O pedido único usa uma extensão do WebGL chamada `WEBGL_multi_draw`. Sem ela, o Three.js repete os pedidos por baixo, e a imagem sai igual. O `renderer.extensions.has("WEBGL_multi_draw")` conta em qual caso você está.
