> [!definicao]
>
> Uma **aresta** é o encontro de duas faces. `EdgesGeometry` pega uma forma e devolve só as linhas onde há **quina**. `WireframeGeometry` devolve as linhas de todos os triângulos.

> [!analogia] O desenho técnico
>
> O marceneiro desenha um armário só com as **quinas**: doze riscos, e você entende o móvel. Ele não risca as fibras da madeira. O aramado risca tudo, e serve para quem está investigando como a peça foi feita.

```animacao
desenho-tecnico-threejs
```

## Quinas ou triângulos

```js linhas.js
import * as THREE from "three";

const linhas = (g) => g.attributes.position.count / 2;

const caixa = new THREE.BoxGeometry();
console.log("caixa  | quinas:", linhas(new THREE.EdgesGeometry(caixa)),
  "| aramado:", linhas(new THREE.WireframeGeometry(caixa)));

const lata = new THREE.CylinderGeometry(1, 1, 2, 32);
for (const angulo of [1, 30]) {
  console.log(`lata   | quinas com ângulo ${angulo}:`, linhas(new THREE.EdgesGeometry(lata, angulo)));
}
```

```bash
node linhas.js
```

```text saída
caixa  | quinas: 12 | aramado: 18
lata   | quinas com ângulo 1: 96
lata   | quinas com ângulo 30: 64
```

A caixa tem 12 quinas. O aramado soma as 6 diagonais, uma por face, porque cada face quadrada é feita de dois triângulos.

Na lata, o segundo número muda tudo. Ele é o **ângulo mínimo**, em graus, entre duas faces vizinhas para contar como quina. Os 32 lados da lata giram 11,25° um em relação ao outro. Com 1°, cada lado ganha um risco. Com 30°, sobram os dois círculos das tampas.

## Desenhar por cima da peça

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

function comQuinas(forma, cor) {
  const peca = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({
    color: cor,
    polygonOffset: true,   // empurra a face um fio para trás
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  }));
  const riscos = new THREE.LineSegments(
    new THREE.EdgesGeometry(forma, 30),
    new THREE.LineBasicMaterial({ color: "white" }),
  );
  peca.add(riscos); // filho: acompanha a peça
  return peca;
}

const caixa = comQuinas(new THREE.BoxGeometry(), "steelblue");
const lata = comQuinas(new THREE.CylinderGeometry(0.5, 0.5, 1, 32), "teal");
caixa.position.x = -1;
lata.position.x = 1;
cena.add(caixa, lata);
```

Aparecem uma caixa e uma lata com as quinas brancas. As linhas ficam na mesma profundidade das faces, e as duas disputam o mesmo pixel. O `polygonOffset` recua a face um pouquinho e evita o tracejado. Essa disputa tem nome: [z-fighting](/conceitos/z-fighting).

## O contorno por fora

Para destacar o objeto escolhido, o que se quer é a **silhueta**. O truque clássico usa uma cópia um pouco maior, pintada de uma cor só e vista pelo avesso:

```js silhueta.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.TorusKnotGeometry(0.6, 0.22, 128, 24);
const peca = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "tomato" }));

const engorda = 0.04;
const casca = forma.clone();
const pos = casca.attributes.position;
const normal = casca.attributes.normal;
for (let i = 0; i < pos.count; i++) {
  pos.setXYZ(i,
    pos.getX(i) + normal.getX(i) * engorda,
    pos.getY(i) + normal.getY(i) * engorda,
    pos.getZ(i) + normal.getZ(i) * engorda);
}

const contorno = new THREE.Mesh(casca, new THREE.MeshBasicMaterial({
  color: "white",
  side: THREE.BackSide,
}));
peca.add(contorno);
cena.add(peca);
```

Aparece o nó vermelho com uma borda branca em volta. A casca anda na direção das [normais](/conceitos/normais-no-threejs), e por isso a borda tem a mesma grossura em toda parte. Aumentar com `scale` só funciona em formas compactas, como a esfera.

```ramos
O que você quer ver?
As quinas da peça -> EdgesGeometry com LineSegments
Como a malha foi dividida -> material.wireframe = true
A silhueta do objeto escolhido -> casca maior com BackSide
```

> [!nao] `linewidth: 5` e a linha continua fina
>
> O WebGL ignora essa propriedade em quase todos os computadores. Linha grossa pede o `Line2`, do pacote de addons, mostrado em [linhas, pontos e sprites](/conceitos/materiais-de-linhas-pontos-e-sprites).

> [!atencao] Crie uma vez
>
> `EdgesGeometry` compara faces vizinhas e demora em malhas grandes. Calcule ao carregar e guarde. Em modelos com milhares de triângulos, a casca pelo avesso costuma sair melhor.
