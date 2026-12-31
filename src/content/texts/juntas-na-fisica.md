> [!definicao]
>
> Uma **junta** (*joint*) amarra dois corpos e **retira movimentos**. Soltos, eles vão para onde quiserem. Com uma dobradiça, sobra um só: girar em volta de um eixo.

> [!analogia] O armário da cozinha
>
> A porta tem **dobradiça**: abre em arco. A gaveta tem **trilho**: vai e volta reto. O escorredor pende de uma **corrente**: balança para todo lado. Três encaixes, três jeitos de se mexer. Nenhum deles sai do armário.

```animacao
armario-da-cozinha-threejs
```

## Uma porta e uma corrente

O `fisica.js` é o do [Rapier com Three.js](/conceitos/rapier-com-threejs).

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { camera, controles, aCadaQuadro } from "./palco.js";
import { mundo, criar, simular, caixa } from "./fisica.js";

const chao = caixa(12, 0.2, 8, "slategray");
chao.position.y = -0.1;
criar(chao, "fixed", RAPIER.ColliderDesc.cuboid(6, 0.1, 4));

// 1. a porta: batente fixo, folha solta e uma dobradiça entre eles
const batente = caixa(0.2, 2.2, 0.2, "saddlebrown");
batente.position.set(-3, 1.1, 0);
const corpoDoBatente = criar(batente, "fixed", RAPIER.ColliderDesc.cuboid(0.1, 1.1, 0.1));
const folha = caixa(1.4, 2, 0.1, "peru");
folha.position.set(-2.15, 1.1, 0);
const corpoDaFolha = criar(folha, "dynamic", RAPIER.ColliderDesc.cuboid(0.7, 1, 0.05));
corpoDaFolha.setAngularDamping(0.8); // para aos poucos
const dobradica = mundo.createImpulseJoint(
  RAPIER.JointData.revolute({ x: 0.13, y: 0, z: 0 }, { x: -0.72, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }),
  corpoDoBatente, corpoDaFolha, true,
);
dobradica.setLimits(-1.9, 1.9); // radianos para cada lado

const bola = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 16), new THREE.MeshStandardMaterial({ color: "white" }));
bola.position.set(-1.8, 1, 3.5);
criar(bola, "dynamic", RAPIER.ColliderDesc.ball(0.35).setDensity(3)).setLinvel({ x: 0, y: 2, z: -7 }, true);

// 2. a corrente: cada elo preso ao de cima por uma junta esférica
const gancho = caixa(0.4, 0.2, 0.4, "silver");
gancho.position.set(1.5, 4, 0);
let deCima = criar(gancho, "fixed", RAPIER.ColliderDesc.cuboid(0.2, 0.1, 0.2));
let ponta = { x: 0, y: 0, z: 0 };
for (let i = 0; i < 7; i++) {
  const elo = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3), new THREE.MeshStandardMaterial({ color: "gold" }));
  elo.position.set(1.5 + (i + 0.5) * 0.4, 4, 0); // nasce deitada, para balançar ao soltar
  elo.rotation.z = Math.PI / 2;
  const corpo = criar(elo, "dynamic", RAPIER.ColliderDesc.capsule(0.15, 0.07));
  mundo.createImpulseJoint(RAPIER.JointData.spherical(ponta, { x: 0, y: 0.2, z: 0 }), deCima, corpo, true);
  deCima = corpo;
  ponta = { x: 0, y: -0.2, z: 0 };
}
const peso = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35), new THREE.MeshStandardMaterial({ color: "tomato", flatShading: true }));
peso.position.set(1.5 + 7 * 0.4 + 0.35, 4, 0);
mundo.createImpulseJoint(
  RAPIER.JointData.spherical(ponta, { x: -0.35, y: 0, z: 0 }),
  deCima, criar(peso, "dynamic", RAPIER.ColliderDesc.ball(0.35)), true,
);
camera.position.set(0, 2.5, 8.5);
controles.target.set(0, 1.8, 0);
aCadaQuadro((segundos, delta) => simular(delta));
```

A bola bate na porta, e ela abre girando no batente. Ao lado, uma corrente dourada solta da horizontal **balança** com um peso vermelho na ponta.

## Os pontos de encaixe

Toda junta recebe **duas âncoras**: o ponto do encaixe visto do primeiro corpo e o mesmo ponto visto do segundo. Cada um conta a partir do **próprio centro**. Na porta: o encaixe está 0,13 à direita do meio do batente e 0,72 à esquerda do meio da folha.

Se as âncoras não coincidem na montagem, o motor puxa os corpos com força até juntá-las, e a peça voa no primeiro passo.

| Junta | Sobra de movimento | Onde |
| --- | --- | --- |
| `fixed` | Nenhum | Colar duas peças que podem quebrar |
| `revolute` | Girar em um eixo | Porta, roda, joelho |
| `prismatic` | Correr em um eixo | Gaveta, elevador, pistão |
| `spherical` | Girar para todo lado | Corrente, ombro |
| `rope` | Tudo, até o comprimento máximo | Corda frouxa |
| `spring` | Tudo, com puxão de volta | Mola, elástico |

## Motor e limite

```js motor.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();
const mundo = new RAPIER.World({ x: 0, y: 0, z: 0 });
const parede = mundo.createRigidBody(RAPIER.RigidBodyDesc.fixed());
const gaveta = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic());
mundo.createCollider(RAPIER.ColliderDesc.cuboid(0.3, 0.1, 0.3), gaveta);

const trilho = mundo.createImpulseJoint(
  RAPIER.JointData.prismatic({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), parede, gaveta, true);
trilho.setLimits(0, 0.5);                 // fechada em 0, aberta em 0,5
trilho.configureMotorVelocity(0.4, 10);   // abre a 0,4 por segundo

for (let passo = 1; passo <= 120; passo++) {
  mundo.step();
  if (passo % 30 === 0) console.log((passo / 60).toFixed(1), "s | aberta", gaveta.translation().z.toFixed(2));
}
```

```bash
node motor.js
```

```text saída
0.5 s | aberta 0.16
1.0 s | aberta 0.36
1.5 s | aberta 0.50
2.0 s | aberta 0.50
```

O motor empurra, e o limite segura em 0,5. O `configureMotorPosition` leva até um ponto, como a porta automática que volta a fechar.

## O boneco que despenca

Um **ragdoll** (boneco de pano) é uma cápsula para cada parte do corpo, com junta esférica nos ombros e quadris e `revolute` com limite nos joelhos e cotovelos. Durante o jogo, quem manda é a [animação](/conceitos/animationmixer). Na queda, você cria os corpos na pose do momento e passa a copiar os giros deles para os ossos.

> [!nao] A corrente estica como chiclete
>
> O motor resolve as juntas em voltas, e poucas voltas deixam folga. Use menos elos, elos mais pesados, ou aumente `mundo.numSolverIterations`. Um peso enorme na ponta de elos leves é a causa mais comum.

> [!atencao] Desligue o choque entre vizinhos
>
> Dois elos presos pela mesma junta se encostam sempre, e a briga entre o contato e a junta faz tremer. Chame `setContactsEnabled(false)` na junta: o par continua preso e deixa de se empurrar.
