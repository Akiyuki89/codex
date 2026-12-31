> [!definicao]
>
> Em um **mundo de blocos**, o cenário é uma grade em três dimensões. Cada casa guarda um número: ar, terra, pedra. Um bloco desses se chama **voxel**, o primo em 3D do pixel. A malha desenhada é só a **casca** do que não é ar.

> [!analogia] O pão de forma
>
> A fatia do meio não tem casca nenhuma: as vizinhas a escondem. Só o que está **por fora** ficou dourado no forno. Pintar os seis lados de cada fatia seria jogar tinta onde ninguém vê. A casca basta.

```animacao
pao-de-forma-threejs
```

## Quanto se economiza

```js casca.js
const N = 32;
const cheio = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N;
const lados = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
let blocos = 0, faces = 0;
for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
  blocos++;
  for (const [a, b, c] of lados) if (!cheio(x + a, y + b, z + c)) faces++;
}
const n = (v) => v.toLocaleString("pt-BR");
console.log("blocos:", n(blocos));
console.log("triângulos com todas as faces:", n(blocos * 12));
console.log("triângulos só da casca:       ", n(faces * 2));
```

```bash
node casca.js
```

```text saída
blocos: 32.768
triângulos com todas as faces: 393.216
triângulos só da casca:        12.288
```

A conta fica trinta vezes menor. E, em vez de milhares de malhas, é **uma**.

## Um pedaço de mundo

```js cena.js
import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { cena, camera, controles, renderer } from "./palco.js";

const N = 24;
const blocos = new Uint8Array(N * N * N); // 0 ar, 1 grama, 2 terra, 3 pedra
const casa = (x, y, z) => x + z * N + y * N * N;
const dentro = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N;
const ler = (x, y, z) => (dentro(x, y, z) ? blocos[casa(x, y, z)] : 0);

const ruido = new SimplexNoise();
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
  const topo = Math.floor(7 + ruido.noise(x / 14, z / 14) * 5);
  for (let y = 0; y <= topo; y++) blocos[casa(x, y, z)] = y === topo ? 1 : y > topo - 3 ? 2 : 3;
}

// as seis faces: para onde olham e os quatro cantos
const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 1], [1, 1, 0]] },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [0, 1, 0], [1, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]] },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]] },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [1, 1, 0], [0, 1, 0]] },
];
const CORES = [null, "#6aa84f", "#8b5a2b", "#8a8f98"].map((c) => c && new THREE.Color(c));

const pedaco = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true }));
pedaco.position.set(-N / 2, -8, -N / 2);
cena.add(pedaco);

function montar() {
  const posicoes = [], normais = [], cores = [], indices = [];
  for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const tipo = ler(x, y, z);
    if (tipo === 0) continue;
    for (const { n, c } of FACES) {
      if (ler(x + n[0], y + n[1], z + n[2]) !== 0) continue; // vizinho cheio: ninguém vê
      const i = posicoes.length / 3;
      for (const [cx, cy, cz] of c) {
        posicoes.push(x + cx, y + cy, z + cz);
        normais.push(...n);
        cores.push(...CORES[tipo].toArray());
      }
      indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    }
  }
  pedaco.geometry.dispose();
  pedaco.geometry = new THREE.BufferGeometry()
    .setAttribute("position", new THREE.Float32BufferAttribute(posicoes, 3))
    .setAttribute("normal", new THREE.Float32BufferAttribute(normais, 3))
    .setAttribute("color", new THREE.Float32BufferAttribute(cores, 3))
    .setIndex(indices);
}
montar();

const raio = new THREE.Raycaster(), mouse = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  raio.setFromCamera(mouse, camera);
  const [acerto] = raio.intersectObject(pedaco);
  if (!acerto) return;
  // meio passo para dentro acha o bloco; meio passo para fora, o ar ao lado
  const passo = e.shiftKey ? 0.5 : -0.5;
  const { x, y, z } = pedaco.worldToLocal(acerto.point.clone()).addScaledVector(acerto.face.normal, passo).floor();
  if (!dentro(x, y, z)) return;
  blocos[casa(x, y, z)] = e.shiftKey ? 2 : 0;
  montar();
});
camera.position.set(18, 14, 22);
controles.target.set(0, -2, 0);
```

Um morro de grama, terra e pedra. Clique para **cavar** e, com Shift, para **colocar** um bloco. A cada clique, a casca é refeita, e as faces escondidas aparecem.

## Dividir em pedaços

Refazer o mundo inteiro por um bloco é desperdício. Divida em **pedaços** (*chunks*) de 16 ou 32 casas de lado, cada um com a sua malha:

- Mudou um bloco? Refaça só aquele pedaço, e o vizinho se for na borda.
- O pedaço fora da tela não é desenhado: o [descarte](/conceitos/visibilidade-e-camadas) é por malha.
- A pessoa andou? Crie os pedaços da frente e descarte os de trás, com `dispose()`.

A montagem é uma conta pura, sem tela. Ela pode rodar em um **Web Worker**, e o jogo não engasga.

## Os dois truques seguintes

| Truque | Ganho |
| --- | --- |
| Juntar faces vizinhas iguais em um retângulo grande (*greedy meshing*) | Muito menos triângulos em paredes lisas |
| Uma imagem com todos os blocos ([atlas](/conceitos/atlas-de-texturas)) | Textura diferente por bloco, em um material só |

> [!nao] O clique apaga o bloco errado
>
> O ponto do raio cai **em cima** da face, na fronteira entre duas casas, e o arredondamento escolhe qualquer uma. Ande meio bloco na direção da normal antes do `floor`: para dentro, se vai cavar; para fora, se vai colocar.

> [!atencao] Salve só o que mudou
>
> O terreno sai do ruído com uma semente. Guarde a **semente** e a lista dos blocos que a pessoa mexeu. O mundo de gigabytes cabe em um arquivo pequeno.
