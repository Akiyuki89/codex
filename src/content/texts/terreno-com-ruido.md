> [!definicao]
>
> **Ruído** (*noise*) é uma função que devolve um valor que parece sorteado, mas muda **aos poucos**: lugares próximos têm valores próximos. É o que dá ao morro uma ladeira, e não um serrote.

> [!analogia] A toalha amassada
>
> Jogue uma toalha sobre a mesa e olhe de lado. Há morros e vales, e ninguém os desenhou. Mas repare: ao lado do ponto mais alto não há um buraco. A altura **desce aos poucos**. Grãos de areia jogados ao acaso não fariam isso.

```animacao
toalha-amassada-threejs
```

## Sorteio e ruído

```js comparar.js
import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

THREE.MathUtils.seededRandom(7); // semente
const sorteio = () => THREE.MathUtils.seededRandom();
const ruido = new SimplexNoise({ random: sorteio });

const barra = (v) => "#".repeat(Math.round((v + 1) * 10)); // de -1..1 para 0..20

console.log("sorteio");
for (let i = 0; i < 6; i++) console.log(barra(sorteio() * 2 - 1));
console.log("ruído");
for (let i = 0; i < 12; i++) console.log(barra(ruido.noise(i * 0.12, 0)));
```

```bash
node comparar.js
```

```text saída
sorteio
##############
#
#########
####################
##
##
ruído
##########
#####
###
####
#####
######
########
############
##############
################
###############
##############
```

No sorteio, uma barra não sabe nada da vizinha. No ruído, elas formam uma ladeira. O `SimplexNoise` vem nos addons e devolve valores entre -1 e 1.

Ele usa `Math.random` para se preparar, e o terreno muda a cada visita. Aqui passamos um sorteio com **semente**: o número 7 gera sempre a mesma paisagem.

## O terreno

```js cena.js
import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { cena } from "./palco.js";

THREE.MathUtils.seededRandom(7);
const ruido = new SimplexNoise({ random: () => THREE.MathUtils.seededRandom() });

function altura(x, z) {
  let soma = 0;
  let forca = 0.7;
  let detalhe = 0.45;
  for (let camada = 0; camada < 5; camada++) {
    soma += ruido.noise(x * detalhe, z * detalhe) * forca;
    forca *= 0.45;  // cada camada pesa menos
    detalhe *= 2.1; // e tem ondas menores
  }
  return Math.max(soma, -0.25); // abaixo disso é água, e a água é plana
}

const forma = new THREE.PlaneGeometry(7, 7, 160, 160);
forma.rotateX(-Math.PI / 2); // deita a geometria: agora a altura é o Y

const pos = forma.attributes.position;
const cores = new Float32Array(pos.count * 3);
const cor = new THREE.Color();

for (let i = 0; i < pos.count; i++) {
  const y = altura(pos.getX(i), pos.getZ(i));
  pos.setY(i, y);

  if (y <= -0.25) cor.set("steelblue");
  else if (y < -0.15) cor.set("khaki");
  else if (y < 0.35) cor.set("olivedrab");
  else if (y < 0.65) cor.set("dimgray");
  else cor.set("white");
  cor.toArray(cores, i * 3);
}

forma.setAttribute("color", new THREE.BufferAttribute(cores, 3));
forma.computeVertexNormals();

const terreno = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ vertexColors: true }));
terreno.position.y = -0.4;
cena.add(terreno);
```

Aparecem serras com lagos azuis, praias, mato, pedra e neve no topo.

## As camadas

Uma camada de ruído só dá morros lisos, como dunas. O detalhe vem da **soma**:

| Camada | Força | O que acrescenta |
| --- | --- | --- |
| 1ª | 0,70 | As montanhas e os vales |
| 2ª | 0,32 | Morros menores |
| 3ª | 0,14 | Barrancos |
| 4ª e 5ª | 0,06 e 0,03 | A aspereza do chão |

Os três números para brincar são a força inicial, o quanto ela cai e o quanto o detalhe cresce. Com queda de 0,3, tudo fica redondo. Com 0,7, vira uma serra cheia de pontas.

## Pôr coisas no chão

Como `altura(x, z)` é uma função, ela responde para **qualquer** lugar, mesmo onde não há ponto. Uma árvore pousa assim:

```js trecho
arvore.position.set(x, altura(x, z), z);
```

Entre dois pontos, a malha é reta, e a função é curva. A árvore pode ficar um pouco enterrada ou flutuando. Enterre a base uns centímetros e ninguém nota. Se precisar da altura exata da malha, atire um raio de cima para baixo com o `Raycaster`.

Outra saída é usar uma imagem em tons de cinza no lugar do ruído, o *heightmap*: branco é alto, preto é baixo. Há imagens assim de lugares reais.

> [!nao] Um plano gigante com milhões de pontos
>
> Um mundo aberto não é uma peça só. Divida em pedaços, desenhe os que estão perto e use menos pontos nos distantes. Como a função é a mesma, as bordas dos pedaços se encaixam.

> [!atencao] Mudou de lugar? Some um número
>
> Para outro terreno com a mesma semente, some um valor grande às coordenadas: `ruido.noise(x + 1000, z)`. É como andar para outra região do mesmo planeta.
