> [!definicao]
>
> **`Shape`** é um desenho plano feito de linhas e curvas. **`ExtrudeGeometry`** pega esse desenho e o puxa para a frente, criando volume.

> [!analogia] O espremedor de macarrão
>
> A massa passa pela chapa furada e sai com o formato do furo: estrela, canudo, fita. O **furo** é o `Shape`. O comprimento que você corta é o `depth`.

```animacao
espremedor-de-macarrao-threejs
```

## Uma casinha com janela

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const casa = new THREE.Shape();
casa.moveTo(-1, -1);  // põe o lápis no papel
casa.lineTo(1, -1);
casa.lineTo(1, 0.3);
casa.lineTo(0, 1.1);  // ponta do telhado
casa.lineTo(-1, 0.3);
casa.closePath();     // volta ao começo

const janela = new THREE.Path();
janela.absarc(0, 0, 0.35, 0, Math.PI * 2); // centro, raio, ângulos
casa.holes.push(janela);

const forma = new THREE.ExtrudeGeometry(casa, { depth: 0.4, bevelEnabled: false });
forma.center();

cena.add(new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "sandybrown" })));
```

Aparece uma casa grossa com uma janela redonda que a atravessa. Os comandos são os mesmos do canvas 2D, com uma diferença: aqui o **Y cresce para cima**.

| Comando | Desenha |
| --- | --- |
| `moveTo(x, y)` | Nada: só leva o lápis |
| `lineTo(x, y)` | Reta |
| `quadraticCurveTo(cx, cy, x, y)` | Curva com um ponto que puxa |
| `bezierCurveTo(...)` | Curva com dois pontos que puxam |
| `absarc(x, y, raio, início, fim)` | Arco de círculo |

## As opções

| Opção | Padrão | Significado |
| --- | --- | --- |
| `depth` | 1 | Espessura |
| `steps` | 1 | Divisões ao longo da espessura |
| `curveSegments` | 12 | Detalhe das curvas |
| `bevelEnabled` | `true` | Borda chanfrada |
| `bevelThickness` | 0.2 | Quanto o chanfro avança para a frente e para trás |
| `bevelSize` | `bevelThickness - 0.1` | Quanto ele engorda para fora |
| `bevelSegments` | 3 | Detalhe do chanfro |
| `extrudePath` | nenhum | Uma curva a seguir, no lugar da reta |

O chanfro engana na medida. Veja:

```js medir.js
import * as THREE from "three";

const quadro = new THREE.Shape()
  .moveTo(0, 0).lineTo(1, 0).lineTo(1, 1).lineTo(0, 1).closePath();

const medir = (opcoes) => {
  const g = new THREE.ExtrudeGeometry(quadro, opcoes);
  g.computeBoundingBox();
  const t = g.boundingBox.getSize(new THREE.Vector3());
  return `${t.x.toFixed(2)} x ${t.y.toFixed(2)} x ${t.z.toFixed(2)}`;
};

console.log("sem chanfro:   ", medir({ depth: 1, bevelEnabled: false }));
console.log("chanfro padrão:", medir({ depth: 1 }));
console.log("corrigido:     ", medir({
  depth: 0.9, bevelThickness: 0.05, bevelSize: 0.05, bevelOffset: -0.05,
}));
```

```bash
node medir.js
```

```text saída
sem chanfro:    1.00 x 1.00 x 1.00
chanfro padrão: 1.20 x 1.20 x 1.40
corrigido:      1.00 x 1.00 x 1.00
```

O desenho tinha 1 por 1. Com o chanfro padrão, a peça cresceu para todos os lados. Para manter a medida, use `bevelOffset` negativo e desconte a espessura.

## De um SVG para 3D

Um logo em SVG já é um contorno. O `SVGLoader` lê o arquivo e entrega os `Shape`:

```js logo.js
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { cena } from "./palco.js";

const svg = `<svg viewBox="0 0 24 24">
  <path fill="#e11d48" d="M12 21 L3 12 A5.5 5.5 0 0 1 12 6 A5.5 5.5 0 0 1 21 12 Z"/>
</svg>`;

const logo = new THREE.Group();
for (const caminho of new SVGLoader().parse(svg).paths) {
  for (const desenho of caminho.toShapes()) {
    const forma = new THREE.ExtrudeGeometry(desenho, { depth: 3, bevelEnabled: false });
    forma.translate(-12, -12, 0);
    logo.add(new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: caminho.color })));
  }
}
logo.scale.setScalar(0.1);
logo.rotation.x = Math.PI; // o SVG conta o Y para baixo: vire
cena.add(logo);
```

Aparece um coração vermelho com volume. Para um arquivo de verdade, troque `parse(texto)` por `loadAsync("/logo.svg")`. O SVG tem de ser de **contornos preenchidos**: peça ao programa de desenho para converter textos e traços em curvas.

> [!nao] Linhas que se cruzam
>
> O Three.js precisa preencher o contorno com triângulos, e um desenho em forma de 8 confunde a conta: saem buracos e faces trocadas. O contorno tem de fechar sem se cruzar, e o furo tem de ficar inteiro **dentro** dele.

> [!atencao] Duas tintas
>
> `ExtrudeGeometry` vem com dois grupos: a frente com as costas, e a lateral. Passe uma lista: `new THREE.Mesh(forma, [tintaDaFrente, tintaDoLado])`.
