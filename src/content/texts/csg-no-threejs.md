> [!definicao]
>
> **CSG** (*constructive solid geometry*) é montar um sólido com operações entre outros sólidos: **somar**, **subtrair** e ficar só com a parte **em comum**.

> [!analogia] A massa e o cortador
>
> Abra a massa e aperte um copo: sai um disco, e a massa fica com o buraco. O disco é a **interseção**. A massa furada é a **subtração**. Grudar duas massas é a **soma**. Com um copo e um rolo, a cozinheira tira formas que não existem na gaveta.

```animacao
massa-e-cortador-threejs
```

## Instalar

O pacote depende de outro, que acelera a busca de triângulos:

```bash
npm install three-bvh-csg three-mesh-bvh
```

## As três operações

```js cena.js
import * as THREE from "three";
import { Brush, Evaluator, ADDITION, SUBTRACTION, INTERSECTION } from "three-bvh-csg";
import { cena } from "./palco.js";

const caixa = new Brush(
  new THREE.BoxGeometry(0.9, 0.9, 0.9),
  new THREE.MeshStandardMaterial({ color: "coral" }),
);
const bola = new Brush(
  new THREE.SphereGeometry(0.58, 48, 32),
  new THREE.MeshStandardMaterial({ color: "gold" }),
);
bola.position.set(0.2, 0.2, 0.2);

caixa.updateMatrixWorld(); // sem isto, a posição é ignorada
bola.updateMatrixWorld();

const conta = new Evaluator();
[ADDITION, SUBTRACTION, INTERSECTION].forEach((operacao, i) => {
  const resultado = conta.evaluate(caixa, bola, operacao);
  resultado.position.x = (i - 1) * 1.6;
  cena.add(resultado);
});
```

Aparecem três peças: a caixa com a bola grudada, a caixa com uma mordida redonda e o miolo comum às duas. A parede da mordida é dourada, porque cada pedaço guarda o material de **onde veio**.

`Brush` é uma malha comum com um nome novo. Você a posiciona, gira e escala como sempre.

## Um uso de verdade: porta e janela

```js parede.js
import * as THREE from "three";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import { cena } from "./palco.js";

const reboco = new THREE.MeshStandardMaterial({ color: "wheat" });

function bloco(largura, altura, fundo, x, y) {
  const peca = new Brush(new THREE.BoxGeometry(largura, altura, fundo), reboco);
  peca.position.set(x, y, 0);
  peca.updateMatrixWorld();
  return peca;
}

const conta = new Evaluator();
let parede = bloco(4, 2.4, 0.2, 0, 0);

const cortes = [
  bloco(0.8, 1.9, 0.6, -1, -0.35), // porta: passa um pouco do chão
  bloco(1, 0.8, 0.6, 0.9, 0.2),    // janela
];
for (const corte of cortes) parede = conta.evaluate(parede, corte, SUBTRACTION);

cena.add(parede);
```

Aparece uma parede com porta e janela. O cortador tem 0,6 de fundo, e a parede, 0,2. Ele **passa dos dois lados** de propósito. Se os dois tivessem a mesma espessura, as faces ficariam no mesmo lugar, e o computador não saberia decidir quem está dentro.

## Quanto demora

```js tempo.js
import * as THREE from "three";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";

const conta = new Evaluator();
const triangulos = (g) => g.index.count / 3;

// a primeira conta é sempre mais lenta: faça uma antes de medir
conta.evaluate(new Brush(new THREE.BoxGeometry()), new Brush(new THREE.SphereGeometry(0.6)), SUBTRACTION);

for (const lados of [16, 64, 256]) {
  const a = new Brush(new THREE.SphereGeometry(1, lados, lados / 2));
  const b = new Brush(new THREE.SphereGeometry(1, lados, lados / 2));
  b.position.x = 0.7;
  a.updateMatrixWorld();
  b.updateMatrixWorld();
  const inicio = performance.now();
  const r = conta.evaluate(a, b, SUBTRACTION);
  const ms = performance.now() - inicio;
  console.log(String(triangulos(a.geometry)).padStart(6), "triângulos por peça ->",
    String(triangulos(r.geometry)).padStart(6), "no resultado,", ms.toFixed(0), "ms");
}
```

```bash
node tempo.js
```

```text saída
   224 triângulos por peça ->    360 no resultado, 5 ms
  3968 triângulos por peça ->   4630 no resultado, 24 ms
 65024 triângulos por peça ->  67588 no resultado, 266 ms
```

Os tempos são da máquina que gerou esta página; na sua, serão outros. O que vale é a comparação: um quadro tem 16 milissegundos. Peças leves cabem, e peças pesadas travam a tela.

Na maioria dos projetos, a conta é feita **uma vez**, ao carregar. Depois disso, o resultado é uma malha como qualquer outra.

## CSG ou outra ferramenta

| Preciso de | Melhor caminho |
| --- | --- |
| Placa com furos que atravessam | [`Shape` com `holes`](/conceitos/shape-e-extrudegeometry): mais leve |
| Furo que o usuário posiciona | CSG |
| Mordida, encaixe, corte inclinado | CSG |
| Peça fixa e detalhada | Blender, e exportar pronta |
| Só esconder uma parte | [Recorte com planos](/conceitos/recorte-com-planos) |

> [!nao] Usar uma folha como cortador
>
> Um plano não tem dentro nem fora, e a conta precisa saber o que está **dentro**. As formas têm de ser fechadas, como se segurassem água. Um cilindro aberto ou um modelo com buracos dá resultado quebrado.

> [!atencao] A própria biblioteca avisa
>
> O projeto se declara experimental, e certos encaixes podem deixar uma falha pequena na malha. Mover o cortador um milésimo costuma resolver. Para peça que vai ser fabricada, confira o resultado em um programa de CAD.
