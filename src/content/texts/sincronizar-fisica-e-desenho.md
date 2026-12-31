> [!definicao]
>
> O motor quer passos **sempre iguais**, em geral de 1/60 de segundo. A tela desenha a 60, 120 ou 144 quadros por segundo, ou a 37 quando aperta. **Sincronizar** é decidir quantos passos dar em cada quadro.

> [!analogia] O cofrinho de moedas
>
> Você junta moedas de vários valores. Só quando o cofrinho passa de **um real** é que dá para comprar uma bala. Às vezes entram duas balas de uma vez, às vezes nenhuma. O troco **fica no cofrinho**, para a próxima. O tempo é a moeda, e o passo da física é a bala.

```animacao
cofrinho-de-moedas-threejs
```

## Por que um passo por quadro dá errado

```js telas.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();

function cair(quadrosPorSegundo, modo) {
  const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 10, 0));
  mundo.createCollider(RAPIER.ColliderDesc.ball(0.5), corpo);
  let cofrinho = 0;
  for (let quadro = 0; quadro < quadrosPorSegundo; quadro++) { // um segundo de tela
    if (modo === "um por quadro") mundo.step();
    else {
      cofrinho += 1 / quadrosPorSegundo;
      while (cofrinho >= mundo.timestep) { mundo.step(); cofrinho -= mundo.timestep; }
    }
  }
  return (10 - corpo.translation().y).toFixed(1);
}
for (const modo of ["um por quadro", "cofrinho"]) {
  for (const q of [30, 60, 144]) console.log(modo.padEnd(13), "|", String(q).padStart(3), "quadros por segundo | caiu", cair(q, modo), "m em 1 s");
}
```

```bash
node telas.js
```

```text saída
um por quadro |  30 quadros por segundo | caiu 1.2 m em 1 s
um por quadro |  60 quadros por segundo | caiu 4.9 m em 1 s
um por quadro | 144 quadros por segundo | caiu 28.3 m em 1 s
cofrinho      |  30 quadros por segundo | caiu 4.8 m em 1 s
cofrinho      |  60 quadros por segundo | caiu 4.8 m em 1 s
cofrinho      | 144 quadros por segundo | caiu 4.8 m em 1 s
```

No primeiro modo, a gravidade muda com o **monitor**: em um de 144, a bola cai quase seis vezes mais que no de 60. Com o cofrinho, as três telas mostram a mesma queda.

E mudar o tamanho do passo, com `mundo.timestep = delta`? Um quadro atrasado vira um passo enorme, e a pilha explode. Passos iguais são o que mantém uma pilha em pé.

## O tremor que sobra

Com o cofrinho, uma tela de 144 desenha dois ou três quadros **iguais** e então pula. Parece um tremor. A cura é guardar o lugar de **antes** do passo e desenhar um ponto entre os dois:

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { cena, camera, aCadaQuadro } from "./palco.js";

await RAPIER.init();
const mundo = new RAPIER.World({ x: 0, y: 0, z: 0 });
mundo.timestep = 1 / 10; // passo enorme, só para o defeito aparecer

function criarBola(altura, cor) {
  const malha = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16), new THREE.MeshStandardMaterial({ color: cor }));
  const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(-3, altura, 0).setLinvel(2, 0, 0));
  mundo.createCollider(RAPIER.ColliderDesc.ball(0.3), corpo);
  cena.add(malha);
  return { malha, corpo, antes: new THREE.Vector3(-3, altura, 0), agora: new THREE.Vector3(-3, altura, 0) };
}
const crua = criarBola(0.6, "tomato");
const macia = criarBola(-0.6, "mediumseagreen");
camera.position.set(0, 0, 8);

let cofrinho = 0;
aCadaQuadro((segundos, delta) => {
  cofrinho += Math.min(delta, 0.1); // no máximo um décimo por vez
  while (cofrinho >= mundo.timestep) {
    for (const b of [crua, macia]) b.antes.copy(b.corpo.translation());
    mundo.step();
    for (const b of [crua, macia]) {
      b.agora.copy(b.corpo.translation());
      if (b.agora.x > 3) b.corpo.setTranslation({ x: -3, y: b.agora.y, z: 0 }, true);
    }
    cofrinho -= mundo.timestep;
  }
  const mistura = cofrinho / mundo.timestep; // de 0 a 1: quanto falta para o próximo passo
  crua.malha.position.copy(crua.agora);
  macia.malha.position.lerpVectors(macia.antes, macia.agora, mistura);
});
```

As duas bolas têm a mesma física, de dez passos por segundo. A vermelha anda aos **soluços**. A verde desliza.

Para o giro, o caminho é igual, com `slerpQuaternions` no lugar do `lerpVectors`.

## A ordem certa

**Um quadro**

```fluxo
ler teclado e mouse -> passos da física -> misturar os lugares -> mover a câmera -> desenhar
```

A câmera vem **depois** da física. Antes, ela persegue o lugar do quadro passado, e o personagem treme na tela.

## O limite do cofrinho

A pessoa troca de aba e volta em um minuto. Sem o `Math.min`, o cofrinho tem 60 segundos dentro, e o laço tenta dar 3.600 passos em um quadro. A página congela, o próximo quadro atrasa mais, e o cofrinho enche de novo.

> [!nao] Aplicar força no lugar errado
>
> Uma força contínua, como a de um motor, vai **dentro** do laço de passos. Fora dele, a tela de 144 quadros empurra mais do que a de 60. O `aCadaPasso` do nosso `simular` existe para isso.

> [!atencao] Vale também sem motor
>
> Quicar, perseguir, nadar: qualquer conta que soma no lugar ganha com o passo fixo. O resultado fica igual em todas as telas, e um defeito que aparece uma vez aparece sempre. Fica muito mais fácil de achar.
