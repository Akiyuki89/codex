> [!definicao]
>
> O modelo carregado é uma **árvore**: grupos, ossos e malhas, cada um com o nome dado por quem modelou. Conhecendo os nomes, você muda uma parte sem tocar no resto.

> [!analogia] A oficina mecânica
>
> Ninguém pinta o carro inteiro por causa de um risco. O mecânico pede "para-lama dianteiro esquerdo", solta **aquela peça**, pinta e põe de volta. Só funciona porque cada peça tem um **nome** que todos conhecem.

```animacao
oficina-mecanica-threejs
```

## Conhecer a árvore

```js arvore.js
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const { buffer } = new Uint8Array(readFileSync("public/robo.glb"));
const { scene } = await new GLTFLoader().parseAsync(buffer, "");

scene.traverse((objeto) => {
  if (objeto.isMesh) console.log(objeto.name.padEnd(14), "material:", objeto.material.name.padEnd(6), "| dentro de", objeto.parent.name);
});
```

```bash
node arvore.js
```

```text saída
FootL_1        material: Grey   | dentro de FootL
Torso_2        material: Grey   | dentro de Torso
Torso_3        material: Main   | dentro de Torso
Head_2         material: Grey   | dentro de Head_1
Head_3         material: Main   | dentro de Head_1
Head_4         material: Black  | dentro de Head_1
ShoulderL_1    material: Main   | dentro de ShoulderL
ArmL           material: Main   | dentro de UpperArmL
ShoulderR_1    material: Main   | dentro de ShoulderR
ArmR           material: Main   | dentro de UpperArmR
LegL           material: Main   | dentro de UpperLegL
LowerLegL_1    material: Main   | dentro de LowerLegL
LegR           material: Main   | dentro de UpperLegR
LowerLegR_1    material: Main   | dentro de LowerLegR
FootR_1        material: Grey   | dentro de FootR
HandR_1        material: Main   | dentro de HandR
HandR_2        material: Grey   | dentro de HandR
HandL_1        material: Main   | dentro de HandL
HandL_2        material: Grey   | dentro de HandL
```

São dezenove malhas e só três materiais. `Main` é a pintura amarela, usada em quase todas.

Uma malha com **dois** materiais no programa de origem chega dividida em duas, com `_1`, `_2` e `_3` no nome, dentro de um grupo.

## Mudar

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles } from "./palco.js";

const { scene: robo } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2));

// 1. todas as peças pintadas com o mesmo material mudam juntas
const cabeca = robo.getObjectByName("Head_3");
const pintura = robo.getObjectByName("Torso_3").material;
pintura.color.set("mediumseagreen");

// 2. uma peça só: copie o material antes
const perna = robo.getObjectByName("LegL");
perna.material = perna.material.clone();
perna.material.color.set("orange");

// 3. esconder
robo.getObjectByName("HandR").visible = false;

// 4. pendurar algo em um osso
const chapeu = new THREE.Mesh(
  new THREE.ConeGeometry(0.5, 1, 32),
  new THREE.MeshStandardMaterial({ color: "crimson" }),
);
const osso = robo.getObjectByName("Head");
robo.updateMatrixWorld(true);
cena.add(chapeu);
chapeu.position.set(0, 4.7, 0); // no mundo, em cima da cabeça
osso.attach(chapeu);            // agora acompanha o osso

camera.position.set(4, 4, 9);
controles.target.set(0, 2.3, 0);
console.log("cabeça:", cabeca.material.name);
```

O robô fica verde, com uma coxa laranja, sem uma das mãos e com um chapéu de cone que acompanha a cabeça.

## Copiar antes de mudar

O segundo caso é o que mais confunde. `perna.material` não é "o material da perna". É **o material que a perna usa**, e outras peças também. Mudar a cor dele pinta todas. O `clone()` dá à perna um só dela.

O contrário também serve: para um botão "mudar a cor do carro", mexa no material dividido **uma vez**, e todas as portas obedecem.

## `add` ou `attach`

| | O que acontece com a peça |
| --- | --- |
| `osso.add(chapeu)` | Vai para o zero do osso, com a escala dele |
| `osso.attach(chapeu)` | Fica onde está na tela, e passa a seguir o osso |

Modelos vindos de outros programas costumam ter ossos com escala de `0.01` ou `100`. Com `add`, o chapéu ficaria invisível ou do tamanho de um prédio. O `attach` faz a conta.

## Trocar textura

```js trecho
const { scene: fruta } = await new GLTFLoader().loadAsync("/abacate.glb");
cena.add(fruta);
fruta.scale.setScalar(30);
const nova = await new THREE.TextureLoader().loadAsync("/tijolo/cor.jpg");
nova.colorSpace = THREE.SRGBColorSpace;
nova.flipY = false; // o glTF conta a imagem de cima para baixo
fruta.traverse((o) => { if (o.isMesh) o.material.map = nova; });
```

A linha do `flipY` é obrigatória. Sem ela, a textura nova aparece **de cabeça para baixo**.

## Quando o nome não ajuda

"Cube.017" não diz nada. Clique na peça com o [raio](/conceitos/raycaster) e imprima `acerto.object.name`. Melhor ainda é renomear no Blender: "porta_esquerda" sobrevive a uma nova versão do modelo, e "Cube.017" muda.

> [!nao] `getObjectByName` devolve `undefined`
>
> O carregador limpa os nomes: tira espaços, pontos e colchetes. "Foot.L" vira `FootL`, e "Porta Esquerda", `Porta_Esquerda`. Copie o nome da lista impressa, e não do Blender.

> [!atencao] Combine nomes com quem modela
>
> Uma folha com dez nomes, acertada no começo, poupa dias. "O que muda de cor se chama `cor_...`, e o que abre se chama `abre_...`": o código acha tudo com um `startsWith`.
