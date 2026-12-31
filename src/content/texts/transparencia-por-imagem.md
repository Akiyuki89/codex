> [!definicao]
>
> O **canal alfa** é um quarto número em cada pixel, ao lado de vermelho, verde e azul. Ele diz quanto o pixel **existe**: 0 é nada, 255 é sólido. Com ele, um retângulo simples desenha qualquer silhueta.

> [!analogia] A bandeirinha de festa junina
>
> A folha de papel é um retângulo. Dobre, corte e abra: há estrelas e losangos **vazados**. Continua sendo uma folha só, e ninguém desenhou o contorno com varetas. O recorte está no papel.

```animacao
bandeirinha-de-papel-threejs
```

## Uma folha em dois triângulos

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const folha = await new THREE.TextureLoader().loadAsync("/folha.png");
folha.colorSpace = THREE.SRGBColorSpace;

const receitas = [
  {},                                       // ignora o recorte
  { alphaTest: 0.5 },                       // recorta
  { transparent: true, depthWrite: false }, // mistura
];

receitas.forEach((receita, i) => {
  for (let j = 0; j < 5; j++) {
    const peca = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ map: folha, side: THREE.DoubleSide, ...receita }),
    );
    peca.position.set((i - 1) * 1.7, 0, 0);
    peca.rotation.y = (j / 5) * Math.PI; // cinco folhas cruzadas
    cena.add(peca);
  }
});
```

São três tufos de cinco folhas cruzadas. O primeiro mostra os **retângulos inteiros**. O segundo tem folhas bem recortadas, que se cruzam certo. O terceiro tem borda macia, mas as folhas de trás aparecem por cima das da frente.

## Qual das duas usar

| | `alphaTest: 0.5` | `transparent: true` |
| --- | --- | --- |
| Cada pixel | Existe ou não | Mistura |
| Ordem de desenho | Não importa | Importa, e costuma dar errado |
| Borda | Dura | Macia |
| Uso | Folha, grade, renda, cerca | Vidro sujo, fumaça, adesivo |

O motivo da ordem está em [transparência](/conceitos/transparencia-no-threejs). Para vegetação, use `alphaTest` e não olhe para trás.

Se a borda dura incomodar, some `alphaToCoverage: true` ao `alphaTest`: com `antialias` ligado, a borda fica mais macia sem entrar na fila dos transparentes.

## Recorte em outro arquivo

Um JPG não guarda alfa. A saída é uma segunda imagem em cinza, no `alphaMap`:

```js trecho
new THREE.MeshStandardMaterial({
  map: foto,          // JPG colorido
  alphaMap: recorte,  // branco aparece, preto some
  transparent: true,
});
```

O material lê o canal **verde** dessa imagem. Uma foto JPG mais um recorte em JPG pode pesar bem menos que um PNG único do mesmo tamanho.

## A borda branca

Quase todo mundo encontra este defeito: em volta da folha aparece um fio claro.

```js borda.js
// a placa mistura vizinhos: metade folha, metade "nada"
const folha = [60, 140, 50];
const media = (a, b) => a.map((v, i) => Math.round((v + b[i]) / 2));

console.log("invisível guardado em branco:", media(folha, [255, 255, 255]));
console.log("invisível guardado em verde: ", media(folha, [60, 140, 50]));
```

```bash
node borda.js
```

```text saída
invisível guardado em branco: [ 158, 198, 153 ]
invisível guardado em verde:  [ 60, 140, 50 ]
```

O pixel invisível **também tem cor**. Muitos programas gravam branco ali, já que ninguém vê. Mas a placa mistura vizinhos ao ampliar ou reduzir, e o branco vaza para a borda.

O conserto é na imagem: encha a parte invisível com a cor da borda. Os editores chamam isso de *bleed*, *padding* ou *dilate*.

## Sombra com o recorte

Uma folha com `alphaTest` faz sombra em **forma de folha**, porque o teste também vale na hora da sombra. Com `transparent`, a sombra sai retangular. É mais um ponto para o `alphaTest`.

> [!nao] PNG transparente aparece com fundo preto
>
> Faltou avisar o material. O PNG traz o alfa, mas o Three.js só o usa com `transparent: true` ou `alphaTest`. Os pixels invisíveis mostram a cor que guardam, em geral preta ou branca.

> [!atencao] Papel demais também pesa
>
> Um retângulo grande com uma folha pequena no meio obriga a placa a testar uma área enorme de nada. Recorte a imagem rente ao desenho. Em uma árvore com milhares de folhas, isso muda a fluidez.
