> [!definicao]
>
> O **corpo** (*rigid body*) diz **como** a coisa se move. O **colisor** (*collider*) diz **onde** ela bate. A **massa** diz quanto custa empurrá-la. São três decisões separadas, e nenhuma aparece na tela.

> [!analogia] O medidor de bagagem
>
> No aeroporto, a sua mala entra em uma **caixa de metal**. Ninguém mede a alça, o adesivo, a rodinha torta. Se cabe na caixa, embarca. A física faz igual: embrulha o vaso cheio de curvas em uma forma quadrada e mede só o embrulho.

```animacao
medidor-de-bagagem-threejs
```

## Os três tipos de corpo

| Tipo | No Rapier | Quem manda | Para quê |
| --- | --- | --- | --- |
| Fixo | `fixed()` | Ninguém | Chão, parede, árvore |
| Dinâmico | `dynamic()` | A física | Caixa, bola, dado |
| Cinemático | `kinematicPositionBased()` | O seu código | Elevador, porta automática, personagem |

O **cinemático** empurra os outros e não é empurrado por ninguém. Mova-o com `setNextKinematicTranslation`, e não com `setTranslation`: assim o motor sabe que ele **andou** até lá, e o que está em cima vai junto.

## As formas em ação

O `fisica.js` é o do [Rapier com Three.js](/conceitos/rapier-com-threejs).

```js cena.js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";
import { mundo, criar, simular, caixa } from "./fisica.js";

const chao = caixa(12, 0.2, 8, "slategray");
chao.position.y = -0.1;
criar(chao, "fixed", RAPIER.ColliderDesc.cuboid(6, 0.1, 4));

const tinta = (color) => new THREE.MeshStandardMaterial({ color });
const rosca = new THREE.TorusKnotGeometry(0.35, 0.13, 100, 16);
const receitas = [
  [new THREE.SphereGeometry(0.4, 32, 16), "tomato", () => RAPIER.ColliderDesc.ball(0.4)],
  [new THREE.CapsuleGeometry(0.25, 0.6), "gold", () => RAPIER.ColliderDesc.capsule(0.3, 0.25)], // metade da altura, raio
  [new THREE.CylinderGeometry(0.35, 0.35, 0.7, 32), "mediumseagreen", () => RAPIER.ColliderDesc.cylinder(0.35, 0.35)],
  [new THREE.ConeGeometry(0.4, 0.8, 32), "deepskyblue", () => RAPIER.ColliderDesc.cone(0.4, 0.4)],
  [rosca, "orchid", () => RAPIER.ColliderDesc.convexHull(rosca.attributes.position.array)], // o embrulho
];
receitas.forEach(([geometria, cor, forma], coluna) => {
  for (let i = 0; i < 4; i++) {
    const malha = new THREE.Mesh(geometria, tinta(cor));
    malha.position.set((coluna - 2) * 1.6 + Math.random() * 0.2, 2 + i * 1.3, Math.random() * 0.2);
    malha.rotation.set(Math.random(), 0, Math.random());
    criar(malha, "dynamic", forma());
  }
});

// as linhas do próprio motor: é isto que ele enxerga
const linhas = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "white" }));
linhas.frustumCulled = false;
cena.add(linhas);
camera.position.set(0, 3.5, 8);
controles.target.set(0, 0.8, 0);

aCadaQuadro((segundos, delta) => {
  simular(delta);
  linhas.geometry.setAttribute("position", new THREE.BufferAttribute(mundo.debugRender().vertices, 3));
});
```

Bolas, cápsulas, cilindros, cones e nós de rosca caem em cinco montinhos. As linhas brancas são as formas do motor. No nó, repare: o furo está **tampado**. O `convexHull` é um filme plástico esticado em volta.

## Da mais barata à mais cara

**Custo de cada forma**

```fluxo
ball -> cuboid e capsule -> cylinder e cone -> convexHull -> trimesh
```

- **Composta.** Uma mesa são cinco `cuboid` no mesmo corpo: chame `createCollider` cinco vezes. Fica melhor e mais barato que o contorno inteiro.
- **Trimesh.** Usa os triângulos do modelo, um a um. Serve para o terreno e o prédio, que são `fixed`. Em um corpo dinâmico, ele é oco: os objetos entram e ficam presos.

## Atrito, quique e peso

```js quique.js
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();

for (const [nome, elasticidade] of [["massinha", 0], ["tênis", 0.7], ["super bola", 0.95]]) {
  const mundo = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  mundo.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.1, 5).setRestitution(elasticidade));
  const corpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 3, 0));
  mundo.createCollider(RAPIER.ColliderDesc.ball(0.2).setRestitution(elasticidade).setDensity(1000), corpo);
  let bateu = false, maior = 0;
  for (let i = 0; i < 150; i++) {
    mundo.step();
    if (corpo.linvel().y >= 0) bateu = true;
    if (bateu) maior = Math.max(maior, corpo.translation().y);
  }
  console.log(nome.padEnd(10), "| massa", corpo.mass().toFixed(1), "kg | caiu de 3 e voltou a", maior.toFixed(2));
}
```

```bash
node quique.js
```

```text saída
massinha   | massa 33.5 kg | caiu de 3 e voltou a 0.30
tênis      | massa 33.5 kg | caiu de 3 e voltou a 1.64
super bola | massa 33.5 kg | caiu de 3 e voltou a 2.77
```

- `setRestitution`: de 0, massinha, a 1, volta quase toda a força.
- `setFriction`: 0 é gelo, 1 é borracha.
- `setDensity`: a massa sai de densidade **vezes volume**. A água tem 1000.

A massa **não** muda a velocidade da queda: pedra e pena caem juntas sem ar. Ela decide quem empurra quem.

> [!nao] A bala atravessa a parede
>
> Rápida e pequena, ela está de um lado em um passo e do outro no seguinte. O motor nunca a viu dentro da parede. Ligue `setCcdEnabled(true)` no corpo da bala: a conta passa a olhar o **caminho**.

> [!atencao] Evite pesos muito diferentes
>
> Um caminhão de 10 toneladas em cima de uma lata de 100 gramas faz a pilha tremer. Os motores se dão bem quando o mais pesado tem até umas cem vezes a massa do mais leve. Minta no peso: ninguém vai pesar.
