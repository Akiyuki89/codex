> [!definicao]
>
> Os **ajudantes** (*helpers*) são linhas que o Three.js desenha para você enxergar o que não aparece: os eixos, o chão, a direção de uma luz, o que uma câmera vê.

> [!analogia] O papel quadriculado
>
> Na folha branca, a casa sai torta, e a porta fica maior que a árvore. No **papel quadriculado**, cada quadradinho serve de régua. Depois você passa a limpo, e as linhas somem.

```animacao
papel-quadriculado-threejs
```

## Os dois que se usam sempre

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

cena.add(new THREE.AxesHelper(2));
cena.add(new THREE.GridHelper(10, 10, "white", "dimgray"));

const caixa = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
caixa.position.set(2, 0.5, 0);
cena.add(caixa);
```

Aparece um chão quadriculado de 10 por 10, com três linhas coloridas saindo do centro e uma caixa vermelha sobre a linha vermelha.

| Cor | Eixo | Direção |
| --- | --- | --- |
| Vermelho | X | Para a direita |
| Verde | Y | Para cima |
| Azul | Z | Para você |

Para decorar: **R, G, B** do vídeo na mesma ordem de **X, Y, Z**. As linhas clareiam em direção à ponta positiva.

Os números da grade são o tamanho total e a quantidade de divisões. Com 10 e 10, cada quadrado vale 1.

## Os eixos de um objeto

Ponha o ajudante **dentro** do objeto, e ele gira junto:

```js trecho
caixa.add(new THREE.AxesHelper(1));
```

É a melhor forma de descobrir para que lado um modelo está virado.

## Luz, câmera e contorno

```js ajudantes.js
import * as THREE from "three";
import { cena, sol, aCadaQuadro } from "./palco.js";

const bola = new THREE.Mesh(
  new THREE.SphereGeometry(0.6),
  new THREE.MeshStandardMaterial({ color: "gold" }),
);
cena.add(bola);

const contorno = new THREE.BoxHelper(bola, "cyan");
const luz = new THREE.DirectionalLightHelper(sol, 0.5, "yellow");

const olho = new THREE.PerspectiveCamera(40, 1.5, 0.5, 3);
olho.position.set(-2, 0.5, 1);
olho.lookAt(bola.position);
const visao = new THREE.CameraHelper(olho);

const direcao = new THREE.Vector3(1, 1, 0).normalize();
const seta = new THREE.ArrowHelper(direcao, bola.position, 1.5, "lime");

cena.add(contorno, luz, olho, visao, seta);

aCadaQuadro((segundos) => {
  bola.position.x = Math.sin(segundos);
  contorno.update();
});
```

A bola dourada vai e volta dentro de uma caixa azul-clara. Do lado, um funil de linhas mostra o que a segunda câmera enxerga.

| Ajudante | Mostra | Atualiza sozinho? |
| --- | --- | --- |
| `AxesHelper` | Direções | Sim, se estiver dentro do objeto |
| `GridHelper` | Chão e escala | Não precisa |
| `ArrowHelper` | Uma direção qualquer | `setDirection`, `setLength` |
| `BoxHelper` | A caixa em volta de um objeto | Chame `update()` |
| `CameraHelper` | O que uma câmera vê | Chame `update()` se mudar a lente |
| `DirectionalLightHelper` | De onde vem a luz | Chame `update()` |
| `VertexNormalsHelper` (addon) | [Para onde cada ponto aponta](/conceitos/normais-no-threejs) | Chame `update()` |

A direção do `ArrowHelper` precisa ter comprimento 1. Por isso o `normalize()`.

## Ligar e desligar

Junte todos em um grupo, e uma tecla resolve:

```js tecla.js
import * as THREE from "three";
import { cena } from "./palco.js";

const ajudantes = new THREE.Group();
ajudantes.add(new THREE.AxesHelper(2), new THREE.GridHelper(10, 10));
cena.add(ajudantes);

addEventListener("keydown", (evento) => {
  if (evento.key === "h") ajudantes.visible = !ajudantes.visible;
});
```

> [!nao] Publicar com a grade ligada
>
> Em um projeto com Vite, `ajudantes.visible = import.meta.env.DEV` mostra as linhas só durante o trabalho.

> [!atencao] O chão pisca com a grade
>
> Se você puser um piso na mesma altura da grade, os dois disputam os mesmos pixels e a imagem [cintila](/conceitos/z-fighting). Suba a grade um tiquinho: `grade.position.y = 0.01`.
