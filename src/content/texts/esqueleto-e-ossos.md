> [!definicao]
>
> O **esqueleto** é uma árvore de **ossos**, objetos invisíveis encaixados um no outro. A **pele** (*skin*) é a malha que a pessoa vê. Cada ponto dela sabe a que ossos está preso e com que força.

> [!analogia] A marionete
>
> O boneco tem madeira por dentro e pano por fora. Você puxa o antebraço, e a **mão vai junto**, porque está presa nele. O pano do cotovelo não é nem do braço nem do antebraço: ele **estica** entre os dois.

```animacao
marionete-threejs
```

## Uma minhoca feita à mão

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const ossos = 5;
const pedaco = 0.7; // comprimento de cada osso
const altura = ossos * pedaco;
const forma = new THREE.CylinderGeometry(0.25, 0.35, altura, 24, 40).translate(0, altura / 2, 0);

// para cada ponto da pele: quais ossos e com que peso
const indices = [];
const pesos = [];
const { position } = forma.attributes;
for (let i = 0; i < position.count; i++) {
  const lugar = Math.max(0, position.getY(i) / pedaco - 0.5); // de 0 a 4,5
  const osso = Math.min(Math.floor(lugar), ossos - 1);
  const vizinho = Math.min(osso + 1, ossos - 1);
  const resto = lugar - osso;
  indices.push(osso, vizinho, 0, 0);
  pesos.push(1 - resto, resto, 0, 0); // a soma dá sempre 1
}
forma.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
forma.setAttribute("skinWeight", new THREE.Float32BufferAttribute(pesos, 4));

// os ossos, um dentro do outro
const lista = [];
for (let i = 0; i < ossos; i++) {
  const osso = new THREE.Bone();
  osso.position.y = i === 0 ? 0 : pedaco;
  lista.at(-1)?.add(osso);
  lista.push(osso);
}

const minhoca = new THREE.SkinnedMesh(forma, new THREE.MeshStandardMaterial({ color: "yellowgreen" }));
minhoca.add(lista[0]);
minhoca.bind(new THREE.Skeleton(lista));
cena.add(minhoca, new THREE.SkeletonHelper(minhoca));
camera.position.set(0, 2, 6);
controles.target.set(0, 1.6, 0);

aCadaQuadro((segundos) => {
  lista.forEach((osso, i) => (osso.rotation.z = Math.sin(segundos * 2 - i * 0.6) * 0.35));
});
```

Uma minhoca verde balança. O programa só gira cinco ossos. Os quase mil pontos da pele acompanham, e as dobras saem macias.

## O peso

Na altura do osso, o ponto obedece **só** a ele. No meio, entre dois, metade para cada um:

| Lugar do ponto | Osso A | Osso B |
| --- | --- | --- |
| No meio do braço | 1 | 0 |
| Perto do cotovelo | 0,7 | 0,3 |
| No cotovelo | 0,5 | 0,5 |

Se os pesos fossem só 0 ou 1, a pele **quebraria** no cotovelo, como um cano. O programa de modelagem pinta esses pesos com um pincel, e o nome disso é *weight paint*.

## Ossos são objetos

Um `Bone` é um [Object3D](/conceitos/pais-e-filhos-no-threejs) comum. Girar o ombro leva o braço inteiro. E dá para pendurar coisas nele:

```js trecho
const maoDireita = new THREE.Bone();
const espada = new THREE.Mesh(
  new THREE.BoxGeometry(0.05, 1, 0.05),
  new THREE.MeshStandardMaterial({ color: "silver" }),
);
maoDireita.add(espada); // agora segue a mão
cena.add(maoDireita);
```

Em um modelo carregado, ache o osso pelo nome, com `modelo.getObjectByName("LowerArmR")`, e veja a árvore com o `SkeletonHelper`.

## A pose de descanso

O `bind` guarda onde cada osso estava na hora de vestir a pele. Essa pose, de braços abertos, é a **pose de T**. A partir daí, a placa calcula para cada ponto: "quanto o meu osso se mexeu **desde o descanso**?".

É por isso que um personagem mal exportado aparece em T: a pele está certa, e ninguém mandou os ossos se mexerem. `esqueleto.pose()` volta a ela de propósito.

## O que muda por ser pele

- **Escala do objeto.** Escale o modelo inteiro, por fora, e não a malha com pele.
- **Some na borda da tela.** O Three.js usa uma esfera em volta da pose para saber se está à vista. Se o personagem pula longe dela, pode sumir. A saída rápida é `malha.frustumCulled = false`.
- **Raio.** O [Raycaster](/conceitos/raycaster) leva a pose em conta e fica pesado. Prefira cápsulas invisíveis presas aos ossos.
- **Cópia.** O `clone()` comum não refaz a ligação. Use o `SkeletonUtils`, explicado em [reaproveitar animações](/conceitos/reaproveitar-animacoes).

## Quantos ossos

Um personagem de jogo para a web vive bem com 30 a 60. Os dedos sozinhos somam uns trinta: em figuras pequenas na tela, tire. Cada ponto segue **no máximo quatro** ossos, e o exportador descarta os pesos menores.

> [!nao] A pele explode em espinhos
>
> Os pesos não somam 1, ou o índice aponta para um osso que não existe. Chame `malha.normalizeSkinWeights()` para o primeiro caso. No segundo, a exportação saiu com ossos faltando.

> [!atencao] Tentáculo, rabo, corda, grama alta
>
> A receita da minhoca serve para tudo que é comprido e se dobra. O atraso de cada osso em relação ao anterior, o `i * 0.6`, é o que dá vida.
