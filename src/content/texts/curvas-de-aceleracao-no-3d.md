> [!definicao]
>
> Uma **curva de aceleração** (*easing*) diz como o caminho se distribui no tempo. Ela recebe quanto do **tempo** passou, de 0 a 1, e devolve quanto do **caminho** foi feito.

> [!analogia] A gaveta com amortecedor
>
> A gaveta barata corre e **bate** no fim. A boa vem rápido, e nos últimos centímetros algo a segura: ela **encosta** sem barulho. O trajeto é igual, e o tempo também. Só a segunda parece cara.

```animacao
gaveta-com-amortecedor-threejs
```

## Uma corrida de curvas

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const curvas = {
  linear: (t) => t,
  entra: (t) => t ** 3,                 // ease-in
  sai: (t) => 1 - (1 - t) ** 3,         // ease-out
  "entra e sai": (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  passa: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, // passa do ponto e volta
};

const bolas = Object.values(curvas).map((curva, i) => {
  const y = (2 - i) * 0.8;
  const bola = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 32, 16),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 5, 0.7, 0.6) }),
  );
  bola.position.y = y;
  const pontos = [new THREE.Vector3(-2.5, y, 0), new THREE.Vector3(2.5, y, 0)];
  cena.add(bola, new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pontos),
    new THREE.LineBasicMaterial({ color: "dimgray" }),
  ));

  // rastro: onde a bola estaria a cada décimo do tempo
  for (let t = 0; t <= 1; t += 0.1) {
    const marca = new THREE.Mesh(new THREE.SphereGeometry(0.05), bola.material);
    marca.position.set(-2.5 + curva(t) * 5, y - 0.3, 0);
    cena.add(marca);
  }
  return { bola, curva };
});
controles.enabled = false;
camera.position.set(0, 0, 6);
camera.lookAt(0, 0, 0);

aCadaQuadro((segundos) => {
  const t = Math.min((segundos % 2) / 1.4, 1); // 1,4 s de corrida e uma pausa
  for (const { bola, curva } of bolas) bola.position.x = -2.5 + curva(t) * 5;
});
```

As cinco bolas largam e chegam juntas. Embaixo de cada uma, os pontinhos marcam décimos de tempo: **juntos**, onde ela anda devagar, e **separados**, onde corre.

## Qual usar

| Curva | Sensação | Use em |
| --- | --- | --- |
| Linear | Máquina | Esteira, giro sem fim, ponteiro |
| Sai (*ease-out*) | Chega e assenta | Quase tudo que aparece |
| Entra (*ease-in*) | Toma impulso | O que vai embora |
| Entra e sai | Calma dos dois lados | Câmera, portas |
| Passa e volta (*back*) | Animado | Botões, peças que encaixam |
| Elástico, quique | Brinquedo | Raramente |

Na dúvida, **ease-out**. O olho dá atenção ao movimento que chega, e a resposta parece imediata.

## Prontas

O `MathUtils` do Three.js tem duas, do tipo "entra e sai":

```js curvas.js
import { MathUtils } from "three";

const formatar = (curva) => [0, 0.25, 0.5, 0.75, 1].map((t) => curva(t).toFixed(2)).join("  ");
console.log("linear        ", formatar((t) => t));
console.log("smoothstep    ", formatar((t) => MathUtils.smoothstep(t, 0, 1)));
console.log("smootherstep  ", formatar((t) => MathUtils.smootherstep(t, 0, 1)));
console.log("ease-out cubic", formatar((t) => 1 - (1 - t) ** 3));
```

```bash
node curvas.js
```

```text saída
linear         0.00  0.25  0.50  0.75  1.00
smoothstep     0.00  0.16  0.50  0.84  1.00
smootherstep   0.00  0.10  0.50  0.90  1.00
ease-out cubic 0.00  0.58  0.88  0.98  1.00
```

Repare no `ease-out`: com um quarto do tempo, mais da metade do caminho já foi.

No GSAP, as mesmas ideias têm nome: `power3.out`, `power2.inOut`, `back.out(1.7)`, `elastic.out`. O número depois de `power` diz o quanto a curva é forte.

## O tempo certo

| Movimento | Duração |
| --- | --- |
| Destaque ao passar o mouse | 0,1 a 0,2 s |
| Peça que aparece | 0,3 a 0,5 s |
| Câmera que muda de lugar | 0,8 a 1,5 s |

São pontos de partida. Um movimento lindo de dois segundos irrita na terceira vez que a pessoa precisa esperar por ele.

## Sem duração

A curva precisa de começo e fim marcados. Quando o destino muda no meio, como uma peça que segue o mouse, use o `damp`, que não tem fim, ou uma **mola**, que pode passar do ponto:

```js trecho
let velocidadeX = 0;
aCadaQuadro((segundos, delta) => {
  const dt = Math.min(delta, 0.03);
  const puxao = (1.5 - cubo.position.x) * 120; // quanto mais longe, mais força
  velocidadeX += (puxao - velocidadeX * 9) * dt; // 9 é o freio
  cubo.position.x += velocidadeX * dt;
});
```

> [!nao] Curva aplicada duas vezes
>
> `x += (destino - x) * easeOut(t)` mistura os dois jeitos, e o objeto corre e chega cedo. Com curva, guarde o **começo** e calcule sempre a partir dele: `x = inicio + (fim - inicio) * curva(t)`.

> [!atencao] Grave e olhe quadro a quadro
>
> Movimentos bons têm um instante de preparo antes e um de assentar depois. Filme uma porta de verdade com o celular, em câmera lenta. É a melhor aula de curva que existe.
