> [!definicao]
>
> **Object3D** é a base de tudo o que entra na cena: malhas, luzes, câmeras e grupos. Dela vêm os três controles: **`position`** (onde), **`rotation`** (para que lado) e **`scale`** (de que tamanho).

> [!analogia] O carrinho de controle remoto
>
> Você pode dizer "vá para **o canto da sala**". Ou "ande um metro **para a sua frente**". No primeiro caso, tanto faz para onde ele está virado. No segundo, isso muda tudo. O Three.js tem os dois tipos de ordem.

```animacao
carrinho-de-controle-threejs
```

## Os três controles

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.BoxGeometry(1, 1, 1);
const tinta = new THREE.MeshStandardMaterial({ color: "orange" });

const movido = new THREE.Mesh(forma, tinta);
movido.position.set(-2, 0, 0);

const girado = new THREE.Mesh(forma, tinta);
girado.rotation.y = Math.PI / 4;

const esticado = new THREE.Mesh(forma, tinta);
esticado.position.x = 2;
esticado.scale.set(0.5, 2, 0.5);

cena.add(movido, girado, esticado, new THREE.GridHelper(8, 8));
```

Três caixas da **mesma forma**: uma à esquerda, uma girada 45 graus no centro e uma alta e fina à direita.

| Controle | Valor inicial | Unidade |
| --- | --- | --- |
| `position` | `(0, 0, 0)` | Metros, por convenção |
| `rotation` | `(0, 0, 0)` | [Radianos](/conceitos/graus-e-radianos-no-threejs) |
| `scale` | `(1, 1, 1)` | Vezes: 2 é o dobro |

Para aumentar por igual, `caixa.scale.setScalar(2)`.

## Ordem para o mundo, ordem para o objeto

```js carrinho.js
import * as THREE from "three";

const mostrar = (nome, o) =>
  console.log(nome, o.position.toArray().map((n) => +n.toFixed(2)));

const carro = new THREE.Object3D();
carro.rotation.y = Math.PI / 2; // virado para a direita

carro.position.z += 1; // um metro no eixo Z do pai
mostrar("position.z += 1:", carro);

carro.position.set(0, 0, 0);
carro.translateZ(1); // um metro para a própria frente
mostrar("translateZ(1):  ", carro);
```

```bash
node carrinho.js
```

```text saída
position.z += 1: [ 0, 0, 1 ]
translateZ(1):   [ 1, 0, 0 ]
```

`translateZ` respeita para onde o carro está virado. É o que um carro, uma nave ou um personagem precisa.

| No espaço do pai | No próprio espaço |
| --- | --- |
| `position.x += 1` | `translateX(1)` |
| `rotateOnWorldAxis(eixo, r)` | `rotateOnAxis(eixo, r)` |
| | `rotateX(r)`, `rotateY(r)`, `rotateZ(r)` |

## `rotation.y +=` ou `rotateY`?

Com um eixo só, dão no mesmo. Com dois ou mais, `rotation` recalcula os três ângulos [em ordem](/conceitos/angulos-de-euler), e `rotateY` acrescenta um giro ao que já existe. Para objetos que rolam livres, prefira `rotateX`, `rotateY` e `rotateZ`.

## O que a escala faz por baixo

- A forma original não muda. Mil objetos podem usar a mesma caixa, cada um com a sua escala.
- Os **filhos** são escalados junto.
- Escala diferente por eixo em um objeto com filhos **girados** entorta os filhos.
- Escala negativa, como `scale.x = -1`, espelha o objeto.

> [!nao] `scale = 0` para esconder
>
> Um tamanho zero não pode ser desfeito na conta das matrizes: `worldToLocal` passa a devolver `NaN`, que quer dizer "isto não é um número". Para esconder, use `objeto.visible = false`. Para encolher até sumir, pare em `0.001`.

> [!atencao] Prefira criar no tamanho certo
>
> Se a caixa tem 2 metros, escreva `BoxGeometry(2, 1, 1)`, e não uma de 1 com escala 2. A escala fica livre para animar, e a física, que lê as medidas da forma, não se confunde.
