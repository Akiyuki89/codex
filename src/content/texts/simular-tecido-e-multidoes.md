> [!definicao]
>
> Muita simulação é a mesma receita: uma lista de pontos, **forças** que dependem dos vizinhos e um passo de movimento. Em um **tecido**, os vizinhos são fixos, ligados por molas. Em uma **multidão**, vizinho é quem estiver perto naquela hora.

> [!analogia] A rede de pesca
>
> Segure uma rede por dois cantos. Puxe um nó, e os quatro nós em volta vêm junto; depois os vizinhos deles, cada vez menos. Nenhum nó conhece a rede inteira. Ele só sente as **quatro cordas** amarradas nele, e disso sai o formato todo.

```animacao
rede-de-pesca-threejs
```

## Um pano e uma bola

```js cena.js
import * as THREE from "three/webgpu";
import { Fn, If, instancedArray, instanceIndex, int, length, uniform, vec3, vertexIndex } from "three/tsl";
import { cena, camera, renderer, aCadaQuadro } from "./palco-gpu.js";

const lado = 40, total = lado * lado, natural = 3 / (lado - 1), raio = 0.55;
const inicio = new Float32Array(total * 3);
for (let i = 0; i < total; i++) {
  inicio.set([(i % lado) * natural - 1.5, 1.5 - Math.floor(i / lado) * natural, 0], i * 3);
}
const lugares = instancedArray(inicio, "vec3").setPBO(true); // leio os vizinhos
const pressas = instancedArray(total, "vec3"), forcas = instancedArray(total, "vec3");
const bola = uniform(new THREE.Vector3());
const coluna = instanceIndex.mod(lado), linha = instanceIndex.div(lado);

const sentir = Fn(() => {
  const eu = lugares.element(instanceIndex).toVar();
  const forca = vec3(0, -0.0004, 0).toVar(); // o peso
  const mola = (existe, salto) => If(existe, () => {
    const corda = lugares.element(int(instanceIndex).add(salto)).sub(eu).toVar();
    const tamanho = length(corda).max(0.0001).toVar();
    forca.addAssign(corda.div(tamanho).mul(tamanho.sub(natural)).mul(0.25)); // esticou, puxa
  });
  mola(coluna.greaterThan(0), -1);
  mola(coluna.lessThan(lado - 1), 1);
  mola(linha.greaterThan(0), -lado);
  mola(linha.lessThan(lado - 1), lado);
  forcas.element(instanceIndex).assign(forca);
})().compute(total);

const mover = Fn(() => {
  const pressa = pressas.element(instanceIndex).add(forcas.element(instanceIndex)).mul(0.985).toVar();
  const lugar = lugares.element(instanceIndex).add(pressa).toVar();
  const fora = lugar.sub(bola).toVar(), longe = length(fora).toVar();
  If(longe.lessThan(raio), () => { // entrou na bola: volta para a casca
    lugar.assign(bola.add(fora.div(longe).mul(raio)));
    pressa.mulAssign(0.5);
  });
  If(linha.greaterThan(0), () => { lugares.element(instanceIndex).assign(lugar); }); // a de cima está presa
  pressas.element(instanceIndex).assign(pressa);
})().compute(total);

const material = new THREE.MeshStandardNodeMaterial({ color: "tomato", side: THREE.DoubleSide, flatShading: true });
material.positionNode = lugares.element(vertexIndex);
const pano = new THREE.Mesh(new THREE.PlaneGeometry(3, 3, lado - 1, lado - 1), material);
pano.frustumCulled = false;
const bolinha = new THREE.Mesh(new THREE.SphereGeometry(raio - 0.05, 48, 32), new THREE.MeshStandardMaterial({ color: "steelblue" }));
cena.add(pano, bolinha);
camera.position.set(2.5, 2, 4);

aCadaQuadro((segundos) => {
  bolinha.position.set(Math.sin(segundos * 0.9) * 0.8, -0.3, Math.cos(segundos * 0.9) * 1.4);
  bola.value.copy(bolinha.position);
  for (let i = 0; i < 6; i++) { renderer.compute(sentir); renderer.compute(mover); } // seis passos miúdos
});
```

Uma cortina vermelha presa em cima, com 1.600 pontos. A bola azul atravessa, empurra, e o pano a abraça e escorrega de volta, com dobras.

## Dois passos, e não um

`sentir` só lê lugares e só escreve forças. `mover` só escreve lugares. Se fosse tudo junto, um ponto leria o vizinho **já mudado**, e outro leria o antigo. É a mesma regra das duas listas do [Jogo da Vida](/conceitos/compute-shaders).

