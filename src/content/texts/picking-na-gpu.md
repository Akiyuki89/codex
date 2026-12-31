> [!definicao]
>
> O raio comum pergunta a **cada triângulo**: "bati em você?". Em um modelo grande, são centenas de milhares de perguntas por movimento do mouse. Há dois jeitos de escapar: **organizar** os triângulos ou deixar a **placa de vídeo** responder.

> [!analogia] As cadeiras do estádio
>
> Achar a cadeira 14 da fila J perguntando de uma em uma leva a tarde. Com placas de **setor, fila e número**, são três passos. Outra ideia: pinte **cada cadeira de uma cor diferente**, tire uma foto e veja a cor no ponto que interessa.

```animacao
cadeiras-do-estadio-threejs
```

## O índice: BVH

Uma BVH é uma árvore de caixas. A caixa grande contém duas menores, e assim por diante. Se o raio não toca a caixa, **tudo** o que está dentro dela é descartado de uma vez. A biblioteca `three-mesh-bvh` faz isso:

```bash
npm install three-mesh-bvh
```

```js indice.js
import * as THREE from "three";
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from "three-mesh-bvh";

const geometria = new THREE.TorusKnotGeometry(1, 0.35, 1500, 100);
const malha = new THREE.Mesh(geometria);
const raio = new THREE.Raycaster();
const alvo = new THREE.Vector3();
const origem = new THREE.Vector3(0, 0, 5);

function medir() {
  const inicio = performance.now();
  let acertos = 0;
  for (let i = 0; i < 60; i++) {
    alvo.set(Math.sin(i) * 1.3, Math.cos(i * 1.7) * 1.3, 0);
    raio.set(origem, alvo.sub(origem).normalize());
    acertos += raio.intersectObject(malha).length > 0;
  }
  return { ms: performance.now() - inicio, acertos };
}

console.log("triângulos:", geometria.index.count / 3);
const comum = medir();

// liga o índice em todas as geometrias do projeto
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;
geometria.computeBoundsTree();
const comIndice = medir();

console.log("mesmos acertos:", comum.acertos === comIndice.acertos);
console.log("com o índice foi mais de 20 vezes mais rápido:", comum.ms / comIndice.ms > 20);
```

```bash
node indice.js
```

```text saída
triângulos: 300000
mesmos acertos: true
com o índice foi mais de 20 vezes mais rápido: true
```

O raio continua o mesmo: `intersectObjects`, acertos e pontos. Muda só quem procura. Se você quer apenas o mais perto, ligue também `raio.firstHitOnly = true`.

Montar o índice toma um tempo na primeira vez e ocupa memória. Faça no carregamento, e não no clique. Se a geometria mudar de forma, refaça.

## A foto de cores

Agora, dez mil caixas em um `InstancedMesh`. A ideia: desenhar a cena em segredo, com cada caixa pintada do **seu número**, e ler a cor de um único pixel.

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const total = 10000;
const forma = new THREE.BoxGeometry(0.14, 0.14, 0.14);
const caixas = new THREE.InstancedMesh(forma, new THREE.MeshStandardMaterial(), total);
const secreta = new THREE.InstancedMesh(forma, new THREE.MeshBasicMaterial({ toneMapped: false }), total);
const matriz = new THREE.Matrix4();
const cor = new THREE.Color();
for (let i = 0; i < total; i++) {
  matriz.setPosition((i % 100) * 0.2 - 10, 0, Math.floor(i / 100) * 0.2 - 14);
  caixas.setMatrixAt(i, matriz);
  secreta.setMatrixAt(i, matriz);
  caixas.setColorAt(i, cor.setHSL((i % 100) / 100, 0.6, 0.55));
  secreta.setColorAt(i, cor.setHex(i + 1, THREE.LinearSRGBColorSpace)); // o número vira cor
}
cena.add(caixas);

const cenaSecreta = new THREE.Scene().add(secreta);
const umPixel = new THREE.WebGLRenderTarget(1, 1);
const leitura = new Uint8Array(4);

async function quemEsta(x, y) {
  camera.setViewOffset(innerWidth, innerHeight, x, y, 1, 1); // só este pixel
  renderer.setRenderTarget(umPixel);
  renderer.render(cenaSecreta, camera);
  renderer.setRenderTarget(null);
  camera.clearViewOffset();
  await renderer.readRenderTargetPixelsAsync(umPixel, 0, 0, 1, 1, leitura);
  return ((leitura[0] << 16) | (leitura[1] << 8) | leitura[2]) - 1; // -1: nada
}

renderer.domElement.addEventListener("click", async (evento) => {
  const numero = await quemEsta(evento.clientX, evento.clientY);
  console.log(numero < 0 ? "nada aqui" : `caixa ${numero}`);
  if (numero < 0) return;
  caixas.setColorAt(numero, cor.set("white"));
  caixas.instanceColor.needsUpdate = true;
});
camera.position.set(0, 3, 6);
```

O que aparece no console:

```text console
caixa 7150
caixa 8244
nada aqui
```

Três cores de 8 bits dão mais de 16 milhões de números, e sobram para qualquer cena.

## Qual usar

| | Raio comum | Raio com BVH | Foto de cores |
| --- | --- | --- | --- |
| Bom para | Até alguns milhares de triângulos | Modelos grandes | Muitas cópias, formas deformadas |
| Devolve | Ponto, face, uv | Ponto, face, uv | Só quem foi |
| Resposta | Na hora | Na hora | Um ou dois quadros depois |
| Forma mudada na placa | Não vê | Não vê | Vê |

A última linha importa: um personagem dobrado pelo esqueleto ou uma bandeira que balança no shader existem **só na placa**. A foto enxerga a forma final.

> [!nao] O número volta errado
>
> A cor passou por alguma correção no caminho. Use `LinearSRGBColorSpace` ao guardar, `toneMapped: false` no material, e um alvo sem suavização de bordas. Uma borda misturada daria o número de outra caixa.

> [!atencao] Antes de tudo, simplifique o alvo
>
> Um carro de 300 mil triângulos pode ser clicado por **cinco caixas invisíveis**: portas, capô e teto. Nem índice nem foto: o raio comum resolve em um instante.
