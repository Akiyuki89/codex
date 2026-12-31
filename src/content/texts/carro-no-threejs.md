> [!definicao]
>
> O carro de jogo quase nunca tem rodas que rolam. Ele é uma **caixa** com quatro **raios** para baixo. Cada raio mede a distância até o chão e empurra de volta, como uma mola. A técnica se chama *raycast vehicle*.

> [!analogia] O carrinho de rolimã
>
> Uma tábua e quatro pontos de apoio. Você pende o corpo para um lado, e aquele lado abaixa. Vira o eixo da frente, e o carrinho vira. Ninguém precisa entender de engrenagem: só de **onde ele toca o chão** e de quanto pesa em cada canto.

```animacao
carrinho-de-rolima-threejs
```

## Um carro para dirigir

O `fisica.js` é o do [Rapier com Three.js](/conceitos/rapier-com-threejs).

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";
import { mundo, criar, simular, caixa } from "./fisica.js";

const pista = caixa(80, 0.2, 80, "#5b6770");
pista.position.y = -0.1;
criar(pista, "fixed", RAPIER.ColliderDesc.cuboid(40, 0.1, 40));
const marcas = new THREE.GridHelper(80, 40, "white", "darkgray");
marcas.position.y = 0.02; // um fio acima do chão
cena.add(marcas);
const rampa = caixa(4, 0.2, 5, "orange");
rampa.position.set(0, 0.5, 12);
rampa.rotation.x = -0.25;
criar(rampa, "fixed", RAPIER.ColliderDesc.cuboid(2, 0.1, 2.5));

// a lataria: o corpo é uma caixa; a cabine é só enfeite
const carro = caixa(1.6, 0.5, 3.2, "crimson");
const cabine = caixa(1.3, 0.45, 1.5, "lightblue");
cabine.position.set(0, 0.45, -0.2);
carro.add(cabine);
carro.position.y = 1;
const corpo = criar(carro, "dynamic", RAPIER.ColliderDesc.cuboid(0.8, 0.25, 1.6).setMass(300).setTranslation(0, -0.2, 0));

const veiculo = mundo.createVehicleController(corpo);
const RAIO = 0.35;
const rodas = [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]].map(([x, z], i) => {
  //                 encaixe          mola para baixo        eixo da roda         comprimento, raio
  veiculo.addWheel({ x, y: -0.1, z }, { x: 0, y: -1, z: 0 }, { x: -1, y: 0, z: 0 }, 0.35, RAIO);
  veiculo.setWheelSuspensionStiffness(i, 30);
  veiculo.setWheelFrictionSlip(i, 2); // aderência
  const roda = new THREE.Mesh(
    new THREE.CylinderGeometry(RAIO, RAIO, 0.25, 12).rotateZ(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: "#222222", flatShading: true }),
  );
  roda.rotation.order = "YXZ"; // primeiro vira, depois rola
  roda.position.set(x, 0, z);
  carro.add(roda);
  return roda;
});

const teclas = new Set();
addEventListener("keydown", (e) => { if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); teclas.add(e.code); });
addEventListener("keyup", (e) => teclas.delete(e.code));
const eixo = (menos, mais) => Number(teclas.has(mais)) - Number(teclas.has(menos));

let volante = 0;
function dirigir(passo) {
  volante = THREE.MathUtils.damp(volante, eixo("ArrowRight", "ArrowLeft") * 0.5, 6, passo);
  for (const i of [0, 1]) veiculo.setWheelSteering(i, volante);                              // frente: vira
  for (const i of [2, 3]) veiculo.setWheelEngineForce(i, eixo("ArrowDown", "ArrowUp") * 900); // trás: empurra
  for (const i of [0, 1, 2, 3]) veiculo.setWheelBrake(i, teclas.has("Space") ? 8 : 0);
  veiculo.updateVehicle(passo);
}

controles.enabled = false;
const atras = new THREE.Vector3();
aCadaQuadro((segundos, delta) => {
  simular(delta, dirigir);
  rodas.forEach((roda, i) => {
    roda.position.y = -0.1 - (veiculo.wheelSuspensionLength(i) ?? 0.35);
    roda.rotation.set(veiculo.wheelRotation(i), veiculo.wheelSteering(i), 0);
  });
  atras.set(0, 2.6, -7).applyQuaternion(carro.quaternion).add(carro.position); // a câmera persegue
  atras.y = Math.max(atras.y, 1);
  camera.position.lerp(atras, 1 - Math.exp(-4 * delta));
  camera.lookAt(carro.position);
});
```

Acelere com a seta para cima, vire com as laterais, freie com o espaço. O carro vermelho pende na curva, as rodas da frente viram, e a rampa laranja o faz saltar.

## O que o raio mede

**Cada roda, em cada passo**

```fluxo
raio para baixo -> achou o chão a 0,28 -> a mola queria 0,35 -> empurra para cima -> o carro se equilibra
```

Quando uma roda perde o chão, o raio não acha nada. Ela deixa de empurrar, e o canto daquele lado cai. É isso que faz o carro parecer pesado ao subir na calçada.

## Ajustar o jeito de dirigir

| Está assim | Mexa em |
| --- | --- |
| Capota na curva | Abaixe o colisor, como o `setTranslation(0, -0.2, 0)` acima, ou diminua a aderência |
| Desliza como no gelo | `setWheelFrictionSlip` maior |
| Quica como bola | `setWheelSuspensionRelaxation` e `Compression` maiores |
| Raspa o chão | `setWheelSuspensionStiffness` maior |
| Vira demais em alta velocidade | Diminua o volante conforme `currentVehicleSpeed()` |

Mude **um** número por vez e dirija um minuto. O acerto de um carro é gosto, e não fórmula.

## Rodas de verdade?

Dá para fazer rodas como corpos, com [juntas](/conceitos/juntas-na-fisica) `revolute`. Fica mais real em um trator que passa por cima de pedras. Também treme mais, pesa mais e é difícil de acertar. Quase todo jogo de corrida usa os raios.

> [!nao] O carro anda de lado ou de ré
>
> A frente dele, neste exemplo, é o **`+z`**, e o eixo da roda aponta para `-x`. Se o modelo que você baixou olha para outro lado, gire o **desenho** dentro de um grupo. Não gire o corpo.

> [!atencao] O barulho do motor é metade do carro
>
> Um som curto em repetição, com `playbackRate` que sobe com a velocidade, muda tudo. Veja [som 3D](/conceitos/som-3d) para prendê-lo ao carro.
