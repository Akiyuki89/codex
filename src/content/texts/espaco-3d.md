> [!definicao]
>
> O **espaço 3D** é medido por três eixos que se cruzam em um ponto, a **origem**. **X** é a direita, **Y** é o alto e **Z** vem na sua direção. Uma posição é um trio de números: `(x, y, z)`.

> [!analogia] O endereço no prédio
>
> Para achar o Seu Jorge: três portas **à direita** da portaria (X), no **quinto andar** (Y), no apartamento **da frente** (Z). Faltou um dos três, e o carteiro bate na porta errada.

```animacao
endereco-no-predio-threejs
```

## As direções

| Eixo | Positivo | Negativo |
| --- | --- | --- |
| **X** | Direita | Esquerda |
| **Y** | Cima | Baixo |
| **Z** | Na sua direção | Para o fundo |

Isso vale para uma câmera na posição de costume, olhando para o fundo. Se ela der a volta, a direita da **tela** passa a ser a esquerda do **mundo**. Os eixos do mundo não se mexem.

## Colocar três coisas no lugar

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

cena.add(new THREE.AxesHelper(3), new THREE.GridHelper(8, 8));

function bola(cor, x, y, z) {
  const malha = new THREE.Mesh(
    new THREE.SphereGeometry(0.25),
    new THREE.MeshStandardMaterial({ color: cor }),
  );
  malha.position.set(x, y, z);
  cena.add(malha);
}

bola("tomato", 2, 0, 0);     // 2 para a direita
bola("limegreen", 0, 2, 0);  // 2 para cima
bola("dodgerblue", 0, 0, 2); // 2 na sua direção
```

Cada bola fica na ponta do eixo da sua cor. As linhas vêm do `AxesHelper`, um dos [ajudantes](/conceitos/eixos-grade-e-ajudantes). O arquivo `palco.js` está em [Three.js com Vite](/conceitos/threejs-com-vite).

## A mão que não esquece

Abra a mão **direita** com a palma para você. Polegar para a direita: X. Indicador para cima: Y. Dobre o dedo médio na sua direção: Z. Essa é a **regra da mão direita**, e o Three.js a segue.

Outros programas fazem diferente:

| Programa | Para cima | Mão |
| --- | --- | --- |
| Three.js, glTF, Maya | Y | Direita |
| Blender, 3ds Max | Z | Direita |
| Unity | Y | Esquerda |
| Unreal | Z | Esquerda |

É daí que vem o modelo que aparece **deitado**. A exportação do Blender em glTF já faz a conversão. Outros formatos nem sempre.

## O chão

Por costume, o chão fica em `y = 0`. Um cubo de lado 1 tem o centro no meio dele. Na posição `(0, 0, 0)`, metade fica enterrada. Para apoiá-lo, suba metade da altura:

```js trecho
cubo.position.y = 0.5;
```

## Distância é com Pitágoras

Do centro até `(3, 4, 0)` são 5. A conta é a do [teorema de Pitágoras](/conceitos/teorema-de-pitagoras), com um número a mais:

```js distancia.js
import * as THREE from "three";

const casa = new THREE.Vector3(0, 0, 0);
const padaria = new THREE.Vector3(3, 4, 0);
const ponte = new THREE.Vector3(3, 4, 12);

console.log("até a padaria:", casa.distanceTo(padaria));
console.log("até a ponte:", casa.distanceTo(ponte));
```

```bash
node distancia.js
```

```text saída
até a padaria: 5
até a ponte: 13
```

> [!nao] Pensar em pixels
>
> `position.x = 500` joga o objeto muito longe, fora da vista. O espaço 3D não tem pixels. Comece com números entre -5 e 5.

> [!atencao] Z confunde quem vem do CSS
>
> No CSS, `z-index` só decide quem fica na frente. No 3D, Z é uma distância de verdade: um objeto com Z maior fica **mais perto** de você e, por isso, **maior** na tela.
