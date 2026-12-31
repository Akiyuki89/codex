> [!definicao]
>
> **Colisão** é o aviso de que duas formas se tocaram. **Sensor** é uma forma que só **percebe**: você passa por dentro, e ela avisa. Moeda, linha de chegada, porta automática e poça de lava são sensores.

> [!analogia] O sino da porta da loja
>
> A porta de vidro barra quem anda distraído: isso é uma colisão. O **sininho** acima dela não barra ninguém. Você passa, ele toca, e a vendedora levanta a cabeça. O sensor é o sininho: percebe, avisa e deixa passar.

```animacao
sino-da-porta-threejs
```

## Som no choque e contagem na cesta

O `fisica.js` é o do [Rapier com Three.js](/conceitos/rapier-com-threejs). Só o passo muda: agora ele recebe uma **fila de avisos**.

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";
import { mundo, criar, caixa } from "./fisica.js";

const chao = caixa(10, 0.2, 6, "slategray");
chao.position.y = -0.1;
criar(chao, "fixed", RAPIER.ColliderDesc.cuboid(5, 0.1, 3));

// a zona da cesta: um sensor, desenhado como vidro
const zona = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2), new THREE.MeshStandardMaterial({ color: "gold", transparent: true, opacity: 0.3 }));
zona.position.set(0, 1.5, 0);
cena.add(zona);
const sensor = mundo.createCollider(
  RAPIER.ColliderDesc.cuboid(1, 0.5, 1).setTranslation(0, 1.5, 0)
    .setSensor(true)
    .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), // sem isto, silêncio
);

const bolas = new Map(); // número do colisor -> malha
for (let i = 0; i < 12; i++) {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), new THREE.MeshStandardMaterial({ color: "white" }));
  bola.position.set(THREE.MathUtils.randFloatSpread(6), 3 + i * 0.5, THREE.MathUtils.randFloatSpread(1));
  const corpo = criar(bola, "dynamic", RAPIER.ColliderDesc.ball(0.25).setRestitution(0.5));
  bolas.set(corpo.collider(0).handle, { bola, corpo });
}

let pontos = 0;
const placar = document.createElement("p");
placar.style.cssText = "position:fixed;top:0;left:16px;color:white;font:24px sans-serif";
document.body.append(placar);

const avisos = new RAPIER.EventQueue(true);
aCadaQuadro(() => {
  mundo.step(avisos);
  avisos.drainCollisionEvents((a, b, comecou) => {
    if (!comecou) return;                                      // só me interessa a entrada
    const quem = bolas.get(a === sensor.handle ? b : a);
    quem.bola.material.color.set("tomato");
    placar.textContent = `Passaram pela cesta: ${++pontos}`;
  });
  for (const { bola, corpo } of bolas.values()) bola.position.copy(corpo.translation());
});
camera.position.set(0, 3, 9);
controles.target.set(0, 1.5, 0);
```

Bolas brancas chovem. As que atravessam a caixa dourada ficam **vermelhas**, e o placar soma. Nenhuma desvia: o sensor não é sólido.

## O que o aviso traz

O motor entrega **dois números** e um sim ou não: quem, com quem, e se o toque começou ou acabou. O número é o `handle` do colisor. Por isso o `Map`: ele leva do número de volta à sua malha.

```js avisos.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();
const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
const avisos = new RAPIER.EventQueue(true);
const nomes = new Map();

const zona = mundo.createCollider(RAPIER.ColliderDesc.cuboid(1, 0.5, 1).setTranslation(0, 3, 0).setSensor(true)
  .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS));
const chao = mundo.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.1, 5));
const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 6, 0));
const bola = mundo.createCollider(RAPIER.ColliderDesc.ball(0.3)
  .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS), corpo);
nomes.set(zona.handle, "zona").set(chao.handle, "chão").set(bola.handle, "bola");

for (let passo = 1; passo <= 90; passo++) {
  mundo.step(avisos);
  avisos.drainCollisionEvents((a, b, comecou) =>
    console.log("passo", passo, "|", nomes.get(a), "e", nomes.get(b), "|", comecou ? "encostou" : "largou"));
  avisos.drainContactForceEvents((e) => {
    if (e.totalForceMagnitude() > 20) console.log("passo", passo, "| pancada de", Math.round(e.totalForceMagnitude()), "newtons");
  });
}
```

```bash
node avisos.js
```

```text saída
passo 42 | zona e bola | encostou
passo 54 | zona e bola | largou
passo 65 | chão e bola | encostou
passo 65 | pancada de 72 newtons
```

A pancada só aparece com `CONTACT_FORCE_EVENTS`. Ela serve para o som: fraco, toque baixo; forte, alto; abaixo de um limite, nada. Sem o limite, uma caixa parada no chão faz barulho para sempre.

## Quem bate em quem

Um tiro do jogador não deve acertar o próprio jogador. Cada colisor recebe um **grupo** e a lista dos grupos em que bate:

```js trecho
// 16 bits: a que grupo pertenço; 16 bits: com quem me choco
const grupo = (sou, bato) => (sou << 16) | bato;
const JOGADOR = 1, INIMIGO = 2, TIRO = 4, CENARIO = 8;

const doTiro = RAPIER.ColliderDesc.ball(0.1).setCollisionGroups(grupo(TIRO, INIMIGO | CENARIO));
const doJogador = RAPIER.ColliderDesc.capsule(0.5, 0.3).setCollisionGroups(grupo(JOGADOR, INIMIGO | CENARIO));
```

Os dois lados precisam concordar. Se o tiro aceita o inimigo e o inimigo não aceita o tiro, eles se atravessam.

## Colisão ou sensor?

| Situação | Use |
| --- | --- |
| Caixa que bate no chão | Colisão |
| Moeda, vida, chave | Sensor |
| Botão no piso | Sensor fino, em cima do piso |
| Área de som ou de música | Sensor grande |
| "Estou vendo o inimigo?" | Um raio: `world.castRay` |

> [!nao] O sensor não avisa nada
>
> Faltou o `setActiveEvents`, ou o `step()` foi chamado sem a fila. Outro caso: os dois corpos são fixos ou cinemáticos. Pares assim ficam de fora por padrão, e entram com `setActiveCollisionTypes(RAPIER.ActiveCollisionTypes.ALL)`.

> [!atencao] Não mude o mundo no meio do aviso
>
> Apagar um corpo dentro do `drainCollisionEvents` pode deixar outro aviso apontando para algo que sumiu. Anote quem deve sair em uma lista e apague depois do laço.
