> [!definicao]
>
> Um **controlador de personagem** (*character controller*) responde a uma pergunta: "quero andar isto. **Quanto** dá para andar sem atravessar nada?". Ele não empurra ninguém nem obedece à gravidade. É um conselheiro.

> [!analogia] O robô aspirador
>
> Ele quer ir reto. Encosta no sofá e não insiste: **escorrega de lado** até achar passagem. Tapete baixo, sobe. Degrau alto, não. Quem decidiu a direção foi ele. Quem disse "por aqui não" foi o para-choque.

```animacao
robo-aspirador-threejs
```

## Por que não um corpo solto

Um corpo dinâmico empurrado por força anda como sabonete: demora a sair, demora a parar, tomba e rola na ladeira. Isso é física correta e jogo ruim. O personagem quer parar **já**, ficar em pé e subir a calçada. Por isso ele é **cinemático**: quem move é o código.

## Um boneco em um cenário

O `fisica.js` é o do [Rapier com Three.js](/conceitos/rapier-com-threejs).

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { camera, controles, aCadaQuadro } from "./palco.js";
import { mundo, criar, simular, caixa } from "./fisica.js";

function bloco(l, a, p, cor, x, y, z, inclinacao = 0) {
  const malha = caixa(l, a, p, cor);
  malha.position.set(x, y, z);
  malha.rotation.z = inclinacao;
  return criar(malha, "fixed", RAPIER.ColliderDesc.cuboid(l / 2, a / 2, p / 2));
}
bloco(14, 0.2, 8, "slategray", 0, -0.1, 0);
for (let i = 0; i < 4; i++) bloco(0.6, 0.25, 2, "tan", 1 + i * 0.6, 0.125 + i * 0.25, -1); // escada
bloco(2.5, 1, 2, "tan", 4.65, 0.5, -1);                                                   // patamar
bloco(3, 0.2, 2, "olivedrab", -3, 0.55, -1, -0.4);                                        // ladeira
bloco(0.3, 1.5, 3, "firebrick", 3, 0.75, 2);                                              // parede

const boneco = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.8), new THREE.MeshStandardMaterial({ color: "gold" }));
boneco.position.set(-1, 0.75, 0.8);
const corpo = criar(boneco, "kinematicPositionBased", RAPIER.ColliderDesc.capsule(0.4, 0.3));

const guia = mundo.createCharacterController(0.02); // folga entre o boneco e o mundo
guia.enableAutostep(0.35, 0.2, true);               // sobe degraus de até 0,35
guia.enableSnapToGround(0.3);                       // não sai voando ao descer
guia.setMaxSlopeClimbAngle(Math.PI / 4);            // encara até 45 graus

const teclas = new Set();
addEventListener("keydown", (e) => { if (e.code === "Space") e.preventDefault(); teclas.add(e.code); });
addEventListener("keyup", (e) => teclas.delete(e.code));
addEventListener("blur", () => teclas.clear());
const eixo = (menos, mais) => Number(teclas.has(mais)) - Number(teclas.has(menos));

let queda = 0;
const quero = new THREE.Vector3();
function andar(passo) {
  quero.set(eixo("KeyA", "KeyD"), 0, eixo("KeyW", "KeyS")).normalize().multiplyScalar(3 * passo);
  const noChao = guia.computedGrounded();
  if (noChao) queda = teclas.has("Space") ? 5 : -0.5; // um empurrãozinho mantém no chão
  else queda -= 9.81 * passo;
  quero.y = queda * passo;

  guia.computeColliderMovement(corpo.collider(0), quero); // a pergunta
  const posso = guia.computedMovement();                  // a resposta
  const { x, y, z } = corpo.translation();
  corpo.setNextKinematicTranslation({ x: x + posso.x, y: y + posso.y, z: z + posso.z });
}
camera.position.set(0, 5, 8);
controles.target.set(0.5, 0.5, 0);
controles.enabled = false;
camera.lookAt(0.5, 0.5, 0);
aCadaQuadro((segundos, delta) => simular(delta, andar));
```

Use `W`, `A`, `S` e `D`, e a barra de espaço para pular. O boneco amarelo sobe a escada sem pular, encara a ladeira verde e, na parede vermelha, em diagonal, **desliza** ao longo dela.

## Pergunta e resposta, em números

```js guia.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();
const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
mundo.createCollider(RAPIER.ColliderDesc.cuboid(0.1, 2, 5).setTranslation(1, 0, 0)); // parede em x = 1
const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());
const capsula = mundo.createCollider(RAPIER.ColliderDesc.capsule(0.4, 0.3), corpo);
const guia = mundo.createCharacterController(0.02);
mundo.step();

const perguntar = (nome, quero) => {
  guia.computeColliderMovement(capsula, quero);
  const p = guia.computedMovement();
  console.log(nome.padEnd(20), "quero", [quero.x, quero.z].join(" e "), "| posso", p.x.toFixed(2), "e", p.z.toFixed(2));
};
perguntar("longe da parede", { x: 0.2, y: 0, z: 0 });
perguntar("contra a parede", { x: 2, y: 0, z: 0 });
perguntar("na diagonal", { x: 2, y: 0, z: 2 });
```

```bash
node guia.js
```

```text saída
longe da parede      quero 0.2 e 0 | posso 0.20 e 0.00
contra a parede      quero 2 e 0 | posso 0.58 e 0.00
na diagonal          quero 2 e 2 | posso 0.58 e 2.00
```

De frente, ele para antes de encostar. Na diagonal, o pedaço que vai **ao longo** da parede sobrevive: é o deslizar.

## Pulo que dá gosto

| Truque | O que faz |
| --- | --- |
| Tolerância na beirada | Ainda pula um décimo de segundo depois de sair do chão |
| Pulo guardado | Apertou um pouco antes de pousar? Pula ao tocar |
| Altura pela tecla | Soltou cedo, corte a subida pela metade |
| Queda mais forte | Gravidade maior na descida: pulo menos flutuante |

São mentiras contra a física, e todo jogo de plataforma as usa. Sem elas, a pessoa jura que "apertou e não pulou".

## Empurrar caixas

O boneco cinemático é uma parede para os outros. Para que ele empurre com peso limitado, ligue `guia.setApplyImpulsesToDynamicBodies(true)` e dê a ele uma massa, com `guia.setCharacterMass(70)`.

> [!nao] O boneco treme ou afunda no chão
>
> A folga do `createCharacterController` está pequena demais. Use de 0,01 a 0,05 em um mundo em metros. E não chame a pergunta fora do passo da física, ou o boneco anda mais nas telas rápidas.

> [!atencao] Cápsula, e não caixa
>
> A base redonda sobe na quina do degrau e escorrega na beirada. Uma caixa engancha em tudo, até na emenda entre dois pedaços de chão.
