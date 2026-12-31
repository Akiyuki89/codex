> [!definicao]
>
> **`LatheGeometry`** recebe uma linha, que é meia silhueta, e a gira em volta do eixo Y. O rastro que a linha deixa é a superfície da peça.

> [!analogia] O torno do oleiro
>
> O barro gira e a mão fica **parada**, no formato da borda. Uma volta depois, a borda deu a forma do vaso inteiro. Quem define o vaso é a posição da mão em cada altura.

```animacao
torno-do-oleiro-threejs
```

## Um vaso com sete pontos

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const perfil = [
  [0, -1],       // centro do fundo
  [0.45, -1],    // borda do fundo
  [0.7, -0.5],   // barriga
  [0.6, 0.1],
  [0.3, 0.5],    // pescoço
  [0.3, 0.7],
  [0.45, 0.95],  // boca
].map(([raio, altura]) => new THREE.Vector2(raio, altura));

const vaso = new THREE.Mesh(
  new THREE.LatheGeometry(perfil, 48),
  new THREE.MeshStandardMaterial({ color: "chocolate", side: THREE.DoubleSide }),
);
cena.add(vaso);
```

Aparece um vaso de barro. No perfil, `x` é a **distância do eixo** e `y` é a altura. O segundo número, 48, diz em quantas partes a volta é dividida.

O `DoubleSide` está ali porque a boca é aberta e dá para ver o lado de dentro. O assunto continua em [lados da face](/conceitos/lados-da-face).

## Um perfil mais liso

Com poucos pontos, a barriga mostra anéis. Em vez de escrever cinquenta pontos, passe uma curva por eles:

```js liso.js
import * as THREE from "three";

const cantos = [[0.45, -1], [0.7, -0.5], [0.3, 0.5], [0.45, 0.95]]
  .map(([x, y]) => new THREE.Vector2(x, y));

const curva = new THREE.SplineCurve(cantos);
const perfil = curva.getPoints(40);

console.log("cantos:", cantos.length, "| pontos na curva:", perfil.length);
for (const p of perfil) p.x = Math.max(p.x, 0); // a curva pode passar do eixo

const contar = (lista) => new THREE.LatheGeometry(lista, 48).index.count / 3;
console.log("triângulos:", contar(cantos), "->", contar(perfil));
```

```bash
node liso.js
```

```text saída
cantos: 4 | pontos na curva: 41
triângulos: 288 -> 3840
```

`SplineCurve` é a versão plana da [`CatmullRomCurve3`](/conceitos/curvas-e-tubegeometry): passa por todos os pontos sem fazer quina.

## Parede com espessura

A casca tem espessura zero. De perto, a boca do vaso parece de papel. Para dar grossura, o perfil **sobe por fora e desce por dentro**:

```js copo.js
import * as THREE from "three";
import { cena } from "./palco.js";

const perfil = [
  [0, -0.8], [0.45, -0.8],  // fundo, por fora
  [0.6, 0.8],               // sobe por fora
  [0.52, 0.8],              // borda
  [0.38, -0.7], [0, -0.7],  // desce por dentro e fecha
].map(([x, y]) => new THREE.Vector2(x, y));

const copo = new THREE.Mesh(
  new THREE.LatheGeometry(perfil, 48),
  new THREE.MeshStandardMaterial({ color: "skyblue" }),
);
copo.rotation.x = 0.4;
cena.add(copo);
```

Aparece um copo com borda grossa, e agora sem `DoubleSide`: todo lado visível é uma frente.

## Só uma fatia

O terceiro e o quarto números são o ângulo inicial e quanto girar. Com meia volta, aparece o corte:

```js trecho
new THREE.LatheGeometry(perfil, 48, 0, Math.PI);
```

Serve para mostrar o interior de uma peça e para animar a forma nascendo, com o ângulo crescendo.

## Qual ferramenta escolher

```ramos
Como é a sua peça?
Redonda em volta de um eixo -> LatheGeometry
A mesma silhueta do começo ao fim -> ExtrudeGeometry
Comprida e curva -> TubeGeometry
Nada disso -> modelo do Blender
```

> [!nao] A peça aparece do avesso
>
> Você vê o fundo por dentro, e a parede da frente some. O perfil foi escrito de cima para baixo. Inverta a lista com `perfil.reverse()` e a frente volta para fora.

> [!atencao] Copie de uma foto
>
> Abra a foto de uma garrafa em um editor, meça a distância do meio até a borda em umas dez alturas e escreva os pares. Dez medidas dão uma garrafa que qualquer um reconhece.
