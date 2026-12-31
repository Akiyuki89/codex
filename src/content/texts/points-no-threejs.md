> [!definicao]
>
> **`THREE.Points`** é um objeto que pega uma geometria e desenha um **ponto em cada vértice**, sem ligar um ao outro. Uma **partícula** é isso: um pontinho que, junto com milhares de outros, parece chuva, estrela ou fumaça.

> [!analogia] O granulado do brigadeiro
>
> Ninguém cola os granulados um a um, com pinça. Você rola o doce no prato, e centenas grudam **de uma vez**. O prato de granulado é a geometria, e a rolada é a única ordem que você dá.

```animacao
granulado-do-brigadeiro-threejs
```

## Uma bola de estrelas

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const total = 20000;
const lugares = new Float32Array(total * 3); // x, y, z de cada ponto, em fila
const cores = new Float32Array(total * 3);   // vermelho, verde e azul de cada um
const ponto = new THREE.Vector3();
const cor = new THREE.Color();

for (let i = 0; i < total; i++) {
  ponto.randomDirection().multiplyScalar(2 * Math.cbrt(Math.random()));
  ponto.toArray(lugares, i * 3);
  cor.setHSL(0.55 + Math.random() * 0.25, 0.8, 0.65).toArray(cores, i * 3);
}

// um pingo macio, pintado em um canvas
const tela = document.createElement("canvas");
tela.width = tela.height = 64;
const ctx = tela.getContext("2d");
const degrade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
degrade.addColorStop(0, "white");
degrade.addColorStop(1, "transparent");
ctx.fillStyle = degrade;
ctx.fillRect(0, 0, 64, 64);

const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.BufferAttribute(lugares, 3));
forma.setAttribute("color", new THREE.BufferAttribute(cores, 3));

const estrelas = new THREE.Points(forma, new THREE.PointsMaterial({
  size: 0.08,
  map: new THREE.CanvasTexture(tela),
  vertexColors: true,
  transparent: true,
  depthWrite: false, // um ponto não recorta o vizinho
}));
cena.add(estrelas);
camera.position.set(0, 1, 5);

aCadaQuadro((segundos) => { estrelas.rotation.y = segundos * 0.1; });
```

Uma bola de vinte mil pingos azuis e roxos gira devagar. O programa mexe em **um** objeto só: o giro vale para todos.

## Por que é tão barato

Cada objeto da cena é um pedido à placa de vídeo, a **chamada de desenho**. O que pesa não é a quantidade de pontos. É a quantidade de pedidos.

```js conta.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

const bolinha = new THREE.SphereGeometry(0.01, 6, 4);
const tinta = new THREE.MeshBasicMaterial();
const malhas = new THREE.Group();
for (let i = 0; i < 2000; i++) {
  const malha = new THREE.Mesh(bolinha, tinta);
  malha.position.randomDirection();
  malhas.add(malha);
}
const pontos = new THREE.Points(
  new THREE.BufferGeometry().setFromPoints(malhas.children.map((m) => m.position)),
  new THREE.PointsMaterial({ size: 0.03 }),
);
const contar = (nome, objeto) => {
  cena.clear().add(objeto);
  renderer.render(cena, new THREE.PerspectiveCamera(50, 1, 0.1, 10).translateZ(5));
  console.log(nome, renderer.info.render.calls, "chamadas");
};
contar("2000 malhas:", malhas);
contar("2000 pontos:", pontos);
```

O console compara os dois jeitos:

```text console
2000 malhas: 2000 chamadas
2000 pontos: 1 chamadas
```

## Espalhar por igual

Sortear só a distância amontoa os pontos no meio da bola: há muito mais espaço perto da casca. A raiz cúbica corrige. Com metade do raio, a bola tem um oitavo do volume, e o certo são uns 13%:

```js espalhar.js
const total = 100000;
const noMiolo = (sorteio) => {
  let dentro = 0;
  for (let i = 0; i < total; i++) if (sorteio() < 0.5) dentro++;
  return Math.round((dentro / total) * 100) + "% na metade de dentro";
};
console.log("Math.random():     ", noMiolo(() => Math.random()));
console.log("Math.cbrt(random): ", noMiolo(() => Math.cbrt(Math.random())));
```

```bash
node espalhar.js
```

```text saída
Math.random():      50% na metade de dentro
Math.cbrt(random):  13% na metade de dentro
```

## Mudar depois de pronto

| Quero | Faça |
| --- | --- |
| Mover alguns pontos | Mude o `array` e ligue `forma.attributes.position.needsUpdate = true` |
| Mostrar menos pontos | `forma.setDrawRange(0, 5000)`; a lista não cresce, então reserve o máximo |
| Clicar em um ponto | [Raycaster](/conceitos/raycaster) com `params.Points.threshold` |
| Um tamanho para cada um | O material pronto não faz: isso pede um shader |

> [!nao] Os pontos somem quando a câmera chega perto
>
> O Three.js mede a esfera em volta da geometria uma vez e deixa de desenhar o que está fora da tela. Se os pontos andaram, a medida ficou velha. Chame `forma.computeBoundingSphere()`, ou use `estrelas.frustumCulled = false`.

> [!atencao] Tamanho custa mais que quantidade
>
> Mil pontos enormes e transparentes, uns na frente dos outros, pintam a tela inteira muitas vezes. Cem mil minúsculos passam sem esforço. Se travar, diminua o `size` primeiro.
