> [!definicao]
>
> **`THREE.MathUtils`** é um conjunto de funções de matemática que já vem com o Three.js. São contas curtas, que aparecem em quase toda cena.

> [!analogia] O canivete do acampamento
>
> Lâmina, saca-rolha, chave de fenda, abridor. Nenhuma ferramenta é a melhor do mundo. Mas estão **todas no bolso**, e você não volta para casa por causa de uma tampinha.

```animacao
canivete-do-acampamento-threejs
```

## Prender e converter

```js faixa.js
import * as THREE from "three";

const { clamp, mapLinear, inverseLerp } = THREE.MathUtils;

console.log("clamp:", clamp(150, 0, 100), clamp(-3, 0, 100), clamp(42, 0, 100));
console.log("mapLinear:", mapLinear(25, 0, 100, -2, 2));
console.log("inverseLerp:", inverseLerp(10, 20, 15));
```

```bash
node faixa.js
```

```text saída
clamp: 100 0 42
mapLinear: -1
inverseLerp: 0.5
```

- **`clamp`**: a vida do jogador nunca passa de 100 nem cai abaixo de 0.
- **`mapLinear`**: a rolagem vai de 0 a 100, e a câmera, de -2 a 2. Em 25% da rolagem, a câmera está em -1.
- **`inverseLerp`**: em que fração do caminho está o 15, entre 10 e 20? Na metade.

`mapLinear` não prende o resultado. Rolagem de 120 leva a câmera para fora da faixa. Combine com `clamp`.

## Sortear

```js trecho
MathUtils.randFloat(1, 3);      // um número quebrado entre 1 e 3
MathUtils.randInt(1, 6);        // um dado: inclui o 1 e o 6
MathUtils.randFloatSpread(10);  // entre -5 e 5, centrado no zero
```

`randFloatSpread` é o mais usado em cenas: espalha coisas em volta do centro.

## Sortear sempre igual

Uma floresta sorteada muda a cada vez que a página abre. Para ela ser **a mesma** para todos, use uma semente:

```js semente.js
import * as THREE from "three";

const { seededRandom } = THREE.MathUtils;

function floresta(semente) {
  seededRandom(semente);
  return [1, 2, 3].map(() => seededRandom().toFixed(3));
}

console.log("semente 7:", floresta(7));
console.log("semente 7:", floresta(7));
console.log("semente 8:", floresta(8));
```

```bash
node semente.js
```

```text saída
semente 7: [ '0.062', '0.977', '0.699' ]
semente 7: [ '0.062', '0.977', '0.699' ]
semente 8: [ '0.625', '0.301', '0.696' ]
```

A primeira chamada, com o número, prepara a sequência. As seguintes, sem número, continuam dela.

## Uma floresta de verdade

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

const { seededRandom, mapLinear } = THREE.MathUtils;
const forma = new THREE.ConeGeometry(0.3, 1, 7);
const folha = new THREE.MeshStandardMaterial({ color: "seagreen", flatShading: true });

seededRandom(7);
for (let i = 0; i < 120; i++) {
  const arvore = new THREE.Mesh(forma, folha);
  const altura = mapLinear(seededRandom(), 0, 1, 0.6, 1.6);
  arvore.position.set(seededRandom() * 10 - 5, altura / 2, seededRandom() * 10 - 5);
  arvore.scale.y = altura;
  cena.add(arvore);
}
camera.position.set(6, 5, 8);
```

Cento e vinte pinheiros de alturas diferentes, sempre nos mesmos lugares.

## Ciclos

```js ciclos.js
import * as THREE from "three";

const { pingpong, euclideanModulo, smoothstep } = THREE.MathUtils;

console.log("pingpong:", [0, 1, 2, 3, 4].map((t) => pingpong(t, 2)));
console.log("resto do JavaScript:", -1 % 5, "| euclideanModulo:", euclideanModulo(-1, 5));
console.log("smoothstep:", [0, 0.25, 0.5, 0.75, 1].map((t) => +smoothstep(t, 0, 1).toFixed(2)));
```

```bash
node ciclos.js
```

```text saída
pingpong: [ 0, 1, 2, 1, 0 ]
resto do JavaScript: -1 | euclideanModulo: 4
smoothstep: [ 0, 0.16, 0.5, 0.84, 1 ]
```

- **`pingpong`** vai e volta: 0, 1, 2, 1, 0.
- **`euclideanModulo`** é o resto que não fica negativo. Em um carrossel de 5 fotos, "uma antes da primeira" é a de número 4.
- **`smoothstep`** arranca devagar, corre no meio e freia no fim.

## A lista inteira do dia a dia

| Função | Para quê |
| --- | --- |
| `degToRad`, `radToDeg` | [Graus e radianos](/conceitos/graus-e-radianos-no-threejs) |
| `lerp`, `damp` | [Movimento suave](/conceitos/lerp-e-slerp) |
| `clamp`, `mapLinear`, `inverseLerp` | Faixas de valores |
| `randFloat`, `randInt`, `randFloatSpread`, `seededRandom` | Sorteio |
| `pingpong`, `euclideanModulo` | Ciclos |
| `smoothstep`, `smootherstep` | Transições |
| `generateUUID` | Um código único |
| `isPowerOfTwo`, `ceilPowerOfTwo` | Tamanhos de textura |

> [!nao] Sortear dentro do laço de animação
>
> `position.x = randFloat(0, 1)` a cada quadro faz o objeto **tremer** em vez de se mexer. Sorteie uma vez, guarde o destino e caminhe até ele.

> [!atencao] Não use para senha, prêmio ou código
>
> Essas funções são previsíveis, e `seededRandom` mais ainda. Para algo que precise ser secreto, o navegador tem `crypto.getRandomValues`.
