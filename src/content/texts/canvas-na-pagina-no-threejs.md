> [!definicao]
>
> O **canvas** é o elemento do HTML em que o Three.js pinta a cena. Ele se comporta como uma imagem: ocupa um espaço na página, obedece ao CSS e fica entre os outros elementos.

> [!analogia] O quadro na parede da sala
>
> O pintor pinta na **tela**. Quem decide em que parede ela vai, e de que tamanho é a moldura, é o **dono da casa**. O Three.js é o pintor. O dono da casa é o seu HTML com CSS.

```animacao
quadro-na-parede-threejs
```

## Dois jeitos

O renderizador **cria** o canvas, e você o coloca na página:

```js trecho
const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
```

Ou o canvas **já existe** no HTML, e você o entrega ao renderizador:

```js trecho
const canvas = document.querySelector("#produto");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
```

O segundo jeito é melhor quando a cena é parte de uma página com outros conteúdos. O lugar dela já está reservado, e nada pula quando o JavaScript carrega.

## Uma cena no meio do texto

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Loja da Ipê</title>
    <style>
      body { font-family: sans-serif; max-width: 600px; margin: 20px auto; }
      #produto { display: block; width: 100%; height: 240px; border-radius: 12px; }
    </style>
  </head>
  <body>
    <h1>Caneca azul</h1>
    <canvas id="produto" role="img" aria-label="Caneca azul de cerâmica, com alça"></canvas>
    <p>R$ 39,90. Entrega em todo o Brasil.</p>
    <script type="module" src="/main.js"></script>
  </body>
</html>
```

O programa lê do CSS o espaço disponível:

```js main.js
import * as THREE from "three";

const canvas = document.querySelector("#produto");
const { clientWidth: largura, clientHeight: altura } = canvas;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(largura, altura, false);

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, largura / altura, 0.1, 50);
camera.position.set(1.5, 1.5, 4);
camera.lookAt(0, 0, 0);

const louca = new THREE.MeshStandardMaterial({ color: "steelblue", side: THREE.DoubleSide });
const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 48, 1, true), louca);
const alca = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 16, 48), louca);
alca.position.x = 0.75;
cena.add(corpo, alca);

const luz = new THREE.DirectionalLight("white", 3);
luz.position.set(2, 4, 3);
cena.add(luz, new THREE.AmbientLight("white", 1));

renderer.render(cena, camera);
```

Aparece uma caneca azul com fundo branco, entre o título e o preço.

## CSS e `setSize` fazem coisas diferentes

| | O que define |
| --- | --- |
| CSS `width` e `height` | O **espaço** na página |
| `setSize(largura, altura)` | Quantos **pixels** são desenhados |

Se os dois não combinam, a imagem é esticada, como uma foto pequena em um porta-retrato grande.

O terceiro valor importa. Sem ele, o Three.js escreve um `style="width: …"` no canvas e **passa por cima do seu CSS**. Com `false`, ele só ajusta os pixels.

## Ver o fundo da página

`alpha: true` deixa transparente tudo o que não for objeto. Foi assim que o branco da página apareceu atrás da caneca. Se a cena tiver `cena.background`, esse fundo cobre a transparência.

## Um canvas não é lido por ninguém

Para um leitor de tela, o canvas é um retângulo mudo. No exemplo, `role="img"` diz "isto é uma imagem", e `aria-label` a descreve. Nome, preço e botão de comprar ficam no HTML, onde todos alcançam.

> [!sim] Reserve a altura no CSS
>
> Com `height: 240px` ou `aspect-ratio: 16 / 9`, a página já abre com o espaço certo.

> [!nao] Ler o tamanho de uma `div` sem altura
>
> Uma `div` só com o canvas dentro tem altura zero antes de ele existir. O `clientHeight` vem `0`, e nada aparece. Dê altura a ela.

> [!atencao] A risquinha embaixo do canvas
>
> O canvas nasce como elemento de texto (`inline`), e o navegador deixa um vão embaixo dele, para as letras com perninha. Em tela cheia, isso cria uma barra de rolagem de 4 pixels. `display: block` resolve.
