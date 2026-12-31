> [!definicao]
>
> **Rapier** é um motor de física escrito em Rust e compilado para **WebAssembly**, um formato que o navegador roda quase na velocidade de um programa instalado. Você fala com ele em JavaScript.

> [!analogia] O juiz e a televisão
>
> Na partida, o **juiz** decide: foi falta, foi gol, a bola saiu. A televisão só **mostra**. Se a TV desliga, o jogo segue. O Rapier é o juiz, e o Three.js é a televisão. A imagem nunca decide nada.

```animacao
juiz-e-televisao-threejs
```

## Um arquivo para reaproveitar

```bash
npm install @dimforge/rapier3d-compat
```

Este `fisica.js` liga cada malha ao seu corpo. Os próximos artigos do módulo usam o mesmo arquivo.

```js fisica.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { cena } from "./palco.js";

await RAPIER.init(); // liga o motor, que é WebAssembly
export const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
const pares = []; // cada corpo com o seu desenho

export function criar(malha, tipo, forma) {
  const { x, y, z } = malha.position;
  const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc[tipo]().setTranslation(x, y, z).setRotation(malha.quaternion));
  mundo.createCollider(forma, corpo);
  cena.add(malha);
  pares.push({ malha, corpo });
  return corpo;
}

let sobra = 0;
export function simular(delta, aCadaPasso = () => {}) {
  sobra += Math.min(delta, 0.1);
  while (sobra >= mundo.timestep) {
    aCadaPasso(mundo.timestep);
    mundo.step();
    sobra -= mundo.timestep;
  }
  for (const { malha, corpo } of pares) { // o desenho copia a física
    malha.position.copy(corpo.translation());
    malha.quaternion.copy(corpo.rotation());
  }
}

export const caixa = (l, a, p, color) => new THREE.Mesh(
  new THREE.BoxGeometry(l, a, p), new THREE.MeshStandardMaterial({ color }));
```

O `sobra` faz a física andar em passos iguais em qualquer tela. O motivo está em [sincronizar física e desenho](/conceitos/sincronizar-fisica-e-desenho).

## A pirâmide que desaba

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { camera, controles, aCadaQuadro } from "./palco.js";
import { criar, simular, caixa } from "./fisica.js";

const chao = caixa(14, 0.2, 14, "slategray");
chao.position.y = -0.1;
criar(chao, "fixed", RAPIER.ColliderDesc.cuboid(7, 0.1, 7)); // metades das medidas!

const cores = ["tomato", "gold", "mediumseagreen", "deepskyblue", "orchid", "orange"];
for (let andar = 0; andar < 6; andar++) {
  for (let i = 0; i < 6 - andar; i++) {
    const bloco = caixa(0.8, 0.5, 0.8, cores[andar]);
    bloco.position.set((i - (5 - andar) / 2) * 0.85, 0.25 + andar * 0.5, 0);
    criar(bloco, "dynamic", RAPIER.ColliderDesc.cuboid(0.4, 0.25, 0.4));
  }
}

const bola = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), new THREE.MeshStandardMaterial({ color: "white" }));
bola.position.set(0.3, 1.5, 6);
const corpoDaBola = criar(bola, "dynamic", RAPIER.ColliderDesc.ball(0.5).setDensity(8));
corpoDaBola.setLinvel({ x: 0, y: 2, z: -18 }, true); // lançada contra a pilha

camera.position.set(5, 3, 7);
controles.target.set(0, 1, 0);
aCadaQuadro((segundos, delta) => simular(delta));
```

Uma bola branca arromba a pilha, e as caixas coloridas voam, giram e param no chão. Mude a velocidade da bola: a pilha cai de outro jeito, e você não escreveu nenhum dos dois.

## Três nomes para guardar

| Nome | O que é | Exemplo |
| --- | --- | --- |
| `World` | O mundo: gravidade e corpos | `new RAPIER.World({ x: 0, y: -9.81, z: 0 })` |
| `RigidBody` | O corpo: tem lugar, giro e velocidade | `RigidBodyDesc.dynamic()` |
| `Collider` | A forma que bate, presa ao corpo | `ColliderDesc.ball(0.5)` |

Os nomes com `Desc` são **pedidos**: você descreve como quer, e o mundo cria. Um corpo sem colisor cai para sempre e atravessa tudo.

## Sem desenho nenhum

O motor não sabe que existe tela. Ele roda até no terminal:

```js queda.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();

const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
mundo.createCollider(RAPIER.ColliderDesc.cuboid(10, 0.1, 10)); // colisor sem corpo: parado
const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 5, 0));
mundo.createCollider(RAPIER.ColliderDesc.ball(0.5).setRestitution(0.6), corpo);

for (let passo = 1; passo <= 180; passo++) {
  mundo.step();
  if (passo % 30 === 0) {
    console.log((passo / 60).toFixed(1), "s | altura", corpo.translation().y.toFixed(2), corpo.isSleeping() ? "| dormindo" : "");
  }
}
```

```bash
node queda.js
```

```text saída
0.5 s | altura 3.76 
1.0 s | altura 0.65 
1.5 s | altura 0.65 
2.0 s | altura 0.60 
2.5 s | altura 0.60 | dormindo
3.0 s | altura 0.60 | dormindo
```

No fim o corpo **dorme**: parou, e o motor deixa de gastar conta com ele até alguém encostar.

## Qual pacote instalar

O `rapier3d-compat` leva o WebAssembly dentro do próprio arquivo e funciona em qualquer ferramenta. Ele pesa perto de 1,6 MB comprimido. O `rapier3d` separa o `.wasm` e pede configuração no empacotador. Comece pelo primeiro. Quando a física não é a primeira coisa da tela, carregue-a depois, com `await import(...)`.

> [!nao] O chão não tem o tamanho que eu dei
>
> O `cuboid(7, 0.1, 7)` recebe **metades**: vira uma caixa de 14 por 0,2 por 14. É o erro número um de quem começa. A `BoxGeometry` recebe as medidas inteiras.

> [!atencao] O addon que faz isso por você
>
> O Three.js traz o `RapierPhysics`, em `three/addons/physics`. Você marca a malha com `userData.physics = { mass: 1 }`, e ele monta os corpos. É ótimo para um teste rápido. Ele baixa o motor de um CDN, então confira se a sua página permite isso.
