> [!definicao]
>
> Uma **matriz 4 por 4** é uma tabela de 16 números que guarda uma **transformação** inteira: onde o objeto está, para onde está virado e de que tamanho é. É nesse formato que a placa de vídeo recebe cada objeto.

> [!analogia] A receita impressa no carimbo
>
> Você pode dizer à máquina: "ande 2, gire um quarto, dobre de tamanho", **para cada um** dos mil pontos. Ou entregar um **carimbo** que já faz tudo de uma vez. A matriz é o carimbo.

```animacao
carimbo-que-transforma-threejs
```

## Você quase nunca escreve uma

Você muda `position`, `rotation` e `scale`. Antes de desenhar, o Three.js monta a matriz. Vamos olhar uma:

```js olhar.js
import * as THREE from "three";

const caixa = new THREE.Object3D();
caixa.position.set(5, 6, 7);
caixa.scale.set(2, 3, 4);
caixa.updateMatrix();

const e = caixa.matrix.elements;
for (let linha = 0; linha < 4; linha++) {
  console.log([0, 4, 8, 12].map((coluna) => String(e[linha + coluna]).padStart(2)).join("  "));
}
```

```bash
node olhar.js
```

```text saída
 2   0   0   5
 0   3   0   6
 0   0   4   7
 0   0   0   1
```

- A **última coluna** é a posição: 5, 6, 7.
- A **diagonal** é a escala: 2, 3, 4.
- Com um giro, os nove números do canto de cima se misturam.
- A última linha é sempre `0 0 0 1` em objetos da cena.

O `elements` guarda os números **coluna por coluna**. Por isso a posição está em `e[12]`, `e[13]` e `e[14]`.

## Juntar e separar

```js juntar.js
import * as THREE from "three";

const matriz = new THREE.Matrix4().compose(
  new THREE.Vector3(1, 2, 3),
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2),
  new THREE.Vector3(2, 2, 2),
);

const ponta = new THREE.Vector3(0, 0, 1).applyMatrix4(matriz);
console.log("a ponta foi para", ponta.toArray().map(Math.round));

const posicao = new THREE.Vector3();
const giro = new THREE.Quaternion();
const escala = new THREE.Vector3();
matriz.decompose(posicao, giro, escala);
console.log("posição", posicao.toArray(), "escala", escala.toArray().map((n) => +n.toFixed(2)));
```

```bash
node juntar.js
```

```text saída
a ponta foi para [ 3, 2, 3 ]
posição [ 1, 2, 3 ] escala [ 2, 2, 2 ]
```

A ponta `(0, 0, 1)` dobrou de tamanho, girou para a direita e só então andou. A ordem é sempre **escala, giro, posição**.

## Uma vezes a outra

Multiplicar matrizes combina as transformações. A ordem muda o resultado:

```js ordem.js
import * as THREE from "three";

const andar = new THREE.Matrix4().makeTranslation(3, 0, 0);
const girar = new THREE.Matrix4().makeRotationY(Math.PI / 2);
const ponto = new THREE.Vector3(0, 0, 0);

const giraDepois = girar.clone().multiply(andar);
const andaDepois = andar.clone().multiply(girar);

console.log("anda e depois gira:", ponto.clone().applyMatrix4(giraDepois).toArray().map((n) => Math.round(n) + 0));
console.log("gira e depois anda:", ponto.clone().applyMatrix4(andaDepois).toArray().map((n) => Math.round(n) + 0));
```

```bash
node ordem.js
```

```text saída
anda e depois gira: [ 0, 0, -3 ]
gira e depois anda: [ 3, 0, 0 ]
```

Em `A × B`, quem age **primeiro** é a da direita, `B`. Mais sobre isso em [multiplicação de matrizes](/conceitos/multiplicacao-de-matrizes).

## Onde você vai encontrá-las

| Matriz | Leva |
| --- | --- |
| `objeto.matrix` | Do objeto para o pai dele |
| `objeto.matrixWorld` | Do objeto para o mundo |
| `camera.matrixWorldInverse` | Do mundo para a frente da câmera |
| `camera.projectionMatrix` | Da câmera para a tela, com a perspectiva |

As quatro, em sequência, são o caminho de um ponto até o pixel.

Você mexe em matrizes direto em poucos casos: milhares de cópias com `InstancedMesh`, exportação, física e shaders.

> [!nao] Escrever em `objeto.matrix` e ver a mudança sumir
>
> No quadro seguinte, o Three.js recalcula a matriz a partir de `position` e companhia. Para aplicar uma matriz, use `objeto.applyMatrix4(m)` ou desligue o automático, como em [matrizes na mão](/conceitos/matrizes-na-mao).

> [!atencao] `set` lê por linhas, `elements` guarda por colunas
>
> `matriz.set(1, 2, 3, …)` recebe os números na ordem em que se lê um texto. Ao imprimir `elements`, eles aparecem em outra ordem. Não é defeito: a placa de vídeo gosta de colunas.
