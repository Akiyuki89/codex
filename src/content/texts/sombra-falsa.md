> [!definicao]
>
> **Sombra falsa** é uma imagem escura, transparente nas bordas, colocada embaixo do objeto. Nenhuma luz participa. Ela só diz ao olho: "isto está encostado aqui".

> [!analogia] O personagem do videogame antigo
>
> O encanador pulava, e embaixo dele ia uma **bolinha preta**. Não parecia com ele, não seguia o sol. Mas todo mundo sabia, sem pensar, onde ele ia cair. A mancha não imitava a luz; ela dava a **posição**.

```animacao
bolinha-preta-do-videogame-threejs
```

## A mancha

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

// degradê redondo: preto no meio, transparente na borda
const tela = document.createElement("canvas");
tela.width = tela.height = 128;
const ctx = tela.getContext("2d");
const degrade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
degrade.addColorStop(0, "rgba(0,0,0,1)");
degrade.addColorStop(1, "rgba(0,0,0,0)");
ctx.fillStyle = degrade;
ctx.fillRect(0, 0, 128, 128);

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: "khaki" }),
);
chao.rotation.x = -Math.PI / 2;
cena.add(chao);

function bolaComMancha(x) {
  const bola = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 32, 16),
    new THREE.MeshStandardMaterial({ color: "crimson" }),
  );
  const mancha = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(tela),
      transparent: true,
      depthWrite: false, // não atrapalha quem vem depois
    }),
  );
  mancha.rotation.x = -Math.PI / 2;
  mancha.position.set(x, 0.01, 0); // um centímetro acima do chão
  bola.position.x = x;
  cena.add(bola, mancha);
  return { bola, mancha };
}

const pares = [bolaComMancha(-1.4), bolaComMancha(0), bolaComMancha(1.4)];

aCadaQuadro((segundos) => {
  pares.forEach(({ bola, mancha }, i) => {
    const altura = Math.abs(Math.sin(segundos * 2 + i)) * 1.5;
    bola.position.y = 0.4 + altura;
    mancha.scale.setScalar(1 + altura * 0.5);         // longe: maior
    mancha.material.opacity = 0.75 / (1 + altura * 2); // e mais fraca
  });
});
```

Aparecem três bolas quicando sobre uma areia. A mancha de cada uma encolhe e escurece quando ela chega ao chão. Apague as duas últimas linhas do laço, e as bolas parecem escorregar no ar.

## A regra da altura

Quanto mais alto o objeto, mais larga e mais fraca é a sombra. Qualquer fórmula que faça isso convence:

```js regra.js
for (const altura of [0, 0.5, 1, 2]) {
  const tamanho = 1 + altura * 0.5;
  const forca = 0.75 / (1 + altura * 2);
  console.log(`altura ${altura.toFixed(1)}: tamanho ${tamanho.toFixed(2)}, força ${forca.toFixed(2)}`);
}
```

```bash
node regra.js
```

```text saída
altura 0.0: tamanho 1.00, força 0.75
altura 0.5: tamanho 1.25, força 0.38
altura 1.0: tamanho 1.50, força 0.25
altura 2.0: tamanho 2.00, força 0.15
```

## Falsa ou de verdade

| | Mancha | Mapa de sombra |
| --- | --- | --- |
| Custo | 2 triângulos por objeto | A cena desenhada de novo |
| Forma | Sempre redonda, ou a que você pintar | A do objeto |
| Segue a luz | Não | Sim |
| Cai na parede ou na escada | Não | Sim |
| Boa para | Personagens, moedas, celular | Cena parada, sol forte |

Dá para ter as duas: a sombra de verdade mostra a direção da luz, e a mancha reforça o escuro **bem embaixo**, onde o pé encosta.

## Mancha com a forma do objeto

Um carro pede uma mancha retangular, e uma cadeira, quatro pontos. Desenhe em um programa de pintura, com muito desfoque, e use como textura. Para um produto parado, essa imagem sai melhor que qualquer sombra calculada.

Para objetos que mudam de forma, há uma técnica intermediária, a **sombra de contato**: uma câmera embaixo do chão fotografa o objeto e borra o resultado. A biblioteca Drei, do React, traz pronta com o nome `ContactShadows`. O exemplo oficial `webgl_shadow_contact` mostra em Three.js puro.

## Muitas manchas

Com 200 personagens, são 200 pedidos de desenho só de manchas. Todas usam a mesma forma e o mesmo material, e por isso cabem em um [`InstancedMesh`](/conceitos/juntar-geometrias): um pedido para todas.

> [!nao] A mancha pisca ou some
>
> O plano está na mesma altura do chão, e os dois [brigam pelo pixel](/conceitos/z-fighting). Um centímetro resolve. Em terreno inclinado, gire a mancha para acompanhar a ladeira.

> [!atencao] Nunca preto puro
>
> Uma sombra real tem um pouco da cor do chão e do céu. Use marrom-escuro sobre a areia e azul-escuro sobre a neve, com 40% a 70% de força. A diferença é pequena e o olho agradece.
