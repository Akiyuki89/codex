> [!definicao]
>
> Um **quaternion** é um conjunto de quatro números, `x`, `y`, `z` e `w`, que representa uma orientação no espaço. Ele diz "gire **tanto** em volta **deste eixo**" em uma forma boa para o computador combinar e misturar.

> [!analogia] O espeto e o churrasco
>
> Para descrever como a carne está virada, há dois jeitos. Um: "gire para frente, depois de lado, depois role" (Euler). Outro: enfie um **espeto** na direção certa e diga **quanto rodar** o espeto. Um eixo, um ângulo, e pronto.

```animacao
espeto-de-churrasco-threejs
```

## Um giro em volta de um eixo

```js espeto.js
import * as THREE from "three";

const eixo = new THREE.Vector3(0, 1, 0);
const giro = new THREE.Quaternion().setFromAxisAngle(eixo, Math.PI / 2);
console.log(giro);

const seta = new THREE.Vector3(0, 0, 1).applyQuaternion(giro);
console.log("a seta agora aponta para", seta.toArray().map(Math.round));
```

```bash
node espeto.js
```

```text saída
Quaternion {
  isQuaternion: true,
  _x: 0,
  _y: 0.7071067811865475,
  _z: 0,
  _w: 0.7071067811865476
}
a seta agora aponta para [ 1, 0, 0 ]
```

Os quatro números não são ângulos. São o seno e o cosseno da **metade** do ângulo, misturados ao eixo. Não tente ler nem escrever à mão. A matemática completa está em [quatérnios](/conceitos/quaternios), se der curiosidade.

O eixo precisa ter tamanho 1. Se não tiver, use `normalize()` antes.

## Os métodos que bastam

| Quero | Uso |
| --- | --- |
| Girar em volta de um eixo | `q.setFromAxisAngle(eixo, angulo)` |
| Partir de ângulos de Euler | `q.setFromEuler(euler)` |
| Virar uma direção para outra | `q.setFromUnitVectors(de, para)` |
| Somar mais um giro | `q.multiply(outro)` ou `q.premultiply(outro)` |
| Ir de um a outro aos poucos | `a.slerp(b, 0.1)` |
| O giro contrário | `q.invert()` |

## O avião que não trava

Uma nave gira em volta dos **próprios** eixos, a partir de onde está. Os métodos `rotateX`, `rotateY` e `rotateZ` usam quaternion por dentro e fazem isso:

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const nave = new THREE.Mesh(
  new THREE.ConeGeometry(0.4, 1.4, 4),
  new THREE.MeshStandardMaterial({ color: "skyblue", flatShading: true }),
);
nave.add(new THREE.AxesHelper(1.5));
cena.add(nave);

aCadaQuadro((segundos, delta) => {
  nave.rotateY(delta);       // rola sobre o próprio bico
  nave.rotateX(delta * 0.5); // e sobe o bico ao mesmo tempo
});
```

A nave dá cambalhotas contínuas, sem nunca travar em um eixo.

## Encostar um objeto em uma parede

`setFromUnitVectors` responde "qual giro leva esta direção até aquela?". Serve para fincar uma flecha em um alvo inclinado:

```js flecha.js
import * as THREE from "three";

const cima = new THREE.Vector3(0, 1, 0); // para onde a flecha nasce apontando
const parede = new THREE.Vector3(1, 0, 0); // para onde a parede aponta

const flecha = new THREE.Object3D();
flecha.quaternion.setFromUnitVectors(cima, parede);

const ponta = cima.clone().applyQuaternion(flecha.quaternion);
console.log("a flecha aponta para", ponta.toArray().map(Math.round));
```

```bash
node flecha.js
```

```text saída
a flecha aponta para [ 1, 0, 0 ]
```

## Combinar giros

`a.multiply(b)` aplica `b` nos eixos **do próprio objeto**, depois de `a`. `a.premultiply(b)` aplica `b` nos eixos **do mundo**.

```js trecho
const passo = new THREE.Quaternion().setFromAxisAngle(eixo, 0.02);
objeto.quaternion.multiply(passo);    // como rotateY: eixo do objeto
objeto.quaternion.premultiply(passo); // como rotateOnWorldAxis: eixo do mundo
```

Depois de milhares de multiplicações, os arredondamentos se acumulam. Um `objeto.quaternion.normalize()` de vez em quando corrige.

> [!nao] Somar um pouco em `quaternion.y` para girar
>
> O conjunto deixa de ser um giro válido, e o objeto deforma. Use os métodos.

> [!atencao] `q` e `-q` são o mesmo giro
>
> Trocar o sinal dos quatro números não muda a orientação. Por isso, comparar dois quaternions com `equals` pode dar falso para poses idênticas. Use `a.angleTo(b) < 0.001`.
