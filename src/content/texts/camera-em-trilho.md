> [!definicao]
>
> Uma câmera em **trilho** percorre uma [curva](/conceitos/curvas-e-tubegeometry) definida por você. Um número de 0 a 1 diz em que parte do caminho ela está. Quem muda esse número pode ser o tempo, um botão ou a rolagem da página.

> [!analogia] O trem fantasma
>
> O carrinho anda sobre um trilho. Ninguém dirige, e por isso todo mundo vê o esqueleto na hora certa, do lado certo. Quem montou o brinquedo escolheu **o caminho**, **a velocidade** e **para onde** a cadeira aponta.

```animacao
trem-fantasma-threejs
```

## O passeio

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

controles.enabled = false;

const cores = ["tomato", "gold", "mediumseagreen", "royalblue", "orchid"];
cores.forEach((color, i) => {
  const estatua = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.4, 0.14, 96, 16),
    new THREE.MeshStandardMaterial({ color }),
  );
  estatua.position.set(i % 2 ? 1.6 : -1.6, 1, -i * 4);
  cena.add(estatua);
});
const grade = new THREE.GridHelper(40, 40, "gray", "dimgray");
grade.position.z = -8;
cena.add(grade);

const trilho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.5, 5),
  new THREE.Vector3(1, 1.4, 0),
  new THREE.Vector3(-1, 1.2, -4),
  new THREE.Vector3(1, 1.6, -8),
  new THREE.Vector3(-1, 1.3, -12),
  new THREE.Vector3(0, 3, -18),
]);

const olhar = new THREE.Vector3();
const duracao = 14; // segundos

aCadaQuadro((segundos) => {
  const t = (segundos % duracao) / duracao;
  const suave = THREE.MathUtils.smootherstep(t, 0, 1);

  trilho.getPointAt(suave, camera.position);
  trilho.getPointAt(Math.min(suave + 0.08, 1), olhar); // um pouco à frente
  if (suave < 0.92) camera.lookAt(olhar);
});
```

A câmera serpenteia entre as cinco estátuas e sobe no fim. No último trecho, ela mantém a direção, porque não há mais trilho à frente para olhar.

## Ritmo constante

Há dois métodos parecidos. A diferença aparece quando os pontos estão em distâncias desiguais:

```js ritmo.js
import * as THREE from "three";

const trilho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(1, 0, 0),   // pertinho
  new THREE.Vector3(10, 0, 0),  // longe
]);
for (const metodo of ["getPoint", "getPointAt"]) {
  const passos = [0, 0.25, 0.5, 0.75, 1].map((t) => trilho[metodo](t).x);
  const trechos = passos.slice(1).map((x, i) => (x - passos[i]).toFixed(1));
  console.log(metodo.padEnd(11), "andou:", trechos.join("  "));
}
```

```bash
node ritmo.js
```

```text saída
getPoint    andou: 0.4  0.6  3.9  5.1
getPointAt  andou: 2.5  2.5  2.5  2.5
```

Com `getPoint`, a câmera quase para no começo e dispara no fim. Com `getPointAt`, cada quarto do tempo anda um quarto do caminho. Prefira o segundo.

## Para onde olhar

| Jeito | Como | Combina com |
| --- | --- | --- |
| Para a frente | `lookAt` em um ponto adiante | Passeio, montanha-russa |
| Para um lugar fixo | `lookAt(objeto.position)` | Dar a volta em um produto |
| Trilho do olhar | Uma segunda curva, com o mesmo `t` | Apresentação com vários destaques |

O terceiro é o mais usado em sites de produto. Cada ponto do trilho da câmera tem um par no trilho do olhar, e as duas curvas recebem o mesmo número.

## Enxergar o trilho

Escolher pontos no escuro cansa. Desenhe a curva e olhe de fora, com o OrbitControls ligado:

```js trecho
const linha = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(caminho.getSpacedPoints(100)),
  new THREE.LineBasicMaterial({ color: "yellow" }),
);
cena.add(linha);
```

Um atalho para achar os pontos: passeie com o mouse e, quando gostar da vista, tecle algo que imprima `camera.position.toArray()` no console. Copie os números para o trilho.

## Parar em estações

Em uma apresentação, a câmera para em cada destaque e espera o botão "próximo". Guarde o `t` de cada parada e aproxime o atual dele:

```js trecho
const paradas = [0, 0.35, 0.7, 1];
let parada = 1;
let atual = 0;
aCadaQuadro((segundos, delta) => {
  atual = THREE.MathUtils.damp(atual, paradas[parada], 3, delta);
  caminho.getPointAt(atual, camera.position);
});
```

> [!nao] A câmera vira de repente no fim
>
> Perto do `1`, o ponto à frente e o ponto atual são o mesmo, e o `lookAt` não sabe para onde olhar. Pare de atualizar o olhar no último trecho, como no exemplo.

> [!atencao] Balanço demais enjoa
>
> Curvas fechadas, giros rápidos e subidas bruscas incomodam muita gente. Prefira trilhos longos e quase retos, e ofereça a versão parada a quem [pede menos movimento](/conceitos/menos-movimento-no-3d).
