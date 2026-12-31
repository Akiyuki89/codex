> [!definicao]
>
> **`mergeGeometries`** copia os pontos de várias geometrias para **uma só**. O resultado é uma malha única, desenhada com um único pedido à placa de vídeo.

> [!analogia] A mudança em um caminhão
>
> Levar cem caixas em cem viagens demora por causa das **viagens**, e não do peso. Ponha tudo no caminhão e faça uma. Só que, com a carga amarrada, você não tira uma caixa do meio no caminho.

```animacao
mudanca-em-um-caminhao-threejs
```

## Contar as viagens

```js cena.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cena, camera, renderer } from "./palco.js";

const formas = [];
for (let x = 0; x < 10; x++) {
  for (let z = 0; z < 10; z++) {
    const h = 0.3 + ((x * 7 + z * 5) % 6) * 0.2;
    const predio = new THREE.BoxGeometry(0.3, h, 0.3);
    predio.translate((x - 4.5) * 0.45, h / 2 - 0.5, (z - 4.5) * 0.45);
    formas.push(predio);
  }
}
const tinta = new THREE.MeshStandardMaterial({ color: "lightsteelblue" });

const soltos = new THREE.Group();
for (const forma of formas) soltos.add(new THREE.Mesh(forma, tinta));
cena.add(soltos);
renderer.render(cena, camera);
console.log("soltos:", renderer.info.render.calls, "pedidos,", renderer.info.render.triangles, "triângulos");

cena.remove(soltos);
cena.add(new THREE.Mesh(mergeGeometries(formas), tinta));
renderer.render(cena, camera);
console.log("juntos:", renderer.info.render.calls, "pedido,  ", renderer.info.render.triangles, "triângulos");
```

O console mostra:

```text saída
soltos: 100 pedidos, 1200 triângulos
juntos: 1 pedido,   1200 triângulos
```

A cidade de cem prédios é a mesma, com os mesmos triângulos. Mudou o número de pedidos. Cada pedido dá trabalho ao processador, e em celulares algumas centenas já pesam.

## Mover antes de juntar

`mergeGeometries` só enxerga a geometria. A `position` da **malha** não entra. Há dois jeitos de assar a posição nos pontos:

```js trecho
forma.translate(2, 0, 0); // também: rotateY, scale
```

E, quando a malha já está montada na cena:

```js trecho
malha.updateWorldMatrix(true, false);
const pronta = malha.geometry.clone().applyMatrix4(malha.matrixWorld);
```

O `clone()` protege a geometria original, que pode estar em uso por outra malha.

## Quando ele se recusa

As listas precisam combinar. Veja o que acontece ao misturar uma forma com índice e uma sem:

```js combinar.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const caixa = new THREE.BoxGeometry();          // tem índice
const dado = new THREE.IcosahedronGeometry(1);  // não tem

const falhou = mergeGeometries([caixa, dado]);
console.log("resultado:", falhou);

const certo = mergeGeometries([caixa.toNonIndexed(), dado]);
console.log("resultado:", certo.attributes.position.count, "pontos");
```

```bash
node combinar.js 2>&1 | cut -c1-120
```

```text saída
THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index 1. All geometries must have compatible attri
resultado: null
resultado: 96 pontos
```

Ele escreve o motivo no console e devolve `null`. Os três ajustes comuns são `toNonIndexed()`, `deleteAttribute("uv")` nas que têm a mais e criar o atributo nas que têm a menos.

## Cores diferentes, um material

Com uma malha só, o material é um só. Para cada prédio ter a sua cor, escreva a cor **nos pontos** antes de juntar:

```js colorir.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cena } from "./palco.js";

function pintar(forma, nome) {
  const cor = new THREE.Color(nome);
  const lista = new Float32Array(forma.attributes.position.count * 3);
  for (let i = 0; i < lista.length; i += 3) cor.toArray(lista, i);
  return forma.setAttribute("color", new THREE.BufferAttribute(lista, 3));
}

const tronco = pintar(new THREE.CylinderGeometry(0.12, 0.16, 0.8), "sienna");
const copa = pintar(new THREE.ConeGeometry(0.6, 1.4), "forestgreen").translate(0, 1, 0);
const vaso = pintar(new THREE.CylinderGeometry(0.4, 0.3, 0.4), "tomato").translate(0, -0.5, 0);

const pinheiro = mergeGeometries([tronco, copa, vaso]);
cena.add(new THREE.Mesh(pinheiro, new THREE.MeshStandardMaterial({ vertexColors: true })));
```

Aparece um pinheiro de vaso com três cores, em um pedido de desenho.

A outra opção é `mergeGeometries(formas, true)`, que cria **grupos** e aceita uma lista de materiais. Mas cada grupo volta a ser um pedido, e a economia diminui.

## Juntar, agrupar ou repetir

```ramos
Como são as suas peças?
Paradas e diferentes -> mergeGeometries
Iguais, muitas, em lugares diferentes -> InstancedMesh
Precisam se mexer separadas -> Group, uma malha para cada
Diferentes, mas com o mesmo material, e se mexem -> BatchedMesh
```

> [!nao] Juntar o cenário inteiro
>
> O Three.js deixa de desenhar o que está fora da câmera, mas decide isso **por malha**. Uma cidade em peça única é desenhada toda, mesmo se você só vê uma rua. Junte por bairro.

> [!atencao] Descarte as originais
>
> Depois de juntar, as geometrias soltas não servem para mais nada. Chame `dispose()` em cada uma se elas já foram desenhadas, e esvazie a lista.
