> [!definicao]
>
> **Renderizar** é calcular a cor de cada pixel da tela a partir de uma cena 3D. O caminho tem uma ordem fixa: pontos, triângulos, pixels e cores.

> [!analogia] O teatro de sombras
>
> A mão fica entre a lanterna e a parede. A mão tem volume, e a sombra é **chata**. Quanto mais perto da lanterna, maior a sombra. A tela é a parede: ela recebe a versão plana de algo que tem profundidade.

```animacao
teatro-de-sombras-threejs
```

## O caminho em cinco paradas

**Do ponto ao pixel**

```fluxo
Pontos: a forma é uma lista de posições (x, y, z)
Projeção: a câmera calcula onde cada ponto cai na tela
Triângulos: os pontos se ligam de três em três
Rasterização: quais pixels estão dentro de cada triângulo
Cor: material e luz pintam cada pixel, e o mais próximo vence
```

Isso acontece de novo a cada quadro, umas 60 vezes por segundo.

## A conta de um ponto

Uma tela de 800 por 600. A câmera está 5 passos para trás. Dois postes de mesma altura, um perto e outro longe. Onde cai o topo de cada um?

```js projetar.js
import * as THREE from "three";

const largura = 800;
const altura = 600;
const camera = new THREE.PerspectiveCamera(50, largura / altura, 0.1, 100);
camera.position.z = 5;
camera.updateMatrixWorld();

function naTela(nome, ponto) {
  ponto.project(camera); // agora vai de -1 a 1
  const px = Math.round(((ponto.x + 1) / 2) * largura);
  const py = Math.round(((1 - ponto.y) / 2) * altura);
  console.log(nome, "-> pixel", px, py);
}

naTela("poste perto", new THREE.Vector3(1, 1, 0));
naTela("poste longe", new THREE.Vector3(1, 1, -10));
naTela("centro     ", new THREE.Vector3(0, 0, 0));
```

```bash
node projetar.js
```

```text saída
poste perto -> pixel 529 171
poste longe -> pixel 443 257
centro      -> pixel 400 300
```

Os postes têm a **mesma altura** no espaço. Na tela, o de longe ficou mais perto do centro, ou seja, menor. Isso é a perspectiva: o resultado é dividido pela distância.

O zero da tela fica no canto de cima, à esquerda. Por isso, um pixel com `y` menor está mais alto.

## Por que triângulos

Três pontos sempre formam uma superfície plana. Quatro pontos podem ficar tortos, como uma mesa com um pé curto. Com triângulos, a placa não tem dúvida sobre o que é o lado de dentro.

Uma esfera, então, é uma ilusão feita de muitos triângulos pequenos:

```js trecho
new THREE.SphereGeometry(1, 8, 6);   // poucos: parece um cristal
new THREE.SphereGeometry(1, 64, 32); // muitos: parece lisa
```

## Quem fica na frente

Ao pintar um pixel, a placa guarda também a **distância** dele até a câmera, em uma imagem invisível chamada **buffer de profundidade** (*depth buffer*).

| Chega um pixel novo | O que acontece |
| --- | --- |
| Mais perto que o guardado | Pinta por cima e guarda a distância nova |
| Mais longe | É descartado |
| Na mesma distância | Os dois brigam, e a imagem [pisca](/conceitos/z-fighting) |

É por isso que a ordem em que você cria os objetos não importa para os sólidos. Para os [transparentes](/conceitos/transparencia-no-threejs), importa.

> [!nao] Achar que a placa de vídeo conhece a cena
>
> Ela recebe triângulos e os pinta, um grupo de cada vez. Reflexo, sombra e luz que bate em uma parede e ilumina a outra pedem técnicas à parte.

> [!atencao] Existe outro jeito de renderizar
>
> O **traçado de raios** (*ray tracing*) segue o caminho da luz e produz reflexos e sombras naturais, com um custo muito maior. O Three.js usa a rasterização, que cabe no tempo de um quadro até em celulares.
