> [!definicao]
>
> O **produto escalar** (`dot`) recebe duas direções e devolve **um número** que diz o quanto elas concordam. O **produto vetorial** (`cross`) recebe duas direções e devolve **outra direção**, em ângulo reto com as duas.

> [!analogia] Dois amigos e um guarda-chuva
>
> Lado a lado, olhando a mesma vitrine: concordância **1**. Um olha a vitrine, o outro, a rua: **0**. De costas um para o outro: **-1**. Isso é o `dot`. Já o `cross` é o **guarda-chuva**: com os dois braços abertos no chão, o cabo aponta para cima.

```animacao
amigos-e-guarda-chuva-threejs
```

## O número do `dot`

```js concordam.js
import * as THREE from "three";

const frente = new THREE.Vector3(0, 0, -1);

const testes = {
  "mesmo lado": new THREE.Vector3(0, 0, -1),
  "45 graus": new THREE.Vector3(1, 0, -1).normalize(),
  "de lado": new THREE.Vector3(1, 0, 0),
  "atrás": new THREE.Vector3(0, 0, 1),
};

for (const [nome, direcao] of Object.entries(testes)) {
  console.log(nome.padEnd(11), frente.dot(direcao).toFixed(2));
}
```

```bash
node concordam.js
```

```text saída
mesmo lado  1.00
45 graus    0.71
de lado     0.00
atrás       -1.00
```

O valor é o **cosseno** do ângulo entre as direções. Só funciona assim com vetores de tamanho 1. A teoria está em [produto escalar](/conceitos/produto-escalar).

## O guarda me viu?

O guarda enxerga 60 graus para cada lado:

```js guarda.js
import * as THREE from "three";

const guarda = new THREE.Object3D();
guarda.lookAt(0, 0, 10); // virado para +Z

const LIMITE = Math.cos(THREE.MathUtils.degToRad(60));

function viu(alvo) {
  const olhar = guarda.getWorldDirection(new THREE.Vector3());
  const ateOAlvo = alvo.clone().sub(guarda.position).normalize();
  return olhar.dot(ateOAlvo) > LIMITE;
}

console.log("na frente:", viu(new THREE.Vector3(1, 0, 5)));
console.log("de lado:  ", viu(new THREE.Vector3(5, 0, 1)));
console.log("atrás:    ", viu(new THREE.Vector3(0, 0, -5)));
```

```bash
node guarda.js
```

```text saída
na frente: true
de lado:   false
atrás:     false
```

Não foi preciso calcular nenhum ângulo no meio. Comparar cossenos é mais barato do que descobrir o ângulo, e a resposta é a mesma.

## Quanta luz bate

Os materiais fazem essa conta em cada pixel. A luz de frente para a superfície dá 1. De raspão, perto de 0. Por trás, um número negativo, que vira 0: escuro.

```js trecho
const claridade = Math.max(0, normal.dot(direcaoDaLuz));
```

## A direção do `cross`

```js esquina.js
import * as THREE from "three";

const direita = new THREE.Vector3(1, 0, 0);
const tras = new THREE.Vector3(0, 0, 1);

const cima = new THREE.Vector3().crossVectors(tras, direita);
const baixo = new THREE.Vector3().crossVectors(direita, tras);

console.log("trás x direita:", cima);
console.log("direita x trás:", baixo);
```

```bash
node esquina.js
```

```text saída
trás x direita: Vector3 { x: 0, y: 1, z: 0 }
direita x trás: Vector3 { x: 0, y: -1, z: 0 }
```

Trocar a ordem vira o resultado de cabeça para baixo.

| Preciso de | Conta |
| --- | --- |
| Para onde um triângulo aponta | `cross` de dois lados dele, normalizado |
| A direita da câmera, para andar de lado | `cross` do olhar com o "para cima" |
| Saber se virou para a direita ou para a esquerda | O sinal do `y` do `cross` |
| A área de um triângulo | Metade do tamanho do `cross` |

## Andar de lado

```js lado.js
import * as THREE from "three";

const camera = new THREE.PerspectiveCamera();
camera.position.set(0, 0, 5);
camera.lookAt(0, 0, 0);

const olhar = camera.getWorldDirection(new THREE.Vector3());
const paraDireita = olhar.clone().cross(camera.up).normalize();
console.log("direita da câmera:", paraDireita.toArray().map(Math.round));
```

```bash
node lado.js
```

```text saída
direita da câmera: [ 1, 0, 0 ]
```

> [!nao] Usar `dot` com vetores de tamanhos quaisquer
>
> Com tamanhos 3 e 4, o mesmo lado dá 12. O número perde o sentido de "quanto concordam". Normalize os dois.

> [!atencao] `cross` de vetores paralelos dá zero
>
> Se as duas direções são iguais ou opostas, existem infinitas perpendiculares, e o resultado é `(0, 0, 0)`. Acontece quando a câmera olha exatamente para cima: o olhar fica paralelo ao `up`, e a "direita" some.
