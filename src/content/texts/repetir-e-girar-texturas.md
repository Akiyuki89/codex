> [!definicao]
>
> **Repetir** é usar a mesma imagem várias vezes lado a lado sobre a forma. As propriedades **`repeat`**, **`offset`** e **`rotation`** da textura mudam o encaixe sem mexer na imagem nem na geometria.

> [!analogia] O rolo de pintura com desenho
>
> O pintor tem um rolo de borracha com uma flor. Rola a parede toda e saem centenas de flores. O desenho no rolo é **um só**. Para emendar, a borda direita da flor precisa casar com a esquerda.

```animacao
rolo-de-pintura-threejs
```

## Um muro comprido

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const cor = await new THREE.TextureLoader().loadAsync("/tijolo/cor.jpg");
cor.colorSpace = THREE.SRGBColorSpace;

function muro(y, repetir) {
  const imagem = cor.clone(); // cópia só dos ajustes; a foto é a mesma
  if (repetir) {
    imagem.wrapS = THREE.RepeatWrapping; // na horizontal
    imagem.wrapT = THREE.RepeatWrapping; // na vertical
    imagem.repeat.set(4, 1);
  }
  const peca = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 1),
    new THREE.MeshBasicMaterial({ map: imagem }),
  );
  peca.position.y = y;
  cena.add(peca);
}

muro(0.7, false);
muro(-0.7, true);
```

Em cima, uma foto quadrada esticada em um muro de 4 por 1, com tijolos compridos demais. Embaixo, a mesma foto quatro vezes, na proporção certa.

A regra para acertar a conta: **tamanho da peça dividido pelo tamanho que a foto representa**. Se a foto mostra 2 metros de muro e a parede tem 10, use 5.

## O que fazer na borda

O `repeat` maior que 1 pede cor **fora** da imagem. Quem responde é o `wrap`:

| Valor | Fora da imagem |
| --- | --- |
| `ClampToEdgeWrapping` (padrão) | Estica o último pixel, em riscos |
| `RepeatWrapping` | Recomeça a imagem |
| `MirroredRepeatWrapping` | Recomeça espelhada, e esconde a emenda |

Mudou o `wrap` depois de a peça aparecer? Marque `textura.needsUpdate = true`. Para `repeat`, `offset` e `rotation`, não precisa: são só números.

## Girar e deslocar

```js girar.js
import * as THREE from "three";

const imagem = new THREE.Texture();
imagem.wrapS = imagem.wrapT = THREE.RepeatWrapping;
const onde = (u, v) => {
  imagem.updateMatrix();
  return new THREE.Vector2(u, v).applyMatrix3(imagem.matrix).toArray().map((n) => +n.toFixed(2));
};

console.log("canto (1, 1), sem ajuste:", onde(1, 1));
imagem.repeat.set(4, 2);
console.log("com repeat 4 x 2:        ", onde(1, 1));
imagem.repeat.set(1, 1);
imagem.center.set(0.5, 0.5);
imagem.rotation = Math.PI / 2;
console.log("giro no meio, 90 graus:  ", onde(1, 1), "| o meio fica em", onde(0.5, 0.5));
```

```bash
node girar.js
```

```text saída
canto (1, 1), sem ajuste: [ 1, 1 ]
com repeat 4 x 2:         [ 4, 2 ]
giro no meio, 90 graus:   [ 1, 0 ] | o meio fica em [ 0.5, 0.5 ]
```

O número é o lugar da foto lido por aquele canto da peça. Com `repeat` de 4, o canto lê a posição 4, que só existe se a imagem se repetir.

O `center` nasce em (0, 0), o canto de baixo. Sem trocá-lo para o meio, o giro leva a imagem embora.

## Uma esteira andando

Mudar o `offset` a cada quadro faz a imagem correr. Serve para esteira, rio, letreiro e céu:

```js esteira.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const tela = document.createElement("canvas");
tela.width = tela.height = 64;
const ctx = tela.getContext("2d");
ctx.fillStyle = "#222";
ctx.fillRect(0, 0, 64, 64);
ctx.fillStyle = "gold";
ctx.fillRect(0, 0, 32, 64);

const faixa = new THREE.CanvasTexture(tela);
faixa.colorSpace = THREE.SRGBColorSpace;
faixa.wrapS = THREE.RepeatWrapping;
faixa.repeat.x = 8;

const esteira = new THREE.Mesh(
  new THREE.BoxGeometry(4, 0.2, 1),
  new THREE.MeshStandardMaterial({ map: faixa }),
);
cena.add(esteira);

aCadaQuadro((segundos) => {
  faixa.offset.x = -segundos * 0.5;
});
```

Aparece uma esteira listrada de amarelo e preto, com as listras andando para a direita. A peça não se move.

> [!nao] Repetir o `map` e esquecer os outros
>
> O material com cor, relevo e aspereza tem **três** texturas, e cada uma tem o seu `repeat`. Se só a cor se repete, a sombra dos tijolos não cai sobre os tijolos. Ajuste todas em um laço.

> [!atencao] O olho acha o padrão
>
> Uma foto repetida vinte vezes denuncia a mancha que aparece vinte vezes. Escolha imagens sem detalhe marcante, varie a cor com `material.color` entre as peças e ponha objetos na frente.
