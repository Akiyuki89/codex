> [!definicao]
>
> Até aqui, o JavaScript calculava o lugar de cada ponto e **enviava a lista** à placa de vídeo, em todo quadro. Calcular **na GPU** é mandar a **fórmula** uma vez só. Depois disso, viaja apenas a hora, e cada ponto faz a sua conta, todos ao mesmo tempo.

> [!analogia] A ginástica na quadra
>
> O instrutor pode ir de aluno em aluno e levantar cada braço. Com quarenta, a aula acaba antes. Ou ele ensina o movimento **uma vez** e depois só conta: "um, dois, três". Cada um se mexe sozinho, no lugar em que está.

```animacao
ginastica-na-quadra-threejs
```

## Quanto custa no JavaScript

```js custo.js
const total = 300000;
const lugares = new Float32Array(total * 3);
let ms = 0;
for (let quadro = 0; quadro < 30; quadro++) {
  const inicio = performance.now();
  for (let i = 0; i < total; i++) {
    lugares[i * 3 + 1] = Math.sin(lugares[i * 3] + quadro * 0.016) * 0.3 + Math.cos(i + quadro * 0.016) * 0.1;
  }
  ms += performance.now() - inicio;
}
console.log("a conta leva", (ms / 30).toFixed(1), "ms por quadro, e só cabem 16,7");
console.log("a lista tem", (lugares.byteLength / 1024 / 1024).toFixed(1), "MB para enviar, 60 vezes por segundo");
```

```bash
node custo.js
```

```text saída
a conta leva 3.8 ms por quadro, e só cabem 16,7
a lista tem 3.4 MB para enviar, 60 vezes por segundo
```

Em um celular, o tempo é várias vezes maior. O envio também pesa. É dos dois que a gente se livra.

## A fórmula dentro do material

Um **shader** é um programinha que roda na placa de vídeo. Não precisa escrever um inteiro: o `onBeforeCompile` deixa enfiar algumas linhas no que o `PointsMaterial` já tem.

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const total = 300000;
const lugares = new Float32Array(total * 3);
for (let i = 0; i < total; i++) {
  lugares[i * 3] = THREE.MathUtils.randFloatSpread(12);
  lugares[i * 3 + 2] = THREE.MathUtils.randFloatSpread(12);
}
const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.BufferAttribute(lugares, 3));

const tempo = { value: 0 }; // o único número que muda
const material = new THREE.PointsMaterial({ color: "deepskyblue", size: 0.02 });
material.onBeforeCompile = (shader) => {
  shader.uniforms.tempo = tempo;
  shader.vertexShader = "uniform float tempo;\n" + shader.vertexShader.replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
     float longe = length(position.xz);
     transformed.y += sin(longe * 3.0 - tempo * 2.0) * 0.35 / (1.0 + longe * 0.4);`,
  );
};

const mar = new THREE.Points(forma, material);
mar.frustumCulled = false; // o Three.js não sabe que os pontos se mexem
cena.add(mar);
camera.position.set(0, 3, 7);

aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Trezentos mil pontos azuis ondulam em círculos, como a água depois da pedra. O JavaScript faz **uma** conta por quadro: guardar a hora. As linhas entre crases estão em **GLSL**, a linguagem dos shaders: `transformed` é a posição que o material vai usar, e os números precisam de ponto, como `2.0`.

## Quando a fórmula não basta

A onda não tem memória: dada a hora, o lugar é um só. Já um enxame que persegue o mouse depende de **onde cada ponto estava** e da sua velocidade.

```ramos
O lugar do ponto depende de quê?
Só da hora -> fórmula no vertex shader
Do quadro anterior -> compute shader, no WebGPURenderer
Do quadro anterior, em WebGL puro -> GPUComputationRenderer, dos addons
Poucas centenas de pontos -> JavaScript mesmo
```

Um **compute shader** é um programa da GPU que não pinta nada: só faz contas e guarda o resultado lá mesmo. O Three.js escreve um para você, em **TSL**, a linguagem de shaders dele em JavaScript:

```js enxame.js
import * as THREE from "three/webgpu";
import { Fn, float, hash, instancedArray, instanceIndex, uniform, vec3 } from "three/tsl";

const total = 50000;
const lugares = instancedArray(total, "vec3"); // moram na placa de vídeo
const pressas = instancedArray(total, "vec3");
const ima = uniform(new THREE.Vector3());

const espalhar = Fn(() => {
  const sorteio = (n) => hash(instanceIndex.add(n * total)).sub(0.5);
  lugares.element(instanceIndex).assign(vec3(sorteio(1), sorteio(2), sorteio(3)).mul(6));
})().compute(total);

const passo = Fn(() => {
  const lugar = lugares.element(instanceIndex);
  const pressa = pressas.element(instanceIndex);
  const falta = ima.sub(lugar);
  const puxao = falta.normalize().mul(float(0.004).div(falta.length().add(0.5)));
  pressa.addAssign(puxao);  // lembra da velocidade anterior
  pressa.mulAssign(0.99);   // e perde um pouco
  lugar.addAssign(pressa);
})().compute(total);

const material = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
material.positionNode = lugares.toAttribute();
material.scaleNode = float(0.02);
material.colorNode = vec3(1, 0.45, 0.15);
material.opacityNode = float(0.6);
const enxame = new THREE.Sprite(material);
enxame.count = total;
enxame.frustumCulled = false;

const cena = new THREE.Scene();
cena.background = new THREE.Color("black");
cena.add(enxame);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 50);
camera.position.z = 7;
const renderer = new THREE.WebGPURenderer();
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
await renderer.init();
renderer.compute(espalhar); // uma vez

renderer.setAnimationLoop((ms) => {
  ima.value.set(Math.sin(ms / 900) * 2, Math.cos(ms / 700) * 1.2, 0);
  renderer.compute(passo);  // todo quadro
  renderer.render(cena, camera);
});
```

Um enxame alaranjado corre atrás de um ímã invisível, passa do ponto e volta. Nenhuma posição jamais voltou ao JavaScript.

Repare que o passo aqui é por **quadro**. Em uma tela de 120 quadros, ele corre o dobro. Em um projeto de verdade, multiplique pela duração do quadro, como em [medir o tempo](/conceitos/timer-e-delta).

> [!nao] O JavaScript não sabe onde os pontos estão
>
> As posições vivem na placa de vídeo. O raycaster, a caixa em volta e a sua lógica de jogo enxergam o lugar **original**. Se o tiro precisa acertar a partícula, ela deve ser calculada no JavaScript.

> [!atencao] Comece pela fórmula
>
> A maior parte dos efeitos de fundo, como neve, ondas, estrelas e poeira, não tem memória. A versão do vertex shader funciona em qualquer navegador com WebGL, e são três linhas.
