> [!definicao]
>
> O **Raycaster** lança um **raio**, uma linha reta sem grossura, e diz em quais objetos ele bate. É assim que um clique em uma tela plana vira "você tocou na cadeira".

> [!analogia] A caneta laser
>
> O professor aponta o laser para o quadro. O pontinho vermelho aparece na **primeira coisa** que a luz encontra: se um aluno passa na frente, é nele. Você não precisa medir nada. Basta olhar onde o ponto caiu.

```animacao
caneta-laser-threejs
```

## O raio sozinho

O raio é pura conta, e roda até sem tela:

```js raio.js
import * as THREE from "three";

const caixa = (nome, z) => {
  const objeto = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
  objeto.name = nome;
  objeto.position.z = z;
  objeto.updateMatrixWorld();
  return objeto;
};
const objetos = [caixa("fundo", -6), caixa("frente", -2), caixa("meio", -4)];

const raio = new THREE.Raycaster(
  new THREE.Vector3(0.2, 0, 0),  // de onde sai
  new THREE.Vector3(0, 0, -1),   // para onde vai, com comprimento 1
);

for (const acerto of raio.intersectObjects(objetos)) {
  console.log(acerto.object.name.padEnd(7), "distância", acerto.distance, "| ponto", acerto.point.toArray().join(", "));
}
raio.far = 3; // alcance
console.log("com alcance 3:", raio.intersectObjects(objetos).map((a) => a.object.name));
```

```bash
node raio.js
```

```text saída
frente  distância 1.5 | ponto 0.2, 0, -1.5
meio    distância 3.5 | ponto 0.2, 0, -3.5
fundo   distância 5.5 | ponto 0.2, 0, -5.5
com alcance 3: [ 'frente' ]
```

A lista vem **em ordem de distância**, embora os objetos estivessem fora de ordem. O que a pessoa vê e clica é o primeiro.

## Do ponteiro ao raio

A tela conta em pixels, a partir do canto. O Three.js conta de -1 a 1, a partir do meio, com o Y para cima:

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const cores = ["tomato", "gold", "mediumseagreen", "royalblue", "orchid"];
const objetos = cores.map((color, i) => {
  const objeto = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.45, 1),
    new THREE.MeshStandardMaterial({ color, flatShading: true }),
  );
  objeto.position.x = (i - 2) * 1.1;
  objeto.name = color;
  cena.add(objeto);
  return objeto;
});

const marca = new THREE.Mesh(
  new THREE.SphereGeometry(0.06),
  new THREE.MeshBasicMaterial({ color: "white" }),
);
marca.visible = false;
cena.add(marca);

const raio = new THREE.Raycaster();
const ponteiro = new THREE.Vector2();

renderer.domElement.addEventListener("click", (evento) => {
  const area = renderer.domElement.getBoundingClientRect();
  ponteiro.x = ((evento.clientX - area.left) / area.width) * 2 - 1;
  ponteiro.y = -((evento.clientY - area.top) / area.height) * 2 + 1;

  raio.setFromCamera(ponteiro, camera);
  const [acerto] = raio.intersectObjects(objetos);

  marca.visible = Boolean(acerto);
  if (!acerto) return console.log("clicou no nada");
  marca.position.copy(acerto.point);
  console.log("clicou em", acerto.object.name, "a", acerto.distance.toFixed(1), "da câmera");
});
```

O que aparece no console:

```text console
clicou em mediumseagreen a 5.7 da câmera
clicou no nada
```

O primeiro clique foi no meio da tela, e uma bolinha branca marcou o lugar. O segundo foi em um canto sem nada.

O `getBoundingClientRect` faz a conta valer mesmo com o canvas no meio de uma página. Usar `innerWidth` só dá certo em tela cheia.

## O que vem em cada acerto

| Campo | O que é | Uso |
| --- | --- | --- |
| `object` | A malha atingida | Saber quem foi |
| `point` | O ponto, no mundo | Pôr uma marca, um buraco, um rótulo |
| `distance` | Distância da origem | Ordenar, limitar |
| `face` e `faceIndex` | O triângulo | Pintar uma face |
| `face.normal` | Para onde a face aponta | Colar um adesivo reto |
| `uv` | O ponto na textura | Desenhar no objeto |
| `instanceId` | Qual das cópias | `InstancedMesh` |

A `face.normal` está no espaço do **objeto**. Para o mundo, use `normal.clone().transformDirection(acerto.object.matrixWorld)`.

## Modelo com peças

Um modelo carregado é um grupo. O `intersectObjects` já desce pelos filhos, e o acerto aponta para a **peça**, como "parafuso_12". Suba pelos pais até o que faz sentido:

```js trecho
function donoDe(objeto, lista) {
  while (objeto && !lista.includes(objeto)) objeto = objeto.parent;
  return objeto;
}
```

## Outros usos do raio

Um raio para baixo, a partir do personagem, diz a altura do terreno. Um raio curto à frente avisa antes de bater na parede. Um raio do inimigo até o jogador diz se há algo no meio.

Linhas e pontos não têm grossura, e por isso o raio aceita uma folga, em unidades da cena: `raio.params.Line.threshold = 0.1` e `raio.params.Points.threshold = 0.1`. O valor começa em 1, que costuma ser demais.

> [!nao] O raio não acerta um objeto recém-movido
>
> Ele usa a matriz do mundo, atualizada só no `render`. Se você moveu e testou no mesmo instante, chame `objeto.updateMatrixWorld()` antes. Em objeto de um lado só, o raio que vem **por trás** também passa direto.

> [!atencao] Passe uma lista curta
>
> Testar a cena inteira a cada movimento do mouse pesa, e ainda acerta o chão e as linhas de ajuda. Monte uma lista `clicaveis` e teste só nela.
