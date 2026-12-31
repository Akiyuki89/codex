> [!definicao]
>
> **Octree** e **BVH** são dois jeitos de **organizar triângulos para achá-los depressa**. A octree corta o espaço em oito, e cada pedaço em oito outra vez. A BVH junta triângulos vizinhos em caixas, e as caixas em caixas maiores.

> [!analogia] O CEP da carta
>
> A carta chega de longe. Ninguém bate em todas as portas do país para achar o dono. Primeiro o **estado**, depois a **cidade**, o **bairro**, a **rua**. Em cinco perguntas, sobram dez casas. A caixa grande que não serve descarta milhões de uma vez.

```animacao
cep-da-carta-threejs
```

## A diferença, medida

O pacote `three-mesh-bvh` cria a organização e troca o jeito de o [Raycaster](/conceitos/raycaster) procurar:

```js medir.js
import * as THREE from "three";
import { computeBoundsTree, acceleratedRaycast } from "three-mesh-bvh";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.3, 1000, 100));
console.log("triângulos:", (no.geometry.index.count / 3).toLocaleString("pt-BR"));
const raio = new THREE.Raycaster();
raio.firstHitOnly = true; // só o primeiro ponto me interessa

function medir(nome) {
  const inicio = performance.now();
  let acertos = 0;
  for (let i = 0; i < 100; i++) {
    raio.set(new THREE.Vector3(i / 50 - 1, 0.2, 5), new THREE.Vector3(0, 0, -1));
    acertos += raio.intersectObject(no).length > 0 ? 1 : 0;
  }
  console.log(nome, ((performance.now() - inicio) / 100).toFixed(3), "ms por raio,", acertos, "acertos");
}
medir("um por um:");
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;
no.geometry.computeBoundsTree(); // organiza uma vez só
medir("com BVH:  ");
```

```bash
node medir.js
```

```text saída
triângulos: 200.000
um por um: 12.419 ms por raio, 79 acertos
com BVH:   0.033 ms por raio, 79 acertos
```

Os acertos são os mesmos, e o tempo cai muitas vezes. A primeira linha estoura o orçamento de um quadro com meia dúzia de raios.

## Andar em um cenário

O `Octree` dos addons recebe o cenário inteiro e responde a uma [cápsula](/conceitos/personagem-que-anda-e-pula): "você entrou **tanto**, saia **por ali**".

```js cena.js
import * as THREE from "three";
import { Octree } from "three/addons/math/Octree.js";
import { Capsule } from "three/addons/math/Capsule.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const cenario = new THREE.Group();
const pedra = new THREE.MeshStandardMaterial({ color: "slategray", flatShading: true });
const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14, 24, 24).rotateX(-Math.PI / 2), pedra);
const p = chao.geometry.attributes.position;
for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.9) * Math.cos(p.getZ(i) * 0.7) * 0.6);
chao.geometry.computeVertexNormals();
cenario.add(chao);
for (const [x, z] of [[-3, 0], [1, -2], [3, 2], [-1, 3], [0, -5]]) {
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 3, 8), new THREE.MeshStandardMaterial({ color: "peru" }));
  coluna.position.set(x, 1, z);
  cenario.add(coluna);
}
cena.add(cenario);
const mapa = new Octree().fromGraphNode(cenario); // uma vez, no começo

const corpo = new Capsule(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 2.7, 0), 0.3);
const boneco = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7), new THREE.MeshStandardMaterial({ color: "gold" }));
cena.add(boneco);

const velocidade = new THREE.Vector3();
const passo = new THREE.Vector3();
let rumo = 0;
aCadaQuadro((segundos, delta) => {
  const partes = 4; // quatro passinhos: ninguém pula por cima de uma parede fina
  for (let i = 0; i < partes; i++) {
    const dt = Math.min(delta, 0.05) / partes;
    velocidade.set(Math.sin(rumo) * 2.5, velocidade.y - 9.81 * dt, Math.cos(rumo) * 2.5);
    corpo.translate(passo.copy(velocidade).multiplyScalar(dt));

    const choque = mapa.capsuleIntersect(corpo);
    if (!choque) continue;
    corpo.translate(choque.normal.multiplyScalar(choque.depth)); // sai por onde entrou
    if (choque.normal.y > 0) velocidade.y = 0;                    // era chão
    if (Math.abs(choque.normal.y) < choque.depth * 0.5) rumo += 0.8; // era parede: vira
  }
  corpo.getCenter(boneco.position);
  if (boneco.position.length() > 6) rumo = Math.atan2(-boneco.position.x, -boneco.position.z); // volta ao meio
});
camera.position.set(0, 7, 10);
controles.target.set(0, 0, 0);
```

O boneco amarelo passeia sozinho por um chão ondulado, sobe e desce, e se desvia das colunas. Nenhum motor de física na página.

## Como a resposta é usada

**Um passinho**

```fluxo
andar -> perguntar ao mapa -> entrei 0,04 na parede -> sair 0,04 na direção da normal
```

O `normal` aponta para **fora** do que foi atingido, e o `depth` diz quanto você afundou. Multiplique um pelo outro, e o boneco está encostado de novo. Se a normal aponta para cima, ele pisa no chão.

## Qual usar

| Quero | Use |
| --- | --- |
| Personagem em cenário parado | `Octree` com `Capsule` |
| Mouse em cima de um modelo pesado | `three-mesh-bvh` |
| Muitas formas contra um cenário enorme | `three-mesh-bvh`, com `shapecast` |
| Caixas que caem e batem entre si | Um [motor de física](/conceitos/motor-de-fisica) |

> [!nao] A porta abriu e o boneco ainda bate nela
>
> O mapa é uma **foto** do cenário na hora em que foi montado. Deixe fora dele o que se mexe, e confira a porta separada, com uma caixa. Refazer a octree inteira por quadro não cabe no tempo.

> [!atencao] Um cenário só para bater
>
> Entregue ao `fromGraphNode` uma versão grosseira, sem folhas, maçanetas e corrimãos. No Blender, basta outro objeto, com nome combinado, escondido na página. O mapa monta mais rápido, e o jogador não engancha em enfeite.
