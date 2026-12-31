> [!definicao]
>
> **Segmentos** são as divisões de uma geometria. Mais segmentos deixam a curva mais lisa e aumentam a quantidade de triângulos que a placa de vídeo processa.

> [!analogia] A pizza e as fatias retas
>
> Corte uma pizza em quatro e troque cada borda curva por um corte reto: vira um quadrado. Corte em oito, vira um octógono. Com trinta fatias, ninguém percebe os cortes retos. Com três mil, também não, mas alguém teve de **cortar três mil fatias**.

```animacao
pizza-e-fatias-threejs
```

## Onde ficam os números

```js trecho
new THREE.SphereGeometry(1, 32, 16);      // raio, gomos na volta, fatias na altura
new THREE.CylinderGeometry(1, 1, 2, 32);  // ..., lados na volta
new THREE.TorusGeometry(1, 0.4, 12, 48);  // ..., lados do tubo, voltas
new THREE.PlaneGeometry(10, 10, 50, 50);  // ..., colunas, linhas
```

Os segmentos vêm sempre **depois** das medidas. Se você não passar nada, valem os números padrão: 32 por 16 na esfera e 32 no cilindro. A caixa e o plano nascem com 1.

## Quanto custa

```js contar.js
import * as THREE from "three";

const triangulos = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

for (const [gomos, fatias] of [[8, 4], [16, 8], [32, 16], [64, 32], [256, 128]]) {
  const bola = new THREE.SphereGeometry(1, gomos, fatias);
  const kb = Object.values(bola.attributes).reduce((s, a) => s + a.array.byteLength, 0)
    + bola.index.array.byteLength;
  console.log(`${gomos} x ${fatias}`.padEnd(10), String(triangulos(bola)).padStart(6),
    "triângulos", (kb / 1024).toFixed(0).padStart(5), "KB");
}
```

```bash
node contar.js
```

```text saída
8 x 4          48 triângulos     2 KB
16 x 8        224 triângulos     6 KB
32 x 16       960 triângulos    23 KB
64 x 32      3968 triângulos    90 KB
256 x 128   65024 triângulos  1417 KB
```

Quando os dois números dobram, os triângulos ficam perto de **quatro vezes** mais: compare as quatro primeiras linhas. Parece pouco para uma bola. Com 500 bolas na tela, a última linha passaria de 32 milhões de triângulos por quadro.

## Veja a diferença

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const tinta = new THREE.MeshStandardMaterial({ color: "coral" });

[[6, 4], [12, 8], [32, 16], [128, 64]].forEach(([gomos, fatias], i) => {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.5, gomos, fatias), tinta);
  bola.position.x = (i - 1.5) * 1.15;
  cena.add(bola);
});
```

Na primeira, o contorno tem quinas. Na segunda, o meio já parece liso, mas a borda ainda mostra retas. Entre a terceira e a quarta quase não há diferença, e a quarta tem **17 vezes** mais triângulos.

O meio engana porque a luz é suavizada entre os pontos, assunto de [normais](/conceitos/normais-no-threejs). O **contorno** não tem como enganar: olhe sempre para ele.

## Um ponto de partida

| Situação | Gomos na volta |
| --- | --- |
| Peça pequena ou distante | 8 a 12 |
| Tamanho médio na tela | 24 a 32 |
| Objeto principal, bem de perto | 64 |
| Estilo *low poly*, de propósito | 5 a 8, com `flatShading: true` |

São pontos de partida, e não regras. Comece baixo, olhe o contorno e aumente até parar de incomodar.

## Quando dividir uma forma reta

Uma parede lisa precisa de 2 triângulos. Dividi-la em 100 por 100 não muda **nada** na imagem e cria 20 mil.

A divisão só serve quando os pontos vão se mexer: um [terreno](/conceitos/terreno-com-ruido), uma bandeira, uma caixa que se torce. Só existe dobra onde existe ponto. A conta está em [deformar vértices](/conceitos/deformar-vertices).

> [!nao] Recriar a geometria a cada quadro para mudar o detalhe
>
> Criar uma esfera grande leva tempo e enche a memória. Prepare duas ou três versões antes e troque entre elas. O Three.js tem um objeto pronto para trocar pela distância, o `LOD`.

> [!atencao] Conte antes de culpar
>
> `renderer.info.render.triangles` mostra quantos triângulos o último quadro desenhou. Se o número assusta, procure a forma com mais segmentos do que precisa.
