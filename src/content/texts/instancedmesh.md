> [!definicao]
>
> Um **`InstancedMesh`** desenha a mesma geometria muitas vezes em **um** pedido. Você entrega uma lista de matrizes, uma por cópia. A forma fica guardada uma vez só. Cópias podem ter lugar, giro, tamanho e cor diferentes. Só não podem ter **formas** diferentes.

> [!analogia] O cartão de Natal
>
> A gráfica imprime **um** cartão, mil vezes. Você entrega a arte e uma lista de endereços. Não leva mil artes: leva uma arte e mil etiquetas. Se o tio mudou de casa, corrige-se a linha dele na lista, e o cartão nem é tocado.

```animacao
cartao-de-natal-threejs
```

## Um campo de girassóis

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco.js";

const total = 5000;
const forma = new THREE.ConeGeometry(0.09, 0.32, 6).translate(0, 0.16, 0);
const campo = new THREE.InstancedMesh(forma, new THREE.MeshStandardMaterial({ flatShading: true }), total);

const boneco = new THREE.Object3D(); // só para montar a matriz
const cor = new THREE.Color();
const lugares = [];
for (let i = 0; i < total; i++) {
  const giro = i * 2.39996, longe = Math.sqrt(i) * 0.055; // a espiral do girassol
  lugares.push([Math.cos(giro) * longe, Math.sin(giro) * longe, longe]);
  campo.setColorAt(i, cor.setHSL(0.02 + longe * 0.04, 0.85, 0.55));
}
cena.add(campo);
camera.position.set(0, 3.4, 5);
controles.target.set(0, 0, 0);

aCadaQuadro((segundos) => {
  for (let i = 0; i < total; i++) {
    const [x, z, longe] = lugares[i];
    boneco.position.set(x, 0, z);
    boneco.scale.set(1, 0.6 + Math.sin(longe * 4 - segundos * 3) * 0.5, 1);
    boneco.updateMatrix();
    campo.setMatrixAt(i, boneco.matrix);
  }
  campo.instanceMatrix.needsUpdate = true; // sem isto, nada se mexe
});
renderer.render(cena, camera);
console.log("cópias:", total, "| pedidos:", renderer.info.render.calls);
```

O console confere a conta:

O console confere a conta:

```text console
cópias: 5000 | pedidos: 1
```

Cinco mil espinhos coloridos formam uma espiral, com uma onda que corre do centro para fora. Um pedido por quadro.

## As quatro linhas que importam

| Linha | Para quê |
| --- | --- |
| `new THREE.InstancedMesh(forma, material, total)` | O total é o **máximo**, e não aumenta depois |
| `setMatrixAt(i, matriz)` | Põe a cópia `i` no lugar |
| `setColorAt(i, cor)` | Dá uma cor a ela, multiplicada pela do material |
| `instanceMatrix.needsUpdate = true` | Envia a lista para a placa |

O `boneco` é um truque comum: um `Object3D` que nunca entra na cena. Ele tem `position`, `rotation` e `scale`, que são confortáveis, e monta a matriz por você.

## Mostrar menos cópias

O `total` não aumenta, mas `campo.count = 300` desenha só as trezentas primeiras. Para esconder uma do meio, troque-a com a **última** e diminua o `count` em um. É assim que se apagam tiros e moedas sem recriar nada.

## Clicar em uma cópia

```js clicar.js
import * as THREE from "three";

const parede = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial(), 9);
for (let i = 0; i < 9; i++) parede.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i % 3) - 1, Math.floor(i / 3) - 1, 0));

const raio = new THREE.Raycaster(new THREE.Vector3(1, 0, 5), new THREE.Vector3(0, 0, -1));
const [achado] = raio.intersectObject(parede);
console.log("qual cópia:", achado.instanceId);
const matriz = new THREE.Matrix4();
parede.getMatrixAt(achado.instanceId, matriz);
console.log("onde ela está:", new THREE.Vector3().setFromMatrixPosition(matriz).toArray().join(", "));
```

```bash
node clicar.js
```

```text saída
qual cópia: 5
onde ela está: 1, 0, 0
```

O número da cópia vem em `instanceId`. Com ele, você pinta aquela de outra cor ou procura os dados dela na **sua** lista.

## Limites

- **Uma esfera para todas.** O Three.js decide se o conjunto está na tela, e não cada cópia. Uma cópia visível desenha as cinco mil. Para um mapa grande, divida em blocos.
- **A esfera envelhece.** Moveu as cópias para longe? Chame `campo.computeBoundingSphere()`, senão o conjunto some na hora errada e o clique falha.
- **Transparência.** As cópias saem na ordem da lista, e não da distância. Folhas pedem `alphaTest` em vez de `transparent`.
- **Mexer em todas custa.** Cinco mil matrizes por quadro é trabalho do processador. Se o movimento é uma fórmula, ponha no [vertex shader](/conceitos/vertices-no-shader) e deixe as matrizes paradas.

## A partir de quantas?

Abaixo de umas vinte cópias, malhas comuns dividindo a mesma geometria são mais cômodas e quase tão rápidas. Acima de cem, a diferença já compensa o trabalho.

> [!nao] As cores não aparecem
>
> O primeiro `setColorAt` cria a lista de cores. Se você o chamou **depois** do primeiro desenho, o material já foi compilado sem ela: marque `material.needsUpdate = true`. E nas mudanças seguintes, `campo.instanceColor.needsUpdate = true`.

> [!atencao] Um modelo com três materiais
>
> Faça **três** `InstancedMesh`, um por material, com a mesma lista de matrizes. Uma árvore de tronco e copa vira dois pedidos para a floresta inteira.