| Número | Aumentar faz |
| --- | --- |
| `0.25`, a mola | Pano mais firme; acima de certo ponto, **explode** |
| `0.985`, o que sobra | Perto de 1, balança muito tempo |
| Passos por quadro | Mais firme e estável, mais caro |
| `lado` | Mais dobras; precisa de mais passos |

Um tecido de verdade tem também molas na diagonal, que evitam que o quadrado vire losango, e molas de dois em dois, contra a dobra seca.

## Multidão

Cada pessoa olha para **todas** as outras e se afasta de quem está perto demais. Todas querem chegar à luz:

```js multidao.js
import * as THREE from "three/webgpu";
import { Fn, If, Loop, atan, cos, hash, instancedArray, instanceIndex, length, positionLocal, sin, uniform, vec2, vec3 } from "three/tsl";
import { cena, camera, renderer, aCadaQuadro } from "./palco-gpu.js";

const total = 400;
const lugares = instancedArray(total, "vec2").setPBO(true), pressas = instancedArray(total, "vec2");
const luz = uniform(new THREE.Vector2());

renderer.compute(Fn(() => {
  lugares.element(instanceIndex).assign(vec2(hash(instanceIndex), hash(instanceIndex.add(total))).sub(0.5).mul(8));
})().compute(total));

const decidir = Fn(() => {
  const eu = lugares.element(instanceIndex).toVar();
  const vontade = luz.sub(eu).toVar();
  vontade.assign(vontade.div(length(vontade).max(0.5)).mul(0.0016)); // ir até a luz
  Loop(total, ({ i }) => {
    const fora = eu.sub(lugares.element(i)).toVar(), longe = length(fora).toVar();
    If(longe.greaterThan(0.0001).and(longe.lessThan(0.32)), () => {
      vontade.addAssign(fora.div(longe).mul(longe.oneMinus().mul(0.003))); // com licença
    });
  });
  pressas.element(instanceIndex).assign(pressas.element(instanceIndex).add(vontade).mul(0.93));
})().compute(total);
const andar = Fn(() => { lugares.element(instanceIndex).addAssign(pressas.element(instanceIndex)); })().compute(total);

const lugar = lugares.element(instanceIndex), pressa = pressas.element(instanceIndex);
const giro = atan(pressa.x, pressa.y);
const p = positionLocal;
const material = new THREE.MeshStandardNodeMaterial();
material.positionNode = vec3(
  p.x.mul(cos(giro)).add(p.z.mul(sin(giro))).add(lugar.x), p.y, p.z.mul(cos(giro)).sub(p.x.mul(sin(giro))).add(lugar.y),
);
material.colorNode = vec3(hash(instanceIndex), 0.5, hash(instanceIndex.add(7)));
const corpo = new THREE.ConeGeometry(0.1, 0.4, 5).rotateX(Math.PI / 2).translate(0, 0.1, 0);
const gente = new THREE.InstancedMesh(corpo, material, total);
const matriz = new THREE.Matrix4();
for (let i = 0; i < total; i++) gente.setMatrixAt(i, matriz);
gente.frustumCulled = false;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2c3a4f" }));
const poste = new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshBasicMaterial({ color: "gold" }));
cena.add(gente, chao, poste);
camera.position.set(0, 6, 7);

aCadaQuadro((segundos) => {
  luz.value.set(Math.sin(segundos * 0.4) * 3, Math.cos(segundos * 0.4) * 3);
  poste.position.set(luz.value.x, 0.8, luz.value.y);
  for (let i = 0; i < 2; i++) { renderer.compute(decidir); renderer.compute(andar); }
});
```

Quatrocentas setinhas coloridas seguem a luz dourada, em bando, sem se amontoar. Elas apontam para onde andam.

Cada uma olha as 400: são 160 mil comparações por passo. Com 10 mil pessoas, seriam **cem milhões**. A saída é dividir o chão em quadrados e olhar só os vizinhos: outro compute separa as pessoas por quadrado antes.

> [!nao] O pano tremeu e sumiu da tela
>
> A simulação **explodiu**: a mola corrigiu demais, passou do ponto e corrigiu mais ainda. Diminua a força da mola ou o peso, ou faça mais passos miúdos. E salve sempre a velocidade nova **antes** de usá-la no lugar.

> [!atencao] Nem tudo precisa ser simulado
>
> Uma bandeira ao fundo se resolve com um [seno nos vértices](/conceitos/vertices-no-tsl), que não explode nunca. Simule só o que alguém vai **tocar**, como o pano que a bola empurra.
