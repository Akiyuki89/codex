> [!definicao]
>
> **Z-fighting** é a briga entre duas superfícies que estão na **mesma profundidade**. O computador não consegue decidir quem está na frente, e a imagem sai listrada ou piscando.

> [!analogia] Dois convidados, uma cadeira
>
> O garçom recebe dois bilhetes para o lugar 12. Ele não sabe quem chegou antes. Em uma mesa senta um, na outra senta o outro, e a cada nova conferência a resposta **muda**. O problema não está no garçom. Está nos bilhetes iguais.

```animacao
dois-convidados-uma-cadeira-threejs
```

## Veja a briga

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

function paredeComQuadro(x, folga) {
  const parede = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2),
    new THREE.MeshBasicMaterial({ color: "seagreen" }),
  );
  const quadro = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.1),
    new THREE.MeshBasicMaterial({ color: "crimson" }),
  );
  quadro.position.set(0.2, 0.15, folga); // distância até a parede
  parede.add(quadro);
  parede.position.x = x;
  cena.add(parede);
  return parede;
}

const paredes = [paredeComQuadro(-1.6, 0), paredeComQuadro(1.6, 0.01)];

aCadaQuadro((segundos) => {
  for (const parede of paredes) parede.rotation.y = 0.4 + Math.sin(segundos * 0.5) * 0.3;
});
```

À esquerda, o quadro está exatamente **na mesma profundidade** da parede e aparece rasgado, com manchas que dançam enquanto ela gira. O desenho das manchas muda de uma placa de vídeo para outra. À direita, 1 centímetro de folga resolve.

## A precisão some com a distância

A profundidade de cada pixel vira um número entre 0 e 1, em geral com 24 bits. Os valores não são divididos por igual: quase todos ficam **perto da câmera**. A conta abaixo mostra a menor distância que ainda se distingue:

```js precisao.js
const far = 1000;
const degraus = 2 ** 24;

const menorDiferenca = (z, near) => (z * z * (far - near)) / (far * near * degraus);
const texto = (m) => {
  if (m >= 1) return m.toFixed(1) + " m";
  return m < 0.00001 ? "< 0.01 mm" : (m * 1000).toFixed(2) + " mm";
};

console.log("near    ", "a 1 m".padStart(10), "a 50 m".padStart(10), "a 500 m".padStart(10));
for (const near of [0.001, 0.1, 1]) {
  console.log(String(near).padEnd(8),
    [1, 50, 500].map((z) => texto(menorDiferenca(z, near)).padStart(10)).join(" "));
}
```

```bash
node precisao.js
```

```text saída
near          a 1 m     a 50 m    a 500 m
0.001       0.06 mm  149.01 mm     14.9 m
0.1       < 0.01 mm    1.49 mm  149.00 mm
1         < 0.01 mm    0.15 mm   14.89 mm
```

A folga de 1 centímetro nem sempre basta. Leia a coluna do meio. Com `near` de 0,001, a 50 metros duas superfícies precisam estar a uns 15 centímetros uma da outra. Com `near` de 0,1, bastam menos de 2 milímetros.

O `near` é o número que decide. Multiplicá-lo por 100 melhorou a precisão em 100 vezes. Diminuir o `far` de 1000 para 100 não mudaria quase nada.

## As cinco saídas

**1. Afaste as peças.** Meio centímetro costuma bastar para um tapete ou um quadro na parede.

**2. Aumente o `near`.** Use o maior valor que não corta o que está na frente da câmera. Para uma sala, 0,1. Para uma cidade vista do alto, 1 ou mais.

**3. `polygonOffset`.** Empurra a profundidade de um material sem mover a peça. Serve para linhas e marcas coladas em uma face:

```js trecho
new THREE.MeshStandardMaterial({
  color: "seagreen",
  polygonOffset: true,
  polygonOffsetFactor: 1, // positivo afasta da câmera
  polygonOffsetUnits: 1,
});
```

**4. Junte as duas.** Se o tapete nunca sai dali, desenhe-o na textura do piso. Uma superfície só não briga com ninguém.

**5. Mude o tipo de profundidade.** Para cenas com escalas enormes, como um planeta e uma nave:

```js trecho
new THREE.WebGLRenderer({ logarithmicDepthBuffer: true });
new THREE.WebGLRenderer({ reversedDepthBuffer: true }); // depende da placa
```

As duas distribuem melhor a precisão. A primeira funciona em todo lugar e deixa o desenho mais lento. A segunda é mais leve, mas pede uma extensão (`EXT_clip_control`) que nem todo aparelho tem; sem ela, o Three.js avisa e segue no modo comum.

## Outros culpados

- **Peça duplicada.** O mesmo modelo adicionado duas vezes briga consigo mesmo.
- **Grade sobre o chão.** O `GridHelper` em y = 0 e o piso em y = 0. Suba a grade para 0,01.
- **Sombra listrada.** Parece z-fighting, mas é outro problema, o da sombra que a peça faz em si mesma. Ele se corrige na luz, com o `bias`.

> [!nao] `near: 0.0001` para "garantir"
>
> Parece cuidado e é a causa mais comum do problema em cenas grandes. Um valor minúsculo gasta quase toda a precisão no primeiro centímetro à frente da câmera.

> [!atencao] Descubra quem está brigando
>
> Troque o material de uma das suspeitas por uma cor berrante. Se as manchas mudaram de cor, achou uma das duas. Depois afaste-a 1 centímetro e olhe de novo.
