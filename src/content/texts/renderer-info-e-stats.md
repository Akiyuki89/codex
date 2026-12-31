> [!definicao]
>
> O **`renderer.info`** é um objeto que o Three.js atualiza a cada desenho: quantos pedidos fez à placa, quantos triângulos, quantas geometrias e texturas guarda. O **Stats** é um quadradinho com o gráfico de FPS. Um diz **quão rápido**. O outro ajuda a entender **por quê**.

> [!analogia] A conta de luz
>
> "A conta veio alta" não ajuda em nada. O que ajuda é o detalhe: o chuveiro gastou metade, a geladeira um quinto, e há um consumo de madrugada que ninguém explica. Com a lista na mão, você sabe onde mexer. Sem ela, sai apagando lâmpada.

```animacao
conta-de-luz-threejs
```

## Ler os números

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const madeira = new THREE.MeshStandardMaterial({ color: "peru" });
for (let i = 0; i < 200; i++) {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 16), madeira);
  bola.position.set((i % 20) * 0.3 - 2.85, Math.floor(i / 20) * 0.3 - 1.35, 0);
  cena.add(bola);
}
camera.position.set(0, 0, 5);
controles.update(); // a câmera se vira para o centro
renderer.render(cena, camera);

const { render, memory, programs } = renderer.info;
console.log("pedidos por quadro:", render.calls);
console.log("triângulos:", render.triangles);
console.log("geometrias na memória:", memory.geometries);
console.log("texturas:", memory.textures, "| shaders:", programs.length);
```

No console:

```text console
pedidos por quadro: 200
triângulos: 192000
geometrias na memória: 200
texturas: 1 | shaders: 1
```

Duzentos pedidos, e **duzentas geometrias** iguais na memória. (A textura solitária é uma tabela interna do material.) O laço criou uma `SphereGeometry` nova a cada volta. Basta criar uma antes do laço e dividir entre todas, e o número cai para 1. A imagem fica idêntica: sem este painel, ninguém perceberia.

## O que cada um quer dizer

| Número | Atenção quando |
| --- | --- |
| `render.calls` | Passa de algumas centenas no celular, ou mil no computador |
| `render.triangles` | Passa de um milhão no celular |
| `memory.geometries` | **Cresce** enquanto a pessoa só navega |
| `memory.textures` | Cresce ao trocar de modelo |
| `programs.length` | Muitas dezenas: materiais diferentes demais |

Os limites são pontos de partida, e não leis. A sombra conta: cada luz com sombra **repete** os pedidos dos objetos que fazem sombra.

## Vigiar vazamento

```js vigia.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const contar = (quando) => {
  renderer.render(cena, camera);
  console.log(quando.padEnd(20), "geometrias:", renderer.info.memory.geometries, "| texturas:", renderer.info.memory.textures);
};
contar("início");
for (let i = 0; i < 5; i++) {
  const modelo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(new OffscreenCanvas(8, 8)) }));
  cena.add(modelo);
  renderer.render(cena, camera);
  cena.remove(modelo); // saiu da cena, mas não da memória
}
contar("abri e fechei 5");
```

O console mostra o que ficou para trás:

```text console
início               geometrias: 0 | texturas: 0
abri e fechei 5      geometrias: 5 | texturas: 5
```

A cena está vazia, e a placa guarda cinco de cada. O conserto é o [`dispose`](/conceitos/dispose-no-threejs).

## Com efeitos, os números mentem

O contador **zera** a cada `renderer.render`. Com `EffectComposer`, a última chamada é um retângulo, e você lê "1 pedido". Peça para não zerar e zere você, uma vez por quadro:

```js trecho
renderer.info.autoReset = false;
aCadaQuadro(() => {
  // renderer.info.render.calls ainda tem o total do quadro anterior
  renderer.info.reset();
});
```

## O quadradinho do canto

```js painel.js
import * as THREE from "three";
import Stats from "three/addons/libs/stats.module.js";
import { cena, aCadaQuadro } from "./palco.js";

cena.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), new THREE.MeshNormalMaterial()));
const painel = new Stats();
painel.showPanel(0); // 0: quadros por segundo, 1: ms, 2: memória
document.body.append(painel.dom);
aCadaQuadro(() => painel.update());
```

Um gráfico azul no canto esquerdo. Clique nele para trocar entre quadros por segundo, milissegundos e memória do JavaScript.

| Ferramenta | Mostra | Observação |
| --- | --- | --- |
| `stats.module.js` | FPS e ms | Já vem no pacote |
| `stats-gl` | O mesmo, mais o tempo da **placa** | Pacote à parte |
| [Inspector](/conceitos/inspector-do-threejs) | Tudo, por etapa | Só com `WebGPURenderer` |

No `WebGPURenderer`, o `info` também existe, e acrescenta o total de compute e a memória em bytes.

> [!nao] Um painel verde de 60 e a cena parece travada
>
> O Stats mostra a **média** do segundo. Três quadros de 70 ms no meio de 57 rápidos quase não mexem nela. Meça os piores, como no artigo sobre [tempo de quadro](/conceitos/fps-e-tempo-de-quadro).

> [!atencao] Um alarme no desenvolvimento
>
> `if (renderer.info.render.calls > 500) console.warn(...)` avisa no dia em que alguém pôs um modelo com 900 peças. Descobrir na hora custa cinco minutos, e um mês depois, uma tarde.
