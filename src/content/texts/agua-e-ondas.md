> [!definicao]
>
> A **água** em 3D junta duas ideias. A **forma** é um plano cujos pontos sobem e descem por uma conta. O **brilho** vem do reflexo do céu, quebrado por um [mapa de normais](/conceitos/mapas-de-cor-normal-e-metal) que imita as ondinhas.

> [!analogia] A boia no mar
>
> A onda passa, e a boia sobe, desce e **fica quase no mesmo lugar**. A água não viaja até a praia: o que viaja é o **sobe e desce**. Por isso basta uma conta de altura para cada ponto. Ninguém precisa carregar água de lado nenhum.

```animacao
boia-no-mar-threejs
```

## Ondas e uma boia

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

// a única dona da verdade sobre a água
function altura(x, z, t) {
  return Math.sin(x * 0.9 + t * 1.4) * 0.22
    + Math.sin(z * 1.3 + x * 0.5 + t * 1.9) * 0.12
    + Math.sin(x * 3.1 - z * 2.2 + t * 3) * 0.03;
}

const mar = new THREE.Mesh(
  new THREE.PlaneGeometry(16, 16, 120, 120).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: "#1c7fa6", roughness: 0.25 }),
);
cena.add(mar);

const boia = new THREE.Group();
const corpo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 16, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "tomato" }));
const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "white" }));
boia.add(corpo, mastro);
cena.add(boia);

const emPe = new THREE.Vector3(0, 1, 0);
const inclinacao = new THREE.Vector3();
const ponto = mar.geometry.attributes.position;

aCadaQuadro((t) => {
  for (let i = 0; i < ponto.count; i++) ponto.setY(i, altura(ponto.getX(i), ponto.getZ(i), t));
  ponto.needsUpdate = true;
  mar.geometry.computeVertexNormals(); // senão a luz não percebe a onda

  const { x, z } = boia.position;
  boia.position.y = altura(x, z, t);
  // a água mais alta de um lado deita a boia para o outro
  inclinacao.set(altura(x - 0.3, z, t) - altura(x + 0.3, z, t), 0.6, altura(x, z - 0.3, t) - altura(x, z + 0.3, t));
  boia.quaternion.setFromUnitVectors(emPe, inclinacao.normalize());
});
cena.background = new THREE.Color("lightskyblue");
camera.position.set(2.5, 2, 5);
controles.target.set(0, 0.3, 0);
```

Um mar azul ondula, e a boia vermelha acompanha: sobe com a crista e deita na ladeira. O segredo está em `altura`, usada **duas vezes**, pela malha e pela boia.

## Somar ondas

Uma onda sozinha parece telha de zinco. Some outras, com tamanhos e direções diferentes:

| Onda | Comprimento | Altura | Papel |
| --- | --- | --- | --- |
| Grande | 7 unidades | 0,22 | O balanço |
| Média | 4,5 unidades | 0,12 | Quebra a repetição |
| Pequena | 1,6 unidade | 0,03 | Textura |

Quanto mais curta a onda, mais **baixa** ela deve ser. Onda curta e alta é um serrote.

## O mar com reflexo

O addon `Water` desenha a cena refletida e a entorta com um mapa de normais. O mapa pode ser uma imagem ou sair de uma conta, como aqui:

```js oceano.js
import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";
import { cena, camera, controles, sol, aCadaQuadro } from "./palco.js";

// ondinhas que se repetem sem emenda: só frequências inteiras
const LADO = 256;
const ondas = Array.from({ length: 40 }, () => ({
  a: THREE.MathUtils.randInt(-14, 14), b: THREE.MathUtils.randInt(-14, 14), fase: Math.random() * 6.28,
}));
const dados = new Uint8Array(LADO * LADO * 4);
const n = new THREE.Vector3();
for (let i = 0; i < LADO * LADO; i++) {
  const u = (i % LADO) / LADO * Math.PI * 2, v = Math.floor(i / LADO) / LADO * Math.PI * 2;
  n.set(0, 0, 1);
  for (const { a, b, fase } of ondas) {
    const ladeira = Math.cos(a * u + b * v + fase) / (Math.hypot(a, b) + 1);
    n.x += ladeira * a * 0.12;
    n.y += ladeira * b * 0.12;
  }
  n.normalize();
  dados.set([n.x * 127 + 128, n.y * 127 + 128, n.z * 127 + 128, 255], i * 4);
}
const ondinhas = new THREE.DataTexture(dados, LADO, LADO);
ondinhas.wrapS = ondinhas.wrapT = THREE.RepeatWrapping;
ondinhas.magFilter = THREE.LinearFilter;
ondinhas.generateMipmaps = true;
ondinhas.minFilter = THREE.LinearMipmapLinearFilter;
ondinhas.needsUpdate = true;

const mar = new Water(new THREE.PlaneGeometry(400, 400), {
  waterNormals: ondinhas,
  sunDirection: sol.position.clone().normalize(),
  sunColor: "white",
  waterColor: "#0a3550",
  distortionScale: 3, // quanto a onda entorta o reflexo
});
mar.rotation.x = -Math.PI / 2;
mar.material.uniforms.size.value = 9; // maior: ondinhas menores
const farol = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 4, 24).translate(0, 2, 0), new THREE.MeshStandardMaterial({ color: "tomato" }));
cena.add(mar, farol);
cena.background = new THREE.Color("#9fd0f0");
camera.position.set(0, 1.6, 9);
controles.target.set(0, 1.5, 0);

aCadaQuadro((segundos) => { mar.material.uniforms.time.value = segundos * 0.5; });
```

O plano está **liso**. O relevo é todo da luz, e o reflexo do farol se quebra nas ondinhas. O preço: a cena é desenhada **duas vezes** por quadro, uma delas de cabeça para baixo. No `WebGPURenderer`, a peça equivalente é o `WaterMesh`.

## Qual usar

```ramos
Que água é essa?
Desenho animado, barco balançando -> malha com ondas
Mar ou lago parado, realista -> Water
Poça, piso molhado -> material com roughness baixo e um mapa de ambiente
Copo d'água -> MeshPhysicalMaterial com transmission
```

> [!nao] A onda sobe e o brilho não muda
>
> Mexer nos pontos não refaz as normais, e a luz é calculada por elas. Chame `computeVertexNormals()` depois de mudar a altura. Em malhas grandes, passe a conta para o vertex shader.

> [!atencao] Transparência só no raso
>
> Água funda é escura e reflete: não precisa ser transparente. Guarde a transparência para o aquário e a beira da praia, onde se vê o fundo.
