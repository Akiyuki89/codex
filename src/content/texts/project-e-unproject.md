> [!definicao]
>
> **`project`** transforma um ponto do mundo na posição dele **na tela**. **`unproject`** faz o contrário. Os dois usam as **coordenadas normalizadas** (NDC): uma caixa em que tudo vai de -1 a 1, com o zero no meio da tela.

> [!analogia] O adesivo na janela do carro
>
> Uma torre lá fora aparece em um ponto do vidro. Você cola um **adesivo** em cima dela. O carro anda, a torre muda de lugar no vidro, e o adesivo precisa **se mudar junto**. `project` diz em que ponto do vidro ele deve ficar.

```animacao
adesivo-na-janela-threejs
```

## Uma etiqueta em cima do objeto

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Etiqueta</title>
    <style>
      body { margin: 0; overflow: hidden; }
      #nome {
        position: absolute; top: 0; left: 0; padding: 4px 10px;
        background: white; border-radius: 6px; font-family: sans-serif;
      }
    </style>
  </head>
  <body>
    <div id="nome">Planeta Ipê</div>
    <script type="module" src="/main.js"></script>
  </body>
</html>
```

```js main.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const planeta = new THREE.Mesh(
  new THREE.SphereGeometry(0.6, 32, 16),
  new THREE.MeshStandardMaterial({ color: "mediumpurple" }),
);
cena.add(planeta);

const etiqueta = document.querySelector("#nome");
const ponto = new THREE.Vector3();

aCadaQuadro((segundos) => {
  planeta.position.set(Math.cos(segundos) * 2, 0, Math.sin(segundos) * 2);

  planeta.getWorldPosition(ponto);
  ponto.y += 0.8; // um pouco acima do topo
  ponto.project(camera);

  const x = ((ponto.x + 1) / 2) * renderer.domElement.clientWidth;
  const y = ((1 - ponto.y) / 2) * renderer.domElement.clientHeight;
  etiqueta.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  etiqueta.hidden = ponto.z > 1;
});
```

O planeta gira, e o nome o acompanha, sempre legível, porque é HTML comum.

## A conta

```text de -1 a 1 para pixels
x: (-1 … 1)  +1  →  (0 … 2)  ÷2  →  (0 … 1)  × largura
y: (1 … -1)  1-y →  (0 … 2)  ÷2  →  (0 … 1)  × altura
```

O `y` é invertido porque, na cena, ele cresce para **cima**. Na página, cresce para **baixo**.

## O que o `z` conta

```js fundo.js
import * as THREE from "three";

const camera = new THREE.PerspectiveCamera(50, 1, 1, 100);
camera.updateMatrixWorld();

for (const z of [-1, -2, -10, -100, 5]) {
  const p = new THREE.Vector3(0, 0, z).project(camera);
  console.log(`z = ${z} no mundo -> ${p.z.toFixed(3)}`);
}
```

```bash
node fundo.js
```

```text saída
z = -1 no mundo -> -1.000
z = -2 no mundo -> 0.010
z = -10 no mundo -> 0.818
z = -100 no mundo -> 1.000
z = 5 no mundo -> 1.424
```

- `-1` é o ponto mais perto que a câmera vê, e `1`, o mais longe.
- A distância não é dividida por igual: a 10 de distância, já se foi quase tudo. Isso explica o [z-fighting](/conceitos/z-fighting).
- O último ponto está **atrás** da câmera, e o `z` passou de 1. Sem conferir isso, a etiqueta aparece do lado errado, espelhada.

## O caminho de volta

O mouse está em um ponto da tela. Onde ele está no mundo? Falta um dado: **a que distância**. Um ponto da tela corresponde a uma linha inteira que sai da câmera.

```js volta.js
import * as THREE from "three";

const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
camera.position.set(0, 0, 5);
camera.updateMatrixWorld();

function noPlanoZero(xTela, yTela) {
  const p = new THREE.Vector3(xTela, yTela, 0.5).unproject(camera);
  const direcao = p.sub(camera.position).normalize();
  const distancia = -camera.position.z / direcao.z;
  return camera.position.clone().addScaledVector(direcao, distancia);
}

console.log("centro da tela:", noPlanoZero(0, 0).toArray().map((n) => +n.toFixed(2)));
console.log("canto direito, em cima:", noPlanoZero(1, 1).toArray().map((n) => +n.toFixed(2)));
```

```bash
node volta.js
```

```text saída
centro da tela: [ 0, 0, 0 ]
canto direito, em cima: [ 4.66, 2.33, 0 ]
```

O programa acha a linha e anda por ela até o plano `z = 0`. O `Raycaster`, assunto do módulo de interação, faz isso para qualquer objeto e é a ferramenta certa para cliques.

> [!nao] Usar `window.innerWidth` com a cena em um pedaço da página
>
> A etiqueta sai deslocada. Use o tamanho **do canvas**, e some a posição dele se ele não começar no canto.

> [!atencao] Câmera parada não garante matriz em dia
>
> `project` usa `camera.matrixWorldInverse`, atualizada ao desenhar. Se você mover a câmera e projetar no mesmo quadro, chame `camera.updateMatrixWorld()` antes. Sem isso, a etiqueta fica um quadro atrasada e parece escorregar.
