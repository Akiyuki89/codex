> [!definicao]
>
> **LOD** (*level of detail*) é guardar **versões** do mesmo objeto, da mais detalhada à mais grosseira, e mostrar a adequada à distância. O `THREE.LOD` faz a troca sozinho a cada quadro. Um objeto que ocupa vinte pixels não precisa de vinte mil triângulos.

> [!analogia] O mapa da cidade
>
> No mapa do estado, a cidade é um **ponto**. Aproxime, e aparecem as avenidas. Aproxime mais, e surgem ruas, nomes e a padaria. Ninguém desenha a padaria no mapa do estado: não caberia, e ninguém veria. O mapa certo depende da distância do olho.

```animacao
mapa-da-cidade-threejs
```

## Uma fila de esferas

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const versoes = [
  { forma: new THREE.IcosahedronGeometry(0.5, 12), cor: "limegreen", desde: 0 },
  { forma: new THREE.IcosahedronGeometry(0.5, 3), cor: "gold", desde: 6 },
  { forma: new THREE.IcosahedronGeometry(0.5, 1), cor: "tomato", desde: 12 },
];
const bolas = [];
for (let i = 0; i < 40; i++) {
  const bola = new THREE.LOD();
  for (const { forma, cor, desde } of versoes) {
    const malha = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: cor, flatShading: true }));
    bola.addLevel(malha, desde, 0.1); // 10% de folga na volta
  }
  bola.position.set((i % 4) * 1.4 - 2.1, 0, 2 - Math.floor(i / 4) * 2);
  bolas.push(bola);
  cena.add(bola);
}
camera.position.set(0, 2.2, 6);
controles.update();
renderer.render(cena, camera);
const comLod = renderer.info.render.triangles;

for (const bola of bolas) { bola.autoUpdate = false; bola.levels.forEach((n, i) => { n.object.visible = i === 0; }); }
renderer.render(cena, camera);
console.log("triângulos sem LOD:", renderer.info.render.triangles, "| com LOD:", comLod);
for (const bola of bolas) bola.autoUpdate = true;
```

No console:

```text console
triângulos sem LOD: 135200 | com LOD: 19280
```

Uma fila de esferas que se afasta: verdes e lisas na frente, amarelas no meio, vermelhas e facetadas no fundo. As cores são só para **ver** a troca. Com a mesma cor, você teria de procurar a diferença.

## Escolher as distâncias

A regra é o tamanho **na tela**, e não a distância em si. Um prédio a cem metros ainda é grande.

| Na tela, o objeto ocupa | Versão |
| --- | --- |
| Mais de metade da altura | A completa |
| De um quinto a metade | Um terço dos triângulos |
| De 20 pixels a um quinto | Um décimo |
| Menos de 20 pixels | Uma imagem, ou nada |

O jeito prático: afaste a câmera até não notar mais o detalhe, e anote a distância. A troca fica ali. Um último nível com `new THREE.Object3D()` vazio faz o objeto **sumir** de tão longe.

## O pisca-pisca

Parado bem na distância da troca, um pequeno balanço da câmera faz o objeto alternar entre dois níveis. O terceiro número do `addLevel` é a **folga**: `0.1` diz que, para voltar à versão detalhada, é preciso chegar 10% mais perto do que a distância da ida.

Com o `WebGPURenderer`, há também `lod.transition = true`. A troca vira uma **fusão**: na faixa da folga, uma versão aparece aos poucos enquanto a outra some, com os nós `lodTransition` ou `lodDither` no material.

## De onde vêm as versões

- **Do Blender**, com o modificador *Decimate*.
- **De um programa**, com o `simplify` do [glTF Transform](/conceitos/gltf-transform).
- **No navegador**, com o `SimplifyModifier`, em objetos pequenos.

Para árvores, a versão de longe costuma ser um **impostor**: um plano com a foto da árvore, sempre virado para a câmera.

## Quando não compensa

```ramos
LOD vai ajudar aqui?
O gargalo são vértices, com modelos de milhares de triângulos -> sim
O gargalo são pedidos -> não: cada objeto continua sendo um pedido
Muitos objetos iguais -> instâncias, separadas em grupos por distância
Objeto sempre à mesma distância -> uma versão só, do tamanho certo
```

A versão grosseira também pode ter um material mais barato: sem mapa de normais, sem sombra. Em cena com muitos pixels, esse é o ganho maior.

Um custo a lembrar: três versões são três geometrias **baixadas** e guardadas. LOD troca memória por velocidade.

> [!nao] O LOD não troca nunca
>
> A distância é medida do centro do `LOD` até a câmera. Se você moveu as **malhas** de dentro e deixou o `LOD` na origem, ele mede o lugar errado. Mova o `LOD`, e deixe as versões em zero.

> [!atencao] Troque longe do olhar
>
> Se a troca aparece, afaste-a um pouco ou esconda-a: neblina, névoa de fundo e movimento da câmera disfarçam muito. Jogos grandes fazem isso o tempo inteiro.
