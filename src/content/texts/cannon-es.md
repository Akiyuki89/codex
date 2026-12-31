> [!definicao]
>
> O **cannon-es** é um motor de física escrito todo em JavaScript. Não tem WebAssembly, não pede `init` e pesa uns 75 KB comprimido. É o mais curto de aprender, e o mais lento com muitos corpos.

> [!analogia] As bicicletas da loja
>
> A dobrável cabe no elevador e serve para ir à padaria. A de carga leva a mudança. A de corrida voa, e pede quem saiba. Todas têm duas rodas e guidão: quem anda em uma anda na outra. A pergunta é **o que você vai carregar**.

```animacao
bicicletas-da-loja-threejs
```

## A mesma ideia, em cannon-es

```bash
npm install cannon-es
```

```js cena.js
import * as THREE from "three";
import * as CANNON from "cannon-es";
import { cena, camera, aCadaQuadro } from "./palco.js";

const mundo = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });

const chao = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() });
chao.quaternion.setFromEuler(-Math.PI / 2, 0, 0); // o plano nasce em pé, como no Three.js
mundo.addBody(chao);
cena.add(new THREE.GridHelper(12, 12));

const pares = [];
for (let i = 0; i < 25; i++) {
  const malha = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.6, 0.6),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 25, 0.7, 0.55) }),
  );
  const corpo = new CANNON.Body({
    mass: 1, // quilos; 0 seria parado
    shape: new CANNON.Box(new CANNON.Vec3(0.3, 0.3, 0.3)), // metades, também aqui
    position: new CANNON.Vec3(Math.random() - 0.5, 1 + i * 0.7, Math.random() - 0.5),
  });
  corpo.angularVelocity.set(Math.random() * 4, 0, Math.random() * 4);
  mundo.addBody(corpo);
  cena.add(malha);
  pares.push([malha, corpo]);
}
camera.position.set(4, 4, 7);

aCadaQuadro(() => {
  mundo.fixedStep(); // passos de 1/60, com a sobra guardada por ele
  for (const [malha, corpo] of pares) {
    malha.position.copy(corpo.position);
    malha.quaternion.copy(corpo.quaternion);
  }
});
```

Uma coluna de 25 cubos coloridos despenca e se espalha pela grade. Os nomes mudam, e o desenho é o do Rapier: mundo, corpo, forma, passo, cópia.

## Lado a lado

| | cannon-es | Rapier | Jolt |
| --- | --- | --- | --- |
| Escrito em | JavaScript | Rust | C++ |
| Pacote | `cannon-es` | `@dimforge/rapier3d-compat` | `jolt-physics` |
| Versão em dezembro de 2026 | 0.20.0 (de 2022) | 0.21.0 | 1.1.2 |
| Começar | Imediato | `await init()` | `await` e limpeza de memória na mão |
| Tamanho comprimido | Uns 75 KB | Uns 1,6 MB | Megabytes |
| Personagem e veículo prontos | Só veículo | Os dois | Os dois |

Há mais dois nomes nos tutoriais. O **Ammo.js** é o Bullet, um motor antigo de C++, convertido: forte, com documentação difícil. O **Havok** vem com o Babylon.js.

O Three.js traz addons para três deles: `RapierPhysics`, `JoltPhysics` e `AmmoPhysics`.

## Medir em vez de discutir

O jeito honesto de comparar é rodar a **sua** cena nos dois. Este programa empilha caixas e cronometra:

```js corrida.js
import * as CANNON from "cannon-es";
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();

const TOTAL = 500;
const lugar = (i) => [(i % 10) * 1.1, 1 + Math.floor(i / 100) * 1.1, (Math.floor(i / 10) % 10) * 1.1];

const c = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });
c.addBody(new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Box(new CANNON.Vec3(50, 0.1, 50)) }));
const r = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
r.createCollider(RAPIER.ColliderDesc.cuboid(50, 0.1, 50));
for (let i = 0; i < TOTAL; i++) {
  const [x, y, z] = lugar(i);
  c.addBody(new CANNON.Body({ mass: 1, shape: new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5)), position: new CANNON.Vec3(x, y, z) }));
  r.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5), r.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z)));
}
const cronometrar = (nome, passo) => {
  const inicio = performance.now();
  for (let i = 0; i < 120; i++) passo();
  console.log(nome, ((performance.now() - inicio) / 120).toFixed(1), "ms por passo");
};
cronometrar("cannon-es:", () => c.step(1 / 60));
cronometrar("Rapier:   ", () => r.step());
```

```bash
node corrida.js
```

```text saída
cannon-es: 9.4 ms por passo
Rapier:    1.5 ms por passo
```

O número exato muda de máquina para máquina. A distância entre os dois, com 500 caixas empilhadas, aparece em qualquer uma. Com vinte, ninguém nota.

## Qual escolher

- **Aprender como um motor funciona:** cannon-es. O código é JavaScript, e dá para abrir e ler.
- **Projeto novo, no geral:** Rapier. É mantido, rápido e tem um pacote pronto para React.
- **Mundo enorme ou muitos veículos:** Jolt.
- **Só paredes e um personagem:** nenhum. Veja [Octree e BVH](/conceitos/octree-e-bvh).

> [!nao] Instalei `cannon` e o tutorial não bate
>
> O pacote `cannon`, sem o `-es`, é o original, abandonado em 2015. O `cannon-es` é a continuação, feita pela comunidade. Para ver as formas, há o `cannon-es-debugger`.

> [!atencao] Esconda o motor atrás de um arquivo
>
> Se só o `fisica.js` importa o motor, trocar de um para outro é reescrever um arquivo. Se a palavra `RAPIER` está em trinta, é reescrever o jogo.
